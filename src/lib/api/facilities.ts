import { XMLParser } from 'fast-xml-parser';
import { Facility } from '../types';

const BASE_URL = 'http://apis.data.go.kr/B554287/DisabledPersonConvenientFacility';

// API 요청 캐시 (메모리 캐시, 30분 유효 - 장기 캐시로 API 호출 최소화)
const facilitiesCache = new Map<string, { data: Facility[]; timestamp: number }>();
const CACHE_TTL = 30 * 60 * 1000; // 30분

// 마지막 API 호출 시간 (Rate limiting)
let lastApiCall = 0;
const MIN_API_INTERVAL = 2000; // 최소 2초 간격 (API 제한 여유있게)

// 재시도 횟수 추적
const retryCount = new Map<string, number>();
const MAX_RETRIES = 1; // 1회만 재시도

// API 호출 실패 시 fallback 데이터 (임시)
let lastSuccessfulData: Facility[] = [];

async function rateLimitedFetch(url: string): Promise<Response> {
    const now = Date.now();
    const timeSinceLastCall = now - lastApiCall;
    
    if (timeSinceLastCall < MIN_API_INTERVAL) {
        await new Promise(resolve => setTimeout(resolve, MIN_API_INTERVAL - timeSinceLastCall));
    }
    
    lastApiCall = Date.now();
    return fetch(url);
}

// 편의시설 유형 코드표 (장애인 편의시설 API)
export const facilityTypes = {
  hospital: ['종합병원', '병원·치과병원·한방병원·정신병원·요양병원', '의원·치과의원·한의원·조산소·산후조리원'],
  subway: ['지하철역'],
  public: ['국가 또는 지자체 청사', '지역자치센터', '우체국', '보건소'],
  welfare: ['장애인복지시설', '노인복지시설', '아동복지시설', '이외 사회복지시설'],
  education: ['대학교', '전문대학', '고등학교', '중학교', '초등학교', '특수학교', '유치원'],
  culture: ['공연장', '전시장', '도서관', '공공도서관', '관람장'],
  finance: ['금융업소 등 일반업무시설'],
  transport: ['주차장', '휴게소'],
  shopping: ['대형마트', '수퍼마켓·일용품 등의 소매점'],
  park: ['도시공원', '자연공원', '동식물원'],
};

export async function fetchFacilities(params: {
    siDoNm?: string;
    cggNm?: string;
    faclTyCd?: string;
    roadNm?: string;     // 도로명 검색 추가
    faclNm?: string;     // 시설명 검색 추가
    numOfRows?: number;
    pageNo?: number;
}): Promise<Facility[]> {
    // 캐시 키 생성
    const cacheKey = JSON.stringify(params);
    const cached = facilitiesCache.get(cacheKey);
    
    // 캐시가 유효하면 반환
    if (cached && (Date.now() - cached.timestamp) < CACHE_TTL) {
        console.log(`[Facilities API] Cache hit for:`, params);
        return cached.data;
    }

    const searchParams = new URLSearchParams({
        serviceKey: process.env.PUBLIC_DATA_API_KEY!,
        numOfRows: String(params.numOfRows || 100),
        pageNo: String(params.pageNo || 1),
    });

    if (params.siDoNm) searchParams.append('siDoNm', params.siDoNm);
    if (params.cggNm) searchParams.append('cggNm', params.cggNm);
    if (params.faclTyCd) searchParams.append('faclTyCd', params.faclTyCd);
    if (params.roadNm) searchParams.append('roadNm', params.roadNm);
    if (params.faclNm) searchParams.append('faclNm', params.faclNm);

    console.log(`[Facilities API] Fetching facilities:`, params);
    try {
        const url = `${BASE_URL}/getDisConvFaclList?${searchParams}`;
        console.log(`[Facilities API] URL: ${url}`);

        // Rate-limited fetch 사용
        const response = await rateLimitedFetch(url);
        if (!response.ok) {
            console.error(`[Facilities API] Error: ${response.status} ${response.statusText}`);
            
            // 429 에러 시 재시도 (최대 1회)
            if (response.status === 429) {
                const currentRetries = retryCount.get(cacheKey) || 0;
                if (currentRetries < MAX_RETRIES) {
                    retryCount.set(cacheKey, currentRetries + 1);
                    console.log(`[Facilities API] Rate limited, retry ${currentRetries + 1}/${MAX_RETRIES} after 5s...`);
                    await new Promise(resolve => setTimeout(resolve, 5000)); // 5초 대기
                    return fetchFacilities(params);
                } else {
                    console.log('[Facilities API] Max retries reached, using fallback data');
                    retryCount.delete(cacheKey);
                    // 빈 결과 캐시에 짧게 저장 (1분 후 재시도 가능)
                    facilitiesCache.set(cacheKey, { data: lastSuccessfulData, timestamp: Date.now() - CACHE_TTL + 60000 });
                    return lastSuccessfulData; // 마지막 성공 데이터 반환
                }
            }
            return lastSuccessfulData.length > 0 ? lastSuccessfulData : [];
        }
        
        // 성공 시 재시도 카운트 초기화
        retryCount.delete(cacheKey);

        const xmlText = await response.text();
        console.log(`[Facilities API] Response length: ${xmlText.length}`);

        const parser = new XMLParser();
        const result = parser.parse(xmlText);

        const items = result.facInfoList?.servList;
        if (!items) {
            console.log('[Facilities API] No items found in response');
            return [];
        }

        const list = Array.isArray(items) ? items : [items];
        console.log(`[Facilities API] Found ${list.length} items`);

        const facilities = list
            .filter((item: any) => item.faclLat && item.faclLng && item.salStaNm === '영업')
            .map((item: any) => ({
                id: item.wfcltId,                          // 시설ID
                name: item.faclNm,                         // 시설명
                lat: parseFloat(item.faclLat),             // 시설위도
                lng: parseFloat(item.faclLng),             // 시설경도
                address: item.lcMnad || '',                // 시설기본주소
                type: item.faclTyCd || '',                 // 시설유형 (faclTyCd)
                status: item.salStaNm,                     // 영업상태
                amenities: [],                             // 별도 편의시설 정보 없음
            }));

        // 캐시에 저장
        facilitiesCache.set(cacheKey, { data: facilities, timestamp: Date.now() });
        
        // 성공 데이터 백업 (API 실패 시 fallback용)
        if (facilities.length > 0) {
            lastSuccessfulData = facilities;
        }
        
        return facilities;
    } catch (error) {
        console.error('Error fetching facilities:', error);
        return [];
    }
}

// 좌표 기반 편의시설 조회 (역지오코딩 사용)
export async function fetchFacilitiesByCoord(
    lat: number,
    lng: number,
    facilityCategory?: string
): Promise<Facility[]> {
    // 카카오 역지오코딩으로 주소 정보 가져오기
    const { coordToAddress } = await import('./kakao');
    const addressInfo = await coordToAddress(lat, lng);
    
    if (!addressInfo || !addressInfo.sido) {
        console.log('[Facilities] Could not get address from coordinates, using fallback');
        return [];
    }

    console.log(`[Facilities] Searching facilities in: ${addressInfo.sido} ${addressInfo.sigungu} (${addressInfo.roadName || 'no road'})`);

    // 시도 + 시군구 + 도로명으로 검색
    const params: any = {
        siDoNm: addressInfo.sido,
        numOfRows: 100,
    };

    // 시군구가 있으면 추가
    if (addressInfo.sigungu) {
        params.cggNm = addressInfo.sigungu;
    }

    // 도로명이 있으면 추가 (더 정확한 검색)
    if (addressInfo.roadName) {
        params.roadNm = addressInfo.roadName;
    }

    // 시설 유형 필터
    if (facilityCategory) {
        const facilityTypeList = facilityTypes[facilityCategory as keyof typeof facilityTypes];
        if (facilityTypeList && facilityTypeList.length > 0) {
            params.faclTyCd = facilityTypeList[0];
        }
    }

    const facilities = await fetchFacilities(params);

    // 좌표 기준 거리순 정렬 및 근처(1.5km) 시설만 필터링
    const nearbyFacilities = facilities
        .map(facility => ({
            ...facility,
            distance: Math.sqrt(
                Math.pow((lat - facility.lat) * 111000, 2) +
                Math.pow((lng - facility.lng) * 88000, 2)
            )
        }))
        .filter(f => f.distance < 1500) // 1.5km 이내
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 30); // 최대 30개

    console.log(`[Facilities] Found ${nearbyFacilities.length} nearby facilities`);
    return nearbyFacilities;
}

// 경로 주변 편의시설 조회 (역지오코딩 사용)
export async function fetchFacilitiesAlongRoute(
    polyline: { lat: number; lng: number }[],
    facilityCategory?: string
): Promise<Facility[]> {
    if (!polyline || polyline.length === 0) return [];

    // 카카오 역지오코딩으로 경로 상의 주소 정보 가져오기
    const { getAddressesFromRoute } = await import('./kakao');
    const addresses = await getAddressesFromRoute(polyline);

    if (addresses.length === 0) {
        console.log('[Facilities] Could not get addresses from route');
        return [];
    }

    console.log(`[Facilities] Route passes through:`, addresses);

    // 각 시군구에서 시설 조회
    const allFacilities: Facility[] = [];
    const facilityTypeList = facilityCategory ? facilityTypes[facilityCategory as keyof typeof facilityTypes] : undefined;

    for (const addr of addresses) {
        try {
            const params: any = {
                siDoNm: addr.sido,
                cggNm: addr.sigungu,
                numOfRows: 50,
            };

            // 특정 시설 유형이 지정된 경우 첫 번째 유형으로 검색
            if (facilityTypeList && facilityTypeList.length > 0) {
                params.faclTyCd = facilityTypeList[0];
            }

            console.log(`[Facilities] Searching in ${addr.sido} ${addr.sigungu}...`);
            const facilities = await fetchFacilities(params);
            allFacilities.push(...facilities);
        } catch (error) {
            console.error(`Error fetching facilities for ${addr.sigungu}:`, error);
        }
    }

    // 경로 근처(500m 이내)의 시설만 필터링
    const nearbyFacilities = allFacilities.filter(facility => {
        return polyline.some(point => {
            const distance = Math.sqrt(
                Math.pow((point.lat - facility.lat) * 111000, 2) +
                Math.pow((point.lng - facility.lng) * 88000, 2)
            );
            return distance < 500;
        });
    });

    // 중복 제거
    const uniqueFacilities = nearbyFacilities.filter((facility, index, self) =>
        index === self.findIndex(f => f.id === facility.id)
    );

    console.log(`[Facilities] Found ${uniqueFacilities.length} nearby facilities along route`);
    return uniqueFacilities;
}

export async function fetchFacilityDetail(wfcltId: string): Promise<{
    amenities: string[];
    name: string;
}> {
    const searchParams = new URLSearchParams({
        serviceKey: process.env.PUBLIC_DATA_API_KEY!,
        wfcltId,
    });

    try {
        const response = await fetch(
            `${BASE_URL}/getFacInfoOpenApiJpEvalInfoList?${searchParams}`
        );
        const xmlText = await response.text();

        const parser = new XMLParser();
        const result = parser.parse(xmlText);

        const data = result.facInfoList?.servList;
        const evalInfo = data?.evalInfo || '';

        return {
            name: data?.faclNm || '',
            amenities: evalInfo.split(',').map((s: string) => s.trim()).filter(Boolean),
        };
    } catch (error) {
        console.error('Error fetching facility detail:', error);
        return { name: '', amenities: [] };
    }
}

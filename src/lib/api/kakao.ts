import { Place } from '../types';

// 주소 정보 인터페이스
export interface AddressInfo {
    address: string;           // 전체 주소
    roadAddress?: string;      // 도로명 주소
    sido: string;              // 시도 (예: 서울특별시)
    sigungu: string;           // 시군구 (예: 강남구)
    dong?: string;             // 동/읍/면
    roadName?: string;         // 도로명
}

// 시도명 정규화 (카카오 API → 공공데이터 API 형식)
const sidoNormalizeMap: Record<string, string> = {
    '서울': '서울특별시',
    '부산': '부산광역시',
    '대구': '대구광역시',
    '인천': '인천광역시',
    '광주': '광주광역시',
    '대전': '대전광역시',
    '울산': '울산광역시',
    '세종': '세종특별자치시',
    '경기': '경기도',
    '강원': '강원특별자치도',
    '충북': '충청북도',
    '충남': '충청남도',
    '전북': '전라북도',
    '전남': '전라남도',
    '경북': '경상북도',
    '경남': '경상남도',
    '제주': '제주특별자치도',
};

function normalizeSido(sido: string): string {
    return sidoNormalizeMap[sido] || sido;
}

// 좌표 → 주소 변환 (역지오코딩)
export async function coordToAddress(lat: number, lng: number): Promise<AddressInfo | null> {
    try {
        const url = `https://dapi.kakao.com/v2/local/geo/coord2address.json?x=${lng}&y=${lat}`;
        console.log(`[Kakao Geocode] Fetching address for: ${lat}, ${lng}`);

        const response = await fetch(url, {
            headers: {
                Authorization: `KakaoAK ${process.env.KAKAO_REST_API_KEY}`,
            },
        });

        if (!response.ok) {
            console.error(`[Kakao Geocode] Error: ${response.status}`);
            return null;
        }

        const data = await response.json();
        const doc = data.documents?.[0];

        if (!doc) {
            console.log(`[Kakao Geocode] No address found for coordinates`);
            return null;
        }

        const address = doc.address;
        const roadAddress = doc.road_address;

        const rawSido = address?.region_1depth_name || '';
        const result: AddressInfo = {
            address: address?.address_name || '',
            roadAddress: roadAddress?.address_name,
            sido: normalizeSido(rawSido),                 // 서울 → 서울특별시
            sigungu: address?.region_2depth_name || '',   // 강남구
            dong: address?.region_3depth_name,            // 역삼동
            roadName: roadAddress?.road_name,             // 테헤란로
        };

        console.log(`[Kakao Geocode] Found address:`, result);
        return result;
    } catch (error) {
        console.error('[Kakao Geocode] Error:', error);
        return null;
    }
}

// 여러 좌표에서 주소 정보 추출 (경로용)
export async function getAddressesFromRoute(
    polyline: { lat: number; lng: number }[]
): Promise<{ sido: string; sigungu: string }[]> {
    if (!polyline || polyline.length === 0) return [];

    // 경로의 시작, 중간, 끝 지점에서 주소 추출
    const samplePoints = [
        polyline[0],
        polyline[Math.floor(polyline.length / 4)],
        polyline[Math.floor(polyline.length / 2)],
        polyline[Math.floor(polyline.length * 3 / 4)],
        polyline[polyline.length - 1]
    ];

    const uniqueAddresses = new Map<string, { sido: string; sigungu: string }>();

    for (const point of samplePoints) {
        const addressInfo = await coordToAddress(point.lat, point.lng);
        if (addressInfo && addressInfo.sido && addressInfo.sigungu) {
            const key = `${addressInfo.sido}-${addressInfo.sigungu}`;
            if (!uniqueAddresses.has(key)) {
                uniqueAddresses.set(key, {
                    sido: addressInfo.sido,
                    sigungu: addressInfo.sigungu
                });
            }
        }
    }

    return Array.from(uniqueAddresses.values());
}

export async function searchPlaces(
    query: string,
    options?: { x?: number; y?: number; radius?: number }
): Promise<Place[]> {
    const params = new URLSearchParams({ query });

    if (options?.x) params.append('x', String(options.x));
    if (options?.y) params.append('y', String(options.y));
    if (options?.radius) params.append('radius', String(options.radius));

    console.log(`[Kakao API] Searching places: ${query}`, options);
    try {
        const url = `https://dapi.kakao.com/v2/local/search/keyword.json?${params}`;
        console.log(`[Kakao API] URL: ${url}`);

        const response = await fetch(
            url,
            {
                headers: {
                    Authorization: `KakaoAK ${process.env.KAKAO_REST_API_KEY}`,
                },
            }
        );

        if (!response.ok) {
            console.error(`[Kakao API] Error: ${response.status} ${response.statusText}`);
            const errorText = await response.text();
            console.error(`[Kakao API] Error Body:`, errorText);
            return [];
        }

        const data = await response.json();
        console.log(`[Kakao API] Found ${data.documents?.length || 0} places`);

        return (data.documents || []).map((doc: any) => ({
            id: doc.id,
            name: doc.place_name,
            address: doc.road_address_name || doc.address_name,
            lat: parseFloat(doc.y),
            lng: parseFloat(doc.x),
            category: doc.category_name,
        }));
    } catch (error) {
        console.error('Error searching places:', error);
        return [];
    }
}

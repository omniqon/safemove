'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

import { KakaoMap } from '@/components/map/KakaoMap';
import { SearchBar } from '@/components/home/SearchBar';
import { QuickAccessCards } from '@/components/home/QuickAccessCards';
import { NearbyFacilitiesSheet } from '@/components/home/NearbyFacilitiesSheet';
import { UserTypeSelector } from '@/components/home/UserTypeSelector';
import { AIChatFAB } from '@/components/home/AIChatFAB';
import { ChatInterface } from '@/components/ai/ChatInterface';
import { BottomNav } from '@/components/layout/BottomNav';
import { RouteInfoOverlay } from '@/components/route/RouteInfoOverlay';
import { RouteDetailSheet } from '@/components/route/RouteDetailSheet';
import { RoadviewModal } from '@/components/route/RoadviewModal';
import { useGeolocation } from '@/hooks/useGeolocation';
import { Facility } from '@/lib/types';
import { LocateFixed, Compass, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RouteStep {
  index: number;
  description: string;
  distance: number;
  direction?: string;
  turnType?: number;
  lat?: number;
  lng?: number;
  hasWarning?: boolean;
  warningType?: 'stairs' | 'slope' | 'narrow' | 'construction';
  warningMessage?: string;
}

interface AccessibilityFacility {
  lat: number;
  lng: number;
  name: string;
  type: 'elevator' | 'ramp' | 'toilet' | 'rest' | 'accessible';
}

interface RouteInfo {
  totalDistance: number;
  totalTime: number;
  steps: RouteStep[];
  polyline?: { lat: number; lng: number }[];
  accessibilityScore?: number;
  warnings?: string[];
  start?: { lat: number; lng: number; name: string };
  end?: { lat: number; lng: number; name: string };
  accessibilityFacilities?: AccessibilityFacility[];
}

// 편의시설 필터링을 위한 faclTyCd 매핑 (시설유형 기반)
const facilityTypeFilterMap: Record<string, string[]> = {
  // 병원/의료
  hospital: [
    '격리병원', '병원·치과병원·한방병원·정신병원·요양병원', '보건소',
    '의원·치과의원·한의원·조산소·산후조리원', '종합병원', '안마시술소'
  ],
  // 공중화장실
  toilet: ['공중화장실'],
  // 주차장
  parking: ['주차장'],
  // 휴게/편의
  cafe: [
    '휴게소', '휴게음식점·제과점', '휴게음식점·제과점 등', 
    '일반음식점', '수퍼마켓·일용품 등의 소매점', '대형마트', '도매시정·소매시장'
  ],
  // 공공시설
  public: [
    '국가 또는 지자체 청사', '국민건강보험공단 및 지사', '국민연금공단 및 지사',
    '근로복지공단 및 지사', '우체국', '전신전화국', '파출소, 지구대',
    '한국장애인고용공단 및 지사', '지역자치센터'
  ],
  // 교육
  education: [
    '고등학교', '대학교', '전문대학', '도서관', '공공도서관', '유치원',
    '어린이집', '중학교', '초등학교', '특수학교', '지역아동센터',
    '교육원(연수원등)·직업훈련소·학원(자동차학원, 무도학원 제외) 등'
  ],
  // 복지
  welfare: [
    '경로당', '노인복지시설', '아동복지시설', '장애인복지시설', '이외 사회복지시설'
  ],
  // 문화/레저
  culture: [
    '공연장', '관람장', '동식물원', '전시장', '체육관', '수영장', '목욕장',
    '운동장(육상·구기·볼링·수영·스케이트·롤러스케이트·승마·사격·궁도·골프)과 부수되는 건축물'
  ],
  // 공원
  park: ['도시공원', '자연공원'],
  // 금융
  finance: ['금융업소 등 일반업무시설'],
};

export default function HomePage() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [userType, setUserType] = useState('wheelchair');
  const [userName, setUserName] = useState('');
  const [isUserTypeDialogOpen, setIsUserTypeDialogOpen] = useState(false);
  const [mapData, setMapData] = useState<any>(null);
  const [allFacilities, setAllFacilities] = useState<Facility[]>([]); // 전체 시설 (원본)
  const [facilities, setFacilities] = useState<Facility[]>([]); // 필터링된 시설
  const [isLoadingFacilities, setIsLoadingFacilities] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { location, error: locationError, isLoading: isLocationLoading, requestLocation } = useGeolocation();
  const [isLocating, setIsLocating] = useState(false);
  
  // Route State
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [isRouteOverlayVisible, setIsRouteOverlayVisible] = useState(false);
  const [isRouteDetailOpen, setIsRouteDetailOpen] = useState(false);
  const [isRoadviewOpen, setIsRoadviewOpen] = useState(false);
  const [roadviewPosition, setRoadviewPosition] = useState<{ lat: number; lng: number } | null>(null);

  // Load user preferences
  useEffect(() => {
    const savedType = localStorage.getItem('safemove_userType');
    const savedName = localStorage.getItem('safemove_userName');
    if (savedType) setUserType(savedType);
    if (savedName) setUserName(savedName);
  }, []);

  // Save user type
  const handleUserTypeChange = (type: string) => {
    setUserType(type);
    localStorage.setItem('safemove_userType', type);
    toast.success('이동 유형이 변경되었어요');
  };

  // Fetch nearby facilities (현재 위치 좌표 기반)
  const fetchNearbyFacilities = useCallback(async () => {
    if (!location) return;
    
    setIsLoadingFacilities(true);
    try {
      // 현재 위치 좌표 기반으로 시설 조회 (역지오코딩 사용)
      const params = new URLSearchParams({
        lat: String(location.lat),
        lng: String(location.lng),
      });

      console.log(`[Facilities] Fetching near: ${location.lat}, ${location.lng}`);
      const response = await fetch(`/api/facilities?${params}`);
      const data = await response.json();
      
      if (data.facilities) {
        // 중복 ID 제거 (React key 충돌 방지)
        const uniqueFacilities = data.facilities.filter(
          (facility: Facility, index: number, self: Facility[]) =>
            index === self.findIndex((f) => f.id === facility.id)
        );
        setAllFacilities(uniqueFacilities); // 원본 저장
        setFacilities(uniqueFacilities);     // 표시용
        setSelectedCategory(null);           // 필터 초기화
        if (uniqueFacilities.length > 0) {
          toast.success(`내 주변 ${uniqueFacilities.length}개의 편의시설을 찾았어요 ♿`);
        } else {
          toast.info('주변에 등록된 편의시설이 없어요');
        }
      }
    } catch (error) {
      console.error('Failed to fetch facilities:', error);
      toast.error('시설 정보를 불러오지 못했어요');
    } finally {
      setIsLoadingFacilities(false);
    }
  }, [location]);

  // Initial load - 처음 위치를 얻었을 때만 한 번 호출
  const [initialLoadDone, setInitialLoadDone] = useState(false);
  
  useEffect(() => {
    if (location && !initialLoadDone) {
      setInitialLoadDone(true);
      console.log('[Page] User location acquired:', location);
      
      // KakaoMap의 center prop이 자동으로 처리하므로 move_to_user 호출 불필요
      // 주변 시설 조회만 수행
      fetchNearbyFacilities();
      
      toast.success('현재 위치를 찾았어요! 📍', {
        description: '주변 편의시설을 확인해보세요'
      });
    }
  }, [location, initialLoadDone, fetchNearbyFacilities]);

  // 카테고리 선택 시 현재 시설에서 필터링 (faclTyCd 기반)
  const handleCategorySelect = (category: string) => {
    // 같은 카테고리 다시 클릭하면 필터 해제
    if (selectedCategory === category) {
      setSelectedCategory(null);
      setFacilities(allFacilities);
      toast.info('전체 시설을 표시해요');
      return;
    }

    setSelectedCategory(category);
    
    // faclTyCd (시설유형) 기반으로 필터링
    const allowedTypes = facilityTypeFilterMap[category] || [];
    const filtered = allFacilities.filter(facility => {
      const faclType = facility.type || '';
      // 정확히 일치하거나 포함 관계 확인
      return allowedTypes.some(allowedType => 
        faclType === allowedType || 
        faclType.includes(allowedType) || 
        allowedType.includes(faclType)
      );
    });

    setFacilities(filtered);
    
    if (filtered.length > 0) {
      toast.success(`${getCategoryLabel(category)} ${filtered.length}개를 찾았어요`);
    } else {
      toast.info(`주변에 ${getCategoryLabel(category)}이(가) 없어요`);
    }
  };

  // 카테고리 라벨 가져오기
  const getCategoryLabel = (category: string): string => {
    const labels: Record<string, string> = {
      hospital: '병원/의원',
      toilet: '공중화장실',
      parking: '주차장',
      public: '공공시설',
      welfare: '복지시설',
      cafe: '휴게/편의시설',
      education: '교육시설',
      park: '공원',
      culture: '문화시설',
      finance: '금융시설',
    };
    return labels[category] || category;
  };

  const handleSearch = async (query: string) => {
    console.log('Searching:', query);
  };

  const handleSearchResultSelect = (result: any) => {
    setMapData({
      action: 'show_place',
      data: result
    });
    toast.success(`${result.name} 위치를 표시했어요`);
  };

  const handleFacilitySelect = (facility: Facility) => {
    setMapData({
      action: 'show_place',
      data: {
        lat: facility.lat,
        lng: facility.lng,
        name: facility.name
      }
    });
  };

  const handleNavigateToFacility = (facility: Facility) => {
    if (!location) {
      toast.error('현재 위치를 확인할 수 없어요');
      return;
    }
    
    // AI 채팅을 열고 길안내 요청
    setIsChatOpen(true);
    // 채팅으로 메시지 전달할 수 있는 콜백을 넣을 수 있음
    toast.info(`${facility.name}까지 길안내를 시작해요`);
  };

  // 경로 데이터를 RouteInfo 형식으로 변환하는 헬퍼 함수
  const formatRouteData = useCallback((data: any): RouteInfo => {
    // 접근성 시설 정보 추출
    const accessibilityFacilities: AccessibilityFacility[] = [];
    
    // 경로 내 directions에서 접근성 시설 추출
    (data.directions || []).forEach((d: any) => {
      if (d.description?.includes('엘리베이터') || d.turnType === 212) {
        accessibilityFacilities.push({
          lat: d.lat,
          lng: d.lng,
          name: '엘리베이터',
          type: 'elevator'
        });
      }
      if (d.description?.includes('경사로')) {
        accessibilityFacilities.push({
          lat: d.lat,
          lng: d.lng,
          name: '경사로',
          type: 'ramp'
        });
      }
    });
    
    // 경로 주변 시설에서 접근성 시설 추가 (경로 polyline 주변 500m 이내)
    if (data.polyline && facilities.length > 0) {
      const polylinePoints = data.polyline.map((p: number[]) => ({ lat: p[0], lng: p[1] }));
      
      facilities.forEach(facility => {
        // 경로 상의 모든 점과의 거리 확인 (간소화)
        const isNearRoute = polylinePoints.some((point: { lat: number; lng: number }) => {
          const distance = Math.sqrt(
            Math.pow((point.lat - facility.lat) * 111000, 2) +
            Math.pow((point.lng - facility.lng) * 88000, 2)
          );
          return distance < 500; // 500m 이내
        });
        
        if (isNearRoute) {
          // 시설 타입에 따라 분류
          const amenities = facility.amenities?.join(' ') || '';
          if (amenities.includes('승강기') || amenities.includes('엘리베이터')) {
            accessibilityFacilities.push({
              lat: facility.lat,
              lng: facility.lng,
              name: `${facility.name} 엘리베이터`,
              type: 'elevator'
            });
          }
          if (amenities.includes('장애인화장실') || amenities.includes('장애인 화장실')) {
            accessibilityFacilities.push({
              lat: facility.lat,
              lng: facility.lng,
              name: `${facility.name} 장애인화장실`,
              type: 'toilet'
            });
          }
          if (amenities.includes('경사로') || amenities.includes('높이차이 제거')) {
            accessibilityFacilities.push({
              lat: facility.lat,
              lng: facility.lng,
              name: `${facility.name} 경사로`,
              type: 'ramp'
            });
          }
        }
      });
    }
    
    // 중복 제거 (위치 기반)
    const uniqueFacilities = accessibilityFacilities.filter((f, index, self) =>
      index === self.findIndex(t => 
        Math.abs(t.lat - f.lat) < 0.0001 && Math.abs(t.lng - f.lng) < 0.0001 && t.type === f.type
      )
    );

    // directions 배열에서 steps 생성
    const directions = data.directions || [];
    console.log(`[formatRouteData] Converting ${directions.length} directions to steps`);
    
    const steps = directions.map((d: any, i: number) => {
      // lat/lng가 있으면 사용, 없으면 coordinates에서 추출
      const lat = d.lat ?? d.coordinates?.[0];
      const lng = d.lng ?? d.coordinates?.[1];
      
      // 경고 상태 결정
      const hasStairs = d.description?.includes('계단') || d.turnType === 125;
      const hasConstruction = d.description?.includes('공사');
      const hasSlope = d.description?.includes('경사') && d.description?.includes('급');
      const hasNarrow = d.description?.includes('좁은');
      
      return {
        index: i,
        description: d.description || `${i + 1}번째 경로`,
        distance: d.distance || 0,
        turnType: d.turnType,
        lat,
        lng,
        hasWarning: hasStairs || hasConstruction || hasSlope || hasNarrow,
        warningType: hasStairs ? 'stairs' : 
                     hasConstruction ? 'construction' : 
                     hasSlope ? 'slope' :
                     hasNarrow ? 'narrow' : undefined,
        warningMessage: hasStairs ? '⚠️ 이 구간에 계단이 있어요' :
                        hasConstruction ? '🚧 공사 구간이에요' :
                        hasSlope ? '📐 급경사 구간이에요' :
                        hasNarrow ? '⚡ 좁은 구간이에요' : undefined,
        // 추가 정보
        nearPoiName: d.nearPoiName,
        facilityType: d.facilityType,
      };
    });
    
    console.log(`[formatRouteData] Generated ${steps.length} steps`);

    return {
      totalDistance: data.totalDistance || 0,
      totalTime: data.totalTime || 0,
      steps,
      polyline: data.polyline?.map((p: number[]) => ({ lat: p[0], lng: p[1] })),
      accessibilityScore: data.accessibilityScore,
      warnings: data.warnings,
      start: data.start || (location ? { lat: location.lat, lng: location.lng, name: '내 위치' } : undefined),
      end: data.end || { lat: data.polyline?.[data.polyline.length - 1]?.[0], lng: data.polyline?.[data.polyline.length - 1]?.[1], name: '목적지' },
      accessibilityFacilities: uniqueFacilities
    };
  }, [facilities, location]);

  const handleMapAction = async (action: string, data: any) => {
    setMapData({ action, data });
    
    // 경로 정보가 있으면 오버레이 표시
    if (action === 'show_route' && data) {
      const routeData = formatRouteData(data);
      
      setRouteInfo(routeData);
      setIsRouteOverlayVisible(true);
      
      // 경로 표시 시 지도를 잘 볼 수 있도록 알림
      toast.success('경로가 지도에 표시되었어요! 🗺️', {
        description: '주변 편의시설을 확인하는 중...',
        action: {
          label: '지도 보기',
          onClick: () => setIsChatOpen(false)
        }
      });

      // 경로 주변 편의시설 조회
      if (data.polyline && data.polyline.length > 0) {
        try {
          const polylineFormatted = data.polyline.map((p: number[]) => ({ lat: p[0], lng: p[1] }));
          const response = await fetch('/api/facilities', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ polyline: polylineFormatted }),
          });
          
          if (response.ok) {
            const result = await response.json();
            if (result.facilities && result.facilities.length > 0) {
              // 중복 제거 후 기존 시설에 추가
              const newFacilities = result.facilities.filter(
                (f: Facility) => !facilities.some(existing => existing.id === f.id)
              );
              if (newFacilities.length > 0) {
                setFacilities(prev => [...prev, ...newFacilities]);
                toast.success(`경로 주변 편의시설 ${newFacilities.length}곳을 찾았어요! ♿`);
              }
            }
          }
        } catch (error) {
          console.error('Failed to fetch facilities along route:', error);
        }
      }
    }
  };

  // 챗봇에서 세부 경로 보기 요청 시
  const handleShowRouteDetailFromChat = (routeData: any) => {
    if (routeData) {
      const formattedRouteData = formatRouteData(routeData);
      setRouteInfo(formattedRouteData);
      
      // 지도에도 경로 표시
      setMapData({ action: 'show_route', data: routeData });
    }
    
    setIsChatOpen(false);
    setIsRouteDetailOpen(true);
  };

  // 챗봇 패널 최소화
  const handleMinimizeChat = () => {
    setIsChatOpen(false);
  };

  const handleShowRouteDetail = () => {
    // RouteInfoOverlay를 먼저 닫고 RouteDetailSheet를 열기
    setIsRouteOverlayVisible(false);
    // 약간의 딜레이 후 RouteDetailSheet 열기 (애니메이션 충돌 방지)
    setTimeout(() => {
      setIsRouteDetailOpen(true);
    }, 100);
  };

  const handleCloseRouteOverlay = () => {
    setIsRouteOverlayVisible(false);
  };

  const handleShowRoadview = (lat: number, lng: number) => {
    setRoadviewPosition({ lat, lng });
    setIsRoadviewOpen(true);
  };

  const handleRouteStepSelect = (step: RouteStep) => {
    if (step.lat && step.lng) {
      setMapData({
        action: 'show_place',
        data: { lat: step.lat, lng: step.lng, name: step.description }
      });
    }
  };

  const handleRoutePointClick = (point: { lat: number; lng: number; description?: string }) => {
    // 로드뷰 열기
    setRoadviewPosition({ lat: point.lat, lng: point.lng });
    setIsRoadviewOpen(true);
  };

  const handleCurrentLocation = async () => {
    setIsLocating(true);
    toast.loading('현재 위치를 찾고 있어요...', { id: 'location' });
    
    try {
      // 위치 새로 요청
      requestLocation();
      
      // 잠시 대기 후 위치 확인
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (location) {
        setMapData({
          action: 'move_to_user',
          data: {
            lat: location.lat,
            lng: location.lng
          }
        });
        toast.success('현재 위치로 이동했어요', { id: 'location' });
      } else {
        toast.error('위치를 찾을 수 없어요. 위치 권한을 확인해주세요.', { id: 'location' });
      }
    } catch (error) {
      toast.error('위치를 가져오는데 실패했어요', { id: 'location' });
    } finally {
      setIsLocating(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-background relative overflow-hidden">
      {/* Map Container */}
      <div className="flex-1 relative">
        <KakaoMap
          center={location || { lat: 37.5665, lng: 126.978 }}
          mapAction={mapData}
          facilities={facilities}
          routeInfo={routeInfo ? {
            polyline: routeInfo.polyline || [],
            steps: routeInfo.steps.map(s => ({
              lat: s.lat || 0,
              lng: s.lng || 0,
              description: s.description,
              hasWarning: s.hasWarning,
              warningType: s.warningType
            })),
            start: routeInfo.start,
            end: routeInfo.end,
            accessibilityFacilities: routeInfo.accessibilityFacilities
          } : null}
          onMarkerClick={handleFacilitySelect}
          onRoutePointClick={handleRoutePointClick}
        />

        {/* Top Overlay - Search & Controls */}
        <div className="absolute top-0 inset-x-0 z-30">
          {/* Search Bar */}
          <div className="pt-safe">
            <div className="px-4 pt-4">
              <SearchBar
                onSearch={handleSearch}
                onResultSelect={handleSearchResultSelect}
                currentLocation={location}
              />
            </div>
          </div>

          {/* User Type & Quick Access */}
          <div className="flex items-center gap-3 px-4 mt-3">
            <QuickAccessCards onCategorySelect={handleCategorySelect} />
          </div>

          {/* Category Filters */}
          <div className="mt-3 px-4 gap-3">
            <UserTypeSelector
              currentType={userType}
              userName={userName}
              isOpen={isUserTypeDialogOpen}
              onOpenChange={setIsUserTypeDialogOpen}
              onSelect={handleUserTypeChange}
            />

          </div>
        </div>

        {/* Map Controls */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20 flex flex-col gap-2">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Button
              variant="secondary"
              size="icon"
              className={`w-11 h-11 rounded-xl bg-white shadow-soft border border-border transition-all ${
                isLocating ? 'animate-pulse ring-2 ring-primary/30' : ''
              }`}
              onClick={handleCurrentLocation}
              disabled={isLocating}
            >
              {isLocating ? (
                <Loader2 className="w-5 h-5 text-primary animate-spin" />
              ) : (
                <LocateFixed className="w-5 h-5 text-primary" />
              )}
            </Button>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Button
              variant="secondary"
              size="icon"
              className="w-11 h-11 rounded-xl bg-white shadow-soft border border-border"
            >
              <Compass className="w-5 h-5 text-muted-foreground" />
            </Button>
          </motion.div>
        </div>

        {/* Nearby Facilities Sheet */}
        <NearbyFacilitiesSheet
          facilities={facilities}
          isLoading={isLoadingFacilities}
          onFacilitySelect={handleFacilitySelect}
          onNavigate={handleNavigateToFacility}
        />

        {/* Route Info Overlay */}
        <AnimatePresence>
          {isRouteOverlayVisible && routeInfo && (
            <RouteInfoOverlay
              routeInfo={routeInfo}
              isVisible={isRouteOverlayVisible}
              onShowDetail={handleShowRouteDetail}
              onShowRoadview={handleShowRoadview}
              onClose={handleCloseRouteOverlay}
            />
          )}
        </AnimatePresence>

        {/* AI Chat FAB */}
        <AIChatFAB
          isOpen={isChatOpen}
          onToggle={() => setIsChatOpen(!isChatOpen)}
        />
      </div>

      {/* Expandable Chat Panel */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute inset-x-0 bottom-0 h-[75vh] bg-white rounded-t-3xl shadow-soft-lg z-50 flex flex-col overflow-hidden"
          >
            {/* Handle */}
            <motion.div 
              className="flex justify-center py-3 shrink-0 cursor-pointer hover:bg-muted/30 transition-colors" 
              onClick={() => setIsChatOpen(false)}
              whileHover={{ backgroundColor: 'rgba(0,0,0,0.03)' }}
            >
              <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
            </motion.div>

            {/* Chat Header */}
            <div className="px-5 pb-3 border-b border-border shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-orange-400 flex items-center justify-center text-white text-xl">
                  🤖
                </div>
                <div>
                  <h2 className="font-bold text-foreground">세이프버디</h2>
                  <p className="text-xs text-muted-foreground">AI 동행 도우미</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-hidden">
              <ChatInterface
                userType={userType}
                userName={userName}
                onMapAction={handleMapAction}
                onShowRouteDetail={handleShowRouteDetailFromChat}
                onMinimize={handleMinimizeChat}
                compact
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation */}
      <BottomNav />

      {/* Route Detail Sheet */}
      <AnimatePresence>
        {isRouteDetailOpen && (
          <RouteDetailSheet
            routeInfo={routeInfo}
            isOpen={isRouteDetailOpen}
            onClose={() => setIsRouteDetailOpen(false)}
            onStepSelect={handleRouteStepSelect}
            onShowRoadview={handleShowRoadview}
            userType={userType}
          />
        )}
      </AnimatePresence>

      {/* Roadview Modal */}
      <RoadviewModal
        isOpen={isRoadviewOpen}
        onClose={() => setIsRoadviewOpen(false)}
        position={roadviewPosition}
        routePoints={routeInfo?.polyline}
        title={routeInfo ? `${routeInfo.start?.name || '출발'} → ${routeInfo.end?.name || '도착'}` : '로드뷰'}
      />
    </div>
  );
}

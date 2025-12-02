'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { Map, MapMarker, Polyline, CustomOverlayMap } from 'react-kakao-maps-sdk';
import { Facility } from '@/lib/types';
import { Report, findReportsAlongRoute, reportTypeInfo } from '@/lib/data/reports';

interface MapAction {
  action: string;
  data: any;
}

interface RoutePoint {
  lat: number;
  lng: number;
  type?: 'start' | 'end' | 'waypoint' | 'warning';
  description?: string;
  warningType?: string;
}

interface AccessibilityFacility {
  lat: number;
  lng: number;
  name: string;
  type: 'elevator' | 'ramp' | 'toilet' | 'rest' | 'accessible';
}

interface RouteInfo {
  polyline: { lat: number; lng: number }[];
  steps: {
    lat: number;
    lng: number;
    description: string;
    hasWarning?: boolean;
    warningType?: string;
  }[];
  start?: { lat: number; lng: number; name: string };
  end?: { lat: number; lng: number; name: string };
  accessibilityFacilities?: AccessibilityFacility[];
  reports?: Report[];
}

interface KakaoMapProps {
  center: { lat: number; lng: number };
  mapAction?: MapAction | null;
  facilities?: Facility[];
  routeInfo?: RouteInfo | null;
  onCenterChange?: (center: { lat: number; lng: number }) => void;
  onMarkerClick?: (facility: Facility) => void;
  onRoutePointClick?: (point: { lat: number; lng: number; description?: string }) => void;
  followUser?: boolean;
}

// faclTyCd (시설유형) 기반 카테고리 매핑
const FACILITY_TYPE_MAP: Record<string, { icon: string; color: string; label: string; category: string }> = {
  // 🏥 병원/의료시설 (빨강)
  '격리병원': { icon: '🏥', color: '#EF4444', label: '병원', category: 'hospital' },
  '병원·치과병원·한방병원·정신병원·요양병원': { icon: '🏥', color: '#EF4444', label: '병원', category: 'hospital' },
  '보건소': { icon: '🏥', color: '#EF4444', label: '보건소', category: 'hospital' },
  '의원·치과의원·한의원·조산소·산후조리원': { icon: '🏥', color: '#EF4444', label: '의원', category: 'hospital' },
  '종합병원': { icon: '🏥', color: '#EF4444', label: '종합병원', category: 'hospital' },
  '안마시술소': { icon: '🏥', color: '#EF4444', label: '안마시술소', category: 'hospital' },
  
  // 🏛️ 공공시설 (슬레이트)
  '국가 또는 지자체 청사': { icon: '🏛️', color: '#64748B', label: '청사', category: 'public' },
  '국민건강보험공단 및 지사': { icon: '🏛️', color: '#64748B', label: '건강보험공단', category: 'public' },
  '국민연금공단 및 지사': { icon: '🏛️', color: '#64748B', label: '연금공단', category: 'public' },
  '근로복지공단 및 지사': { icon: '🏛️', color: '#64748B', label: '근로복지공단', category: 'public' },
  '우체국': { icon: '🏛️', color: '#64748B', label: '우체국', category: 'public' },
  '전신전화국': { icon: '🏛️', color: '#64748B', label: '전화국', category: 'public' },
  '파출소, 지구대': { icon: '🏛️', color: '#64748B', label: '파출소', category: 'public' },
  '한국장애인고용공단 및 지사': { icon: '🏛️', color: '#64748B', label: '장애인고용공단', category: 'public' },
  '지역자치센터': { icon: '🏛️', color: '#64748B', label: '주민센터', category: 'public' },
  
  // 🏫 교육시설 (하늘색)
  '고등학교': { icon: '🏫', color: '#0EA5E9', label: '고등학교', category: 'education' },
  '대학교': { icon: '🏫', color: '#0EA5E9', label: '대학교', category: 'education' },
  '전문대학': { icon: '🏫', color: '#0EA5E9', label: '전문대학', category: 'education' },
  '도서관': { icon: '📚', color: '#0EA5E9', label: '도서관', category: 'education' },
  '공공도서관': { icon: '📚', color: '#0EA5E9', label: '도서관', category: 'education' },
  '유치원': { icon: '💒', color: '#0EA5E9', label: '유치원', category: 'education' },
  '어린이집': { icon: '👶', color: '#0EA5E9', label: '어린이집', category: 'education' },
  '중학교': { icon: '🏫', color: '#0EA5E9', label: '중학교', category: 'education' },
  '초등학교': { icon: '🏫', color: '#0EA5E9', label: '초등학교', category: 'education' },
  '특수학교': { icon: '🏫', color: '#0EA5E9', label: '특수학교', category: 'education' },
  '교육원(연수원등)·직업훈련소·학원(자동차학원, 무도학원 제외) 등': { icon: '🏫', color: '#0EA5E9', label: '학원', category: 'education' },
  '지역아동센터': { icon: '👶', color: '#0EA5E9', label: '아동센터', category: 'education' },
  '운전학원': { icon: '🚗', color: '#0EA5E9', label: '운전학원', category: 'education' },
  
  // 🤝 복지시설 (핑크)
  '경로당': { icon: '🤝', color: '#EC4899', label: '경로당', category: 'welfare' },
  '노인복지시설': { icon: '🤝', color: '#EC4899', label: '노인복지시설', category: 'welfare' },
  '아동복지시설': { icon: '🤝', color: '#EC4899', label: '아동복지시설', category: 'welfare' },
  '장애인복지시설': { icon: '♿', color: '#EC4899', label: '장애인복지시설', category: 'welfare' },
  '이외 사회복지시설': { icon: '🤝', color: '#EC4899', label: '사회복지시설', category: 'welfare' },
  
  // ☕ 휴게/편의시설 (오렌지)
  '휴게소': { icon: '☕', color: '#F97316', label: '휴게소', category: 'cafe' },
  '휴게음식점·제과점': { icon: '☕', color: '#F97316', label: '휴게음식점', category: 'cafe' },
  '휴게음식점·제과점 등': { icon: '☕', color: '#F97316', label: '휴게음식점', category: 'cafe' },
  '일반음식점': { icon: '🍽️', color: '#F97316', label: '음식점', category: 'cafe' },
  '수퍼마켓·일용품 등의 소매점': { icon: '🏪', color: '#F97316', label: '편의점', category: 'cafe' },
  '대형마트': { icon: '🛒', color: '#F97316', label: '대형마트', category: 'cafe' },
  '도매시정·소매시장': { icon: '🛒', color: '#F97316', label: '시장', category: 'cafe' },
  
  // 🚻 공중화장실 (보라)
  '공중화장실': { icon: '🚻', color: '#8B5CF6', label: '공중화장실', category: 'toilet' },
  
  // 🅿️ 주차장 (파랑)
  '주차장': { icon: '🅿️', color: '#3B82F6', label: '주차장', category: 'parking' },
  
  // 🏦 금융시설 (청록)
  '금융업소 등 일반업무시설': { icon: '🏦', color: '#059669', label: '금융시설', category: 'finance' },
  
  // 🌳 공원 (초록)
  '도시공원': { icon: '🌳', color: '#22C55E', label: '공원', category: 'park' },
  '자연공원': { icon: '🌲', color: '#22C55E', label: '자연공원', category: 'park' },
  
  // 🎭 문화/레저시설 (인디고)
  '공연장': { icon: '🎭', color: '#6366F1', label: '공연장', category: 'culture' },
  '관람장': { icon: '🎭', color: '#6366F1', label: '관람장', category: 'culture' },
  '동식물원': { icon: '🦁', color: '#6366F1', label: '동식물원', category: 'culture' },
  '전시장': { icon: '🖼️', color: '#6366F1', label: '전시장', category: 'culture' },
  '체육관': { icon: '🏋️', color: '#6366F1', label: '체육관', category: 'culture' },
  '수영장': { icon: '🏊', color: '#6366F1', label: '수영장', category: 'culture' },
  '운동장(육상·구기·볼링·수영·스케이트·롤러스케이트·승마·사격·궁도·골프)과 부수되는 건축물': { icon: '⚽', color: '#6366F1', label: '운동장', category: 'culture' },
  '야외음악당·야외극장·어린이회관': { icon: '🎵', color: '#6366F1', label: '야외공연장', category: 'culture' },
  '목욕장': { icon: '🛁', color: '#6366F1', label: '목욕장', category: 'culture' },
  '방송국': { icon: '📺', color: '#6366F1', label: '방송국', category: 'culture' },
  
  // 🏨 숙박시설 (앰버)
  '관광숙박시설': { icon: '🏨', color: '#F59E0B', label: '숙박시설', category: 'accommodation' },
  '생활숙박시설': { icon: '🏨', color: '#F59E0B', label: '숙박시설', category: 'accommodation' },
  '일반숙박시설': { icon: '🏨', color: '#F59E0B', label: '숙박시설', category: 'accommodation' },
  '기숙사': { icon: '🏨', color: '#F59E0B', label: '기숙사', category: 'accommodation' },
  
  // 🏠 주거시설 (그레이)
  '아파트': { icon: '🏢', color: '#9CA3AF', label: '아파트', category: 'residential' },
  '연립주택': { icon: '🏠', color: '#9CA3AF', label: '연립주택', category: 'residential' },
  '다세대주택': { icon: '🏠', color: '#9CA3AF', label: '다세대주택', category: 'residential' },
  '아파트 부대복리시설': { icon: '🏢', color: '#9CA3AF', label: '아파트시설', category: 'residential' },
  
  // ⛪ 종교시설 (퍼플)
  '종교집회장': { icon: '⛪', color: '#A855F7', label: '종교시설', category: 'religion' },
  '봉안당(종교시설에 해당하는 것은 제외)': { icon: '🏛️', color: '#A855F7', label: '봉안당', category: 'religion' },
  
  // 기타시설 (그레이)
  '공장': { icon: '🏭', color: '#6B7280', label: '공장', category: 'etc' },
  '교도소·구치소': { icon: '🏢', color: '#6B7280', label: '교정시설', category: 'etc' },
  '대피소': { icon: '🏠', color: '#6B7280', label: '대피소', category: 'etc' },
  '장례식장': { icon: '🏛️', color: '#6B7280', label: '장례식장', category: 'etc' },
  '화장시설': { icon: '🏛️', color: '#6B7280', label: '화장시설', category: 'etc' },
  '집회장': { icon: '🏛️', color: '#6B7280', label: '집회장', category: 'etc' },
  '이용원·미용원': { icon: '💇', color: '#6B7280', label: '미용실', category: 'etc' },
  '생활권수련시설': { icon: '🏕️', color: '#6B7280', label: '수련시설', category: 'etc' },
  '자연권수련시설': { icon: '🏕️', color: '#6B7280', label: '수련시설', category: 'etc' },
};

// 시설의 주요 편의시설 타입 감지 및 마커 스타일 결정
function detectFacilityType(facility: Facility): { icon: string; color: string; label: string; category: string } {
  const faclTyCd = facility.type || '';
  
  // 1. faclTyCd로 정확히 매칭
  if (FACILITY_TYPE_MAP[faclTyCd]) {
    return FACILITY_TYPE_MAP[faclTyCd];
  }
  
  // 2. 부분 매칭 시도 (faclTyCd에 포함된 키워드로 검색)
  for (const [key, value] of Object.entries(FACILITY_TYPE_MAP)) {
    if (faclTyCd.includes(key) || key.includes(faclTyCd)) {
      return value;
    }
  }
  
  // 3. 시설명에서 키워드 검색 (fallback)
  const name = facility.name || '';
  if (name.includes('병원') || name.includes('의원')) {
    return { icon: '🏥', color: '#EF4444', label: '병원', category: 'hospital' };
  }
  if (name.includes('학교') || name.includes('대학')) {
    return { icon: '🏫', color: '#0EA5E9', label: '교육시설', category: 'education' };
  }
  if (name.includes('주민센터') || name.includes('구청') || name.includes('동사무소')) {
    return { icon: '🏛️', color: '#64748B', label: '공공시설', category: 'public' };
  }
  if (name.includes('복지') || name.includes('경로당')) {
    return { icon: '🤝', color: '#EC4899', label: '복지시설', category: 'welfare' };
  }
  
  // 4. 기본값
  return { icon: '♿', color: '#64748B', label: '편의시설', category: 'etc' };
}

// 커스텀 마커 오버레이 컴포넌트
function FacilityMarker({ 
  facility, 
  isSelected, 
  onClick 
}: { 
  facility: Facility; 
  isSelected: boolean;
  onClick: () => void;
}) {
  const { icon, color, label } = detectFacilityType(facility);
  
  return (
    <CustomOverlayMap
      position={{ lat: facility.lat, lng: facility.lng }}
      yAnchor={1.4}
      zIndex={isSelected ? 100 : 10}
    >
      <div 
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        className={`cursor-pointer transition-all duration-200 ${isSelected ? 'scale-125' : 'hover:scale-110'}`}
        style={{ zIndex: isSelected ? 100 : 10 }}
      >
        {/* 마커 본체 */}
        <div 
          className="relative flex flex-col items-center"
          style={{ filter: isSelected ? 'drop-shadow(0 6px 12px rgba(0,0,0,0.35))' : 'drop-shadow(0 3px 6px rgba(0,0,0,0.25))' }}
        >
          {/* 원형 마커 */}
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center text-xl border-[3px] border-white shadow-md"
            style={{ backgroundColor: color }}
          >
            <span role="img" aria-label={label}>{icon}</span>
          </div>
          {/* 삼각형 꼬리 */}
          <div 
            className="w-0 h-0 -mt-[2px]"
            style={{ 
              borderLeft: '8px solid transparent',
              borderRight: '8px solid transparent',
              borderTop: `12px solid ${color}`,
            }}
          />
        </div>
        
        {/* 선택 시 정보 팝업 */}
        {isSelected && (
          <div className="absolute left-1/2 -translate-x-1/2 mt-2 bg-white px-3 py-2 rounded-xl shadow-xl text-xs font-medium min-w-[140px] max-w-[200px] border border-gray-100">
            <div className="flex items-center gap-2 mb-1">
              <span 
                className="w-5 h-5 rounded-full flex items-center justify-center text-sm"
                style={{ backgroundColor: color }}
              >
                {icon}
              </span>
              <span className="text-gray-500 text-[11px]">{label}</span>
            </div>
            <p className="font-bold text-gray-900 truncate">{facility.name}</p>
            {facility.amenities && facility.amenities.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1.5">
                {facility.amenities.slice(0, 3).map((amenity, idx) => (
                  <span key={idx} className="bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded text-[10px]">
                    {amenity}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </CustomOverlayMap>
  );
}

// 경로 상의 주의 지점 마커
function RouteWarningMarker({
  position,
  description,
  warningType,
  onClick
}: {
  position: { lat: number; lng: number };
  description: string;
  warningType?: string;
  onClick: () => void;
}) {
  const getWarningIcon = () => {
    switch (warningType) {
      case 'stairs': return '🚫';
      case 'slope': return '⚠️';
      case 'narrow': return '⚡';
      case 'construction': return '🚧';
      default: return '⚠️';
    }
  };

  return (
    <CustomOverlayMap position={position} yAnchor={1.5}>
      <div 
        onClick={onClick}
        className="cursor-pointer transition-transform hover:scale-110"
      >
        <div className="relative">
          <div 
            className="w-8 h-8 rounded-full bg-yellow-400 border-2 border-white shadow-lg flex items-center justify-center text-sm"
            style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}
          >
            {getWarningIcon()}
          </div>
          <div className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-0 h-0 border-l-4 border-r-4 border-t-6 border-l-transparent border-r-transparent border-t-yellow-400" />
        </div>
      </div>
    </CustomOverlayMap>
  );
}

// 제보 마커
function ReportMarker({
  report,
  onClick
}: {
  report: Report;
  onClick: () => void;
}) {
  const info = reportTypeInfo[report.type];
  const severityColors = {
    high: { bg: '#EF4444', border: '#DC2626' },
    medium: { bg: '#F97316', border: '#EA580C' },
    low: { bg: '#FBBF24', border: '#D97706' }
  };
  const colors = severityColors[report.severity];

  return (
    <CustomOverlayMap 
      position={{ lat: report.lat, lng: report.lng }} 
      yAnchor={1.3}
    >
      <div 
        onClick={onClick}
        className="cursor-pointer transition-all hover:scale-110 group"
      >
        <div className="relative flex flex-col items-center">
          {/* 마커 본체 */}
          <div 
            className={`w-9 h-9 rounded-full border-2 shadow-lg flex items-center justify-center text-base animate-pulse`}
            style={{ 
              backgroundColor: colors.bg, 
              borderColor: 'white',
              filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.3))'
            }}
          >
            {info.icon}
          </div>
          {/* 포인터 */}
          <div 
            className="w-0 h-0 border-l-4 border-r-4 border-t-6 border-l-transparent border-r-transparent"
            style={{ borderTopColor: colors.bg }}
          />
          {/* 호버 시 라벨 표시 */}
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
            <div className="bg-white px-3 py-1.5 rounded-lg shadow-lg text-xs font-medium whitespace-nowrap border border-gray-200 max-w-[200px]">
              <div className="flex items-center gap-1.5">
                <span>{info.icon}</span>
                <span className="font-semibold" style={{ color: colors.bg }}>{info.label}</span>
              </div>
              <p className="text-gray-600 mt-0.5 truncate">{report.title}</p>
            </div>
          </div>
        </div>
      </div>
    </CustomOverlayMap>
  );
}

// 접근성 시설 마커 (엘리베이터, 경사로, 화장실, 휴식공간)
function AccessibilityMarker({
  facility,
  onClick
}: {
  facility: AccessibilityFacility;
  onClick: () => void;
}) {
  const getMarkerStyle = () => {
    switch (facility.type) {
      case 'elevator':
        return { bg: 'bg-indigo-500', icon: '🛗', label: '엘리베이터' };
      case 'ramp':
        return { bg: 'bg-emerald-500', icon: '♿', label: '경사로' };
      case 'toilet':
        return { bg: 'bg-blue-500', icon: '🚻', label: '장애인화장실' };
      case 'rest':
        return { bg: 'bg-amber-500', icon: '☕', label: '휴식공간' };
      case 'accessible':
        return { bg: 'bg-teal-500', icon: '✓', label: '편의시설' };
      default:
        return { bg: 'bg-gray-500', icon: '📍', label: '시설' };
    }
  };

  const style = getMarkerStyle();

  return (
    <CustomOverlayMap position={{ lat: facility.lat, lng: facility.lng }} yAnchor={1.3}>
      <div 
        onClick={onClick}
        className="cursor-pointer transition-all hover:scale-110 group"
      >
        <div className="relative flex flex-col items-center">
          {/* 마커 본체 */}
          <div 
            className={`w-8 h-8 rounded-full ${style.bg} border-2 border-white shadow-lg flex items-center justify-center text-sm`}
            style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.25))' }}
          >
            {style.icon}
          </div>
          {/* 포인터 */}
          <div 
            className={`w-0 h-0 border-l-4 border-r-4 border-t-6 border-l-transparent border-r-transparent`}
            style={{ borderTopColor: style.bg === 'bg-indigo-500' ? '#6366F1' : 
                                     style.bg === 'bg-emerald-500' ? '#10B981' :
                                     style.bg === 'bg-blue-500' ? '#3B82F6' :
                                     style.bg === 'bg-amber-500' ? '#F59E0B' :
                                     style.bg === 'bg-teal-500' ? '#14B8A6' : '#64748B' }}
          />
          {/* 호버 시 라벨 표시 */}
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="bg-white px-2 py-1 rounded-lg shadow-lg text-xs font-medium whitespace-nowrap">
              {facility.name || style.label}
            </div>
          </div>
        </div>
      </div>
    </CustomOverlayMap>
  );
}

// 출발/도착 마커
function RouteEndpointMarker({
  position,
  type,
  name,
  onClick
}: {
  position: { lat: number; lng: number };
  type: 'start' | 'end';
  name: string;
  onClick: () => void;
}) {
  const isStart = type === 'start';
  const bgColor = isStart ? 'bg-green-500' : 'bg-primary';
  const emoji = isStart ? '🚶' : '🎯';

  return (
    <CustomOverlayMap position={position} yAnchor={1.4}>
      <div 
        onClick={onClick}
        className="cursor-pointer transition-transform hover:scale-110"
      >
        <div className="relative flex flex-col items-center">
          {/* Label */}
          <div className="bg-white px-2 py-1 rounded-lg shadow-lg text-xs font-medium mb-1 max-w-[120px] truncate">
            {name}
          </div>
          {/* Marker */}
          <div 
            className={`w-10 h-10 rounded-full ${bgColor} border-3 border-white shadow-lg flex items-center justify-center text-lg`}
            style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}
          >
            {emoji}
          </div>
          <div 
            className={`w-0 h-0 border-l-4 border-r-4 border-t-8 border-l-transparent border-r-transparent ${
              isStart ? 'border-t-green-500' : 'border-t-primary'
            }`}
          />
        </div>
      </div>
    </CustomOverlayMap>
  );
}

export function KakaoMap({ 
  center, 
  mapAction, 
  facilities = [],
  routeInfo,
  onCenterChange,
  onMarkerClick,
  onRoutePointClick,
  followUser = false
}: KakaoMapProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [markers, setMarkers] = useState<any[]>([]);
  const [routePath, setRoutePath] = useState<{ lat: number; lng: number }[]>([]);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string | null>(null);
  const [mapCenter, setMapCenter] = useState(center);
  const [mapLevel, setMapLevel] = useState(3);
  const [userLocation, setUserLocation] = useState(center);
  const [routeReports, setRouteReports] = useState<Report[]>([]);
  const [hasInitializedLocation, setHasInitializedLocation] = useState(false);
  const mapRef = useRef<kakao.maps.Map>(null);

  // 경로 변경 시 근처 제보 찾기
  useEffect(() => {
    if (routeInfo?.polyline && routeInfo.polyline.length > 0) {
      const reports = findReportsAlongRoute(routeInfo.polyline, 150);
      setRouteReports(reports);
    } else {
      setRouteReports([]);
    }
  }, [routeInfo?.polyline]);

  // SDK 로드
  useEffect(() => {
    if (window.kakao && window.kakao.maps) {
      window.kakao.maps.load(() => {
        setIsLoaded(true);
      });
    } else {
      const interval = setInterval(() => {
        if (window.kakao && window.kakao.maps) {
          window.kakao.maps.load(() => {
            setIsLoaded(true);
            clearInterval(interval);
          });
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, []);

  // 사용자 위치 업데이트
  useEffect(() => {
    // 기본 위치(시청)가 아닌 실제 사용자 위치인지 확인
    const isDefaultLocation = center.lat === 37.5665 && center.lng === 126.978;
    const isValidLocation = center.lat !== 0 && center.lng !== 0;
    
    if (isValidLocation) {
      setUserLocation(center);
      
      // 첫 실제 위치를 받았을 때 지도 중심 이동
      if (!hasInitializedLocation && !isDefaultLocation) {
        console.log('[KakaoMap] Initial user location received:', center);
        setMapCenter(center);
        setHasInitializedLocation(true);
      } else if (followUser) {
        setMapCenter(center);
      }
    }
  }, [center, followUser, hasInitializedLocation]);

  // mapAction 처리
  useEffect(() => {
    if (!mapAction) return;

    if (mapAction.action === 'show_place') {
      setMarkers([{
        position: { lat: mapAction.data.lat, lng: mapAction.data.lng },
        content: mapAction.data.name
      }]);
      setRoutePath([]);
      setMapCenter({ lat: mapAction.data.lat, lng: mapAction.data.lng });
      setMapLevel(3);
    } else if (mapAction.action === 'move_to_user') {
      // 현재 위치로 이동
      const targetLocation = mapAction.data?.lat && mapAction.data?.lng 
        ? { lat: mapAction.data.lat, lng: mapAction.data.lng }
        : userLocation;
      
      console.log('[KakaoMap] Moving to user location:', targetLocation);
      setMapCenter(targetLocation);
      // setUserLocation은 center prop에서 처리하므로 여기서 호출하지 않음
      setMapLevel(3);
      setMarkers([]);
      setRoutePath([]);
    } else if (mapAction.action === 'show_facilities') {
      // data가 배열인지 확인
      if (Array.isArray(mapAction.data)) {
      setMarkers(mapAction.data.map((f: any) => ({
        position: { lat: f.lat, lng: f.lng },
        content: f.name
      })));
      } else {
        console.warn('show_facilities: data is not an array', mapAction.data);
        setMarkers([]);
      }
      setRoutePath([]);
    } else if (mapAction.action === 'show_route') {
      if (mapAction.data.polyline) {
        setRoutePath(mapAction.data.polyline.map((p: number[]) => ({
          lat: p[0],
          lng: p[1]
        })));
        setMarkers([
          { position: { lat: mapAction.data.polyline[0][0], lng: mapAction.data.polyline[0][1] }, content: '출발', type: 'start' },
          { position: { lat: mapAction.data.polyline[mapAction.data.polyline.length - 1][0], lng: mapAction.data.polyline[mapAction.data.polyline.length - 1][1] }, content: '도착', type: 'end' }
        ]);
        const midIdx = Math.floor(mapAction.data.polyline.length / 2);
        setMapCenter({
          lat: mapAction.data.polyline[midIdx][0],
          lng: mapAction.data.polyline[midIdx][1]
        });
        setMapLevel(5);
      }
    }
  }, [mapAction, userLocation]);

  const handleFacilityClick = (facility: Facility) => {
    setSelectedFacilityId(facility.id);
    setMapCenter({ lat: facility.lat, lng: facility.lng });
    onMarkerClick?.(facility);
  };

  if (!isLoaded) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-blue-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <span className="text-3xl">🗺️</span>
          </div>
          <p className="text-muted-foreground font-medium">지도를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <Map
      center={mapCenter}
      style={{ width: "100%", height: "100%" }}
      level={mapLevel}
      ref={mapRef}
      onCenterChanged={(map) => {
        const center = map.getCenter();
        onCenterChange?.({ lat: center.getLat(), lng: center.getLng() });
      }}
    >
      {/* 현재 위치 마커 */}
      <CustomOverlayMap position={userLocation} yAnchor={0.5}>
        <div className="relative">
          {/* 정확도 범위 표시 */}
          <div className="absolute -inset-4 rounded-full bg-blue-500/10 animate-pulse" />
          {/* 마커 본체 */}
          <div className="w-6 h-6 rounded-full bg-blue-500 border-4 border-white shadow-lg relative z-10" />
          {/* 펄스 효과 */}
          <div className="absolute inset-0 w-6 h-6 rounded-full bg-blue-500/50 animate-ping" />
        </div>
      </CustomOverlayMap>

      {/* 시설 마커들 */}
      {facilities.map((facility) => (
        <FacilityMarker
          key={facility.id}
          facility={facility}
          isSelected={selectedFacilityId === facility.id}
          onClick={() => handleFacilityClick(facility)}
        />
      ))}

      {/* 일반 마커들 */}
      {markers.map((marker, index) => (
        <MapMarker
          key={index}
          position={marker.position}
          image={{
            src: marker.type === 'start' 
              ? "https://t1.daumcdn.net/localimg/localimages/07/mapapidoc/markerStar.png"
              : marker.type === 'end'
              ? "https://t1.daumcdn.net/localimg/localimages/07/mapapidoc/marker_red.png"
              : "https://t1.daumcdn.net/localimg/localimages/07/mapapidoc/marker_red.png",
            size: { width: 24, height: 35 },
            options: { offset: { x: 12, y: 35 } }
          }}
        >
          {marker.content && (
            <div className="px-3 py-2 bg-white rounded-lg shadow-lg text-sm font-medium min-w-[80px] text-center">
              {marker.content}
            </div>
          )}
        </MapMarker>
      ))}

      {/* 경로 폴리라인 */}
      {routePath.length > 0 && (
        <>
          {/* Shadow line */}
          <Polyline
            path={[routePath]}
            strokeWeight={10}
            strokeColor={"#1E40AF"}
            strokeOpacity={0.2}
            strokeStyle={"solid"}
          />
          {/* Main line */}
          <Polyline
            path={[routePath]}
            strokeWeight={6}
            strokeColor={"#3B82F6"}
            strokeOpacity={1}
            strokeStyle={"solid"}
          />
          {/* Animated dots on path */}
          <Polyline
            path={[routePath]}
            strokeWeight={4}
            strokeColor={"#60A5FA"}
            strokeOpacity={0.8}
            strokeStyle={"shortdash"}
          />
        </>
      )}

      {/* 경로 정보 마커들 (routeInfo 기반) */}
      {routeInfo && (
        <>
          {/* 출발 마커 */}
          {routeInfo.start && (
            <RouteEndpointMarker
              position={{ lat: routeInfo.start.lat, lng: routeInfo.start.lng }}
              type="start"
              name={routeInfo.start.name}
              onClick={() => onRoutePointClick?.({ 
                lat: routeInfo.start!.lat, 
                lng: routeInfo.start!.lng 
              })}
            />
          )}

          {/* 도착 마커 */}
          {routeInfo.end && (
            <RouteEndpointMarker
              position={{ lat: routeInfo.end.lat, lng: routeInfo.end.lng }}
              type="end"
              name={routeInfo.end.name}
              onClick={() => onRoutePointClick?.({ 
                lat: routeInfo.end!.lat, 
                lng: routeInfo.end!.lng 
              })}
            />
          )}

          {/* 주의 지점 마커들 */}
          {routeInfo.steps?.filter(s => s.hasWarning).map((step, index) => (
            <RouteWarningMarker
              key={`warning-${index}`}
              position={{ lat: step.lat, lng: step.lng }}
              description={step.description}
              warningType={step.warningType}
              onClick={() => onRoutePointClick?.({
                lat: step.lat,
                lng: step.lng,
                description: step.description
              })}
            />
          ))}

          {/* 접근성 시설 마커들 */}
          {routeInfo.accessibilityFacilities?.map((facility, index) => (
            <AccessibilityMarker
              key={`accessibility-${facility.type}-${index}`}
              facility={facility}
              onClick={() => onRoutePointClick?.({
                lat: facility.lat,
                lng: facility.lng,
                description: facility.name
              })}
            />
          ))}

          {/* 제보 마커들 */}
          {routeReports.map((report) => (
            <ReportMarker
              key={`report-${report.id}`}
              report={report}
              onClick={() => onRoutePointClick?.({
                lat: report.lat,
                lng: report.lng,
                description: `${reportTypeInfo[report.type].icon} ${report.title}`
              })}
            />
          ))}
        </>
      )}
    </Map>
  );
}

// 제보(Report) 타입 정의
export interface Report {
  id: string;
  type: 'obstacle' | 'danger' | 'construction' | 'broken' | 'crowded' | 'slippery' | 'blocked';
  category: string;
  title: string;
  description: string;
  lat: number;
  lng: number;
  address: string;
  severity: 'low' | 'medium' | 'high';
  status: 'active' | 'resolved' | 'pending';
  reportedAt: string;
  expiresAt?: string;
  reporterType?: 'wheelchair' | 'stroller' | 'elderly' | 'visual' | 'general';
  upvotes: number;
  imageUrl?: string;
}

// 제보 타입별 정보
export const reportTypeInfo: Record<Report['type'], { icon: string; label: string; color: string }> = {
  obstacle: { icon: '🚧', label: '장애물', color: '#F59E0B' },
  danger: { icon: '⚠️', label: '위험구간', color: '#EF4444' },
  construction: { icon: '🔧', label: '공사중', color: '#F97316' },
  broken: { icon: '💔', label: '시설고장', color: '#DC2626' },
  crowded: { icon: '👥', label: '혼잡', color: '#8B5CF6' },
  slippery: { icon: '💧', label: '미끄러움', color: '#3B82F6' },
  blocked: { icon: '🚫', label: '통행불가', color: '#991B1B' },
};

// Mockup 제보 데이터 (서울 주요 지역)
export const mockReports: Report[] = [
  // 강남역 주변
  {
    id: 'report-001',
    type: 'obstacle',
    category: '보도블록 파손',
    title: '보도블록 파손으로 휠체어 통행 어려움',
    description: '강남역 10번 출구 앞 보도블록이 심하게 파손되어 휠체어, 유모차 통행에 주의가 필요합니다.',
    lat: 37.4979,
    lng: 127.0276,
    address: '서울 강남구 강남대로 396',
    severity: 'high',
    status: 'active',
    reportedAt: '2024-12-01T09:30:00',
    reporterType: 'wheelchair',
    upvotes: 12,
  },
  {
    id: 'report-002',
    type: 'broken',
    category: '엘리베이터 고장',
    title: '강남역 11번 출구 엘리베이터 점검중',
    description: '강남역 11번 출구 엘리베이터가 점검 중입니다. 8번 출구 엘리베이터를 이용해주세요.',
    lat: 37.4981,
    lng: 127.0282,
    address: '서울 강남구 역삼동 강남역 11번출구',
    severity: 'high',
    status: 'active',
    reportedAt: '2024-12-02T14:00:00',
    expiresAt: '2024-12-05T18:00:00',
    reporterType: 'wheelchair',
    upvotes: 25,
  },
  {
    id: 'report-003',
    type: 'construction',
    category: '도로공사',
    title: '인도 공사로 우회 필요',
    description: '강남역 사거리 부근 인도 공사 중입니다. 임시 보행로가 좁아 휠체어/유모차 이용 시 주의하세요.',
    lat: 37.4975,
    lng: 127.0280,
    address: '서울 강남구 강남대로 지하 396',
    severity: 'medium',
    status: 'active',
    reportedAt: '2024-11-28T10:00:00',
    expiresAt: '2024-12-15T18:00:00',
    upvotes: 8,
  },
  
  // 서울역 주변
  {
    id: 'report-004',
    type: 'danger',
    category: '급경사',
    title: '서울역 북쪽 출구 급경사로 주의',
    description: '서울역 북쪽 방향 출구 경사로가 가파릅니다. 휠체어 이용 시 보조자와 함께 이동하세요.',
    lat: 37.5563,
    lng: 126.9723,
    address: '서울 용산구 한강대로 405',
    severity: 'medium',
    status: 'active',
    reportedAt: '2024-11-25T16:20:00',
    reporterType: 'wheelchair',
    upvotes: 15,
  },
  {
    id: 'report-005',
    type: 'slippery',
    category: '미끄러운 바닥',
    title: '서울역 광장 비 오면 미끄러움',
    description: '서울역 광장 대리석 바닥이 비 오는 날 매우 미끄럽습니다. 어르신, 시각장애인 분들 특히 주의하세요.',
    lat: 37.5547,
    lng: 126.9707,
    address: '서울 용산구 서울역광장',
    severity: 'medium',
    status: 'active',
    reportedAt: '2024-11-30T08:00:00',
    reporterType: 'elderly',
    upvotes: 20,
  },

  // 시청 주변
  {
    id: 'report-006',
    type: 'blocked',
    category: '통행불가',
    title: '시청역 5번 출구 경사로 사용 불가',
    description: '시청역 5번 출구 휠체어 경사로가 물건으로 막혀있어 통행이 불가합니다.',
    lat: 37.5659,
    lng: 126.9771,
    address: '서울 중구 세종대로 지하 110',
    severity: 'high',
    status: 'active',
    reportedAt: '2024-12-02T11:30:00',
    reporterType: 'wheelchair',
    upvotes: 18,
  },
  {
    id: 'report-007',
    type: 'crowded',
    category: '혼잡구간',
    title: '시청광장 행사로 혼잡',
    description: '시청광장에서 행사가 진행 중입니다. 유모차, 휠체어 이동 시 우회를 권장합니다.',
    lat: 37.5662,
    lng: 126.9779,
    address: '서울 중구 세종대로 110 서울광장',
    severity: 'low',
    status: 'active',
    reportedAt: '2024-12-02T09:00:00',
    expiresAt: '2024-12-02T21:00:00',
    upvotes: 5,
  },

  // 홍대입구역 주변
  {
    id: 'report-008',
    type: 'obstacle',
    category: '불법주차',
    title: '홍대입구 9번 출구 불법 주차 자전거',
    description: '홍대입구역 9번 출구 앞에 자전거가 많이 주차되어 있어 휠체어/유모차 통행이 어렵습니다.',
    lat: 37.5571,
    lng: 126.9236,
    address: '서울 마포구 양화로 160',
    severity: 'medium',
    status: 'active',
    reportedAt: '2024-12-01T15:45:00',
    reporterType: 'stroller',
    upvotes: 9,
  },
  {
    id: 'report-009',
    type: 'danger',
    category: '단차',
    title: '홍대 걷고싶은거리 단차 주의',
    description: '홍대 걷고싶은거리 일부 구간에 5cm 이상 단차가 있습니다. 휠체어 이용 시 주의하세요.',
    lat: 37.5560,
    lng: 126.9240,
    address: '서울 마포구 어울마당로',
    severity: 'medium',
    status: 'active',
    reportedAt: '2024-11-29T13:00:00',
    reporterType: 'wheelchair',
    upvotes: 11,
  },

  // 명동 주변
  {
    id: 'report-010',
    type: 'crowded',
    category: '혼잡구간',
    title: '명동 메인거리 주말 혼잡',
    description: '주말 명동 메인거리가 매우 혼잡합니다. 유모차, 휠체어 이동 시 오전 시간대를 추천합니다.',
    lat: 37.5636,
    lng: 126.9845,
    address: '서울 중구 명동길',
    severity: 'low',
    status: 'active',
    reportedAt: '2024-12-01T14:00:00',
    upvotes: 7,
  },
  
  // 여의도 주변
  {
    id: 'report-011',
    type: 'construction',
    category: '보수공사',
    title: '여의도역 5번 출구 보수공사',
    description: '여의도역 5번 출구 근처 보도 보수공사 진행 중. 6번 출구 이용을 권장합니다.',
    lat: 37.5219,
    lng: 126.9245,
    address: '서울 영등포구 의사당대로 지하 1',
    severity: 'medium',
    status: 'active',
    reportedAt: '2024-11-27T09:00:00',
    expiresAt: '2024-12-10T18:00:00',
    upvotes: 14,
  },
  {
    id: 'report-012',
    type: 'broken',
    category: '점자블록 파손',
    title: '여의도 한강공원 점자블록 일부 파손',
    description: '여의도 한강공원 진입로 점자블록이 일부 파손되어 있습니다. 시각장애인 분들 주의하세요.',
    lat: 37.5283,
    lng: 126.9340,
    address: '서울 영등포구 여의동로 330',
    severity: 'medium',
    status: 'active',
    reportedAt: '2024-11-20T11:30:00',
    reporterType: 'visual',
    upvotes: 6,
  },
];

// 경로 근처의 제보 찾기 (500m 이내)
export function findNearbyReports(
  lat: number, 
  lng: number, 
  radiusMeters: number = 500
): Report[] {
  return mockReports.filter(report => {
    if (report.status !== 'active') return false;
    
    // 간단한 거리 계산 (하버사인 공식 간소화)
    const distance = Math.sqrt(
      Math.pow((report.lat - lat) * 111000, 2) +
      Math.pow((report.lng - lng) * 88000, 2)
    );
    
    return distance <= radiusMeters;
  });
}

// 경로 전체에서 제보 찾기
export function findReportsAlongRoute(
  polyline: { lat: number; lng: number }[],
  radiusMeters: number = 100
): Report[] {
  const foundReports = new Set<string>();
  const results: Report[] = [];
  
  // 경로 상의 모든 점에서 근처 제보 확인 (매 5번째 점만 확인해서 성능 최적화)
  for (let i = 0; i < polyline.length; i += 5) {
    const point = polyline[i];
    const nearbyReports = findNearbyReports(point.lat, point.lng, radiusMeters);
    
    nearbyReports.forEach(report => {
      if (!foundReports.has(report.id)) {
        foundReports.add(report.id);
        results.push(report);
      }
    });
  }
  
  return results;
}

// 제보 심각도에 따른 메시지 생성
export function getReportWarningMessage(report: Report, userType: string): string {
  const baseMessage = `${reportTypeInfo[report.type].icon} ${report.title}`;
  
  let additionalAdvice = '';
  
  switch (report.type) {
    case 'broken':
      if (report.category.includes('엘리베이터') && userType === 'wheelchair') {
        additionalAdvice = '다른 출구의 엘리베이터를 이용해주세요.';
      }
      break;
    case 'obstacle':
    case 'blocked':
      if (userType === 'wheelchair' || userType === 'stroller') {
        additionalAdvice = '우회 경로를 이용하는 것을 권장합니다.';
      }
      break;
    case 'slippery':
      if (userType === 'elderly') {
        additionalAdvice = '미끄럼 방지 신발을 착용하시고 천천히 이동하세요.';
      }
      break;
    case 'danger':
      if (report.category.includes('급경사') && userType === 'wheelchair') {
        additionalAdvice = '보조자와 함께 이동하시거나 우회하세요.';
      }
      break;
  }
  
  return additionalAdvice ? `${baseMessage}\n💡 ${additionalAdvice}` : baseMessage;
}



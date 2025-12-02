export const tools = [
  {
    name: "search_places",
    description: "카카오 API로 장소를 검색합니다. 목적지나 주변 시설을 찾을 때 사용합니다. 검색어에 '근처', '가까운' 등이 있으면 사용자 현재 위치 기준으로 검색합니다.",
    input_schema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "검색할 장소명 또는 키워드 (예: '강남역 근처 병원', '서울역')"
        },
        x: { type: "number", description: "중심 경도 (선택)" },
        y: { type: "number", description: "중심 위도 (선택)" }
      },
      required: ["query"]
    }
  },
  {
    name: "get_nearby_facilities",
    description: "주변의 장애인 편의시설(엘리베이터, 경사로, 장애인화장실 등이 있는 시설)을 조회합니다. 교통약자가 이용하기 편한 시설을 찾을 때 사용합니다.",
    input_schema: {
      type: "object",
      properties: {
        siDoNm: { 
          type: "string", 
          description: "시도명 (예: 서울특별시, 부산광역시, 경기도). 사용자 위치를 모를 경우 '서울특별시'를 기본값으로 사용" 
        },
        cggNm: { 
          type: "string", 
          description: "시군구명 (예: 강남구, 종로구). 선택사항" 
        },
        faclTyCd: { 
          type: "string", 
          description: "시설유형 (예: 종합병원, 지하철역, 공공기관, 대학교). 선택사항" 
        }
      },
      required: ["siDoNm"]
    }
  },
  {
    name: "get_facility_detail",
    description: "특정 시설의 상세 편의시설 정보(엘리베이터, 경사로, 장애인화장실, 점자블록 등)를 조회합니다. 시설의 접근성을 상세히 확인할 때 사용합니다.",
    input_schema: {
      type: "object",
      properties: {
        facilityId: { 
          type: "string", 
          description: "시설 ID (wfcltId). get_nearby_facilities 결과에서 얻을 수 있음" 
        }
      },
      required: ["facilityId"]
    }
  },
  {
    name: "get_walking_route",
    description: "출발지에서 도착지까지 보행자 경로를 검색합니다. 경로에는 거리, 예상 소요시간, 상세 안내가 포함됩니다.",
    input_schema: {
      type: "object",
      properties: {
        startLat: { type: "number", description: "출발지 위도" },
        startLng: { type: "number", description: "출발지 경도" },
        startName: { type: "string", description: "출발지 이름 (예: 현재 위치, 강남역)" },
        endLat: { type: "number", description: "도착지 위도" },
        endLng: { type: "number", description: "도착지 경도" },
        endName: { type: "string", description: "도착지 이름" }
      },
      required: ["startLat", "startLng", "endLat", "endLng"]
    }
  },
  {
    name: "analyze_route_accessibility",
    description: "경로의 접근성을 분석하여 사용자 유형(휠체어, 유모차, 어르신, 시각장애인)에 맞는 평가를 제공합니다. 계단, 경사로, 엘리베이터 유무 등을 분석합니다.",
    input_schema: {
      type: "object",
      properties: {
        route: {
          type: "object",
          description: "경로 정보 (get_walking_route 결과)"
        },
        nearbyFacilities: {
          type: "array",
          description: "경로 주변 편의시설 목록 (선택, get_nearby_facilities 결과)"
        },
        userType: {
          type: "string",
          enum: ["wheelchair", "stroller", "elderly", "visual"],
          description: "사용자 장애 유형: wheelchair(휠체어), stroller(유모차), elderly(어르신), visual(시각장애인)"
        }
      },
      required: ["route", "userType"]
    }
  },
  {
    name: "show_on_map",
    description: "지도에 장소, 경로, 또는 시설을 표시합니다. 사용자에게 시각적으로 위치를 안내할 때 반드시 사용하세요.",
    input_schema: {
      type: "object",
      properties: {
        action: {
          type: "string",
          enum: ["show_place", "show_route", "show_facilities"],
          description: "show_place: 단일 장소 표시, show_route: 경로 표시, show_facilities: 여러 시설 표시"
        },
        data: {
          type: "object",
          description: "표시할 데이터. show_place: {lat, lng, name}, show_route: {polyline, totalDistance, totalTime, start, end}, show_facilities: [{lat, lng, name, type}]"
        }
      },
      required: ["action", "data"]
    }
  },
  {
    name: "get_weather",
    description: "현재 위치의 날씨 정보를 조회합니다. 비, 눈, 강풍 등 교통약자의 이동에 영향을 줄 수 있는 날씨를 확인합니다.",
    input_schema: {
      type: "object",
      properties: {
        lat: { type: "number", description: "위도" },
        lng: { type: "number", description: "경도" }
      },
      required: ["lat", "lng"]
    }
  },
  {
    name: "get_safety_tips",
    description: "교통약자 유형과 상황에 맞는 안전 팁을 제공합니다.",
    input_schema: {
      type: "object",
      properties: {
        userType: {
          type: "string",
          enum: ["wheelchair", "stroller", "elderly", "visual"],
          description: "사용자 유형"
        },
        situation: {
          type: "string",
          enum: ["rain", "snow", "night", "crowded", "stairs", "elevator_broken"],
          description: "상황 유형"
        }
      },
      required: ["userType"]
    }
  }
];

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/Claude_AI-Sonnet_4.5-8B5CF6?style=for-the-badge&logo=anthropic" alt="Claude AI" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
</p>

<h1 align="center">🦽 SafeMove</h1>

<p align="center">
  <strong>AI 기반 교통약자 맞춤형 이동 지원 서비스</strong><br/>
  <em>휠체어 사용자, 유모차 이용자, 어르신, 시각장애인을 위한 안전한 길 안내</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="License" />
  <img src="https://img.shields.io/badge/PRs-welcome-brightgreen" alt="PRs Welcome" />
</p>

---

## 📖 목차

- [프로젝트 소개](#-프로젝트-소개)
- [주요 기능](#-주요-기능)
- [기술 스택](#-기술-스택)
- [프로젝트 구조](#-프로젝트-구조)
- [AI 프로세스 상세](#-ai-프로세스-상세)
- [외부 API 및 데이터셋](#-외부-api-및-데이터셋)
- [설치 및 실행](#-설치-및-실행)
- [환경 변수 설정](#-환경-변수-설정)
- [라이선스](#-라이선스)

---

## 🌟 프로젝트 소개

**SafeMove**는 교통약자(휠체어 사용자, 유모차 이용자, 어르신, 시각장애인)가 안전하고 편리하게 이동할 수 있도록 돕는 **AI 기반 맞춤형 길 안내 서비스**입니다.

기존 지도 서비스는 최단 거리만 안내하지만, SafeMove는 **사용자의 이동 특성을 고려**하여:

- 🚫 계단이 없는 경로
- 🛗 엘리베이터/경사로가 있는 경로
- ♿ 휠체어 접근 가능한 시설 정보
- ⚠️ 공사 구간, 위험 요소 사전 경고

를 제공하는 **"진짜 이동 가능한 길"**을 안내합니다.

### 핵심 가치

> **"모든 사람이 두려움 없이 어디든 갈 수 있는 세상"**

---

## ✨ 주요 기능

### 1. 🤖 AI 동행 도우미 "세이프버디"

<table>
  <tr>
    <td width="60%">
      <ul>
        <li>Claude AI 기반 대화형 길 안내</li>
        <li>사용자 유형별 맞춤 응답</li>
        <li>자연스러운 대화로 목적지 검색</li>
        <li>음성 입력 지원</li>
        <li>경로의 접근성 분석 및 위험 요소 경고</li>
      </ul>
    </td>
    <td width="40%" align="center">
      <strong>예시 대화</strong><br/>
      <code>사용자: 강남역 가고 싶어</code><br/>
      <code>세이프버디: 강남역까지 약 800m예요! 🚇<br/>계단 없이 갈 수 있고, 8번 출구에<br/>엘리베이터가 있어요. 😊</code>
    </td>
  </tr>
</table>

### 2. 🗺️ 접근성 중심 지도

- **카카오맵** 기반 인터랙티브 지도
- 시설 유형별 컬러 코딩된 마커
- 경로 상 주의 구간 시각적 표시
- 로드뷰 연동으로 실제 거리 미리보기

### 3. 📍 주변 편의시설 탐색

- 현재 위치 기반 편의시설 자동 탐색
- 카테고리별 필터링 (병원, 화장실, 주차장, 복지시설 등)
- 시설별 장애인 편의시설 상세 정보

### 4. 🚨 시설 제보 시스템

- 시설 고장/공사/위험 구간 실시간 제보
- 다른 사용자의 제보 경로에 반영
- 커뮤니티 기반 정보 업데이트

---

## 🛠 기술 스택

### Frontend
| 기술 | 버전 | 용도 |
|------|------|------|
| **Next.js** | 16.0.6 | React 프레임워크, App Router |
| **React** | 19.2.0 | UI 라이브러리 |
| **TypeScript** | 5.x | 타입 안정성 |
| **Tailwind CSS** | 4.x | 스타일링 |
| **Framer Motion** | 12.x | 애니메이션 |
| **react-kakao-maps-sdk** | 1.2.0 | 카카오맵 React 바인딩 |

### AI & Backend
| 기술 | 용도 |
|------|------|
| **Anthropic Claude API** | AI 대화 및 의사결정 |
| **Next.js API Routes** | 서버리스 API 엔드포인트 |

### External APIs
| API | 제공처 | 용도 |
|-----|--------|------|
| 장애인편의시설 API | 공공데이터포털 | 편의시설 정보 |
| 보행자 경로 API | TMap | 도보 경로 계산 |
| 로컬/지오코딩 API | Kakao Developers | 장소 검색, 주소 변환 |

---

## 📁 프로젝트 구조

```
safemove/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API 라우트
│   │   │   ├── chat/          # AI 채팅 API
│   │   │   ├── facilities/    # 편의시설 조회 API
│   │   │   ├── places/        # 장소 검색 API
│   │   │   └── route-search/  # 경로 검색 API
│   │   ├── chat/              # 채팅 페이지
│   │   ├── facility/          # 시설 상세 페이지
│   │   ├── report/            # 제보 페이지
│   │   └── page.tsx           # 메인 홈페이지
│   │
│   ├── components/            # React 컴포넌트
│   │   ├── ai/               # AI 채팅 관련
│   │   │   ├── ChatInterface.tsx    # 채팅 인터페이스
│   │   │   ├── ChatBubble.tsx       # 메시지 버블
│   │   │   ├── AccessibilityReport.tsx  # 접근성 리포트
│   │   │   └── RouteCard.tsx        # 경로 카드
│   │   ├── map/              # 지도 관련
│   │   │   └── KakaoMap.tsx         # 카카오맵 컴포넌트
│   │   ├── home/             # 홈 화면 컴포넌트
│   │   ├── route/            # 경로 안내 컴포넌트
│   │   └── ui/               # 공통 UI 컴포넌트
│   │
│   ├── lib/                  # 유틸리티 & 라이브러리
│   │   ├── ai/              # AI 관련 모듈
│   │   │   ├── agent.ts           # Claude 에이전트
│   │   │   ├── prompts.ts         # 시스템 프롬프트
│   │   │   └── tools.ts           # Tool 정의
│   │   ├── api/             # 외부 API 클라이언트
│   │   │   ├── facilities.ts      # 편의시설 API
│   │   │   ├── kakao.ts           # 카카오 API
│   │   │   ├── tmap.ts            # TMap API
│   │   │   └── weather.ts         # 날씨 API
│   │   ├── data/            # 정적 데이터
│   │   │   └── reports.ts         # 제보 데이터
│   │   └── types.ts         # 타입 정의
│   │
│   └── hooks/               # 커스텀 훅
│       ├── useChat.ts            # 채팅 상태 관리
│       └── useGeolocation.ts     # 위치 정보
│
├── public/                  # 정적 파일
├── package.json
└── README.md
```

---

## 🧠 AI 프로세스 상세

### 아키텍처 개요

```
┌─────────────────────────────────────────────────────────────────┐
│                        사용자 입력                               │
│                    "강남역 가고 싶어"                            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    ChatInterface.tsx                             │
│  • 메시지 상태 관리                                              │
│  • 사용자 위치 정보 주입                                         │
│  • UI 렌더링                                                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      /api/chat (Route)                          │
│  • 요청 검증                                                    │
│  • 컨텍스트 구성                                                │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     agent.ts (Claude AI)                        │
│                                                                 │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐        │
│  │ System     │    │   Claude    │    │   Tool      │        │
│  │ Prompt     │───▶│  Sonnet 4.5 │───▶│   Use       │        │
│  │ (맞춤 설정) │    │             │    │   Loop      │        │
│  └─────────────┘    └─────────────┘    └─────────────┘        │
│                                               │                │
│                                               ▼                │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │                    Tool Execution                        │ │
│  │  • search_places      → 카카오 장소 검색                  │ │
│  │  • get_walking_route  → TMap 보행 경로                   │ │
│  │  • get_nearby_facilities → 공공데이터 편의시설           │ │
│  │  • analyze_accessibility → 접근성 분석                   │ │
│  │  • show_on_map        → 지도 표시 명령                   │ │
│  │  • get_weather        → 날씨 정보                        │ │
│  │  • get_safety_tips    → 안전 팁                          │ │
│  └──────────────────────────────────────────────────────────┘ │
│                              │                                 │
│                              ▼                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │              최종 응답 + 지도 액션 생성                    │ │
│  └──────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        응답 렌더링                               │
│  • 채팅 메시지 표시                                             │
│  • 경로 카드 렌더링                                             │
│  • 접근성 리포트 표시                                           │
│  • 지도에 경로/마커 표시                                        │
└─────────────────────────────────────────────────────────────────┘
```

### 1. 시스템 프롬프트 (`prompts.ts`)

Claude AI에게 "세이프버디"라는 페르소나와 행동 지침을 부여합니다:

```typescript
// 주요 구성요소
- 사용자 정보: 이름, 이동 유형(휠체어/유모차/어르신/시각장애인), 현재 위치
- 성격과 말투: 따뜻하고 친근한 반말, 이모지 사용
- 핵심 역할: 경로 안내, 시설 정보, 접근성 분석, 상황 대응
- 접근성 기준: 사용자 유형별 세부 기준 (계단 불가, 경사도 제한 등)
- 응답 가이드라인: 경로 요약, 주의사항, 편의시설 안내 형식
```

**사용자 유형별 접근성 기준 예시:**

| 유형 | 핵심 기준 |
|------|----------|
| 휠체어 | 계단 절대 불가, 경사도 8% 이하, 단차 2cm 이하 |
| 유모차 | 엘리베이터 선호, 넓은 통로 필요 |
| 어르신 | 완만한 경사, 중간 휴식 공간 중요 |
| 시각장애인 | 점자블록, 음향신호기 필수 |

### 2. Tool Use 패턴 (`tools.ts`)

Claude가 외부 시스템과 상호작용하기 위한 도구 정의:

```typescript
const tools = [
  {
    name: "search_places",
    description: "카카오 API로 장소 검색",
    input_schema: {
      query: "검색어",
      x: "중심 경도 (선택)",
      y: "중심 위도 (선택)"
    }
  },
  {
    name: "get_walking_route",
    description: "TMap으로 보행 경로 계산",
    input_schema: {
      startLat, startLng, endLat, endLng, startName, endName
    }
  },
  {
    name: "analyze_route_accessibility",
    description: "경로 접근성 분석",
    input_schema: {
      route: "경로 정보",
      userType: "사용자 유형"
    }
  },
  // ... 총 8개 도구
];
```

### 3. 에이전트 실행 루프 (`agent.ts`)

```typescript
async function chat(messages, context) {
  // 1. Claude API 호출
  let response = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    system: getSystemPrompt(context),
    tools: tools,
    messages: messages,
  });

  // 2. Tool Use 루프 - Claude가 도구 사용을 요청하면 실행
  while (response.stop_reason === 'tool_use') {
    const toolResults = await Promise.all(
      toolUseBlocks.map(async (toolUse) => {
        // 도구 실행 (API 호출 등)
        const result = await executeToolCall(toolUse.name, toolUse.input, context);
        
        // 경로 검색 성공 시 자동으로 지도에 표시
        if (toolUse.name === 'get_walking_route' && result) {
          mapAction = { action: 'show_route', data: result };
          accessibilityReport = analyzeAccessibility(result, context.userType);
        }
        
        return { tool_use_id: toolUse.id, content: JSON.stringify(result) };
      })
    );

    // 3. 도구 결과로 다시 Claude 호출
    response = await anthropic.messages.create({
      // ... 도구 결과 포함
    });
  }

  // 4. 최종 응답 반환
  return {
    role: 'assistant',
    content: response.content,
    mapAction,           // 지도 표시 명령
    accessibilityReport  // 접근성 분석 결과
  };
}
```

### 4. 접근성 분석 알고리즘

```typescript
function analyzeAccessibility(route, facilities, userType) {
  let score = 70; // 기본 점수
  
  // 편의시설 가산점
  const elevators = facilities.filter(f => f.amenities.includes('엘리베이터'));
  score += elevators.length * 5;
  
  // 계단 감점 (사용자 유형별 차등)
  const hasStairs = route.directions.some(d => d.description.includes('계단'));
  if (hasStairs) {
    if (userType === 'wheelchair') score -= 50;      // 휠체어: 치명적
    else if (userType === 'stroller') score -= 30;   // 유모차: 심각
    else score -= 10;                                 // 기타: 주의
  }
  
  return {
    score: Math.max(0, Math.min(100, score)),
    warnings: [...],      // 주의사항 목록
    recommendation: '...' // 추천 메시지
  };
}
```

---

## 📊 외부 API 및 데이터셋

### 1. 장애인편의시설 API (공공데이터포털)

**제공처:** 보건복지부 / 한국장애인개발원

**엔드포인트:**
```
http://apis.data.go.kr/B554287/DisabledPersonConvenientFacility/getDisConvFaclList
```

**주요 파라미터:**
| 파라미터 | 설명 | 예시 |
|---------|------|------|
| `siDoNm` | 시도명 | 서울특별시 |
| `cggNm` | 시군구명 | 강남구 |
| `faclTyCd` | 시설유형 | 종합병원, 대학교 |
| `roadNm` | 도로명 | 테헤란로 |

**응답 데이터:**
```xml
<facInfoList>
  <servList>
    <wfcltId>시설ID</wfcltId>
    <faclNm>시설명</faclNm>
    <faclLat>위도</faclLat>
    <faclLng>경도</faclLng>
    <lcMnad>주소</lcMnad>
    <faclTyCd>시설유형</faclTyCd>
    <salStaNm>영업상태</salStaNm>
  </servList>
</facInfoList>
```

**시설유형 분류 (60종 이상):**

| 카테고리 | 시설유형 코드 예시 |
|---------|------------------|
| 🏥 의료 | 종합병원, 병원, 의원, 보건소 |
| 🏛️ 공공 | 국가/지자체 청사, 우체국, 주민센터 |
| 🏫 교육 | 대학교, 고등학교, 도서관, 유치원 |
| 🤝 복지 | 장애인복지시설, 노인복지시설, 경로당 |
| 🚻 편의 | 공중화장실, 휴게소, 주차장 |
| 🌳 문화 | 공연장, 전시장, 도시공원, 체육관 |

**Rate Limiting 처리:**
```typescript
// 캐싱 (30분 TTL)
const facilitiesCache = new Map();
const CACHE_TTL = 30 * 60 * 1000;

// 최소 API 호출 간격 (2초)
const MIN_API_INTERVAL = 2000;

// 429 에러 시 재시도 (최대 1회, 5초 대기)
if (response.status === 429) {
  await sleep(5000);
  return fetchFacilities(params); // 재시도
}
```

---

### 2. TMap 보행자 경로 API

**제공처:** SK 오픈API

**엔드포인트:**
```
POST https://apis.openapi.sk.com/tmap/routes/pedestrian?version=1
```

**요청 예시:**
```json
{
  "startX": 126.9780,
  "startY": 37.5665,
  "endX": 127.0276,
  "endY": 37.4979,
  "startName": "현재 위치",
  "endName": "강남역",
  "reqCoordType": "WGS84GEO",
  "resCoordType": "WGS84GEO"
}
```

**응답 데이터 활용:**
```typescript
interface RouteResult {
  totalDistance: number;     // 총 거리 (m)
  totalTime: number;         // 예상 시간 (초)
  polyline: [number, number][];  // 경로 좌표
  directions: Direction[];   // 상세 안내
}

interface Direction {
  description: string;       // "횡단보도를 건너 직진"
  distance: number;          // 구간 거리
  turnType: number;          // 방향 전환 코드
  lat: number;
  lng: number;
}
```

**turnType 코드 활용 (접근성 분석):**
| 코드 | 의미 | 접근성 영향 |
|-----|------|-----------|
| 125 | 계단 | ⚠️ 휠체어/유모차 불가 |
| 212 | 엘리베이터 | ✅ 접근성 가산점 |
| 211 | 에스컬레이터 | ⚠️ 유모차 주의 |

---

### 3. 카카오 로컬 API

**장소 검색 (Keyword):**
```
GET https://dapi.kakao.com/v2/local/search/keyword.json?query=강남역
```

**역지오코딩 (좌표 → 주소):**
```
GET https://dapi.kakao.com/v2/local/geo/coord2address.json?x=127.0276&y=37.4979
```

**시도명 정규화:**
```typescript
// 카카오 API 응답 → 공공데이터 API 형식
const sidoNormalizeMap = {
  '서울': '서울특별시',
  '경기': '경기도',
  '부산': '부산광역시',
  // ...
};
```

---

### 4. 사용자 제보 데이터 (Mock)

실시간 제보 시스템을 시뮬레이션하는 목업 데이터:

```typescript
interface Report {
  id: string;
  type: 'obstacle' | 'danger' | 'construction' | 'broken' | 'crowded' | 'slippery' | 'blocked';
  title: string;
  description: string;
  lat: number;
  lng: number;
  severity: 'low' | 'medium' | 'high';
  status: 'active' | 'resolved' | 'pending';
  reporterType?: 'wheelchair' | 'stroller' | 'elderly' | 'visual';
  upvotes: number;
}
```

**제보 유형:**
| 유형 | 아이콘 | 설명 |
|-----|-------|------|
| obstacle | 🚧 | 장애물 (불법주차, 보도블록 파손) |
| broken | 💔 | 시설 고장 (엘리베이터 점검) |
| construction | 🔧 | 공사 중 |
| danger | ⚠️ | 위험 구간 (급경사, 단차) |
| slippery | 💧 | 미끄러움 |
| blocked | 🚫 | 통행 불가 |

**경로 반영 알고리즘:**
```typescript
function findReportsAlongRoute(polyline, radiusMeters = 100) {
  // 경로 상 모든 점에서 반경 내 제보 탐색
  for (let i = 0; i < polyline.length; i += 5) {
    const nearbyReports = findNearbyReports(polyline[i], radiusMeters);
    results.push(...nearbyReports);
  }
  return uniqueResults;
}
```

---

## 🚀 설치 및 실행

### 사전 요구사항

- Node.js 18.x 이상
- npm 또는 yarn
- 필수 API 키 (아래 환경 변수 참조)

### 설치

```bash
# 저장소 클론
git clone https://github.com/your-username/safemove.git
cd safemove

# 의존성 설치
npm install
```

### 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000) 접속

### 프로덕션 빌드

```bash
npm run build
npm run start
```

---

## 🔐 환경 변수 설정

프로젝트 루트에 `.env.local` 파일 생성:

```env
# Anthropic Claude API
ANTHROPIC_API_KEY=sk-ant-xxxxx

# 카카오 개발자 API
KAKAO_REST_API_KEY=your-kakao-rest-api-key
NEXT_PUBLIC_KAKAO_JS_KEY=your-kakao-javascript-key

# TMap API
TMAP_APP_KEY=your-tmap-app-key

# 공공데이터포털 API
PUBLIC_DATA_API_KEY=your-public-data-api-key
```

### API 키 발급 방법

| API | 발급처 | URL |
|-----|--------|-----|
| Anthropic | Anthropic Console | https://console.anthropic.com |
| Kakao | Kakao Developers | https://developers.kakao.com |
| TMap | SK Open API | https://openapi.sk.com |
| 공공데이터 | 공공데이터포털 | https://data.go.kr |

---

## 📝 라이선스

이 프로젝트는 MIT 라이선스 하에 배포됩니다. 자세한 내용은 [LICENSE](LICENSE) 파일을 참조하세요.

---

<p align="center">
  <strong>Made with ❤️ for everyone who needs a safer way to move</strong>
</p>

<p align="center">
  <a href="#-safemove">⬆️ 맨 위로</a>
</p>

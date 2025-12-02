import Anthropic from '@anthropic-ai/sdk';
import { tools } from './tools';
import { getSystemPrompt } from './prompts';
import { searchPlaces } from '../api/kakao';
import { fetchFacilities, fetchFacilityDetail } from '../api/facilities';
import { getPedestrianRoute } from '../api/tmap';
import { getWeather, getWeatherAdvice } from '../api/weather';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  mapAction?: {
    action: string;
    data: any;
  };
  accessibilityReport?: any;
}

interface ChatContext {
  userType: string;
  currentLocation?: { lat: number; lng: number };
  userName?: string;
}

// 안전 팁 데이터
const safetyTips: Record<string, Record<string, string[]>> = {
  wheelchair: {
    rain: ['미끄러운 경사로에 주의하세요', '젖은 바닥에서 천천히 이동하세요', '실내 경로를 우선 이용하세요'],
    snow: ['제설된 경로를 이용하세요', '눈이 쌓인 경사로는 피하세요'],
    night: ['조명이 밝은 길을 이용하세요', '사람이 많은 경로를 선택하세요'],
    crowded: ['혼잡 시간을 피해 이동하세요', '엘리베이터 대기 시간이 길 수 있어요'],
    stairs: ['반드시 엘리베이터나 경사로를 이용하세요'],
    elevator_broken: ['가까운 다른 엘리베이터를 찾아보세요', '역무원에게 도움을 요청하세요'],
  },
  stroller: {
    rain: ['유모차 레인커버를 씌우세요', '미끄럼에 주의하세요'],
    snow: ['눈길 이동 시 천천히 이동하세요'],
    night: ['반사 스티커를 부착하면 좋아요', '밝은 옷을 입히세요'],
    crowded: ['아이 안전벨트를 확인하세요', '급정거에 주의하세요'],
    stairs: ['엘리베이터나 경사로를 이용하세요'],
    elevator_broken: ['에스컬레이터 이용 시 유모차를 접어주세요'],
  },
  elderly: {
    rain: ['미끄럼 방지 신발을 신으세요', '우산 대신 우비를 추천해요'],
    snow: ['가능하면 외출을 자제하세요', '지팡이에 미끄럼 방지 캡을 씌우세요'],
    night: ['밝은 옷을 입으세요', '가능하면 낮에 이동하세요'],
    crowded: ['자주 휴식을 취하세요', '무리하지 마세요'],
    stairs: ['난간을 꼭 잡으세요', '한 계단씩 천천히 이동하세요'],
    elevator_broken: ['계단 이용 시 도움을 요청하세요'],
  },
  visual: {
    rain: ['물웅덩이에 주의하세요', '동행인과 함께 이동하면 안전해요'],
    snow: ['점자블록이 가려질 수 있어요', '익숙한 경로를 이용하세요'],
    night: ['평소보다 더 주의해서 이동하세요'],
    crowded: ['흰 지팡이를 눈에 띄게 들어주세요'],
    stairs: ['난간을 꼭 잡으세요', '계단 끝을 확인하세요'],
    elevator_broken: ['역무원에게 도움을 요청하세요'],
  },
};

export async function chat(
  messages: Message[],
  context: ChatContext
): Promise<Message> {
  const systemPrompt = getSystemPrompt(context);

  const anthropicMessages = messages.map(m => ({
    role: m.role as 'user' | 'assistant',
    content: m.content,
  }));

  console.log('--- Chat Request ---');
  console.log('User Type:', context.userType);
  console.log('Location:', context.currentLocation);

  try {
    let response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      system: systemPrompt,
      tools: tools as any,
      messages: anthropicMessages,
    });

    let mapAction = undefined;
    let accessibilityReport = undefined;

    // Tool use 루프
    while (response.stop_reason === 'tool_use') {
      const toolUseBlocks = response.content.filter(
        (block): block is Anthropic.ToolUseBlock => block.type === 'tool_use'
      );

      console.log('Tools called:', toolUseBlocks.map(t => t.name));

      const toolResults = await Promise.all(
        toolUseBlocks.map(async (toolUse) => {
          try {
            const result = await executeToolCall(toolUse.name, toolUse.input, context);
            console.log(`Tool ${toolUse.name} completed`);

            // UI용 데이터 캡처
            if (toolUse.name === 'show_on_map') {
              mapAction = result;
            } else if (toolUse.name === 'analyze_route_accessibility') {
              accessibilityReport = result;
            } else if (toolUse.name === 'get_walking_route' && result && !result.error) {
              // 경로 검색 성공 시 자동으로 지도에 표시
              console.log('[Agent] Auto-setting map action for route');
              mapAction = {
                success: true,
                action: 'show_route',
                data: result
              };
              
              // 접근성 분석도 자동 수행
              const accessibilityResult = analyzeAccessibility(result, [], context.userType);
              accessibilityReport = accessibilityResult;
              console.log('[Agent] Auto-analyzed accessibility:', accessibilityResult.score);
            }

            return {
              type: 'tool_result' as const,
              tool_use_id: toolUse.id,
              content: JSON.stringify(result),
            };
          } catch (err) {
            console.error(`Tool ${toolUse.name} failed:`, err);
            return {
              type: 'tool_result' as const,
              tool_use_id: toolUse.id,
              content: JSON.stringify({ error: String(err) }),
              is_error: true,
            };
          }
        })
      );

      response = await anthropic.messages.create({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 4096,
        system: systemPrompt,
        tools: tools as any,
        messages: [
          ...anthropicMessages,
          { role: 'assistant', content: response.content },
          { role: 'user', content: toolResults },
        ],
      });
    }

    const textContent = response.content.find(
      (block): block is Anthropic.TextBlock => block.type === 'text'
    );

    return {
      role: 'assistant',
      content: textContent?.text || '죄송해요, 응답을 생성하지 못했어요.',
      mapAction,
      accessibilityReport,
    };
  } catch (error) {
    console.error('Anthropic API Error:', error);
    return {
      role: 'assistant',
      content: '죄송해요, AI 서비스 연결에 문제가 생겼어요. 잠시 후 다시 시도해주세요. 🙏',
    };
  }
}

async function executeToolCall(
  name: string, 
  input: any, 
  context: ChatContext
): Promise<any> {
  console.log(`[executeToolCall] ${name}`, input);
  
  switch (name) {
    case 'search_places':
      return await searchPlaces(input.query, { 
        x: input.x || context.currentLocation?.lng, 
        y: input.y || context.currentLocation?.lat 
      });

    case 'get_nearby_facilities':
      return await fetchFacilities({
        siDoNm: input.siDoNm,
        cggNm: input.cggNm,
        faclTyCd: input.faclTyCd,
        numOfRows: 50,
      });

    case 'get_facility_detail':
      return await fetchFacilityDetail(input.facilityId);

    case 'get_walking_route':
      return await getPedestrianRoute(
        { 
          lat: input.startLat || context.currentLocation?.lat || 0, 
          lng: input.startLng || context.currentLocation?.lng || 0, 
          name: input.startName || '현재 위치' 
        },
        { lat: input.endLat, lng: input.endLng, name: input.endName || '목적지' }
      );

    case 'analyze_route_accessibility':
      return analyzeAccessibility(
        input.route, 
        input.nearbyFacilities || [], 
        input.userType || context.userType
      );

    case 'show_on_map':
      return { success: true, action: input.action, data: input.data };

    case 'get_weather':
      const weather = await getWeather(
        input.lat || context.currentLocation?.lat || 37.5665,
        input.lng || context.currentLocation?.lng || 126.978
      );
      const advice = getWeatherAdvice(weather, context.userType);
      return { ...weather, advice };

    case 'get_safety_tips':
      const userTips = safetyTips[input.userType] || safetyTips.wheelchair;
      if (input.situation && userTips[input.situation]) {
        return { tips: userTips[input.situation], situation: input.situation };
      }
      // 상황이 없으면 일반적인 팁 반환
      return { 
        tips: [
          '이동 전 경로를 미리 확인하세요',
          '배터리와 필요한 물품을 챙기세요',
          '비상 연락처를 저장해두세요'
        ] 
      };

    default:
      return { error: `Unknown tool: ${name}` };
  }
}

function analyzeAccessibility(
  route: any,
  facilities: any[],
  userType: string
): {
  score: number;
  summary: string;
  highlights: { type: string; message: string }[];
  warnings: { type: string; message: string; suggestion?: string }[];
  recommendation: string;
  facilities?: {
    elevators: number;
    ramps: number;
    toilets: number;
    restAreas: number;
  };
} {
  let score = 70;
  const highlights: { type: string; message: string }[] = [];
  const warnings: { type: string; message: string; suggestion?: string }[] = [];

  // 시설 분석
  const elevators = facilities?.filter(f =>
    f.amenities?.some((a: string) => a.includes('승강기') || a.includes('엘리베이터'))
  ).length || 0;
  
  const ramps = facilities?.filter(f =>
    f.amenities?.some((a: string) => a.includes('경사로') || a.includes('높이차이 제거'))
  ).length || 0;
  
  const toilets = facilities?.filter(f =>
    f.amenities?.some((a: string) => a.includes('장애인화장실') || a.includes('장애인 화장실'))
  ).length || 0;

  if (elevators > 0) {
    score += elevators * 5;
    highlights.push({
      type: 'positive',
      message: `엘리베이터 ${elevators}곳 이용 가능`
    });
  }

  if (ramps > 0) {
    score += ramps * 3;
    highlights.push({
      type: 'positive',
      message: `경사로/단차제거 ${ramps}곳`
    });
  }

  if (toilets > 0) {
    highlights.push({
      type: 'positive',
      message: `장애인 화장실 ${toilets}곳`
    });
  }

  // 경로 내 계단 확인
  const hasStairs = route?.directions?.some((d: any) =>
    d.description?.includes('계단') || 
    d.description?.includes('층계') ||
    d.turnType === 125 // TMap 계단 코드
  );

  if (hasStairs) {
    if (userType === 'wheelchair') {
      score -= 50;
      warnings.push({
        type: 'danger',
        message: '⚠️ 경로에 계단이 포함되어 있어요!',
        suggestion: '엘리베이터가 있는 우회 경로를 찾아볼게요.'
      });
    } else if (userType === 'stroller') {
      score -= 30;
      warnings.push({
        type: 'caution',
        message: '경로에 계단이 있어요',
        suggestion: '유모차를 접어야 할 수 있어요. 엘리베이터 이용을 추천해요.'
      });
    } else {
      score -= 10;
      warnings.push({
        type: 'caution',
        message: '경로에 계단이 있어요',
        suggestion: '난간을 꼭 잡고 이동하세요.'
      });
    }
  }

  // 거리 분석
  const distance = route?.totalDistance || 0;
  if (distance > 1000) {
    if (userType === 'elderly') {
      warnings.push({
        type: 'caution',
        message: `이동 거리가 ${(distance / 1000).toFixed(1)}km예요`,
        suggestion: '중간에 휴식 공간이 있는지 확인하세요.'
      });
    }
    score -= Math.floor(distance / 500) * 2;
  }

  // 점수 범위 제한
  score = Math.max(0, Math.min(100, score));

  // 추천 메시지 생성
  let recommendation = '';
  if (score >= 80) {
    recommendation = `${getUserTypeLabel(userType)}에게 추천하는 경로예요! 안심하고 이동하세요. 😊`;
  } else if (score >= 60) {
    recommendation = '대체로 괜찮지만, 주의가 필요한 구간이 있어요. 천천히 이동하세요.';
  } else if (score >= 40) {
    recommendation = '주의가 필요해요. 가능하면 다른 경로를 찾아볼까요?';
  } else {
    recommendation = '이 경로는 권장하지 않아요. 더 안전한 경로를 찾아드릴게요.';
  }

  // 휴식 공간 추정 (500m당 1개)
  const restAreas = Math.max(1, Math.floor((route?.totalDistance || 0) / 500));

  return {
    score,
    summary: score >= 70 ? '전체적으로 양호해요 ✓' : '주의가 필요해요 ⚠️',
    highlights,
    warnings,
    recommendation,
    facilities: {
      elevators,
      ramps,
      toilets,
      restAreas,
    }
  };
}

function getUserTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    wheelchair: '휠체어 사용자',
    stroller: '유모차 이용자',
    elderly: '어르신',
    visual: '시각장애인'
  };
  return labels[type] || '사용자';
}

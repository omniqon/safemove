// 기상청 단기예보 API 연동
// 실제 구현 시 공공데이터포털 API 키 필요

interface WeatherInfo {
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  precipitation: number;
  warning?: string;
}

export async function getWeather(lat: number, lng: number): Promise<WeatherInfo> {
  // 현재는 Mock 데이터 반환
  // 실제 구현 시 기상청 API 호출
  
  const conditions = ['맑음', '구름많음', '흐림', '비', '눈'];
  const randomCondition = conditions[Math.floor(Math.random() * 3)]; // 맑음~흐림 위주
  
  const mockWeather: WeatherInfo = {
    temperature: Math.floor(Math.random() * 15) + 10, // 10~25도
    condition: randomCondition,
    humidity: Math.floor(Math.random() * 40) + 40, // 40~80%
    windSpeed: Math.floor(Math.random() * 5) + 1, // 1~5 m/s
    precipitation: randomCondition === '비' ? Math.floor(Math.random() * 10) + 1 : 0,
  };

  // 교통약자 관련 경고
  if (mockWeather.precipitation > 5) {
    mockWeather.warning = '비가 많이 와요. 미끄럼에 주의하세요!';
  } else if (mockWeather.temperature < 5) {
    mockWeather.warning = '기온이 낮아요. 따뜻하게 입고 나가세요.';
  } else if (mockWeather.windSpeed > 8) {
    mockWeather.warning = '바람이 강해요. 이동 시 주의하세요.';
  }

  return mockWeather;
}

export function getWeatherIcon(condition: string): string {
  const icons: Record<string, string> = {
    '맑음': '☀️',
    '구름많음': '⛅',
    '흐림': '☁️',
    '비': '🌧️',
    '눈': '❄️',
  };
  return icons[condition] || '🌤️';
}

export function getWeatherAdvice(weather: WeatherInfo, userType: string): string[] {
  const advice: string[] = [];

  if (weather.condition === '비' || weather.precipitation > 0) {
    advice.push('우산을 챙기세요');
    if (userType === 'wheelchair') {
      advice.push('미끄러운 경사로에 주의하세요');
    }
    if (userType === 'visual') {
      advice.push('점자블록이 미끄러울 수 있어요');
    }
  }

  if (weather.temperature < 10) {
    advice.push('외출 시 따뜻하게 입으세요');
    if (userType === 'elderly') {
      advice.push('실내 휴게공간을 자주 이용하세요');
    }
  }

  if (weather.windSpeed > 5) {
    if (userType === 'stroller') {
      advice.push('유모차 덮개를 확인하세요');
    }
  }

  return advice;
}




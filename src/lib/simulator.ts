/**
 * BusAI 울산 — 시뮬레이션 예측 엔진
 * 
 * 실제 데이터 없이 개념을 시연하기 위한 확률적 시뮬레이션.
 * 향후 실제 데이터 연동 시 동일한 인터페이스로 교체 가능하도록 설계.
 */

// ===== 시뮬레이션 데이터 =====

export interface BusStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  routes: string[];
}

export interface BusRoute {
  id: string;
  number: string;
  name: string;
  origin: string;
  originName: string;
  headwayMin: number;
  stops: string[]; // 정류장 ID 배열
  color: string;
  description: string;
}

export interface PredictionResult {
  routeNumber: string;
  stopName: string;
  predictedArrival: string; // HH:mm
  predictedMinutes: number; // 현재 기준 몇 분 후
  confidence: '높음' | '보통' | '낮음';
  cv: number; // 변동계수
  isSimulation: true;
  factors: string[]; // 예측에 반영된 요소
  confidenceInterval: { min: number; max: number }; // 분 단위
  nextBusInfo?: {
    headway: number;
    gapToNext: number; // 앞차와의 간격(분)
    alert?: string;
  };
}

// ===== 울산 시뮬레이션 정류장/노선 데이터 =====

const SIMULATED_STOPS: BusStop[] = [
  { id: 'unist', name: '울산대학교', lat: 35.538, lng: 129.330, routes: ['101', '102', '103', '5003'] },
  { id: 'ulsan-station', name: '울산역', lat: 35.568, lng: 129.325, routes: ['5003', '1003'] },
  { id: 'yeongnam', name: '영남알프스입구', lat: 35.545, lng: 129.310, routes: ['102', '103'] },
  { id: 'juja', name: '주자정류장', lat: 35.555, lng: 129.340, routes: ['101', '5003'] },
  { id: 'munsu', name: '문수경기장', lat: 35.560, lng: 129.335, routes: ['101', '1003'] },
  { id: 'samsan', name: '삼산동', lat: 35.548, lng: 129.320, routes: ['101', '102', '103', '1003'] },
  { id: 'daldong', name: '달동', lat: 35.542, lng: 129.315, routes: ['101', '1003'] },
  { id: 'yukrim', name: '율리차고지', lat: 35.558, lng: 129.345, routes: ['101', '102', '103'] },
  { id: 'bangeojin', name: '방어진', lat: 35.530, lng: 129.360, routes: ['103'] },
  { id: 'ganjeol', name: '간절곶', lat: 35.525, lng: 129.370, routes: ['103'] },
];

const SIMULATED_ROUTES: BusRoute[] = [
  {
    id: '101',
    number: '101',
    name: '울산대 ⇄ 울산역',
    origin: 'yukrim',
    originName: '율리차고지',
    headwayMin: 15,
    color: '#3B82F6',
    description: '율리차고지에서 출발해 울산대를 거쳐 울산역까지 운행',
    stops: ['yukrim', 'unist', 'samsan', 'munsu', 'ulsan-station'],
  },
  {
    id: '102',
    number: '102',
    name: '울산대 ⇄ 영남알프스',
    origin: 'yukrim',
    originName: '율리차고지',
    headwayMin: 25,
    color: '#10B981',
    description: '율리차고지 출발, 울산대 경유 영남알프스방면',
    stops: ['yukrim', 'unist', 'yeongnam', 'samsan'],
  },
  {
    id: '103',
    number: '103',
    name: '울산대 ⇄ 방어진',
    origin: 'yukrim',
    originName: '율리차고지',
    headwayMin: 30,
    color: '#F59E0B',
    description: '율리차고지 출발, 울산대·간절곶 방면',
    stops: ['yukrim', 'unist', 'samsan', 'bangeojin', 'ganjeol'],
  },
  {
    id: '5003',
    number: '5003',
    name: '울산역 ⇄ 울산대 (광역)',
    origin: 'ulsan-station',
    originName: '울산역',
    headwayMin: 30,
    color: '#EF4444',
    description: '울산역에서 출발해 울산대까지 운행하는 광역버스 (기점 출발 예측의 주요 사례)',
    stops: ['ulsan-station', 'juja', 'unist', 'samsan'],
  },
  {
    id: '1003',
    number: '1003',
    name: '울산역 ⇄ 삼산',
    origin: 'ulsan-station',
    originName: '울산역',
    headwayMin: 20,
    color: '#8B5CF6',
    description: '울산역에서 삼산동까지 직행',
    stops: ['ulsan-station', 'munsu', 'daldong', 'samsan'],
  },
];

// ===== 예측 시뮬레이션 로직 =====

/**
 * 현재 시간을 기준으로 랜덤 시드를 생성 (시뮬레이션 재현성 확보)
 */
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/**
 * 교차로 신호 순환 주기 시뮬레이션
 * 각 교차로는 독립적인 신호 주기를 가지며, 평균 대기 시간을 계산
 */
function simulateIntersectionDelay(stopId: string, rng: () => number): number {
  // 정류장별 신호 특성 차이
  const baseDelays: Record<string, number> = {
    unist: 45,        // 울산대 - 신호 많고 정체 심함
    'ulsan-station': 20, // 울산역 - 비교적 원활
    samsan: 55,       // 삼산동 - 혼잡
    munsu: 30,
    yeongnam: 15,
    juja: 25,
    daldong: 35,
    yukrim: 10,       // 율리차고지 - 출발 지점
    bangeojin: 40,
    ganjeol: 20,
  };
  const base = baseDelays[stopId] || 30;
  // 랜덤 변동 (±40%)
  return base * (0.6 + rng() * 0.8);
}

/**
 * 날씨 계수 시뮬레이션
 */
function simulateWeatherFactor(rng: () => number): { label: string; factor: number } {
  const r = rng();
  if (r < 0.5) return { label: '맑음', factor: 1.0 };
  if (r < 0.75) return { label: '흐림', factor: 1.05 };
  if (r < 0.9) return { label: '비', factor: 1.15 };
  return { label: '폭우/안개', factor: 1.3 };
}

/**
 * 축제/행사 계수 시뮬레이션
 * 특정 노선/정류장에 이벤트가 있으면 지연
 */
function simulateEventFactor(routeNumber: string, stopId: string, rng: () => number): { label: string; factor: number } {
  const r = rng();
  if (r < 0.8) return { label: '없음', factor: 1.0 };
  if (stopId === 'unist' && routeNumber === '5003') {
    return { label: '울산대 축제 기간', factor: 1.2 };
  }
  if (stopId === 'ulsan-station') {
    return { label: '역 주변 행사', factor: 1.12 };
  }
  return { label: '지역 행사', factor: 1.1 };
}

/**
 * 기점 출발 예측 시뮬레이션
 * 앞 운행의 실제 출발 기록 기반으로 예측
 */
function simulateOriginDeparture(
  route: BusRoute,
  rng: () => number
): { scheduled: string; predicted: string; delayMinutes: number; gapToNext: number } {
  const now = new Date();
  const headway = route.headwayMin;
  
  // 시간표 기준 출발 (정각 + 일정한 간격)
  const scheduleInterval = headway;
  const minutesSinceMidnight = now.getHours() * 60 + now.getMinutes();
  const scheduledMinutes = Math.ceil(minutesSinceMidnight / scheduleInterval) * scheduleInterval;
  
  const scheduledHour = Math.floor(scheduledMinutes / 60) % 24;
  const scheduledMin = scheduledMinutes % 60;
  const scheduled = `${scheduledHour.toString().padStart(2, '0')}:${scheduledMin.toString().padStart(2, '0')}`;
  
  // 실제 출발은 시간표 대비 지연 (차고지 혼잡, 기사 준비 등)
  const baseDelay = 2 + rng() * 5; // 2~7분
  const eventDelay = rng() < 0.2 ? 3 + rng() * 5 : 0; // 20% 확률로 추가 지연
  const delayMinutes = baseDelay + eventDelay;
  
  const predictedMinutes = scheduledMinutes + delayMinutes;
  const predictedHour = Math.floor(predictedMinutes / 60) % 24;
  const predictedMin = predictedMinutes % 60;
  const predicted = `${predictedHour.toString().padStart(2, '0')}:${predictedMin.toString().padStart(2, '0')}`;
  
  // 앞차와의 간격 (변동이 있을 수 있음)
  const gapToNext = headway - delayMinutes + (rng() - 0.5) * 4;
  
  return { scheduled, predicted, delayMinutes, gapToNext };
}

/**
 * 정류장 도착 시간 예측 시뮬레이션
 * 기점 출발 + 구간 주행 + 교차로 신호 + 날씨 + 행사 반영
 */
export function predictArrival(
  routeNumber: string,
  stopId: string,
  seed?: number
): PredictionResult {
  const rng = seededRandom(seed || Date.now());
  const route = SIMULATED_ROUTES.find(r => r.number === routeNumber);
  const stop = SIMULATED_STOPS.find(s => s.id === stopId);
  
  if (!route || !stop) {
    throw new Error('노선 또는 정류장을 찾을 수 없습니다.');
  }
  
  // 정류장이 해당 노선에 있는지 확인
  if (!route.stops.includes(stopId)) {
    throw new Error(`${routeNumber}번은 ${stop.name} 정류장에 정차하지 않습니다.`);
  }
  
  // 1. 기점 출발 예측
  const originDep = simulateOriginDeparture(route, rng);
  
  // 2. 기점→목적지 구간 주행 시뮬레이션
  const stopIndex = route.stops.indexOf(stopId);
  const originIndex = route.stops.indexOf(route.origin);
  const segmentCount = Math.abs(stopIndex - originIndex);
  
  // 구간당 평균 소요 시간 (시뮬레이션)
  const baseSegmentTime = 3 + rng() * 4; // 3~7분/구간
  
  // 교차로 신호 지연 누적
  let intersectionDelay = 0;
  for (let i = 0; i < segmentCount; i++) {
    const segStopId = route.stops[Math.min(stopIndex, originIndex) + (stopIndex > originIndex ? i : -i)];
    intersectionDelay += simulateIntersectionDelay(segStopId, rng);
  }
  
  // 3. 외부 요인 반영
  const weather = simulateWeatherFactor(rng);
  const event = simulateEventFactor(routeNumber, stopId, rng);
  
  // 총 소요 시간 계산
  const drivingTime = segmentCount * baseSegmentTime * weather.factor * event.factor;
  const totalMinutes = originDep.delayMinutes + drivingTime + intersectionDelay / 60;
  
  // 현재 시간 기준 도착 시각
  const now = new Date();
  const arrivalMinutes = now.getHours() * 60 + now.getMinutes() + Math.round(totalMinutes);
  const arrivalHour = Math.floor(arrivalMinutes / 60) % 24;
  const arrivalMin = arrivalMinutes % 60;
  const predictedArrival = `${arrivalHour.toString().padStart(2, '0')}:${arrivalMin.toString().padStart(2, '0')}`;
  
  // 4. 변동계수(CV) 계산 → 신뢰도
  // 시뮬레이션에서는 예측 시간 주변의 분산으로 CV 생성
  const baseCV = 0.15 + rng() * 0.35; // 0.15~0.5
  const cv = Math.round(baseCV * 100) / 100;
  
  let confidence: '높음' | '보통' | '낮음';
  if (cv < 0.25) confidence = '높음';
  else if (cv < 0.38) confidence = '보통';
  else confidence = '낮음';
  
  // 5. 신뢰 구간 (분)
  const margin = totalMinutes * cv;
  const confidenceInterval = {
    min: Math.round(totalMinutes - margin),
    max: Math.round(totalMinutes + margin),
  };
  
  // 6. 영향 요인 목록
  const factors: string[] = [];
  if (weather.factor !== 1.0) factors.push(`날씨: ${weather.label} (${Math.round((weather.factor - 1) * 100)}% 지연)`);
  if (event.factor !== 1.0) factors.push(`행사: ${event.label} (${Math.round((event.factor - 1) * 100)}% 지연)`);
  if (intersectionDelay > 60) factors.push(`교차로 신호 정체 누적: ${Math.round(intersectionDelay)}초`);
  if (originDep.delayMinutes > 5) factors.push(`기점 출발 지연: +${Math.round(originDep.delayMinutes)}분`);
  if (segmentCount > 2) factors.push(`장거리 구간 (${segmentCount}개 구간)`);
  if (factors.length === 0) factors.push('예측에 영향을 주는 특이 요인 없음');
  
  // 7. 다음 버스 정보 (간격)
  const nextBusInfo = {
    headway: route.headwayMin,
    gapToNext: Math.round(originDep.gapToNext * 10) / 10,
    alert: originDep.gapToNext < route.headwayMin * 0.5 
      ? '앞차와 간격이 좁습니다. 속도 조절이 필요할 수 있어요.' 
      : undefined,
  };
  
  return {
    routeNumber,
    stopName: stop.name,
    predictedArrival,
    predictedMinutes: Math.round(totalMinutes),
    confidence,
    cv,
    isSimulation: true,
    factors,
    confidenceInterval,
    nextBusInfo,
  };
}

/**
 * 기점 출발 전용 예측 (차별점 핵심 기능)
 */
export function predictOriginDeparture(
  routeNumber: string,
  seed?: number
): {
  routeNumber: string;
  originName: string;
  scheduledTime: string;
  predictedDeparture: string;
  delayMinutes: number;
  gapToNext: number;
  cv: number;
  isSimulation: true;
  factors: string[];
  alert?: string;
} {
  const rng = seededRandom(seed || Date.now());
  const route = SIMULATED_ROUTES.find(r => r.number === routeNumber);
  
  if (!route) throw new Error('노선을 찾을 수 없습니다.');
  
  const dep = simulateOriginDeparture(route, rng);
  
  const cv = 0.2 + rng() * 0.25; // 기점 예측은 상대적으로 불확실
  
  const factors: string[] = [];
  if (dep.delayMinutes > 5) factors.push('차고지 혼잡으로 인한 지연 가능성');
  if (rng() < 0.15) factors.push('기사 배차 지연 가능성 (15% 확률)');
  if (factors.length === 0) factors.push('시간표 대비 정상 범위 내 출발 예상');
  
  return {
    routeNumber,
    originName: route.originName,
    scheduledTime: dep.scheduled,
    predictedDeparture: dep.predicted,
    delayMinutes: Math.round(dep.delayMinutes * 10) / 10,
    gapToNext: Math.round(dep.gapToNext * 10) / 10,
    cv: Math.round(cv * 100) / 100,
    isSimulation: true,
    factors,
    alert: dep.gapToNext < route.headwayMin * 0.5
      ? `앞차와 ${Math.round(dep.gapToNext)}분 간격으로 가깝습니다. 기사님, 속도 조절을 고려해 주세요.`
      : undefined,
  };
}

/**
 * 버스 노선 목록 반환
 */
export function getBusRoutes(): BusRoute[] {
  return SIMULATED_ROUTES;
}

/**
 * 정류장 목록 반환
 */
export function getBusStops(): BusStop[] {
  return SIMULATED_STOPS;
}

/**
 * 노선에 속하는 정류장만 반환
 */
export function getStopsForRoute(routeNumber: string): BusStop[] {
  const route = SIMULATED_ROUTES.find(r => r.number === routeNumber);
  if (!route) return [];
  return SIMULATED_STOPS.filter(s => route.stops.includes(s.id));
}

/**
 * BusAI 울산 — 시뮬레이션 예측 엔진 (데이터 확장판)
 * 
 * 실제 울산시 버스 노선 정보를 참고하여 확장된 시뮬레이션 데이터.
 * 울산광역시 BIS 정보 OpenAPI (http://openapi.its.ulsan.kr) 연동 시
 * 동일한 인터페이스로 실제 데이터 교체 가능.
 * 
 * 데이터 출처 참고:
 * - namu.wiki: 울산광역시 시내버스/목록 (2026-11-04 기준)
 * - Wikipedia: 울산광역시의 시내버스
 * - bus.koreacharts.com: 울산광역시 시내버스 시간표
 * 
 * ⚠️ 모든 데이터는 시뮬레이션 목적이며, 실제 운행 정보와 다를 수 있습니다.
 * 실제 데이터 연동 시 울산광역시 BIS 정보 OpenAPI로 교체 예정.
 */

// ===== 시뮬레이션 데이터 =====

export interface BusStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  routes: string[];
  // 실제 데이터 연동 시 추가 필드
  // stopId?: string; // BIS 정류장 ID
  // address?: string;
}

export interface BusRoute {
  id: string;
  number: string;
  name: string;
  origin: string;       // 기점 정류장 ID
  originName: string;   // 기점명
  terminal: string;     // 종점 정류장 ID
  terminalName: string; // 종점명
  direction: 'outbound' | 'inbound'; // 현재 선택된 방향
  headwayMin: number;   // 배차간격 (분)
  headwayNote?: string; // 배차간격 참고 (예: "평일 기준")
  stops: string[];      // 정류장 ID 배열 (기점→종점 순서)
  stopsOutbound?: string[];  // outbound 방향 정류장 순서
  stopsInbound?: string[];   // inbound 방향 정류장 순서
  color: string;
  type: '광역' | '시내' | '순환' | '지선';
  description: string;
  operator?: string;    // 운수회사
}

export interface PredictionFactors {
  weather: { label: string; factor: number };
  event: { label: string; factor: number };
  intersectionDelay: number; // 초 단위 누적
  originDelay: number; // 분 단위
  segmentCount: number;
  segmentTimePer: number; // 평균 구간 소요 시간(분)
}

export interface PredictionProcess {
  step1_origin: {
    scheduledTime: string;
    predictedDeparture: string;
    delayMinutes: number;
  };
  step2_segments: {
    count: number;
    averageTimePerSegment: number;
    totalDrivingTime: number;
    intersectionDelaySeconds: number;
  };
  step3_factors: PredictionFactors;
  step4_final: {
    totalMinutes: number;
    predictedArrival: string;
    predictedMinutesFromNow: number;
    cv: number;
    confidenceInterval: { min: number; max: number };
    confidence: '높음' | '보통' | '낮음';
  };
}

export interface PredictionResult {
  routeNumber: string;
  routeName: string;
  stopName: string;
  direction: string;
  predictedArrival: string; // HH:mm
  predictedMinutes: number; // 현재 기준 몇 분 후
  confidence: '높음' | '보통' | '낮음';
  cv: number; // 변동계수
  isSimulation: true;
  dataLabel: '시뮬레이션';
  factors: string[]; // 예측에 반영된 요소 (요약)
  confidenceInterval: { min: number; max: number }; // 분 단위
  nextBusInfo?: {
    headway: number;
    gapToNext: number; // 앞차와의 간격(분)
    alert?: string;
  };
  process?: PredictionProcess; // 예측 과정 (선택적 - 시각화용)
  seed?: number; // 사용된 seed (재현성 정보)
}

// ===== 울산 시뮬레이션 정류장 데이터 (실제 정보에 기반) =====

const SIMULATED_STOPS: BusStop[] = [
  // 울산역 권역
  { id: 'ulsan-station', name: '울산역 (KTX)', lat: 35.568, lng: 129.325, routes: ['5001', '5002', '5003', '5004', '5005', '1003'] },
  { id: 'ulsan-station-b', name: '울산역북문', lat: 35.569, lng: 129.326, routes: ['5003', '5005'] },
  
  // 꽃바위/방어진 권역 (기점)
  { id: 'kkotbawi', name: '꽃바위차고지', lat: 35.520, lng: 129.370, routes: ['101', '102', '103', '5001', '5002'] },
  { id: 'bangeojin', name: '방어진주민센터', lat: 35.525, lng: 129.365, routes: ['101', '102', '103', '5001', '5002'] },
  { id: 'daewangam', name: '대왕암공원', lat: 35.528, lng: 129.360, routes: ['102', '103'] },
  { id: 'ildong', name: '일산해수욕장', lat: 35.530, lng: 129.358, routes: ['5001', '5002'] },
  { id: 'johap', name: '현대중공업정문', lat: 35.535, lng: 129.350, routes: ['101', '102', '103', '5001', '5002'] },
  { id: 'dongg Buenos', name: '동구주민센터', lat: 35.538, lng: 129.345, routes: ['101'] },
  
  // 울산대 권역 (사용자 아이디어 핵심 지역)
  { id: 'unist', name: '울산대학교', lat: 35.538, lng: 129.330, routes: ['5004', '101', '102', '103'] },
  { id: 'sinbok', name: '신복로터리', lat: 35.542, lng: 129.335, routes: ['5004'] },
  
  // 태화강/성남 권역
  { id: 'taehwagang', name: '태화강역', lat: 35.545, lng: 129.332, routes: ['5001', '5002', '101', '102', '103'] },
  { id: 'namgu-office', name: '남구청', lat: 35.543, lng: 129.332, routes: ['5001', '5002'] },
  { id: 'seongnam', name: '성남동', lat: 35.545, lng: 129.328, routes: ['5003', '103'] },
  { id: 'hakseong', name: '학성공원', lat: 35.544, lng: 129.325, routes: ['5003', '103'] },
  { id: 'taehwa', name: '태화동', lat: 35.540, lng: 129.322, routes: ['5003', '103'] },
  
  // 삼산/달동 상권
  { id: 'samsan', name: '삼산동', lat: 35.548, lng: 129.320, routes: ['101', '102', '103', '5003', '5004', '1003'] },
  { id: 'daldong', name: '달동', lat: 35.542, lng: 129.315, routes: ['5004', '1003'] },
  { id: 'munsu', name: '문수경기장', lat: 35.555, lng: 129.335, routes: ['5004', '1003'] },
  
  // 굴화/무거 권역
  { id: 'gulhwa', name: '굴화주공아파트', lat: 35.555, lng: 129.345, routes: ['5003', '5001', '5002'] },
  { id: 'mugeo', name: '무거복개천', lat: 35.550, lng: 129.340, routes: ['5001', '5002'] },
  
  // 북구 권역
  { id: 'bukgu-office', name: '북구청남문', lat: 35.550, lng: 129.330, routes: ['5003'] },
  { id: 'ulsan-airport', name: '울산공항', lat: 35.558, lng: 129.320, routes: ['5003', '5005'] },
  { id: 'sincheon', name: '신천', lat: 35.562, lng: 129.315, routes: ['5003'] },
  { id: 'ssangyong', name: '쌍용아진1차', lat: 35.565, lng: 129.310, routes: ['5003', '5005'] },
  { id: 'i-park', name: '아이파크1차', lat: 35.568, lng: 129.305, routes: ['5003'] },
  { id: 'dalcheon', name: '달천(쇠곳)', lat: 35.572, lng: 129.300, routes: ['5003', '5005', '102'] },
  
  // 울주군 권역
  { id: 'namchang', name: '남창고등학교', lat: 35.600, lng: 129.280, routes: ['5004'] },
  { id: 'deokha', name: '덕하시장', lat: 35.590, lng: 129.290, routes: ['5004'] },
  { id: 'eonha', name: '온산읍행정복지센터', lat: 35.610, lng: 129.270, routes: ['5004'] },
  
  // 들꽃학습원/언양 권역
  { id: 'deulkkot', name: '들꽃학습원', lat: 35.575, lng: 129.250, routes: ['103', '5005'] },
  
  // 기타 주요 정류장
  { id: 'yukrim', name: '율리차고지', lat: 35.558, lng: 129.345, routes: ['5004', '5005'] },
  { id: 'taehwa-bridge', name: '삼호교', lat: 35.548, lng: 129.338, routes: ['5003', '5001', '5002'] },
  { id: 'suseong', name: '수성골목', lat: 35.546, lng: 129.327, routes: ['103'] },
];

// ===== 울산 시뮬레이션 노선 데이터 (실제 정보에 기반) =====

const SIMULATED_ROUTES: BusRoute[] = [
  // ===== 광역버스 (울산역 기점) =====
  {
    id: '5001',
    number: '5001',
    name: '울산역 ⇄ 꽃바위 (급행)',
    origin: 'ulsan-station',
    originName: '울산역',
    terminal: 'kkotbawi',
    terminalName: '꽃바위차고지',
    direction: 'outbound',
    headwayMin: 60,
    headwayNote: '평일 기준, 60분 간격',
    stops: ['ulsan-station', 'gulhwa', 'mugeo', 'taehwagang', 'namgu-office', 'taehwa-bridge', 'unist', 'samsan', 'kkotbawi'],
    color: '#EF4444',
    type: '광역',
    description: 'KTX 울산역에서 출발하여 굴화, 태화강역, 울산대를 거쳐 꽃바위차고까지 운행하는 광역급행버스',
    operator: '울산여객',
  },
  {
    id: '5002',
    number: '5002',
    name: '울산역 ⇄ 꽃바위 (급행)',
    origin: 'ulsan-station',
    originName: '울산역',
    terminal: 'kkotbawi',
    terminalName: '꽃바위차고지',
    direction: 'outbound',
    headwayMin: 60,
    headwayNote: '평일 기준, 60분 간격',
    stops: ['ulsan-station', 'gulhwa', 'mugeo', 'taehwagang', 'namgu-office', 'johap', 'bangeojin', 'kkotbawi'],
    color: '#F59E0B',
    type: '광역',
    description: 'KTX 울산역에서 출발하여 굴화, 태화강역, 현대중공업을 거쳐 꽃바위차고까지 운행하는 광역급행버스',
    operator: '울산여객',
  },
  {
    id: '5003',
    number: '5003',
    name: '울산역 ⇄ 대안입구 (급행)',
    origin: 'ulsan-station',
    originName: '울산역',
    terminal: 'dalcheon',
    terminalName: '달천(쇠곳)',
    direction: 'outbound',
    headwayMin: 45,
    headwayNote: '평일 기준, 45분 간격',
    stopsOutbound: ['ulsan-station', 'bukgu-office', 'ulsan-airport', 'sincheon', 'ssangyong', 'i-park', 'dalcheon'],
    stopsInbound: ['dalcheon', 'i-park', 'ssangyong', 'sincheon', 'ulsan-airport', 'bukgu-office', 'seongnam', 'hakseong', 'taehwa', 'taehwagang', 'ulsan-station'],
    stops: ['ulsan-station', 'bukgu-office', 'ulsan-airport', 'sincheon', 'ssangyong', 'i-park', 'dalcheon'],
    color: '#8B5CF6',
    type: '광역',
    description: 'KTX 울산역에서 출발하여 북구청, 울산공항, 쌍용아진을 거쳐 달천까지 운행하는 급행버스. 대안입구 방면',
    operator: '시대교통',
  },
  {
    id: '5004',
    number: '5004',
    name: '울산역 ⇄ 남창고등학교',
    origin: 'ulsan-station',
    originName: '울산역',
    terminal: 'namchang',
    terminalName: '남창고등학교',
    direction: 'outbound',
    headwayMin: 65,
    headwayNote: '평일 기준, 65분 간격',
    stops: ['ulsan-station', 'sinbok', 'unist', 'munsu', 'daldong', 'samsan', 'deokha', 'eonha', 'namchang'],
    color: '#06B6D4',
    type: '광역',
    description: 'KTX 울산역에서 출발하여 신복로터리, 울산대학교, 문수경기장, 공업탑을 거쳐 온산읍, 남창까지 운행하는 장거리 노선',
    operator: '진화여객',
  },
  {
    id: '5005',
    number: '5005',
    name: '울산역 ⇄ 달천',
    origin: 'ulsan-station',
    originName: '울산역',
    terminal: 'dalcheon',
    terminalName: '달천(쇠곳)',
    direction: 'outbound',
    headwayMin: 65,
    headwayNote: '평일 기준, 65분 간격',
    stops: ['ulsan-station', 'yukrim', 'deokha', 'samsan', 'ulsan-airport', 'ssangyong', 'dalcheon'],
    color: '#EC4899',
    type: '광역',
    description: 'KTX 울산역에서 출발하여 율리, 덕하, 울산공항을 거쳐 달천까지 운행하는 노선',
    operator: '현대여객',
  },
  
  // ===== 시내버스 (꽃바위차고지 기점 - 동구/방어진 권역) =====
  {
    id: '101',
    number: '101',
    name: '꽃바위 ⇄ 꽃바위 (순환)',
    origin: 'kkotbawi',
    originName: '꽃바위차고지',
    terminal: 'kkotbawi',
    terminalName: '꽃바위차고지',
    direction: 'outbound',
    headwayMin: 60,
    headwayNote: '순환노선, 60분 간격',
    stops: ['kkotbawi', 'bangeojin', 'johap', 'taehwagang', 'kkotbawi'],
    color: '#3B82F6',
    type: '순환',
    description: '꽃바위차고지에서 출발하여 방어진, 현대중공업, 태화강역을 거치는 순환노선',
    operator: '꽃바위교통',
  },
  {
    id: '102',
    number: '102',
    name: '꽃바위 ⇄ 달천',
    origin: 'kkotbawi',
    originName: '꽃바위차고지',
    terminal: 'dalcheon',
    terminalName: '달천(쇠곳)',
    direction: 'outbound',
    headwayMin: 30,
    headwayNote: '평일 기준, 30분 간격',
    stops: ['kkotbawi', 'bangeojin', 'johap', 'taehwagang', 'samsan', 'dalcheon'],
    color: '#10B981',
    type: '시내',
    description: '꽃바위차고지에서 출발하여 방어진, 현대중공업, 태화강역, 삼산동, 달천을 경유하는 노선',
    operator: '꽃바위교통',
  },
  {
    id: '103',
    number: '103',
    name: '꽃바위 ⇄ 들꽃학습원',
    origin: 'kkotbawi',
    originName: '꽃바위차고지',
    terminal: 'deulkkot',
    terminalName: '들꽃학습원',
    direction: 'outbound',
    headwayMin: 90,
    headwayNote: '평일 기준, 90분 간격 (장거리)',
    stops: ['kkotbawi', 'bangeojin', 'johap', 'taehwagang', 'seongnam', 'hakseong', 'taehwa', 'samsan', 'deulkkot'],
    color: '#F97316',
    type: '시내',
    description: '꽃바위차고지에서 출발하여 방어진, 태화강역, 성남동, 학성공원, 태화동, 삼산동을 거쳐 들꽃학습원까지 운행하는 장거리 노선',
    operator: '방어진교통',
  },
  
  // ===== 추가 노선 (실제 정보에 기반한 시뮬레이션) =====
  {
    id: '1003',
    number: '1003',
    name: '울산역 ⇄ 삼산동',
    origin: 'ulsan-station',
    originName: '울산역',
    terminal: 'samsan',
    terminalName: '삼산동',
    direction: 'outbound',
    headwayMin: 20,
    headwayNote: '평일 기준, 20분 간격',
    stops: ['ulsan-station', 'munsu', 'daldong', 'samsan'],
    color: '#6366F1',
    type: '시내',
    description: '울산역에서 출발하여 문수경기장, 달동을 거쳐 삼산동까지 운행하는 시내버스',
    operator: '울산여객',
  },
  {
    id: '702',
    number: '702',
    name: '태화강역 ⇄ 범서',
    origin: 'taehwagang',
    originName: '태화강역',
    terminal: 'gulhwa',
    terminalName: '굴화주공아파트',
    direction: 'outbound',
    headwayMin: 25,
    headwayNote: '평일 기준, 25분 간격',
    stops: ['taehwagang', 'namgu-office', 'taehwa', 'samsan', 'gulhwa'],
    color: '#14B8A6',
    type: '시내',
    description: '태화강역에서 출발하여 남구청, 태화동, 삼산을 거쳐 굴화까지 운행하는 노선',
    operator: '울산여객',
  },
  {
    id: '433',
    number: '433',
    name: '율리 ⇄ 태화강역',
    origin: 'yukrim',
    originName: '율리차고지',
    terminal: 'taehwagang',
    terminalName: '태화강역',
    direction: 'outbound',
    headwayMin: 30,
    headwayNote: '평일 기준, 30분 간격',
    stops: ['yukrim', 'unist', 'taehwa-bridge', 'taehwagang'],
    color: '#84CC16',
    type: '시내',
    description: '율리차고지에서 출발하여 울산대, 삼호교를 거쳐 태화강역까지 운행하는 노선 (사용자 아이디어 핵심 배경)',
    operator: '율리교통',
  },
  {
    id: '407',
    number: '407',
    name: '삼산 ⇄ 방어진',
    origin: 'samsan',
    originName: '삼산동',
    terminal: 'kkotbawi',
    terminalName: '꽃바위차고지',
    direction: 'outbound',
    headwayMin: 20,
    headwayNote: '평일 기준, 20분 간격',
    stops: ['samsan', 'taehwagang', 'johap', 'bangeojin', 'kkotbawi'],
    color: '#A855F7',
    type: '시내',
    description: '삼산동에서 출발하여 태화강역, 현대중공업, 방어진, 꽃바위차고지를 연결하는 노선',
    operator: '방어진교통',
  },
  {
    id: '205',
    number: '205',
    name: '옥동 ⇄ 농소',
    origin: 'daldong',
    originName: '달동',
    terminal: 'sincheon',
    terminalName: '신천',
    direction: 'outbound',
    headwayMin: 25,
    headwayNote: '평일 기준, 25분 간격',
    stops: ['daldong', 'samsan', 'taehwagang', 'hakseong', 'sincheon'],
    color: '#F43F5E',
    type: '시내',
    description: '달동에서 출발하여 삼산, 태화강역, 학성공원을 거쳐 신천까지 운행하는 노선',
    operator: '울산여객',
  },
  {
    id: '712',
    number: '712',
    name: '무거 ⇄ 방어진',
    origin: 'mugeo',
    originName: '무거복개천',
    terminal: 'kkotbawi',
    terminalName: '꽃바위차고지',
    direction: 'outbound',
    headwayMin: 30,
    headwayNote: '평일 기준, 30분 간격',
    stops: ['mugeo', 'taehwagang', 'johap', 'bangeojin', 'kkotbawi'],
    color: '#0EA5E9',
    type: '시내',
    description: '무거에서 출발하여 태화강역, 현대중공업, 방어진, 꽃바위차고지를 연결하는 노선',
    operator: '꽃바위교통',
  },
  {
    id: '413',
    number: '413',
    name: '울산대 ⇄ 문수경기장',
    origin: 'unist',
    originName: '울산대학교',
    terminal: 'munsu',
    terminalName: '문수경기장',
    direction: 'outbound',
    headwayMin: 20,
    headwayNote: '평일 기준, 20분 간격',
    stops: ['unist', 'samsan', 'munsu'],
    color: '#22C55E',
    type: '지선',
    description: '울산대학교에서 출발하여 삼산을 거쳐 문수경기장까지 운행하는 단거리 지선노선',
    operator: '율리교통',
  },
];

// ===== 예측 시뮬레이션 로직 (이전 버전과 동일, 프로세스 데이터 포함) =====

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function generateSeed(routeNumber: string, stopId: string, userSeed?: number): number {
  if (userSeed !== undefined) return userSeed;
  const str = `${routeNumber}-${stopId}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash = hash & 0xFFFFFFFF;
  }
  return Math.abs(hash) % 100000 + 1;
}

function simulateIntersectionDelay(stopId: string, rng: () => number): number {
  const baseDelays: Record<string, number> = {
    'ulsan-station': 20, 'kkotbawi': 15, 'bangeojin': 25, 'daewangam': 20,
    'johap': 35, 'unist': 45, 'sinbok': 20, 'taehwagang': 30, 'namgu-office': 25,
    'seongnam': 35, 'hakseong': 30, 'taehwa': 25, 'samsan': 50, 'daldong': 35,
    'munsu': 25, 'gulhwa': 20, 'mugeo': 30, 'bukgu-office': 20, 'ulsan-airport': 15,
    'sincheon': 25, 'ssangyong': 20, 'i-park': 15, 'dalcheon': 30, 'namchang': 10,
    'deokha': 15, 'eonha': 10, 'deulkkot': 10, 'yukrim': 10, 'taehwa-bridge': 25,
    'suseong': 20,
  };
  const base = baseDelays[stopId] || 30;
  return base * (0.6 + rng() * 0.8);
}

function simulateWeatherFactor(rng: () => number): { label: string; factor: number } {
  const r = rng();
  if (r < 0.5) return { label: '맑음', factor: 1.0 };
  if (r < 0.75) return { label: '흐림', factor: 1.05 };
  if (r < 0.9) return { label: '비', factor: 1.15 };
  return { label: '폭우/안개', factor: 1.3 };
}

function simulateEventFactor(routeNumber: string, stopId: string, rng: () => number): { label: string; factor: number } {
  const r = rng();
  if (r < 0.8) return { label: '없음', factor: 1.0 };
  if (stopId === 'unist' && (routeNumber === '5004' || routeNumber === '433')) {
    return { label: '울산대 방학/개강 시기', factor: 1.15 };
  }
  if (stopId === 'taehwagang') {
    return { label: '태화강역 주변 행사', factor: 1.1 };
  }
  if (stopId === 'samsan') {
    return { label: '삼산동 상권 혼잡', factor: 1.08 };
  }
  return { label: '지역 행사', factor: 1.1 };
}

function simulateOriginDeparture(
  route: BusRoute,
  rng: () => number
): { scheduled: string; predicted: string; delayMinutes: number; gapToNext: number } {
  const now = new Date();
  const headway = route.headwayMin;
  const scheduleInterval = headway;
  const minutesSinceMidnight = now.getHours() * 60 + now.getMinutes();
  const scheduledMinutes = Math.ceil(minutesSinceMidnight / scheduleInterval) * scheduleInterval;
  const scheduledHour = Math.floor(scheduledMinutes / 60) % 24;
  const scheduledMin = scheduledMinutes % 60;
  const scheduled = `${scheduledHour.toString().padStart(2, '0')}:${scheduledMin.toString().padStart(2, '0')}`;
  
  const baseDelay = 2 + rng() * 5;
  const eventDelay = rng() < 0.2 ? 3 + rng() * 5 : 0;
  const delayMinutes = baseDelay + eventDelay;
  
  const predictedMinutes = scheduledMinutes + delayMinutes;
  const predictedHour = Math.floor(predictedMinutes / 60) % 24;
  const predictedMin = Math.floor(predictedMinutes) % 60;
  const predicted = `${predictedHour.toString().padStart(2, '0')}:${predictedMin.toString().padStart(2, '0')}`;
  
  const gapToNext = headway - delayMinutes + (rng() - 0.5) * 4;
  return { scheduled, predicted, delayMinutes, gapToNext };
}

export function predictArrival(
  routeNumber: string,
  stopId: string,
  userSeed?: number
): PredictionResult {
  const seed = generateSeed(routeNumber, stopId, userSeed);
  const rng = seededRandom(seed);
  const route = SIMULATED_ROUTES.find(r => r.number === routeNumber);
  const stop = SIMULATED_STOPS.find(s => s.id === stopId);
  
  if (!route || !stop) {
    throw new Error('노선 또는 정류장을 찾을 수 없습니다.');
  }
  
  // 정류장이 해당 노선에 있는지 확인
  const stopsForKey = route.stopsOutbound || route.stopsInbound || route.stops;
  if (!stopsForKey.includes(stopId)) {
    throw new Error(`${routeNumber}번은 ${stop.name} 정류장에 정차하지 않습니다.`);
  }
  
  const originDep = simulateOriginDeparture(route, rng);
  
  const stopIndex = stopsForKey.indexOf(stopId);
  const originIndex = 0;
  const segmentCount = stopIndex;
  
  const baseSegmentTime = 3 + rng() * 4;
  
  let intersectionDelay = 0;
  for (let i = 0; i < segmentCount; i++) {
    const segStopId = stopsForKey[i];
    intersectionDelay += simulateIntersectionDelay(segStopId, rng);
  }
  
  const weather = simulateWeatherFactor(rng);
  const event = simulateEventFactor(routeNumber, stopId, rng);
  
  const drivingTime = segmentCount * baseSegmentTime * weather.factor * event.factor;
  const totalMinutes = originDep.delayMinutes + drivingTime + intersectionDelay / 60;
  
  const now = new Date();
  const arrivalMinutes = now.getHours() * 60 + now.getMinutes() + Math.round(totalMinutes);
  const arrivalHour = Math.floor(arrivalMinutes / 60) % 24;
  const arrivalMin = arrivalMinutes % 60;
  const predictedArrival = `${arrivalHour.toString().padStart(2, '0')}:${arrivalMin.toString().padStart(2, '0')}`;
  
  const baseCV = 0.15 + rng() * 0.35;
  const cv = Math.round(baseCV * 100) / 100;
  
  let confidence: '높음' | '보통' | '낮음';
  if (cv < 0.25) confidence = '높음';
  else if (cv < 0.38) confidence = '보통';
  else confidence = '낮음';
  
  const margin = totalMinutes * cv;
  const confidenceInterval = {
    min: Math.round(totalMinutes - margin),
    max: Math.round(totalMinutes + margin),
  };
  
  const factors: string[] = [];
  if (weather.factor !== 1.0) factors.push(`날씨: ${weather.label} (${Math.round((weather.factor - 1) * 100)}% 지연)`);
  if (event.factor !== 1.0) factors.push(`요인: ${event.label} (${Math.round((event.factor - 1) * 100)}% 지연)`);
  if (intersectionDelay > 60) factors.push(`교차로 신호 정체 누적: 약 ${Math.round(intersectionDelay)}초`);
  if (originDep.delayMinutes > 5) factors.push(`기점 출발 지연: +${Math.round(originDep.delayMinutes)}분`);
  if (segmentCount > 3) factors.push(`장거리 구간 (${segmentCount}개 정류장 통과)`);
  if (factors.length === 0) factors.push('예측에 영향을 주는 특이 요인 없음');
  
  const nextBusInfo = {
    headway: route.headwayMin,
    gapToNext: Math.round(originDep.gapToNext * 10) / 10,
    alert: originDep.gapToNext < route.headwayMin * 0.5 
      ? '앞차와 간격이 좁습니다. 속도 조절이 필요할 수 있어요.' 
      : undefined,
  };
  
  const process: PredictionProcess = {
    step1_origin: {
      scheduledTime: originDep.scheduled,
      predictedDeparture: originDep.predicted,
      delayMinutes: Math.round(originDep.delayMinutes * 10) / 10,
    },
    step2_segments: {
      count: segmentCount,
      averageTimePerSegment: Math.round(baseSegmentTime * 10) / 10,
      totalDrivingTime: Math.round(drivingTime * 10) / 10,
      intersectionDelaySeconds: Math.round(intersectionDelay),
    },
    step3_factors: {
      weather: weather,
      event: event,
      intersectionDelay: Math.round(intersectionDelay),
      originDelay: Math.round(originDep.delayMinutes * 10) / 10,
      segmentCount: segmentCount,
      segmentTimePer: Math.round(baseSegmentTime * 10) / 10,
    },
    step4_final: {
      totalMinutes: Math.round(totalMinutes),
      predictedArrival,
      predictedMinutesFromNow: Math.round(totalMinutes),
      cv,
      confidenceInterval,
      confidence,
    },
  };
  
  const directionLabel = route.direction === 'outbound' ? '기점→종점 방향' : '종점→기점 방향';
  
  return {
    routeNumber,
    routeName: route.name,
    stopName: stop.name,
    direction: directionLabel,
    predictedArrival,
    predictedMinutes: Math.round(totalMinutes),
    confidence,
    cv,
    isSimulation: true,
    dataLabel: '시뮬레이션',
    factors,
    confidenceInterval,
    nextBusInfo,
    process,
    seed,
  };
}

export function predictOriginDeparture(
  routeNumber: string,
  userSeed?: number
): {
  routeNumber: string;
  routeName: string;
  originName: string;
  terminalName: string;
  scheduledTime: string;
  predictedDeparture: string;
  delayMinutes: number;
  gapToNext: number;
  cv: number;
  isSimulation: true;
  dataLabel: '시뮬레이션';
  factors: string[];
  alert?: string;
  seed?: number;
} {
  const seed = generateSeed(routeNumber, 'origin', userSeed);
  const rng = seededRandom(seed);
  const route = SIMULATED_ROUTES.find(r => r.number === routeNumber);
  
  if (!route) throw new Error('노선을 찾을 수 없습니다.');
  
  const dep = simulateOriginDeparture(route, rng);
  const cv = 0.2 + rng() * 0.25;
  
  const factors: string[] = [];
  if (dep.delayMinutes > 5) factors.push('차고지 혼잡으로 인한 지연 가능성');
  if (rng() < 0.15) factors.push('기사 배차 지연 가능성 (15% 확률)');
  if (route.headwayMin >= 60) factors.push(`장거리 노선 (${route.headwayMin}분 배차, 지연 시 다음차 영향 큼)`);
  if (factors.length === 0) factors.push('시간표 대비 정상 범위 내 출발 예상');
  
  return {
    routeNumber,
    routeName: route.name,
    originName: route.originName,
    terminalName: route.terminalName,
    scheduledTime: dep.scheduled,
    predictedDeparture: dep.predicted,
    delayMinutes: Math.round(dep.delayMinutes * 10) / 10,
    gapToNext: Math.round(dep.gapToNext * 10) / 10,
    cv: Math.round(cv * 100) / 100,
    isSimulation: true,
    dataLabel: '시뮬레이션',
    factors,
    alert: dep.gapToNext < route.headwayMin * 0.5
      ? `앞차와 ${Math.round(dep.gapToNext)}분 간격으로 가깝습니다. 기사님, 속도 조절을 고려해 주세요.`
      : undefined,
    seed,
  };
}

export function getBusRoutes(): BusRoute[] {
  return SIMULATED_ROUTES;
}

export function getBusStops(): BusStop[] {
  return SIMULATED_STOPS;
}

export function getStopsForRoute(routeNumber: string, direction?: string): BusStop[] {
  const route = SIMULATED_ROUTES.find(r => r.number === routeNumber);
  if (!route) return [];
  
  const stopsForKey = direction === 'inbound' 
    ? route.stopsInbound || route.stops 
    : route.stopsOutbound || route.stops || route.stops;
  
  return SIMULATED_STOPS.filter(s => stopsForKey.includes(s.id));
}

export function getRouteById(id: string): BusRoute | undefined {
  return SIMULATED_ROUTES.find(r => r.id === id);
}

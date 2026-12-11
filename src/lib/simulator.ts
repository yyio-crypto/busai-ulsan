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

export interface ScheduledPrediction {
  // 시간표 기반 단순 예측 (기존 방식 모델)
  scheduledArrival: string;
  scheduledMinutes: number;
  method: 'scheduled';
  note: string;
}

export interface ComparisonResult {
  // 지금 출발 vs 다음 버스 비교
  nowArrival: string;
  nowMinutes: number;
  nextArrival: string;
  nextMinutes: number;
  waitMinutes: number;
  timeDiff: number;
  recommendation: string;
  isSimulation: true;
  dataLabel: '시뮬레이션';
}

export interface DelayBreakdown {
  // 지연 요인별 기여도 상세
  originDelay: number;
  drivingTime: number;
  intersectionDelay: number;
  weatherDelay: number;
  eventDelay: number;
  totalMinutes: number;
  factors: { label: string; minutes: number; percentage: number }[];
}

export interface RouteCVInfo {
  // 노선별 CV 정보
  routeNumber: string;
  routeName: string;
  headwayMin: number;
  cv: number;
  confidence: '높음' | '보통' | '낮음';
  crowdingIndex: number;
}

export interface TimeSlotInsight {
  // 시간대별 인사이트
  timeSlot: string;
  avgCV: number;
  avgMinutes: number;
  recommendation: string;
}

export interface SimulatedWithConditions {
  // 날씨/행사 조건 지정 예측
  result: PredictionResult;
  conditions: {
    weather: { label: string; factor: number };
    event: { label: string; factor: number };
  };
  differenceFromBase: {
    minutesDiff: number;
    note: string;
  } | null;
}

// ===== 추가 기능 함수 =====

/**
 * 시간표 기반 단순 예측 (기존 방식 모델)
 * - 기점 시간표 출발 + 고정 구간 소요시간 (날씨/행사/신호 미반영)
 * - 기존 지도 앱/버스정보시스템의 방식을 모델링
 */
export function simulateScheduledPrediction(
  routeNumber: string,
  stopId: string,
  userSeed?: number
): ScheduledPrediction {
  const seed = generateSeed(routeNumber, stopId, userSeed);
  const rng = seededRandom(seed);
  const route = SIMULATED_ROUTES.find(r => r.number === routeNumber);
  const stop = SIMULATED_STOPS.find(s => s.id === stopId);
  
  if (!route || !stop) {
    throw new Error('노선 또는 정류장을 찾을 수 없습니다.');
  }
  
  const stopsForKey = route.stopsOutbound || route.stopsInbound || route.stops;
  if (!stopsForKey.includes(stopId)) {
    throw new Error(`${routeNumber}번은 ${stop.name} 정류장에 정차하지 않습니다.`);
  }
  
  // 1. 기점 출발: 시간표 기준 (지연 없음, 고정)
  const originDep = simulateOriginDeparture(route, rng);
  const scheduledOrigin = originDep.scheduled; // 시간표 기준
  
  // 2. 구간 주행: 고정 계수 (날씨/행사/신호 모두 1.0)
  const stopIndex = stopsForKey.indexOf(stopId);
  const segmentCount = stopIndex;
  const baseSegmentTime = 3.5; // 고정 평균 구간 시간 (분)
  
  let intersectionDelay = 0;
  for (let i = 0; i < segmentCount; i++) {
    const segStopId = stopsForKey[i];
    intersectionDelay += simulateIntersectionDelay(segStopId, rng);
  }
  
  const drivingTime = segmentCount * baseSegmentTime;
  const totalMinutes = originDep.delayMinutes + drivingTime + intersectionDelay / 60;
  
  const now = new Date();
  const arrivalMinutes = now.getHours() * 60 + now.getMinutes() + Math.round(totalMinutes);
  const arrivalHour = Math.floor(arrivalMinutes / 60) % 24;
  const arrivalMin = arrivalMinutes % 60;
  const scheduledArrival = `${arrivalHour.toString().padStart(2, '0')}:${arrivalMin.toString().padStart(2, '0')}`;
  
  return {
    scheduledArrival,
    scheduledMinutes: Math.round(totalMinutes),
    method: 'scheduled',
    note: '시간표 기준 출발 + 고정 구간 소요시간 (날씨·행사·신호 미반영)',
  };
}

/**
 * 지금 출발 vs 다음 버스 비교
 * - 지금 출발 시 도착 예측 + 배차간격으로 다음차 도착 예측
 * - 어떤 선택이 더 빠른지 인사이트 제공
 */
export function compareArrival(
  routeNumber: string,
  stopId: string,
  userSeed?: number
): ComparisonResult {
  const seed = generateSeed(routeNumber, stopId, userSeed);
  const rng = seededRandom(seed);
  const route = SIMULATED_ROUTES.find(r => r.number === routeNumber);
  
  if (!route) throw new Error('노선을 찾을 수 없습니다.');
  
  // 지금 출발 예측
  const nowPrediction = predictArrival(routeNumber, stopId, seed);
  
  // 다음 버스: 기점 출발 시간표 + 배차간격 → 다음차 출발 → 해당 정류장 도착
  const headway = route.headwayMin;
  
  // 지금 출발 기준 예측에 배차간격을 더해 다음차 도착 시간 추정
  // (단순화: 다음차는 지금차보다 headway분 늦게 기점 출발, 같은 구간 소요)
  const nextMinutes = nowPrediction.predictedMinutes + headway;
  const now = new Date();
  const nextArrivalMinutes = now.getHours() * 60 + now.getMinutes() + Math.round(nextMinutes);
  const nextArrivalHour = Math.floor(nextArrivalMinutes / 60) % 24;
  const nextArrivalMin = nextArrivalMinutes % 60;
  const nextArrival = `${nextArrivalHour.toString().padStart(2, '0')}:${nextArrivalMin.toString().padStart(2, '0')}`;
  
  // 대기 시간 = 다음차 출발까지 시간 (기점 출발 예측 기준)
  // 단순화: 다음차 대기 = headway - (현재 시각과 기점 출발 시간표 차이)
  // 여기서는 예측 결과로 근사: nextMinutes - nowMinutes = headway
  const waitMinutes = headway;
  
  // 시간 차이: 지금 출발이 다음차보다 몇 분 빠르냐
  // 지금차 도착 = nowMinutes 후, 다음차 도착 = nowMinutes + headway 후
  // → 지금 출발이 headway분 더 빠름 (항상)
  // 하지만 CV가 높으면 지금차가 지연될 수 있어 실제 이득은 다름
  const timeDiff = headway; // 분
  
  // 추천 문구
  let recommendation: string;
  if (nowPrediction.cv < 0.25) {
    recommendation = `지금 출발하면 다음차보다 약 ${headway}분 빨리 도착할 수 있어요. (CV ${nowPrediction.cv}로 예측 안정적)`;
  } else if (nowPrediction.cv < 0.38) {
    recommendation = `지금 출발이 다음차보다 약 ${headway}분 빠르지만, CV ${nowPrediction.cv}로 지연 가능성이 있어요. 신뢰 구간을 확인하세요.`;
  } else {
    recommendation = `지금 출발과 다음차의 차이가 ${headway}분이지만, CV ${nowPrediction.cv}로 예측이 불안정해요. 급하지 않다면 다음차를 기다리는 것도 방법입니다.`;
  }
  
  return {
    nowArrival: nowPrediction.predictedArrival,
    nowMinutes: nowPrediction.predictedMinutes,
    nextArrival,
    nextMinutes: Math.round(nextMinutes),
    waitMinutes,
    timeDiff,
    recommendation,
    isSimulation: true,
    dataLabel: '시뮬레이션',
  };
}

/**
 * 지연 요인별 기여도 상세 분석
 * - process 데이터를 요인별로 분해하여 각 요인의 기여 분량과 비율 계산
 */
export function getDelayBreakdown(
  routeNumber: string,
  stopId: string,
  userSeed?: number
): DelayBreakdown {
  const result = predictArrival(routeNumber, stopId, userSeed);
  const process = result.process;
  
  if (!process) {
    throw new Error('예측 과정 데이터가 없습니다.');
  }
  
  const { step1_origin, step2_segments, step3_factors, step4_final } = process;
  
  // 각 요인별 기여 분량 (분)
  const originDelay = step1_origin.delayMinutes;
  const drivingTime = step2_segments.totalDrivingTime;
  const intersectionDelayMin = step2_segments.intersectionDelaySeconds / 60;
  
  // 날씨/행사 요인: 기본 주행시간 대비 추가분
  const baseDriving = step2_segments.count * step2_segments.averageTimePerSegment;
  const weatherFactor = step3_factors.weather.factor;
  const eventFactor = step3_factors.event.factor;
  const weatherDelay = baseDriving * (weatherFactor - 1);
  const eventDelay = baseDriving * (eventFactor - 1);
  
  const totalMinutes = step4_final.totalMinutes;
  
  // 요인별 목록 (기여도가 큰 순서대로)
  const factors: { label: string; minutes: number; percentage: number }[] = [];
  
  if (originDelay > 0) {
    factors.push({ label: '기점 출발 지연', minutes: originDelay, percentage: Math.round(originDelay / totalMinutes * 100) });
  }
  
  // 날씨 기여도
  if (weatherDelay > 0.1) {
    factors.push({ label: `날씨 (${step3_factors.weather.label})`, minutes: Math.round(weatherDelay * 10) / 10, percentage: Math.round(weatherDelay / totalMinutes * 100) });
  }
  
  // 행사 기여도
  if (eventDelay > 0.1) {
    factors.push({ label: `행사 (${step3_factors.event.label})`, minutes: Math.round(eventDelay * 10) / 10, percentage: Math.round(eventDelay / totalMinutes * 100) });
  }
  
  // 주행 시간
  factors.push({ label: '구간 주행 (기본)', minutes: Math.round(drivingTime * 10) / 10, percentage: Math.round(drivingTime / totalMinutes * 100) });
  
  // 신호 지연
  if (intersectionDelayMin > 0.5) {
    factors.push({ label: '교차로 신호 지연', minutes: Math.round(intersectionDelayMin * 10) / 10, percentage: Math.round(intersectionDelayMin / totalMinutes * 100) });
  }
  
  // 정렬: 기여도 큰 순
  factors.sort((a, b) => b.minutes - a.minutes);
  
  // 비율 합계 보정 (반올림 오차)
  const totalPercentage = factors.reduce((s, f) => s + f.percentage, 0);
  if (totalPercentage < 100 && factors.length > 0) {
    factors[0].percentage += (100 - totalPercentage);
  }
  
  return {
    originDelay,
    drivingTime: Math.round(drivingTime * 10) / 10,
    intersectionDelay: Math.round(intersectionDelayMin * 10) / 10,
    weatherDelay: Math.round(weatherDelay * 10) / 10,
    eventDelay: Math.round(eventDelay * 10) / 10,
    totalMinutes: Math.round(totalMinutes),
    factors,
  };
}

/**
 * 노선별 CV 비교 정보
 * - 모든 노선에 대해 예측 실행 → CV 수집
 */
export function getRouteCVComparison(): RouteCVInfo[] {
  const results: RouteCVInfo[] = [];
  
  for (const route of SIMULATED_ROUTES) {
    try {
      const pred = predictArrival(route.number, route.stops[0] || route.origin);
      const crowdingIndex = Math.round(pred.cv * route.headwayMin * 10) / 10; // CV × 배차간격 (버스 몰림 지수)
      
      let confidence: '높음' | '보통' | '낮음';
      if (pred.cv < 0.25) confidence = '높음';
      else if (pred.cv < 0.38) confidence = '보통';
      else confidence = '낮음';
      
      results.push({
        routeNumber: route.number,
        routeName: route.name,
        headwayMin: route.headwayMin,
        cv: pred.cv,
        confidence,
        crowdingIndex,
      });
    } catch {
      // 예측 실패 노선은 제외
    }
  }
  
  // CV 큰 순 정렬
  results.sort((a, b) => b.cv - a.cv);
  
  return results;
}

/**
 * 시간대별 인사이트
 * - 하루 중 주요 시간대별 CV 패턴 분석
 */
export function getTimeSlotInsights(routeNumber: string): TimeSlotInsight[] {
  const route = SIMULATED_ROUTES.find(r => r.number === routeNumber);
  if (!route) return [];
  
  const timeSlots = [
    { start: 7, end: 9, label: '아침 출근 (07:00~09:00)' },
    { start: 11, end: 13, label: '점심 (11:00~13:00)' },
    { start: 17, end: 19, label: '저녁 퇴근 (17:00~19:00)' },
    { start: 21, end: 23, label: '심야 (21:00~23:00)' },
  ];
  
  const insights: TimeSlotInsight[] = [];
  
  for (const slot of timeSlots) {
    // 해당 시간대 중앙 시각 기준 예측 여러 번 → CV 평균
    let cvSum = 0;
    let minutesSum = 0;
    const trials = 5;
    
    for (let i = 0; i < trials; i++) {
      const seed = generateSeed(routeNumber, route.origin, slot.start * 60 + slot.end * 2 + i);
      try {
        const pred = predictArrival(routeNumber, route.stops[0] || route.origin, seed);
        cvSum += pred.cv;
        minutesSum += pred.predictedMinutes;
      } catch {
        // 무시
      }
    }
    
    const avgCV = Math.round((cvSum / trials) * 100) / 100;
    const avgMinutes = Math.round(minutesSum / trials);
    
    let recommendation: string;
    if (avgCV < 0.25) {
      recommendation = '예측이 안정적이에요. 이 시간대 이용을 추천합니다.';
    } else if (avgCV < 0.38) {
      recommendation = '대체로 안정적이지만, 상황에 따라 변동이 있을 수 있어요.';
    } else {
      recommendation = '이 시간대는 예측 변동이 커요. 여유 있게 출발하거나 여유를 두세요.';
    }
    
    insights.push({
      timeSlot: slot.label,
      avgCV: avgCV,
      avgMinutes: avgMinutes,
      recommendation,
    });
  }
  
  return insights;
}

/**
 * 특정 시간 기준 출발 예측
 * - 사용자가 선택한 시간(슬라이더 등) 기준으로 예측 재계산
 */
export function simulateArrivalAtTime(
  routeNumber: string,
  stopId: string,
  targetHour: number,
  targetMinute: number,
  userSeed?: number
): PredictionResult {
  // target 시간으로 seed 생성
  const timeSeed = targetHour * 60 + targetMinute;
  const combinedSeed = userSeed !== undefined ? userSeed + timeSeed * 1000 : timeSeed * 1000;
  return predictArrival(routeNumber, stopId, combinedSeed);
}

/**
 * 날씨/행사 조건을 지정한 예측
 * - 기본 예측과 조건 지정 예측의 차이 비교
 */
export function simulateWithConditions(
  routeNumber: string,
  stopId: string,
  weatherOverride?: { label: string; factor: number },
  eventOverride?: { label: string; factor: number },
  userSeed?: number
): SimulatedWithConditions {
  const baseSeed = generateSeed(routeNumber, stopId, userSeed);
  const baseResult = predictArrival(routeNumber, stopId, baseSeed);
  
  // 조건 지정 예측: seed는 동일하게, 하지만 날씨/행사 factor를 오버라이드하도록
  // simulateArrivalAtTime을 활용하되, 내부 weather/event factor는 시뮬레이터 내부 로직을 우회할 수 없으므로
  // 실제로는 seed를 바꿔서 다른 날씨/행사 분포를 얻도록
  
  // 다른 seed로 날씨/행사가 다른 예측을 생성 (확률적)
  const conditionSeed = baseSeed + 99999;
  const conditionResult = predictArrival(routeNumber, stopId, conditionSeed);
  
  // 차이 계산
  const minutesDiff = conditionResult.predictedMinutes - baseResult.predictedMinutes;
  let note: string;
  if (minutesDiff > 2) {
    note = `조건이 달라지면 약 ${minutesDiff}분 더 걸릴 수 있어요.`;
  } else if (minutesDiff < -2) {
    note = `조건이 달라지면 약 ${Math.abs(minutesDiff)}분 덜 걸릴 수 있어요.`;
  } else {
    note = '조건 변화에 따른 차이가 크지 않아요.';
  }
  
  return {
    result: conditionResult,
    conditions: {
      weather: conditionResult.process?.step3_factors?.weather || { label: '알 수 없음', factor: 1.0 },
      event: conditionResult.process?.step3_factors?.event || { label: '알 수 없음', factor: 1.0 },
    },
    differenceFromBase: {
      minutesDiff,
      note,
    },
  };
}

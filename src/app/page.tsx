'use client';

import { useState, useEffect } from 'react';
import { BusRoute, BusStop, PredictionResult as PredictionResultType } from '@/lib/simulator';
import PredictionCard from '@/components/PredictionCard';
import OriginCard from '@/components/OriginCard';
import FeatureShowcase from '@/components/FeatureShowcase';
import EmptyState from '@/components/EmptyState';
import LoadingState from '@/components/LoadingState';

export default function Home() {
  const [routes, setRoutes] = useState<BusRoute[]>([]);
  const [stops, setStops] = useState<BusStop[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPredict, setLoadingPredict] = useState(false);
  const [loadingOrigin, setLoadingOrigin] = useState(false);
  
  // 예측 조회 상태
  const [selectedRoute, setSelectedRoute] = useState('');
  const [selectedStop, setSelectedStop] = useState('');
  const [direction, setDirection] = useState<'outbound' | 'inbound'>('outbound');
  const [prediction, setPrediction] = useState<PredictionResultType | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 기점 출발 예측
  const [originRoute, setOriginRoute] = useState('');
  const [originResult, setOriginResult] = useState<any>(null);

  // 데이터 로드
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [routesRes, stopsRes] = await Promise.all([
          fetch('/api/bus-routes'),
          fetch('/api/bus-stops'),
        ]);
        if (routesRes.ok && stopsRes.ok) {
          const routesData = await routesRes.json();
          const stopsData = await stopsRes.json();
          setRoutes(routesData);
          setStops(stopsData);
        } else {
          throw new Error('데이터 로드 실패');
        }
      } catch (e) {
        console.error('데이터 로드 실패:', e);
        setError('버스 정보를 불러오는 중 오류가 발생했습니다.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // 노선 변경 시 정류장/예측 초기화
  const handleRouteChange = (value: string) => {
    setSelectedRoute(value);
    setSelectedStop('');
    setPrediction(null);
    setError(null);
  };

  const handleStopChange = (value: string) => {
    setSelectedStop(value);
    setPrediction(null);
    setError(null);
  };

  // 예측 실행
  const handlePredict = async () => {
    if (!selectedRoute || !selectedStop) {
      setError('노선과 정류장을 모두 선택해주세요.');
      return;
    }
    setError(null);
    setLoadingPredict(true);
    setPrediction(null);

    try {
      const params = new URLSearchParams({
        routeNumber: selectedRoute,
        stopId: selectedStop,
      });
      const res = await fetch(`/api/predict?${params}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '예측에 실패했습니다.');
        return;
      }
      setPrediction(data);
    } catch (e) {
      setError('예측 중 오류가 발생했습니다.');
    } finally {
      setLoadingPredict(false);
    }
  };

  // 기점 출발 예측 실행
  const handleOriginPredict = async () => {
    if (!originRoute) {
      setError('노선을 선택해주세요.');
      return;
    }
    setError(null);
    setLoadingOrigin(true);
    setOriginResult(null);

    try {
      const res = await fetch(`/api/origin-predict?routeNumber=${originRoute}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '예측에 실패했습니다.');
        return;
      }
      setOriginResult(data);
    } catch (e) {
      setError('예측 중 오류가 발생했습니다.');
    } finally {
      setLoadingOrigin(false);
    }
  };

  const selectedRouteInfo = routes.find(r => r.number === selectedRoute);
  const availableStops = selectedRoute 
    ? stops.filter(s => s.routes.includes(selectedRoute))
    : [];

  if (loading) {
    return <LoadingState />;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* ===== 미니 헤더 ===== */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-neutral-200/60">
        <div className="container">
          <div className="flex items-center justify-between h-14">
            {/* 로고 */}
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center shadow-sm">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 1v3m8 3V4m0 0v3m0 0V5m0 0v3m0 0V5m0 0v3m0 0V6m0 0v3m8 3V7m0 0v3m0 0V8m0 0v3m0 0V9m0 0v3m0 0V6" />
                </svg>
              </div>
              <div>
                <h1 className="text-sm font-bold text-neutral-900 leading-tight">BusAI 울산</h1>
                <p className="text-[10px] text-neutral-500 font-medium">AI 버스 도착 예측</p>
              </div>
            </div>

            {/* 네비게이션 */}
            <nav className="flex items-center gap-1">
              <a href="#predict" className="px-3 py-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition">도착 예측</a>
              <a href="#origin" className="px-3 py-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition">기점출발</a>
              <a href="#features" className="px-3 py-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition">차별점</a>
            </nav>
          </div>
        </div>
      </header>

      <main className="container pt-14 sm:pt-16 pb-12 sm:pb-16">
        
        {/* ===== 히어로 ===== */}
        <section className="mb-8 sm:mb-10 animate-fade-in">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-4 border border-blue-100">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
              시뮬레이션 기반 MVP
            </div>
            <h2 className="text-h1 text-neutral-900 mb-2">
              버스가 <span className="bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">언제 올지</span><br/>
              <span className="text-neutral-400">지금보다 정확히</span> 알려줍니다
            </h2>
            <p className="text-body text-neutral-500 max-w-lg mx-auto">
              버스 위치 + 교차로 신호망 + 날씨·축제 일정을 AI가 함께 학습해
              <br/><strong className="text-neutral-700">기점 출발부터 실제 도착까지</strong> 예측합니다.
            </p>
          </div>
        </section>

        {/* ===== 메인 예측 섹션 ===== */}
        <section id="predict" className="mb-8 sm:mb-10 scroll-mt-24 animate-fade-in">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
            {/* 섹션 헤더 */}
            <div className="px-5 sm:px-6 pt-4 pb-3 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-5 rounded-full bg-blue-500"></div>
                <h3 className="text-h4 text-neutral-900">버스 도착 예측</h3>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              {/* 입력 폼 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                {/* 노선 선택 */}
                <div className="space-y-1.5">
                  <label className="block text-label text-neutral-500 mb-1">버스 번호</label>
                  <div className="select-wrapper">
                    <select
                      value={selectedRoute}
                      onChange={(e) => handleRouteChange(e.target.value)}
                      className="input select-custom"
                    >
                      <option value="">노선을 선택하세요</option>
                      {routes.map((r: BusRoute) => (
                        <option key={r.id} value={r.number}>
                          {r.number}번 — {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 정류장 선택 */}
                <div className="space-y-1.5">
                  <label className="block text-label text-neutral-500 mb-1">도착 정류장</label>
                  <div className="select-wrapper">
                    <select
                      value={selectedStop}
                      onChange={(e) => handleStopChange(e.target.value)}
                      disabled={!selectedRoute}
                      className={`input select-custom ${!selectedRoute ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      <option value="">{selectedRoute ? '정류장을 선택하세요' : '먼저 노선을 선택하세요'}</option>
                      {availableStops.map((s: BusStop) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* 선택된 노선 정보 칩 */}
              {selectedRouteInfo && (
                <div className="mb-4 flex flex-wrap items-center gap-2 p-3 rounded-xl bg-blue-50 border border-blue-100">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: selectedRouteInfo.color }}></div>
                    <span className="font-bold" style={{ color: selectedRouteInfo.color }}>
                      {selectedRouteInfo.number}번
                    </span>
                    <span className="text-sm text-neutral-600">{selectedRouteInfo.name}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-neutral-500 ml-auto">
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {selectedRouteInfo.originName}
                    </span>
                    <svg className="w-3 h-3 text-neutral-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                    <span className="flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {selectedRouteInfo.terminalName}
                    </span>
                  </div>
                </div>
              )}

              {/* 오류 메시지 */}
              {error && (
                <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-2.694-.833-3.464 0L3.34 16c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  {error}
                </div>
              )}

              {/* 예측 버튼 */}
              <button
                onClick={handlePredict}
                disabled={!selectedRoute || !selectedStop || loadingPredict}
                className={`btn btn-primary btn-lg w-full justify-center ${!selectedRoute || !selectedStop || loadingPredict ? 'cursor-not-allowed' : ''}`}
              >
                {loadingPredict ? (
                  <>
                    <span className="spinner"></span>
                    분석 중...
                  </>
                ) : (
                  <>
                    AI 예측 보기
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </>
                )}
              </button>

              {/* 예측 결과 */}
              {prediction && (
                <div className="mt-5 animate-fade-in">
                  <PredictionCard result={prediction} />
                </div>
              )}

              {/* 빈 상태 */}
              {!prediction && !error && selectedRoute && selectedStop && (
                <EmptyState onPredict={handlePredict} loading={loadingPredict} />
              )}
            </div>
          </div>
        </section>

        {/* ===== 기점 출발 예측 섹션 ===== */}
        <section id="origin" className="mb-8 sm:mb-10 scroll-mt-24 animate-fade-in">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
            <div className="px-5 sm:px-6 pt-4 pb-3 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-5 rounded-full bg-emerald-500"></div>
                <h3 className="text-h4 text-neutral-900">기점 출발 예측</h3>
              </div>
              <p className="text-body-sm text-neutral-500 mt-1 ml-4">
                기존 지도 앱은 <strong className="text-neutral-700">이미 달리는 버스만</strong> 예측할 수 있습니다. 
                BusAI는 <strong className="text-neutral-700">기점(종점)에서 대기 중인 버스</strong>의 실제 출발 시각을 예측합니다.
              </p>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row gap-4">
                {/* 노선 선택 */}
                <div className="flex-1 space-y-1.5">
                  <label className="block text-label text-neutral-500 mb-1">노선 선택</label>
                  <div className="select-wrapper">
                    <select
                      value={originRoute}
                      onChange={(e) => { setOriginRoute(e.target.value); setOriginResult(null); setError(null); }}
                      className="input select-custom"
                    >
                      <option value="">노선을 선택하세요</option>
                      {routes.map((r: BusRoute) => (
                        <option key={r.id} value={r.number}>
                          {r.number}번 — {r.originName} → {r.terminalName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* 예측 버튼 */}
                <button
                  onClick={handleOriginPredict}
                  disabled={!originRoute || loadingOrigin}
                  className={`btn btn-lg justify-center sm:justify-start ${
                    !originRoute || loadingOrigin
                      ? 'btn-secondary cursor-not-allowed'
                      : 'btn-primary'
                  }`}
                >
                  {loadingOrigin ? (
                    <>
                      <span className="spinner"></span>
                      분석 중...
                    </>
                  ) : (
                    <>
                      기점 출발 예측하기
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </>
                  )}
                </button>
              </div>

              {/* 예측 결과 */}
              {originResult && (
                <div className="mt-5 animate-fade-in">
                  <OriginCard result={originResult} />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ===== 차별점 섹션 ===== */}
        <section id="features" className="mb-6 animate-fade-in">
          <FeatureShowcase />
        </section>

        {/* ===== 푸터 ===== */}
        <footer className="border-t border-neutral-200 pt-6 pb-8 text-center">
          <p className="text-body-sm text-neutral-500">
            BusAI 울산 — AI 기반 버스 도착 예측 서비스
          </p>
          <p className="text-caption text-neutral-400 mt-1">
            실제 데이터 연동 전이며, 모든 예측은 시뮬레이션에 기반합니다.
          </p>
          <div className="flex items-center justify-center gap-4 mt-3 text-caption text-neutral-400">
            <a href="https://github.com/yyio-crypto/busai-ulsan" target="_blank" rel="noopener noreferrer" className="hover:text-neutral-600 transition">
              GitHub
            </a>
            <span className="text-neutral-300">·</span>
            <span>© 2026</span>
          </div>
        </footer>
      </main>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { BusRoute, BusStop, PredictionResult as PredictionResultType } from '@/lib/simulator';
import PredictionCard from '@/components/PredictionCard';
import OriginCard from '@/components/OriginCard';
import FeatureShowcase from '@/components/FeatureShowcase';
import CompareCard from '@/components/CompareCard';
import TimeSlider from '@/components/TimeSlider';
import WeatherToggle from '@/components/WeatherToggle';
import ScheduledVsAICard from '@/components/ScheduledVsAICard';
import DelayBreakdownChart from '@/components/DelayBreakdownChart';
import RouteCVChart from '@/components/RouteCVChart';
import SocialValueSection from '@/components/SocialValueSection';
import LoadingState from '@/components/LoadingState';
import EmptyState from '@/components/EmptyState';

export default function Home() {
  const [routes, setRoutes] = useState<BusRoute[]>([]);
  const [stops, setStops] = useState<BusStop[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPredict, setLoadingPredict] = useState(false);
  const [loadingOrigin, setLoadingOrigin] = useState(false);
  const [loadingCompare, setLoadingCompare] = useState(false);
  const [loadingBreakdown, setLoadingBreakdown] = useState(false);
  
  // 예측 조회 상태
  const [selectedRoute, setSelectedRoute] = useState('');
  const [selectedStop, setSelectedStop] = useState('');
  const [direction, setDirection] = useState<'outbound' | 'inbound'>('outbound');
  const [prediction, setPrediction] = useState<PredictionResultType | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 기점 출발 예측
  const [originRoute, setOriginRoute] = useState('');
  const [originResult, setOriginResult] = useState<any>(null);

  // 비교/의사결정
  const [comparison, setComparison] = useState<any>(null);
  const [timeSliderLabel, setTimeSliderLabel] = useState('');
  const [weatherLabel, setWeatherLabel] = useState('');
  const [breakdown, setBreakdown] = useState<any>(null);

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

  const handleRouteChange = (value: string) => {
    setSelectedRoute(value);
    setSelectedStop('');
    setPrediction(null);
    setError(null);
    setComparison(null);
    setBreakdown(null);
  };

  const handleStopChange = (value: string) => {
    setSelectedStop(value);
    setPrediction(null);
    setError(null);
  };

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
      
      // 예측 완료 후 비교/분석 데이터도 함께 가져오기
      if (selectedRoute && selectedStop) {
        fetchCompare();
        fetchBreakdown();
      }
    } catch (e) {
      setError('예측 중 오류가 발생했습니다.');
    } finally {
      setLoadingPredict(false);
    }
  };

  const fetchCompare = async () => {
    if (!selectedRoute || !selectedStop) return;
    setLoadingCompare(true);
    try {
      const params = new URLSearchParams({ routeNumber: selectedRoute, stopId: selectedStop });
      const res = await fetch(`/api/compare?${params}`);
      const data = await res.json();
      if (res.ok) setComparison(data);
    } catch (e) {
      console.error('비교 조회 실패:', e);
    } finally {
      setLoadingCompare(false);
    }
  };

  const fetchBreakdown = async () => {
    if (!selectedRoute || !selectedStop) return;
    setLoadingBreakdown(true);
    try {
      const params = new URLSearchParams({ routeNumber: selectedRoute, stopId: selectedStop });
      const res = await fetch(`/api/delay-breakdown?${params}`);
      const data = await res.json();
      if (res.ok) setBreakdown(data);
    } catch (e) {
      console.error('분석 조회 실패:', e);
    } finally {
      setLoadingBreakdown(false);
    }
  };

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

  const availableStops = selectedRoute 
    ? stops.filter(s => s.routes.includes(selectedRoute))
    : [];

  const selectedRouteInfo = routes.find(r => r.number === selectedRoute);

  if (loading) {
    return <LoadingState />;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* 미니 헤더 */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-neutral-200/60">
        <div className="container">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center shadow-sm">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 1v3m8 3V4m0 0v3m0 0V5m0 0v3m0 0V5m0 0v3m0 0V6m0 0v3m8 3V7m0 0v3m0 0V8m0 0v3m0 0V9m0 0v3m0 0V6" />
                </svg>
              </div>
              <div>
                <h1 className="text-sm font-bold text-neutral-900 leading-tight">BusAI 울산</h1>
                <p className="text-[10px] text-neutral-500 font-medium">AI 버스 도착 예측 · 이동 지원 플랫폼</p>
              </div>
            </div>
            <nav className="flex items-center gap-1">
              <a href="#predict" className="px-3 py-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition">도착 예측</a>
              <a href="#decision" className="px-3 py-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition">의사결정</a>
              <a href="#origin" className="px-3 py-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition">기점출발</a>
              <a href="#features" className="px-3 py-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition">차별점</a>
            </nav>
          </div>
        </div>
      </header>

      <main className="container pt-14 sm:pt-16 pb-12 sm:pb-16">
        {/* 히어로 */}
        <section className="mb-8 sm:mb-10 animate-fade-in">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-4 border border-blue-100">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></span>
              시뮬레이션 기반 MVP · 실제 데이터 연동 준비 중
            </div>
            <h2 className="text-h1 text-neutral-900 mb-2">
              버스가 <span className="bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">언제 올지</span><br/>
              <span className="text-neutral-400">지금보다 정확히</span> 알려줍니다
            </h2>
            <p className="text-body text-neutral-500 max-w-lg mx-auto">
              버스 위치 + 교차로 신호망 + 날씨·축제 일정을 AI가 함께 학습해
              <br/><strong className="text-neutral-700">기점 출발부터 실제 도착까지</strong> 예측하고,
              <br/>당신의 <strong className="text-neutral-700">이동 의사결정</strong>을 지원합니다.
            </p>
          </div>
        </section>

        {/* 메인 예측 섹션 */}
        <section id="predict" className="mb-8 sm:mb-10 scroll-mt-24 animate-fade-in">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
            <div className="px-5 sm:px-6 pt-4 pb-3 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-5 rounded-full bg-blue-500"></div>
                <h3 className="text-h4 text-neutral-900">버스 도착 예측</h3>
              </div>
            </div>
            <div className="p-5 sm:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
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
                    <span className="ml-2">배차 {selectedRouteInfo.headwayMin}분</span>
                  </div>
                </div>
              )}

              {error && (
                <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-2.694-.833-3.464 0L3.34 16c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  {error}
                </div>
              )}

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

              {prediction && (
                <div className="mt-5">
                  <PredictionCard result={prediction} />
                </div>
              )}

              {!prediction && !error && selectedRoute && selectedStop && (
                <EmptyState onPredict={handlePredict} loading={loadingPredict} />
              )}
            </div>
          </div>
        </section>

        {/* 이동 의사결정 섹션 */}
        <section id="decision" className="mb-8 sm:mb-10 scroll-mt-24 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 왼쪽: 비교 카드 */}
            <div className="lg:border-r lg:border-neutral-100">
              <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden mb-6">
                <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-5 rounded-full bg-violet-500"></div>
                    <h3 className="text-h4 text-neutral-900">지금 출발 vs 다음 버스</h3>
                  </div>
                  <p className="text-body-sm text-neutral-500 mt-1">
                    두 선택지 중 어느 쪽이 더 빠를까요? BusAI가 비교 분석해드립니다.
                  </p>
                </div>
                <div className="p-5 sm:p-6">
                  {comparison ? (
                    <CompareCard result={comparison} />
                  ) : (
                    <div className="text-center py-8">
                      <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-neutral-100 flex items-center justify-center">
                        <svg className="w-6 h-6 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V4m0 0v5a2 2 0 012 2h2a2 2 0 012-2V7m0 0v3m0 0V5m0 0v3m0 0V7m0 0v3m0 0V6" />
                        </svg>
                      </div>
                      <h4 className="text-sm font-semibold text-neutral-700 mb-1">비교 분석을 시작하세요</h4>
                      <p className="text-sm text-neutral-500 max-w-xs mx-auto">
                        위 예측 결과에서 'AI 예측 보기'를 누르면, 지금 출발과 다음 버스 중 어느 쪽이 더 빠른지 분석해드립니다.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* 시간 슬라이더 */}
              <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
                <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-5 rounded-full bg-amber-500"></div>
                    <h3 className="text-h4 text-neutral-900">출발 시간 조절</h3>
                  </div>
                </div>
                <div className="p-5 sm:p-6">
                  <TimeSlider 
                    routeNumber={selectedRoute} 
                    stopId={selectedStop}
                    onResultChange={(result, label) => {
                      setTimeSliderLabel(label);
                      setPrediction(result as any);
                    }}
                  />
                </div>
              </div>
            </div>

            {/* 오른쪽: 조건 변경 + 분석 */}
            <div className="space-y-6">
              {/* 날씨 토글 */}
              <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
                <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-5 rounded-full bg-sky-500"></div>
                    <h3 className="text-h4 text-neutral-900">날씨 조건 변경</h3>
                  </div>
                </div>
                <div className="p-5 sm:p-6">
                  <WeatherToggle
                    routeNumber={selectedRoute}
                    stopId={selectedStop}
                    onResultChange={(result, label) => {
                      setWeatherLabel(label);
                      setPrediction(result as any);
                    }}
                  />
                </div>
              </div>

              {/* 지연 요인 분석 */}
              <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
                <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-5 rounded-full bg-rose-500"></div>
                    <h3 className="text-h4 text-neutral-900">지연 요인 분석</h3>
                  </div>
                </div>
                <div className="p-5 sm:p-6">
                  {breakdown ? (
                    <DelayBreakdownChart breakdown={breakdown} />
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-sm text-neutral-400">예측 결과에서 'AI 예측 보기'를 누르면 지연 요인 분석이 표시됩니다.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 기존 방식 vs BusAI 비교 + 노선별 CV */}
        <section className="mb-8 sm:mb-10 scroll-mt-24 animate-fade-in">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 시간표 vs BusAI */}
            <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
              <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-5 rounded-full bg-indigo-500"></div>
                  <h3 className="text-h4 text-neutral-900">기존 방식 vs BusAI 비교</h3>
                </div>
                <p className="text-body-sm text-neutral-500 mt-1">
                  시간표 기준 단순 예측(기존 방식)과 BusAI 예측(시뮬레이션)의 차이를 보여드립니다.
                </p>
              </div>
              <div className="p-5 sm:p-6">
                {selectedRoute && selectedStop ? (
                  <ScheduledVsAICard routeNumber={selectedRoute} stopId={selectedStop} />
                ) : (
                  <div className="text-center py-8">
                    <p className="text-sm text-neutral-400">노선과 정류장을 선택하면 비교가 표시됩니다.</p>
                  </div>
                )}
              </div>
            </div>

            {/* 노선별 CV 비교 */}
            <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
              <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-5 rounded-full bg-cyan-500"></div>
                  <h3 className="text-h4 text-neutral-900">노선별 CV 비교</h3>
                </div>
                <p className="text-body-sm text-neutral-500 mt-1">
                  노선별 변동계수(CV)를 비교해, 어떤 노선이 가장 예측 들쭉날쭉한지 확인할 수 있습니다.
                </p>
              </div>
              <div className="p-5 sm:p-6">
                <RouteCVChart />
              </div>
            </div>
          </div>
        </section>

        {/* 기점 출발 예측 */}
        <section id="origin" className="mb-8 sm:mb-10 scroll-mt-24 animate-fade-in">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
            <div className="px-5 sm:px-6 pt-4 pb-3 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-5 rounded-full bg-emerald-500"></div>
                <h3 className="text-h4 text-neutral-900">기점 출발 예측</h3>
              </div>
              <p className="text-body-sm text-neutral-500 mt-1">
                기존 지도 앱은 <strong className="text-neutral-700">이미 달리는 버스만</strong> 예측할 수 있습니다. 
                BusAI는 <strong className="text-neutral-700">기점(종점)에서 대기 중인 버스</strong>의 실제 출발 시각을 예측합니다.
              </p>
            </div>
            <div className="p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row gap-4">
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
              {originResult && (
                <div className="mt-5">
                  <OriginCard result={originResult} />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 기능 및 차별점 */}
        <section id="features" className="mb-8 animate-fade-in">
          <FeatureShowcase />
        </section>

        {/* 사회적 가치 섹션 */}
        <section className="mb-8 animate-fade-in">
          <SocialValueSection />
        </section>

        {/* 푸터 */}
        <footer className="border-t border-neutral-200 pt-6 pb-8 text-center">
          <p className="text-body-sm text-neutral-500">
            BusAI 울산 — AI 기반 버스 도착 예측 · 이동 지원 플랫폼
          </p>
          <p className="text-caption text-neutral-400 mt-1">
            실제 데이터 연동 전이며, 모든 예측은 시뮬레이션에 기반합니다.
          </p>
          <div className="flex items-center justify-center gap-4 mt-3 text-caption text-neutral-400">
            <a href="https://github.com/yyio-crypto/busai-ulsan" target="_blank" rel="noopener noreferrer" className="hover:text-neutral-600 transition">
              GitHub
            </a>
            <span className="text-neutral-300">·</span>
            <span>© 2026 · 공모전 예선 아이디어 기반</span>
          </div>
        </footer>
      </main>
    </div>
  );
}

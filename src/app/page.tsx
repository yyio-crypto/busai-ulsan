'use client';

import { useState, useEffect } from 'react';
import PredictionResult from '@/components/PredictionResult';
import OriginPredict from '@/components/OriginPredict';
import FeatureSection from '@/components/FeatureSection';
import PredictionProcessPanel from '@/components/PredictionProcessPanel';
import { BusRoute, BusStop, PredictionResult as PredictionResultType } from '@/lib/simulator';

export default function Home() {
  const [routes, setRoutes] = useState<BusRoute[]>([]);
  const [stops, setStops] = useState<BusStop[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  
  // 예측 조회 상태
  const [selectedRoute, setSelectedRoute] = useState('');
  const [selectedStop, setSelectedStop] = useState('');
  const [predicting, setPredicting] = useState(false);
  const [prediction, setPrediction] = useState<PredictionResultType | null>(null);
  const [error, setError] = useState('');

  // 기점 출발 예측
  const [originRoute, setOriginRoute] = useState('');
  const [originPredicting, setOriginPredicting] = useState(false);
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
          
          // '모든 정류장' 옵션 추가
          const allStops = [{ id: 'all', name: '모든 정류장', routes: routesData.map((r: BusRoute) => r.number) }, ...stopsData];
          setStops(allStops);
        }
      } catch (e) {
        console.error('데이터 로드 실패:', e);
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, []);

  // 노선 선택 시 해당 노선 정류장만 필터링
  const availableStops = selectedRoute
    ? stops.filter(s => s.routes.includes(selectedRoute))
    : stops.filter(s => s.id !== 'all');

  // 예측 실행
  const handlePredict = async () => {
    if (!selectedRoute || !selectedStop) {
      setError('노선과 정류장을 모두 선택해주세요.');
      return;
    }
    setError('');
    setPredicting(true);
    setPrediction(null);

    try {
      const res = await fetch(`/api/predict?routeNumber=${selectedRoute}&stopId=${selectedStop}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || '예측에 실패했습니다.');
        return;
      }
      setPrediction(data);
    } catch (e) {
      setError('예측 중 오류가 발생했습니다.');
    } finally {
      setPredicting(false);
    }
  };

  // 기점 출발 예측 실행
  const handleOriginPredict = async () => {
    if (!originRoute) {
      setError('노선을 선택해주세요.');
      return;
    }
    setError('');
    setOriginPredicting(true);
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
      setOriginPredicting(false);
    }
  };

  if (loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-slate-500 text-sm">버스 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* ===== 헤더 ===== */}
      <header className="sticky top-0 z-50 glass border-b border-slate-200/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-emerald-400 flex items-center justify-center text-white text-lg shadow-sm">
              🚌
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 leading-tight">BusAI 울산</h1>
              <p className="text-[10px] text-slate-500 font-medium tracking-wide">AI 기반 버스 도착 예측</p>
            </div>
          </div>
          <nav className="flex items-center gap-1 sm:gap-3">
            <a href="#predict" className="text-sm font-medium text-slate-600 hover:text-slate-900 px-2 py-1.5 rounded-lg hover:bg-slate-100 transition">예측</a>
            <a href="#origin" className="text-sm font-medium text-slate-600 hover:text-slate-900 px-2 py-1.5 rounded-lg hover:bg-slate-100 transition">기점출발</a>
            <a href="#features" className="text-sm font-medium text-slate-600 hover:text-slate-900 px-2 py-1.5 rounded-lg hover:bg-slate-100 transition">차별점</a>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">

        {/* ===== 히어로 ===== */}
        <section className="mb-10 sm:mb-14 text-center animate-fade-in">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-4 border border-blue-200/60">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            시뮬레이션 기반 MVP
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight mb-3">
            버스가 <span className="gradient-text">언제 올지</span><br/>
            <span className="text-slate-400">지금보다 정확히</span> 알려줍니다
          </h2>
          <p className="text-slate-500 max-w-lg mx-auto text-sm sm:text-base leading-relaxed">
            버스 위치 + 교차로 신호망 + 날씨·축제 일정을 AI가 함께 학습해<br/>
            <strong className="text-slate-700">기점 출발부터 실제 도착까지</strong> 예측합니다.
          </p>
        </section>

        {/* ===== 예측 섹션 ===== */}
        <section id="predict" className="mb-12 sm:mb-16 scroll-mt-24 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 sm:p-8">
            <h3 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
              <span className="w-1.5 h-5 bg-blue-500 rounded-full"></span>
              버스 도착 예측
            </h3>

            {/* 입력 폼 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">버스 번호</label>
                <select
                  value={selectedRoute}
                  onChange={(e) => { setSelectedRoute(e.target.value); setSelectedStop(''); setPrediction(null); }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition appearance-none cursor-pointer"
                >
                  <option value="">노선을 선택하세요</option>
                  {routes.map((r: BusRoute) => (
                    <option key={r.id} value={r.number}>
                      {r.number}번 — {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">정류장</label>
                <select
                  value={selectedStop}
                  onChange={(e) => { setSelectedStop(e.target.value); setPrediction(null); }}
                  disabled={!selectedRoute}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition appearance-none cursor-pointer ${
                    !selectedRoute
                      ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                      : 'border-slate-200 bg-white text-slate-900 focus:border-blue-400'
                  }`}
                >
                  <option value="">{selectedRoute ? '정류장을 선택하세요' : '먼저 노선을 선택하세요'}</option>
                  {availableStops.map((s: BusStop) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {error && (
              <div className="mb-4 px-4 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                <span className="text-base">⚠️</span>
                {error}
              </div>
            )}

            {/* 예측 버튼 */}
            <button
              onClick={handlePredict}
              disabled={!selectedRoute || !selectedStop || predicting}
              className={`w-full py-3 rounded-xl font-semibold text-base transition-all ${
                !selectedRoute || !selectedStop || predicting
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:from-blue-700 hover:to-blue-600 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/35 active:scale-[0.98]'
              }`}
            >
              {predicting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="spinner !w-5 !h-5 !border-2"></span>
                  예측 중...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  AI 예측 보기
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              )}
            </button>

            {/* 예측 결과 */}
            {prediction && (
              <div className="mt-6 animate-fade-in space-y-4">
                <PredictionResult result={prediction} />
                {prediction.process && (
                  <PredictionProcessPanel 
                    process={prediction.process} 
                    routeNumber={prediction.routeNumber}
                    stopName={prediction.stopName}
                  />
                )}
              </div>
            )}
          </div>
        </section>

        {/* ===== 기점 출발 예측 섹션 (차별점) ===== */}
        <section id="origin" className="mb-12 sm:mb-16 scroll-mt-24 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 sm:p-8">
            <h3 className="text-lg font-bold text-slate-900 mb-2 flex items-center gap-2">
              <span className="w-1.5 h-5 bg-emerald-500 rounded-full"></span>
              기점 출발 예측
            </h3>
            <p className="text-slate-500 text-sm mb-5">
              기존 지도 앱은 <strong className="text-slate-700">이미 달리는 버스만</strong> 예측할 수 있습니다.
              BusAI는 <strong className="text-slate-700">기점(종점)에서 대기 중인 버스</strong>의 실제 출발 시각을 예측합니다.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">노선 선택</label>
                <select
                  value={originRoute}
                  onChange={(e) => { setOriginRoute(e.target.value); setOriginResult(null); }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400 transition appearance-none cursor-pointer"
                >
                  <option value="">노선을 선택하세요</option>
                  {routes.map((r: BusRoute) => (
                    <option key={r.id} value={r.number}>
                      {r.number}번 — 출발지: {r.originName}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={handleOriginPredict}
                disabled={!originRoute || originPredicting}
                className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all self-start sm:self-auto ${
                  !originRoute || originPredicting
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white hover:from-emerald-700 hover:to-emerald-600 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/35 active:scale-[0.98]'
                }`}
              >
                {originPredicting ? (
                  <span className="flex items-center gap-2">
                    <span className="spinner !w-4 !h-4 !border-2"></span>
                    분석 중...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    기점 출발 예측하기
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </span>
                )}
              </button>
            </div>

            {originResult && (
              <div className="mt-5 animate-fade-in">
                <OriginPredict result={originResult} />
              </div>
            )}
          </div>
        </section>

        {/* ===== 차별점 섹션 ===== */}
        <section id="features" className="mb-8 animate-fade-in">
          <FeatureSection />
        </section>

        {/* ===== 푸터 ===== */}
        <footer className="border-t border-slate-200 pt-6 pb-8 text-center text-sm text-slate-400">
          <p className="mb-1">BusAI 울산 — AI 기반 버스 도착 예측 서비스 (시뮬레이션 MVP)</p>
          <p>실제 데이터 연동 전이며, 모든 예측은 시뮬레이션에 기반합니다.</p>
          <p className="mt-2 text-xs">© 2026 · 공모전 예선 아이디어 기반 개발</p>
        </footer>
      </main>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import RouteStopSelector from '@/components/RouteStopSelector';
import PredictionResultCard from '@/components/PredictionResultCard';
import OriginPredictCard from '@/components/OriginPredictCard';
import FeatureSection from '@/components/FeatureSection';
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
          setStops(stopsData);
        }
      } catch (e) {
        console.error('데이터 로드 실패:', e);
        setError('버스 정보를 불러오는 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, []);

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
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-emerald-400 flex items-center justify-center mx-auto mb-4 shadow-lg animate-pulse">
            <span className="text-white text-lg">🚌</span>
          </div>
          <p className="text-slate-500 text-sm">버스 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ===== 헤더 ===== */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-emerald-400 flex items-center justify-center text-white text-lg shadow-sm">
                🚌
              </div>
              <div>
                <h1 className="text-base font-bold text-slate-900 leading-tight">BusAI 울산</h1>
                <p className="text-[10px] text-slate-500 font-medium">AI 기반 버스 도착 예측</p>
              </div>
            </div>
            <nav className="flex items-center gap-1">
              <a href="#predict" className="text-sm font-medium text-slate-500 hover:text-slate-900 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition">예측</a>
              <a href="#origin" className="text-sm font-medium text-slate-500 hover:text-slate-900 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition">기점출발</a>
              <a href="#features" className="text-sm font-medium text-slate-500 hover:text-slate-900 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition">차별점</a>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10">

        {/* ===== 히어로 ===== */}
        <section className="mb-8 text-center animate-fade-in">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-4 border border-blue-200/60">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
            시뮬레이션 기반 MVP · 실제 데이터 연동 준비 중
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight mb-2">
            버스가 <span className="bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">언제 올지</span><br/>
            <span className="text-slate-400">지금보다 정확히</span> 알려줍니다
          </h2>
          <p className="text-slate-500 text-sm max-w-lg mx-auto leading-relaxed">
            버스 위치 + 교차로 신호망 + 날씨·축제 일정까지 AI가 함께 학습해<br/>
            <strong className="text-slate-700">기점 출발부터 실제 도착까지</strong> 예측합니다.
          </p>
        </section>

        {/* ===== 예측 섹션 ===== */}
        <section id="predict" className="mb-8 scroll-mt-24 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-base font-bold text-slate-900">버스 도착 예측</h3>
            </div>
            
            <div className="p-5 sm:p-6">
              <RouteStopSelector 
                routes={routes}
                stops={stops}
                selectedRoute={selectedRoute}
                onRouteChange={setSelectedRoute}
                onStopChange={setSelectedStop}
              />

              {error && (
                <div className="mt-4 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                  <span className="text-base">⚠️</span>
                  {error}
                </div>
              )}

              <button
                onClick={handlePredict}
                disabled={!selectedRoute || !selectedStop || predicting}
                className={`mt-4 w-full py-3 rounded-xl font-semibold text-base transition-all ${
                  !selectedRoute || !selectedStop || predicting
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:from-blue-700 hover:to-blue-600 shadow-lg shadow-blue-500/25 hover:shadow-blue-500/35 active:scale-[0.98]'
                }`}
              >
                {predicting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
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

              {prediction && (
                <div className="mt-5">
                  <PredictionResultCard result={prediction} />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ===== 기점 출발 예측 섹션 ===== */}
        <section id="origin" className="mb-8 scroll-mt-24 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
            <div className="px-5 sm:px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <h3 className="text-base font-bold text-slate-900">기점 출발 예측</h3>
            </div>

            <div className="p-5 sm:p-6">
              <p className="text-slate-500 text-sm mb-4">
                기존 지도 앱은 <strong className="text-slate-700">이미 달리는 버스만</strong> 예측할 수 있습니다.
                BusAI는 <strong className="text-slate-700">기점(종점)에서 대기 중인 버스</strong>의 실제 출발 시각을 예측합니다.
                <span className="block sm:inline text-[10px] text-slate-400 mt-1 sm:mt-0">※ 현재 시뮬레이션 기반 개념 시연</span>
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">노선 선택</label>
                  <select
                    value={originRoute}
                    onChange={(e) => { setOriginRoute(e.target.value); setOriginResult(null); }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400 transition appearance-none cursor-pointer bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22%23334155%22%3E%3Cpath%20d%3D%22M5.23%207.21a.75.75%200%20011.06.02L10%2011.168l3.71-3.938a.75.75%200%20111.082%201.058l-4.25%204.5a.75.75%200%2001-1.082-.02L10%2011.168%20l-3.71-3.938a.75.75%200%2001.02-1.06z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:20px_20px] bg-[right_10px_center] bg-no-repeat"
                  >
                    <option value="">노선을 선택하세요</option>
                    {routes.map((r: BusRoute) => (
                      <option key={r.id} value={r.number}>
                        {r.number}번 — {r.originName} → {r.terminalName}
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
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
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
                <div className="mt-5">
                  <OriginPredictCard result={originResult} />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ===== 차별점 섹션 ===== */}
        <section id="features" className="mb-8 animate-fade-in">
          <FeatureSection />
        </section>

        {/* ===== 푸터 ===== */}
        <footer className="border-t border-slate-200 pt-6 pb-8 text-center text-sm text-slate-400">
          <p className="mb-1">BusAI 울산 — AI 기반 버스 도착 예측 서비스 (시뮬레이션 MVP)</p>
          <p className="text-xs">실제 데이터 연동 전이며, 모든 예측은 시뮬레이션에 기반합니다.</p>
          <p className="mt-2 text-[10px]">© 2026 · 공모전 예선 아이디어 기반 개발 · https://busai-ulsan.vercel.app</p>
        </footer>
      </main>
    </div>
  );
}

'use client';

interface Props {
  result: {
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
  };
}

export default function OriginPredict({ result }: Props) {
  const { routeNumber, originName, scheduledTime, predictedDeparture, delayMinutes, gapToNext, cv, isSimulation, factors, alert } = result;

  return (
    <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4">
      {/* 시뮬레이션 라벨 */}
      <div className="flex justify-end">
        <span className="simulation-badge">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          시뮬레이션 데이터 기반
        </span>
      </div>

      {/* 핵심 예측 */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          {originName} ({routeNumber}번 기점) 출발 예측
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 mb-0.5">시간표 기준</p>
            <p className="text-lg font-bold text-slate-600">{scheduledTime}</p>
          </div>
          <div className="flex items-end">
            <div className="h-10 w-px bg-slate-200"></div>
            <div className="mb-0.5">
              <p className="text-[10px] uppercase tracking-wider text-slate-400 mb-0.5">AI 예측 (실제)</p>
              <p className="text-2xl font-extrabold gradient-text">{predictedDeparture}</p>
              <p className="text-xs text-slate-500">시간표보다 <strong className="text-amber-600">+{delayMinutes}분</strong> 지연 예상</p>
            </div>
          </div>
        </div>
      </div>

      {/* 변동계수 */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs">
          <span className="text-slate-500">기점 예측 변동계수(CV)</span>
          <span className="font-mono text-slate-700">{cv.toFixed(2)}</span>
        </div>
        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
          <div className="h-full bg-amber-400 rounded-full" style={{ width: `${Math.max(15, 100 - cv * 200)}%` }}></div>
        </div>
        <p className="text-[10px] text-slate-400">기점 출발은 운행 기록 부족으로 일반 구간보다 예측 불확실성이 높습니다.</p>
      </div>

      {/* 영향 요인 */}
      <div>
        <p className="text-xs font-semibold text-slate-600 mb-2">출발 예측에 반영된 요소</p>
        <ul className="space-y-1">
          {factors.map((f, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
              <span className="text-emerald-400 mt-0.5 flex-shrink-0">•</span>
              {f}
            </li>
          ))}
        </ul>
      </div>

      {/* 앞차 간격 / 기사 피드백 */}
      {alert && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-800 mb-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01" />
            </svg>
            기사님 피드백 (시범 기능)
          </div>
          <p className="text-sm text-amber-700">{alert}</p>
          <p className="mt-2 text-[10px] text-amber-500">* 실제 서비스에서는 기사 단말기로 음성 안내가 전달됩니다.</p>
        </div>
      )}

      {!alert && (
        <div className="rounded-lg bg-blue-50 border border-blue-200/60 p-3">
          <p className="text-xs text-blue-700 flex items-center gap-1.5">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            앞차와 {gapToNext}분 간격으로 정상 범위입니다.
          </p>
        </div>
      )}
    </div>
  );
}

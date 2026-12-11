'use client';

interface Props {
  result: {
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
  };
}

export default function OriginPredictCard({ result }: Props) {
  const { 
    routeNumber, routeName, originName, terminalName,
    scheduledTime, predictedDeparture, delayMinutes, 
    gapToNext, cv, dataLabel, factors, alert 
  } = result;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* 핵심 예측 */}
      <div className="bg-gradient-to-br from-emerald-700 to-emerald-900 rounded-2xl p-5 sm:p-6 text-white shadow-lg">
        <div className="flex justify-end mb-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-white/80 text-[10px] font-medium border border-white/10">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            {dataLabel}
          </span>
        </div>

        <div className="flex items-center gap-2 mb-4 text-sm text-white/70">
          <span className="font-medium text-white/90">기점 출발 예측</span>
          <span className="w-1 h-1 rounded-full bg-white/40"></span>
          <span className="text-white/90 font-medium">{routeName}</span>
        </div>

        <p className="text-center text-white/60 text-sm mb-3">
          <span className="font-medium text-white/80">{originName}</span>에서 대기 중인 
          <span className="font-medium text-white/80">{routeNumber}번</span> 버스의 실제 출발 시각 예측
        </p>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-white/50 mb-1">시간표 기준 출발</p>
            <p className="text-2xl font-bold text-white/80">{scheduledTime}</p>
          </div>
          <div className="flex items-center justify-end">
            <div className="h-10 w-px bg-white/20 mb-3"></div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-wider text-white/50 mb-1">AI 예측 (실제 출발)</p>
              <p className="text-3xl font-extrabold text-white mb-1">{predictedDeparture}</p>
              <p className="text-sm text-amber-300">시간표보다 <strong className="text-white">+{delayMinutes}분</strong> 지연 예상</p>
            </div>
          </div>
        </div>
      </div>

      {/* 변동계수 */}
      <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-sm font-semibold text-slate-700">기점 예측 변동계수 (CV)</h4>
          <span className="text-lg font-bold text-amber-600">{cv.toFixed(2)}</span>
        </div>
        <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-amber-400 rounded-full transition-all"
            style={{ width: `${Math.max(15, 100 - cv * 200)}%` }}
          ></div>
        </div>
        <p className="text-[10px] text-slate-400 mt-2">
          기점 출발은 실제 운행 기록 부족으로 일반 구간보다 예측 불확실성이 높습니다. 
          실제 데이터 연동 시 정확도가 향상됩니다.
        </p>
      </div>

      {/* 영향 요인 */}
      <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
        <h4 className="text-xs font-semibold text-slate-600 mb-2.5 flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.707-.707" />
          </svg>
          출발 예측에 반영된 요소
        </h4>
        <ul className="space-y-1">
          {factors.map((f, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0"></span>
              <span className="text-slate-600">{f}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 간격 정보 / 기사 피드백 */}
        {alert && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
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
          <div className="rounded-xl bg-blue-50 border border-blue-200/60 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-700">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              간격 정보
            </div>
            <p className="text-sm text-blue-600 mt-1">
              앞차와 <strong className="text-blue-800">{gapToNext}분</strong> 간격으로 정상 범위입니다.
              배차 간격({routeNumber}번 기준) 내에서 안정적으로 운행될 것으로 예상됩니다.
            </p>
          </div>
        )}

      {/* 노선 정보 */}
      <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
        <h4 className="text-xs font-semibold text-slate-600 mb-2">노선 정보</h4>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-[10px] text-slate-400 mb-0.5">기점</p>
            <p className="font-medium text-slate-700">{originName}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 mb-0.5">종점</p>
            <p className="font-medium text-slate-700">{terminalName}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

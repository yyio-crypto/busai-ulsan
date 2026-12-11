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
  };
}

export default function OriginCard({ result }: Props) {
  const { 
    routeNumber, routeName, originName, terminalName,
    scheduledTime, predictedDeparture, delayMinutes, 
    gapToNext, cv, dataLabel, factors, alert 
  } = result;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* 핵심 예측 카드 */}
      <div className="card-immersive p-5 sm:p-6 bg-gradient-to-br from-emerald-700 via-emerald-800 to-emerald-900">
        <div className="flex justify-end mb-4">
          <span className="sim-label" style={{ backgroundColor: 'rgba(255,255,255,0.15)', borderColor: 'rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.9)' }}>
            {dataLabel}
          </span>
        </div>

        <div className="flex items-center gap-2 mb-4 text-sm text-white/60">
          <span className="text-white/80 font-medium">기점 출발 예측</span>
          <span className="w-1 h-1 rounded-full bg-white/30"></span>
          <span>{routeName}</span>
        </div>

        <p className="text-center text-white/60 text-sm mb-4">
          <span className="font-medium text-white/80">{originName}</span>에서 대기 중인 
          <span className="font-medium text-white/80">{routeNumber}번</span> 버스의 실제 출발 시각
        </p>

        {/* 비교 표시 */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-white/50 mb-1">시간표 기준 출발</p>
            <p className="text-2xl font-bold text-white/80">{scheduledTime}</p>
            <p className="text-xs text-white/40 mt-1">계획된 출발 시각</p>
          </div>
          <div className="flex items-center justify-end">
            <div className="h-8 w-px bg-white/20 mb-3"></div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-wider text-white/50 mb-1">AI 예측 (실제 출발)</p>
              <p className="text-3xl font-extrabold text-white mb-1">{predictedDeparture}</p>
              <p className="text-sm bg-white/10 px-2 py-0.5 rounded-full inline-block">
                시간표보다 <strong className="text-white">+{delayMinutes}분</strong> 지연 예상
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 변동계수 */}
      <div className="bg-neutral-50 rounded-xl border border-neutral-200 p-4">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">기점 예측 변동계수 (CV)</h4>
          <span className="text-lg font-bold text-amber-600">{cv.toFixed(2)}</span>
        </div>
        <div className="h-2 bg-neutral-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-amber-400 rounded-full transition-all"
            style={{ width: `${Math.max(15, 100 - cv * 200)}%` }}
          ></div>
        </div>
        <p className="text-xs text-neutral-400 mt-2">
          기점 출발은 실제 운행 기록 부족으로 일반 구간보다 예측 불확실성이 높습니다.
        </p>
      </div>

      {/* 영향 요인 */}
      <div className="bg-neutral-50 rounded-xl border border-neutral-200 p-4">
        <h4 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">출발 예측에 반영된 요소</h4>
        <ul className="space-y-2">
          {factors.map((f, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm">
              <div className="w-2 h-2 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0"></div>
              <span className="text-neutral-600">{f}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 간격 정보 / 경고 */}
      {alert ? (
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-800 mb-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01" />
            </svg>
            기사님 피드백 (시범 기능)
          </div>
          <p className="text-sm text-amber-700">{alert}</p>
          <p className="mt-2 text-xs text-amber-500">* 실제 서비스에서는 기사 단말기로 음성 안내가 전달됩니다.</p>
        </div>
      ) : (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            간격 정보
          </div>
          <p className="text-sm text-emerald-600 mt-1">
            앞차와 <strong className="text-emerald-800">{gapToNext}분</strong> 간격으로 정상 범위입니다.
          </p>
        </div>
      )}

      {/* 노선 정보 */}
      <div className="bg-neutral-50 rounded-xl border border-neutral-200 p-4">
        <h4 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">노선 정보</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-neutral-400 mb-0.5">기점</p>
            <p className="font-medium text-neutral-700">{originName}</p>
          </div>
          <div>
            <p className="text-xs text-neutral-400 mb-0.5">종점</p>
            <p className="font-medium text-neutral-700">{terminalName}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

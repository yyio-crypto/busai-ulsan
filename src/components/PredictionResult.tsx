'use client';

import { PredictionResult as PredictionResultType } from '@/lib/simulator';

interface Props {
  result: PredictionResultType;
}

function ConfidenceBadge({ confidence }: { confidence: string }) {
  const cls = confidence === '높음' ? 'confidence-high' : confidence === '보통' ? 'confidence-medium' : 'confidence-low';
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${cls}`}>신뢰도: {confidence}</span>;
}

export default function PredictionResult({ result }: Props) {
  const { predictedArrival, predictedMinutes, confidence, cv, isSimulation, factors, confidenceInterval, nextBusInfo } = result;

  // 현재 시간 기준 "지금 출발하면" 문구
  const now = new Date();
  const nowHour = now.getHours();
  const nowMin = now.getMinutes();
  const nowStr = `${nowHour.toString().padStart(2, '0')}:${nowMin.toString().padStart(2, '0')}`;

  return (
    <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 sm:p-6 space-y-4">
      {/* 상단: 시뮬레이션 라벨 */}
      <div className="flex justify-end">
        <span className="simulation-badge">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          시뮬레이션 데이터 기반
        </span>
      </div>

      {/* 핵심 예측 값 */}
      <div className="text-center py-3">
        <p className="text-xs text-slate-500 mb-1 font-medium">
          {result.stopName} 정류장 도착 예정
        </p>
        <p className="text-4xl sm:text-5xl font-extrabold gradient-text mb-1">
          {predictedArrival}
        </p>
        <p className="text-sm text-slate-500">
          지금({nowStr}) 출발하면 약 <strong className="text-slate-700 font-semibold">{predictedMinutes}분</strong> 후 도착
        </p>
      </div>

      {/* 신뢰 구간 바 */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-slate-500">
          <span>예상 범위: {confidenceInterval.min}분~{confidenceInterval.max}분</span>
          <ConfidenceBadge confidence={confidence} />
        </div>
        {/* 변동계수 시각화 */}
        <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all ${
              cv < 0.25 ? 'bg-emerald-400' : cv < 0.38 ? 'bg-amber-400' : 'bg-red-400'
            }`}
            style={{ width: `${Math.max(10, 100 - cv * 200)}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-[10px] text-slate-400">
          <span>변동계수(CV) {cv.toFixed(2)} — 들쭉날쭉 정도</span>
          <span>낮음 ← — → 높음</span>
        </div>
      </div>

      {/* 영향 요인 */}
      <div>
        <p className="text-xs font-semibold text-slate-600 mb-2">예측에 반영된 요소</p>
        <ul className="space-y-1">
          {factors.map((f, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
              <span className="text-blue-400 mt-0.5 flex-shrink-0">•</span>
              {f}
            </li>
          ))}
        </ul>
      </div>

      {/* 다음 버스 정보 (차별점: 간격 안내) */}
      {nextBusInfo && (
        <div className={`rounded-lg p-3 border ${
          nextBusInfo.alert ? 'bg-amber-50 border-amber-200' : 'bg-blue-50 border-blue-200/60'
        }`}>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
            배차 간격 정보
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">배차 간격: {nextBusInfo.headway}분</span>
            <span className="font-semibold text-slate-800">앞차와의 간격: {nextBusInfo.gapToNext}분</span>
          </div>
          {nextBusInfo.alert && (
            <p className="mt-2 text-xs text-amber-700 flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-2.694-.833-3.464 0L3.34 16c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              {nextBusInfo.alert}
            </p>
          )}
        </div>
      )}

      {/* 시간 공식 설명 (교육적 가치) */}
      <details className="group">
        <summary className="text-xs text-slate-400 cursor-pointer hover:text-slate-600 transition flex items-center gap-1">
          <svg className="w-3 h-3 group-open:rotate-90 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          대기시간 계산 방식 보기
        </summary>
        <div className="mt-2 pt-2 border-t border-slate-200 text-xs text-slate-500 space-y-1">
          <p><strong className="text-slate-700">평균 대기시간</strong> = (배차간격 ÷ 2) × (1 + 변동계수²)</p>
          <p>변동계수(CV)가 <strong className="text-slate-700">0.5 → 0.3</strong>으로 개선되면:</p>
          <p className="font-mono bg-slate-100 px-2 py-1 rounded">
            15 × 1.25 = 18.75분 → 15 × 1.09 = 16.35분 <br/>
            약 <strong className="text-emerald-600">2.4분 절감</strong>
          </p>
        </div>
      </details>
    </div>
  );
}

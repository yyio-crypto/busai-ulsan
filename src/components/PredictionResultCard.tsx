'use client';

import { PredictionResult as PredictionResultType, PredictionProcess } from '@/lib/simulator';

interface Props {
  result: PredictionResultType;
  showProcess?: boolean;
}

function ConfidenceBadge({ confidence }: { confidence: string }) {
  const cls = confidence === '높음' ? 'confidence-high' : confidence === '보통' ? 'confidence-medium' : 'confidence-low';
  return <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${cls}`}>
    신뢰도: {confidence}
  </span>;
}

export default function PredictionResultCard({ result, showProcess = true }: Props) {
  const { 
    predictedArrival, predictedMinutes, confidence, cv, 
    isSimulation, dataLabel, factors, confidenceInterval, 
    nextBusInfo, process 
  } = result;

  const now = new Date();
  const nowStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* 핵심 예측 결과 */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-5 sm:p-6 text-white shadow-lg">
        {/* 데이터 라벨 */}
        <div className="flex justify-end mb-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-white/80 text-[10px] font-medium border border-white/10">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            {dataLabel}
          </span>
        </div>

        {/* 노선 및 정류장 정보 */}
        <div className="flex items-center gap-2 mb-4 text-sm text-white/70">
          <span className="font-medium text-white/90">도착 예정</span>
          <span className="w-1 h-1 rounded-full bg-white/40"></span>
          <span className="text-white/90 font-medium">{result.routeName}</span>
          <span className="text-white/50">→</span>
          <span className="text-white/90 font-medium">{result.stopName}</span>
        </div>

        {/* 예측 도착 시간 */}
        <div className="text-center py-3">
          <p className="text-xs text-white/60 mb-1 font-medium uppercase tracking-wider">
            {result.direction || '도착 예정 시각'}
          </p>
          <p className="text-5xl sm:text-6xl font-extrabold tracking-tight mb-1">
            {predictedArrival}
          </p>
          <p className="text-base text-white/70">
            현재({nowStr}) 기준 약 <strong className="text-white font-semibold">{predictedMinutes}분</strong> 후 도착
          </p>
        </div>

        {/* 신뢰 구간 및 변동계수 */}
        <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/10">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-white/60">
              <span>예상 범위</span>
              <span>{confidenceInterval.min}분 ~ {confidenceInterval.max}분</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full bg-blue-400 transition-all"
                style={{ width: '100%', marginRight: 'auto' }}
              >
                <div 
                  className="h-full rounded-full bg-blue-500"
                  style={{ width: `${((confidenceInterval.min + confidenceInterval.max) / 2 / confidenceInterval.max) * 50}%`, margin: '0 auto' }}
                />
              </div>
            </div>
            <div className="flex justify-center gap-2">
              <span className="text-[10px] text-white/40">{confidenceInterval.min}분</span>
              <span className="text-[10px] text-white/60 font-medium">~{confidenceInterval.max}분</span>
            </div>
          </div>
          <div className="space-y-1.5">
            <ConfidenceBadge confidence={confidence} />
            <div className="flex justify-between text-[10px] text-white/50">
              <span>변동계수(CV) {cv.toFixed(2)}</span>
              <span>들쭉날쭉 정도</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all ${
                  cv < 0.25 ? 'bg-emerald-400' : cv < 0.38 ? 'bg-amber-400' : 'bg-red-400'
                }`}
                style={{ width: `${Math.max(10, 100 - cv * 200)}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* 영향 요인 */}
      <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
        <h4 className="text-xs font-semibold text-slate-600 mb-2.5 flex items-center gap-1.5">
          <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.707-.707" />
          </svg>
          예측에 반영된 요소
        </h4>
        <ul className="space-y-1">
          {factors.map((f, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 flex-shrink-0"></span>
              <span className="text-slate-600">{f}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 다음 버스 정보 */}
      {nextBusInfo && (
        <div className={`rounded-xl p-4 border ${nextBusInfo.alert ? 'bg-amber-50 border-amber-200' : 'bg-blue-50 border-blue-200/60'}`}>
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-1.5">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
            배차 간격 정보
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">배차 간격: <strong className="text-slate-800">{nextBusInfo.headway}분</strong></span>
            <span className="font-semibold text-slate-800">앞차와의 간격: <strong>{nextBusInfo.gapToNext}분</strong></span>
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

      {/* 예측 과정 시각화 */}
      {showProcess && process && (
        <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              예측 과정 ({dataLabel})
            </h4>
          </div>

          {/* STEP 1 */}
          <div className="mb-3 p-3 rounded-lg bg-blue-50 border border-blue-100">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 mb-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              STEP 1. 기점 출발 시각 예측
            </div>
            <div className="grid grid-cols-3 gap-2 text-sm">
              <div>
                <p className="text-[10px] uppercase text-blue-400 mb-0.5">시간표 기준</p>
                <p className="font-semibold text-slate-700">{process.step1_origin.scheduledTime}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-blue-400 mb-0.5">AI 예측 (실제)</p>
                <p className="font-semibold text-slate-700">{process.step1_origin.predictedDeparture}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-blue-400 mb-0.5">지연</p>
                <p className="font-semibold text-amber-600">+{process.step1_origin.delayMinutes}분</p>
              </div>
            </div>
          </div>

          {/* STEP 2 */}
          <div className="mb-3 p-3 rounded-lg bg-emerald-50 border border-emerald-100">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              STEP 2. 구간 주행 시간
            </div>
            <div className="flex flex-wrap gap-3 text-sm">
              <div><p className="text-[10px] text-emerald-400">구간 수</p><p className="font-semibold text-slate-700">{process.step2_segments.count}개</p></div>
              <div><p className="text-[10px] text-emerald-400">평균</p><p className="font-semibold text-slate-700">{process.step2_segments.averageTimePerSegment}분/구간</p></div>
              <div><p className="text-[10px] text-emerald-400">주행 합계</p><p className="font-semibold text-slate-700">{process.step2_segments.totalDrivingTime}분</p></div>
              <div><p className="text-[10px] text-emerald-400">신호 지연</p><p className="font-semibold text-slate-700">{process.step2_segments.intersectionDelaySeconds}초</p></div>
            </div>
          </div>

          {/* STEP 3 */}
          <div className="mb-3 p-3 rounded-lg bg-amber-50 border border-amber-100">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 mb-2">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              STEP 3. 외부 요인 반영
            </div>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">날씨: {process.step3_factors.weather.label}</span>
                <span className={`font-medium ${process.step3_factors.weather.factor === 1 ? 'text-slate-400' : 'text-amber-600'}`}>
                  {process.step3_factors.weather.factor === 1 ? '영향 없음' : `×${process.step3_factors.weather.factor}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">요인: {process.step3_factors.event.label}</span>
                <span className={`font-medium ${process.step3_factors.event.factor === 1 ? 'text-slate-400' : 'text-amber-600'}`}>
                  {process.step3_factors.event.factor === 1 ? '영향 없음' : `×${process.step3_factors.event.factor}`}
                </span>
              </div>
            </div>
          </div>

          {/* STEP 4 */}
          <div className="p-3 rounded-lg bg-slate-100 border border-slate-200">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
              <span className="w-2 h-2 rounded-full bg-slate-500"></span>
              STEP 4. 최종 도착 시간
            </div>
            <div className="flex items-center gap-3">
              <div className="text-2xl font-extrabold gradient-text">{process.step4_final.predictedArrival}</div>
              <div className="text-xs text-slate-500">
                총 {process.step4_final.totalMinutes}분 소요
                <br/>
                예상 범위: {process.step4_final.confidenceInterval.min}~{process.step4_final.confidenceInterval.max}분
                <br/>
                <span className={`font-medium ${process.step4_final.confidence === '높음' ? 'text-emerald-600' : process.step4_final.confidence === '보통' ? 'text-amber-600' : 'text-red-600'}`}>
                  신뢰도: {process.step4_final.confidence} (CV {process.step4_final.cv})
                </span>
              </div>
            </div>
          </div>

          {/* 시뮬레이션 가정 */}
          <details className="mt-3 group">
            <summary className="text-[10px] text-slate-400 cursor-pointer hover:text-slate-600 transition flex items-center gap-1">
              <svg className="w-2.5 h-2.5 group-open:rotate-90 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              시뮬레이션 가정 및 한계
            </summary>
            <div className="mt-1.5 pt-1.5 border-t border-slate-200 text-[10px] text-slate-400 space-y-0.5 leading-relaxed">
              <p>• 각 정류장별 신호 지연, 날씨 계수, 외부 요인은 시뮬레이션 파라미터로, 실제 데이터 기반 보정이 필요합니다.</p>
              <p>• 변동계수(CV)는 시뮬레이션에서 생성된 값으로, 실제 운행 기록의 표준편차로 계산해야 정확한 신뢰도 지표가 됩니다.</p>
              <p>• 동일 노선+정류장 조합에서는 seed가 고정되어 동일한 예측 결과가 재현됩니다.</p>
              <p>• 실제 서비스에서는 울산광역시 BIS 정보 OpenAPI, 기상청 API, 축제/행사 데이터 등 실시간 데이터로 파라미터를 대체합니다.</p>
            </div>
          </details>
        </div>
      )}
    </div>
  );
}

'use client';

import { PredictionResult as PredictionResultType, PredictionProcess } from '@/lib/simulator';

interface Props {
  result: PredictionResultType;
}

export default function PredictionCard({ result }: Props) {
  const { 
    predictedArrival, predictedMinutes, confidence, cv, 
    isSimulation, dataLabel, factors, confidenceInterval, 
    nextBusInfo, process 
  } = result;

  const now = new Date();
  const nowStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

  const confidenceColor = confidence === '높음' ? 'text-emerald-600' : confidence === '보통' ? 'text-amber-600' : 'text-red-600';
  const confidenceBg = confidence === '높음' ? 'bg-emerald-50 border-emerald-200' : confidence === '보통' ? 'bg-amber-50 border-amber-200' : 'bg-red-50 border-red-200';

  return (
    <div className="space-y-4 animate-fade-in">
      {/* ===== 핵심 예측 카드 ===== */}
      <div className="card-immersive p-5 sm:p-6">
        {/* 데이터 라벨 */}
        <div className="flex justify-end mb-4">
          <span className={`sim-label ${isSimulation ? '' : ''}`}>
            {dataLabel}
          </span>
        </div>

        {/* 노선 정보 */}
        <div className="flex items-center gap-2 mb-4 text-sm text-white/60">
          <span className="text-white/80 font-medium">도착 예정</span>
          <span className="w-1 h-1 rounded-full bg-white/30"></span>
          <span>{result.routeName}</span>
          <span className="text-white/40">→</span>
          <span className="text-white/90 font-medium">{result.stopName}</span>
          {result.direction && (
            <>
              <span className="text-white/30">·</span>
              <span className="text-white/50 text-xs">{result.direction}</span>
            </>
          )}
        </div>

        {/* 예측 도착 시간 */}
        <div className="text-center py-3">
          <p className="text-xs text-white/50 uppercase tracking-wider mb-1">
            현재({nowStr}) 기준 도착 예정
          </p>
          <p className="text-5xl sm:text-6xl font-extrabold tracking-tight mb-1">
            {predictedArrival}
          </p>
          <p className="text-sm text-white/70">
            약 <strong className="text-white font-semibold">{predictedMinutes}분</strong> 후 도착
          </p>
        </div>

        {/* 신뢰 구간 + 변동계수 */}
        <div className="grid grid-cols-2 gap-4 mt-5 pt-4 border-t border-white/10">
          {/* 신뢰 구간 */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs text-white/50">
              <span>예상 범위</span>
              <span>{confidenceInterval.min}분 ~ {confidenceInterval.max}분</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-blue-400 rounded-full" style={{ width: `${(confidenceInterval.min / confidenceInterval.max) * 100}%` }}></div>
              <div className="h-full bg-blue-500 rounded-full absolute top-0 left-1/2 -translate-x-1/2" style={{ width: '3px' }}></div>
            </div>
            <div className="flex justify-center gap-2 text-[10px]">
              <span className="text-white/40">{confidenceInterval.min}분</span>
              <span className="text-white/60 font-medium">~{confidenceInterval.max}분</span>
            </div>
          </div>

          {/* 변동계수 + 신뢰도 */}
          <div className="space-y-2">
            <div className={`badge ${confidence === '높음' ? 'badge-success' : confidence === '보통' ? 'badge-warning' : 'badge-danger'}`}>
              신뢰도: {confidence}
            </div>
            <div className="flex justify-between text-[10px] text-white/50">
              <span>변동계수(CV) {cv.toFixed(2)}</span>
              <span>들쭉날쭉 정도</span>
            </div>
            <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${
                  cv < 0.25 ? 'bg-emerald-400' : cv < 0.38 ? 'bg-amber-400' : 'bg-red-400'
                }`}
                style={{ width: `${Math.max(10, 100 - cv * 200)}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* ===== 영향 요인 ===== */}
      <div className="bg-neutral-50 rounded-xl border border-neutral-200 p-4">
        <h4 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">
          예측에 반영된 요소
        </h4>
        <ul className="space-y-2">
          {factors.map((f, i) => (
            <li key={i} className="flex items-start gap-2.5 text-sm">
              <div className="w-2 h-2 rounded-full bg-blue-400 mt-1.5 flex-shrink-0"></div>
              <span className="text-neutral-600">{f}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* ===== 다음 버스 정보 ===== */}
      {nextBusInfo && (
        <div className={`rounded-xl p-4 border ${nextBusInfo.alert ? 'bg-amber-50 border-amber-200' : 'bg-blue-50 border-blue-200/60'}`}>
          <div className="flex items-center gap-2 text-sm font-semibold text-neutral-700 mb-1.5">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
            배차 간격 정보
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-neutral-600">배차 간격: <strong className="text-neutral-800">{nextBusInfo.headway}분</strong></span>
            <span className="font-semibold text-neutral-800">앞차와의 간격: <strong>{nextBusInfo.gapToNext}분</strong></span>
          </div>
          {nextBusInfo.alert && (
            <div className="mt-2 flex items-start gap-2 text-xs text-amber-700">
              <svg className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-2.694-.833-3.464 0L3.34 16c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <span>{nextBusInfo.alert}</span>
            </div>
          )}
        </div>
      )}

      {/* ===== 예측 과정 (시뮬레이션) ===== */}
      {isSimulation && process && (
        <div className="bg-neutral-50 rounded-xl border border-neutral-200 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
              예측 과정 ({dataLabel})
            </h4>
            <span className="sim-label text-[10px]">시뮬레이션</span>
          </div>

          {/* STEP 카드들 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* STEP 1 */}
            <div className="p-3 rounded-lg bg-blue-50 border border-blue-100">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                <span className="text-xs font-semibold text-blue-700">STEP 1</span>
              </div>
              <p className="text-xs font-medium text-neutral-700 mb-2">기점 출발 예측</p>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-blue-400">시간표</span>
                  <span className="font-medium text-neutral-700">{process.step1_origin.scheduledTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-400">예측</span>
                  <span className="font-medium text-neutral-700">{process.step1_origin.predictedDeparture}</span>
                </div>
                <div className="flex justify-between items-center pt-1 border-t border-blue-100">
                  <span className="text-amber-600 font-medium">+{process.step1_origin.delayMinutes}분 지연</span>
                </div>
              </div>
            </div>

            {/* STEP 2 */}
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-100">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span className="text-xs font-semibold text-emerald-700">STEP 2</span>
              </div>
              <p className="text-xs font-medium text-neutral-700 mb-2">구간 주행</p>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-emerald-600">구간 수</span>
                  <span className="font-medium text-neutral-700">{process.step2_segments.count}개</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-600">평균</span>
                  <span className="font-medium text-neutral-700">{process.step2_segments.averageTimePerSegment}분</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-600">주행</span>
                  <span className="font-medium text-neutral-700">{process.step2_segments.totalDrivingTime}분</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-emerald-600">신호</span>
                  <span className="font-medium text-neutral-700">{process.step2_segments.intersectionDelaySeconds}초</span>
                </div>
              </div>
            </div>

            {/* STEP 3 */}
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-100">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <span className="text-xs font-semibold text-amber-700">STEP 3</span>
              </div>
              <p className="text-xs font-medium text-neutral-700 mb-2">외부 요인</p>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-amber-600">날씨</span>
                  <span className={`font-medium ${process.step3_factors.weather.factor === 1 ? 'text-neutral-400' : 'text-amber-600'}`}>
                    {process.step3_factors.weather.label}
                    {process.step3_factors.weather.factor !== 1 ? ` (×${process.step3_factors.weather.factor})` : ''}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-amber-600">요인</span>
                  <span className={`font-medium ${process.step3_factors.event.factor === 1 ? 'text-neutral-400' : 'text-amber-600'}`}>
                    {process.step3_factors.event.label}
                    {process.step3_factors.event.factor !== 1 ? ` (×${process.step3_factors.event.factor})` : ''}
                  </span>
                </div>
              </div>
            </div>

            {/* STEP 4 */}
            <div className="p-3 rounded-lg bg-neutral-100 border border-neutral-200">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="w-2 h-2 rounded-full bg-neutral-500"></span>
                <span className="text-xs font-semibold text-neutral-700">STEP 4</span>
              </div>
              <p className="text-xs font-medium text-neutral-700 mb-2">최종 도착</p>
              <div className="text-center">
                <p className="text-2xl font-extrabold text-neutral-900">{process.step4_final.predictedArrival}</p>
                <p className="text-xs text-neutral-500 mt-1">
                  총 {process.step4_final.totalMinutes}분 소요
                </p>
                <p className="text-xs text-neutral-400 mt-0.5">
                  범위: {process.step4_final.confidenceInterval.min}~{process.step4_final.confidenceInterval.max}분
                </p>
                <p className={`text-xs font-medium mt-1 ${confidenceColor}`}>
                  {confidence} (CV {cv})
                </p>
              </div>
            </div>
          </div>

          {/* 시뮬레이션 가정 */}
          <details className="mt-3 group">
            <summary className="text-[10px] text-neutral-400 cursor-pointer hover:text-neutral-600 transition flex items-center gap-1">
              <svg className="w-2.5 h-2.5 group-open:rotate-90 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              시뮬레이션 가정 및 한계
            </summary>
            <div className="mt-2 pt-2 border-t border-neutral-200 text-[10px] text-neutral-400 space-y-1 leading-relaxed">
              <p>• 정류장별 신호 지연, 날씨 계수, 외부 요인은 시뮬레이션 파라미터입니다.</p>
              <p>• 변동계수(CV)는 시뮬레이션 생성 값으로, 실제 운행 기록의 표준편차로 계산해야 정확합니다.</p>
              <p>• 동일 노선+정류장 조합은 seed 고정으로 동일 결과가 재현됩니다.</p>
              <p>• 실제 서비스에서는 울산광역시 BIS OpenAPI, 기상청 API, 축제 데이터로 대체됩니다.</p>
            </div>
          </details>
        </div>
      )}
    </div>
  );
}

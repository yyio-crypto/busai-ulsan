'use client';

import { PredictionProcess } from '@/lib/simulator';

interface Props {
  process: PredictionProcess;
  routeNumber: string;
  stopName: string;
}

export default function PredictionProcessPanel({ process, routeNumber, stopName }: Props) {
  const { step1_origin, step2_segments, step3_factors, step4_final } = process;

  return (
    <div className="mt-4 bg-slate-50 rounded-xl border border-slate-200 p-4 sm:p-5">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
          <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
          예측 과정 (시뮬레이션)
        </h4>
        <span className="simulation-badge">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          시뮬레이션 기반
        </span>
      </div>

      {/* STEP 1: 기점 출발 예측 */}
      <div className="mb-4 p-3 rounded-lg bg-blue-50 border border-blue-100">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 mb-2">
          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
          STEP 1. 기점 출발 시각 예측
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-blue-400 mb-0.5">시간표 기준</p>
            <p className="font-semibold text-slate-700">{step1_origin.scheduledTime}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-blue-400 mb-0.5">AI 예측 (실제)</p>
            <p className="font-semibold text-slate-700">{step1_origin.predictedDeparture}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-blue-400 mb-0.5">지연</p>
            <p className="font-semibold text-amber-600">+{step1_origin.delayMinutes}분</p>
          </div>
        </div>
        <p className="text-[10px] text-blue-500 mt-1.5">※ 시간표 기준 출발 시각에서 차고지 혼잡·기사 준비 등으로 지연 발생 (시뮬레이션)</p>
      </div>

      {/* STEP 2: 구간 주행 */}
      <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-100">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 mb-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          STEP 2. 구간 주행 시간
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <div>
            <p className="text-[10px] text-emerald-400">구간 수</p>
            <p className="font-semibold text-slate-700">{step2_segments.count}개</p>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-emerald-400">평균</span>
            <p className="font-semibold text-slate-700 text-xs">{step2_segments.averageTimePerSegment}분/구간</p>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-emerald-400">주행 합계</span>
            <p className="font-semibold text-slate-700 text-xs">{step2_segments.totalDrivingTime}분</p>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[10px] text-emerald-400">신호 지연</span>
            <p className="font-semibold text-slate-700 text-xs">{step2_segments.intersectionDelaySeconds}초</p>
          </div>
        </div>
      </div>

      {/* STEP 3: 외부 요인 */}
      <div className="mb-4 p-3 rounded-lg bg-amber-50 border border-amber-100">
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-700 mb-2">
          <span className="w-2 h-2 rounded-full bg-amber-500"></span>
          STEP 3. 외부 요인 반영
        </div>
        <div className="text-sm space-y-1.5">
          <div className="flex justify-between">
            <span className="text-slate-600">날씨: {step3_factors.weather.label}</span>
            <span className={`font-medium ${step3_factors.weather.factor === 1 ? 'text-slate-400' : 'text-amber-600'}`}>
              {step3_factors.weather.factor === 1 ? '영향 없음' : `×${step3_factors.weather.factor} (${Math.round((step3_factors.weather.factor - 1) * 100)}% 지연)`}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">행사: {step3_factors.event.label}</span>
            <span className={`font-medium ${step3_factors.event.factor === 1 ? 'text-slate-400' : 'text-amber-600'}`}>
              {step3_factors.event.factor === 1 ? '영향 없음' : `×${step3_factors.event.factor} (${Math.round((step3_factors.event.factor - 1) * 100)}% 지연)`}
            </span>
          </div>
        </div>
      </div>

      {/* STEP 4: 최종 결과 */}
      <div className="p-3 rounded-lg bg-slate-100 border border-slate-200">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 mb-2">
          <span className="w-2 h-2 rounded-full bg-slate-500"></span>
          STEP 4. 최종 도착 시간
        </div>
        <div className="flex items-center gap-3">
          <div className="text-2xl font-extrabold gradient-text">{step4_final.predictedArrival}</div>
          <div className="text-sm text-slate-500">
            총 {step4_final.totalMinutes}분 소요<br/>
            예상 범위: {step4_final.confidenceInterval.min}~{step4_final.confidenceInterval.max}분<br/>
            <span className={`font-medium ${step4_final.confidence === '높음' ? 'text-emerald-600' : step4_final.confidence === '보통' ? 'text-amber-600' : 'text-red-600'}`}>
              신뢰도: {step4_final.confidence} (CV {step4_final.cv})
            </span>
          </div>
        </div>
      </div>

      {/* 시뮬레이션 가정 명시 */}
      <details className="mt-3 group">
        <summary className="text-[10px] text-slate-400 cursor-pointer hover:text-slate-600 transition flex items-center gap-1">
          <svg className="w-2.5 h-2.5 group-open:rotate-90 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          시뮬레이션 가정 및 한계
        </summary>
        <div className="mt-1.5 pt-1.5 border-t border-slate-200 text-[10px] text-slate-400 space-y-0.5 leading-relaxed">
          <p>• 각 정류장별 신호 지연, 날씨 계수, 행사 계수는 시뮬레이션 파라미터로 실제 데이터 기반 보정이 필요합니다.</p>
          <p>• 변동계수(CV)는 시뮬레이션에서 생성된 값으로, 실제 운행 기록의 표준편차로 계산해야 정확한 신뢰도 지표가 됩니다.</p>
          <p>• 동일 노선+정류장 조합에서는 seed가 고정되어 동일한 예측 결과가 재현됩니다. 다른 노선/정류장을 선택하면 새로운 예측이 생성됩니다.</p>
          <p>• 실제 서비스에서는 울산시 버스정보시스템, 기상청 API, 축제 데이터 등 실시간 데이터를 연동하여 이 파라미터를 대체합니다.</p>
        </div>
      </details>
    </div>
  );
}

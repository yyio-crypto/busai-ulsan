'use client';

import { DelayBreakdown } from '@/lib/simulator';

interface Props {
  breakdown: DelayBreakdown;
}

export default function DelayBreakdownChart({ breakdown }: Props) {
  // 최대 minutes 값을 기준으로 막대 폭 계산
  const maxMinutes = Math.max(...breakdown.factors.map(f => f.minutes), 1);
  
  return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden animate-fade-in">
      <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-5 rounded-full bg-rose-500"></div>
          <h3 className="text-h4 text-neutral-900">지연 요인 분석</h3>
        </div>
        <p className="text-body-sm text-neutral-500 mt-1 ml-4">
          예측 도착 시간에 각 요인이 얼마나 기여했는지 시각화한 결과입니다.
        </p>
      </div>

      <div className="p-5 sm:p-6">
        {/* 총 소요 시간 요약 */}
        <div className="text-center mb-4 p-3 rounded-xl bg-neutral-50 border border-neutral-100">
          <p className="text-xs text-neutral-400 mb-1">총 소요 시간</p>
          <p className="text-2xl font-extrabold text-neutral-900">{breakdown.totalMinutes}분</p>
        </div>

        {/* 막대그래프 */}
        <div className="space-y-3">
          {breakdown.factors.map((factor, i) => {
            const barWidth = (factor.minutes / maxMinutes) * 100;
            const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-violet-500', 'bg-rose-500', 'bg-cyan-500'];
            const color = colors[i % colors.length];
            
            return (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-neutral-700 truncate mr-2">{factor.label}</span>
                  <span className="text-sm font-semibold text-neutral-900 whitespace-nowrap">
                    {factor.minutes}분 <span className="text-xs text-neutral-400">({factor.percentage}%)</span>
                  </span>
                </div>
                <div className="h-3 bg-neutral-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all ${color}`}
                    style={{ width: `${barWidth}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 해석 */}
        <div className="mt-4 p-3 rounded-xl bg-neutral-50 border border-neutral-100">
          <h4 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">해석</h4>
          <ul className="space-y-1.5 text-sm text-neutral-600">
            {breakdown.factors.slice(0, 2).map((f, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-violet-500', 'bg-rose-500', 'bg-cyan-500'][i % 6]}`}></span>
                <span className="font-medium">{f.label}</span>이(가) 가장 큰 영향 ({f.minutes}분, {f.percentage}%)
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-3 flex justify-end">
          <span className="sim-label text-xs">시뮬레이션 기반 (요인별 기여도 분석)</span>
        </div>
      </div>
    </div>
  );
}

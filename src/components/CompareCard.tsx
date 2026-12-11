'use client';

import { ComparisonResult } from '@/lib/simulator';

interface Props {
  result: ComparisonResult;
}

export default function CompareCard({ result }: Props) {
  const { nowArrival, nowMinutes, nextArrival, nextMinutes, waitMinutes, timeDiff, recommendation } = result;

  // 차이 색상
  const diffColor = timeDiff > 0 ? 'text-emerald-600' : timeDiff === 0 ? 'text-neutral-500' : 'text-amber-600';
  const diffLabel = timeDiff > 0 ? '지금 출발이 더 빠름' : timeDiff === 0 ? '차이 없음' : '다음차가 더 빠름';

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden animate-fade-in">
      {/* 헤더 */}
      <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-5 rounded-full bg-violet-500"></div>
          <h3 className="text-h4 text-neutral-900">이동 의사결정 지원</h3>
        </div>
        <p className="text-body-sm text-neutral-500 mt-1 ml-4">
          지금 출발하는 것과 다음 버스를 기다리는 것, 어느 쪽이 더 빠를까요?
        </p>
      </div>

      <div className="p-5 sm:p-6">
        {/* 비교 표 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          {/* 지금 출발 */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center text-white shadow-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
              <div>
                <h4 className="text-sm font-bold text-neutral-900">지금 출발</h4>
                <p className="text-xs text-neutral-500">현재 기준으로 바로 나가기</p>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-500">예상 도착</span>
                <span className="text-lg font-extrabold text-blue-600">{nowArrival}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-500">소요 시간</span>
                <span className="font-semibold text-neutral-700">{nowMinutes}분</span>
              </div>
            </div>
          </div>

          {/* 다음 버스 */}
          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-neutral-200 flex items-center justify-center text-neutral-500 shadow-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="text-sm font-bold text-neutral-900">다음 버스 대기</h4>
                <p className="text-xs text-neutral-500">{waitMinutes}분 후 출발</p>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-500">예상 도착</span>
                <span className="text-lg font-extrabold text-neutral-700">{nextArrival}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-500">소요 시간 (대기 포함)</span>
                <span className="font-semibold text-neutral-700">{nextMinutes}분</span>
              </div>
            </div>
          </div>
        </div>

        {/* 비교 결과 */}
        <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-100 mb-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600">시간 차이</span>
            <span className={`text-sm font-bold ${diffColor}`}>
              {timeDiff > 0 ? `+${timeDiff}분` : timeDiff === 0 ? '0분' : `${timeDiff}분`}
              <span className="ml-1.5 text-xs font-normal text-neutral-400">{diffLabel}</span>
            </span>
          </div>
          <div className="mt-3 h-2 bg-neutral-200 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full ${timeDiff > 0 ? 'bg-emerald-400' : 'bg-amber-400'}`}
              style={{ width: `${Math.min(100, (timeDiff / 60) * 100)}%` }}
            ></div>
          </div>
        </div>

        {/* 추천 */}
        <div className="p-4 rounded-xl bg-violet-50 border border-violet-100">
          <div className="flex items-start gap-2">
            <svg className="w-5 h-5 text-violet-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.707-.707" />
            </svg>
            <div>
              <h4 className="text-sm font-semibold text-violet-800 mb-1">AI 추천</h4>
              <p className="text-sm text-violet-700 leading-relaxed">{recommendation}</p>
            </div>
          </div>
        </div>

        {/* 시뮬레이션 라벨 */}
        <div className="mt-3 flex justify-end">
          <span className="sim-label text-xs">시뮬레이션 기반</span>
        </div>
      </div>
    </div>
  );
}

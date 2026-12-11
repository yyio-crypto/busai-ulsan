'use client';

import { useEffect, useState } from 'react';

interface Props {
  routeNumber: string;
  stopId: string;
}

export default function ScheduledVsAICard({ routeNumber, stopId }: Props) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ routeNumber, stopId });
        const res = await fetch(`/api/scheduled-vs-ai?${params}`);
        const result = await res.json();
        if (res.ok) {
          setData(result);
        }
      } catch (e) {
        console.error('데이터 조회 실패:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeNumber, stopId]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden animate-fade-in">
        <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-5 rounded-full bg-neutral-400"></div>
            <h3 className="text-h4 text-neutral-900">기존 방식 vs BusAI 비교</h3>
          </div>
        </div>
        <div className="p-5 sm:p-6 text-center">
          <div className="spinner !w-6 !h-6 !border-2 !border-neutral-200 !border-t-blue-500 mx-auto"></div>
          <p className="text-sm text-neutral-400 mt-3">데이터를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const { busai, scheduled, diffMinutes, comparisonNote } = data;
  const diffColor = diffMinutes > 0 ? 'text-amber-600' : diffMinutes < 0 ? 'text-emerald-600' : 'text-neutral-500';
  const diffLabel = diffMinutes > 0 ? 'BusAI가 더 걸림' : diffMinutes < 0 ? 'BusAI가 덜 걸림' : '차이 없음';

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden animate-fade-in">
      <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-5 rounded-full bg-indigo-500"></div>
          <h3 className="text-h4 text-neutral-900">기존 방식 vs BusAI 비교</h3>
        </div>
        <p className="text-body-sm text-neutral-500 mt-1 ml-4">
          시간표 기준 단순 예측(기존 방식)과 BusAI 예측(시뮬레이션)의 차이를 보여드립니다.
        </p>
      </div>

      <div className="p-5 sm:p-6">
        {/* 표 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          {/* 시간표 기반 (기존 방식) */}
          <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-neutral-200 flex items-center justify-center text-neutral-500 shadow-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="text-sm font-bold text-neutral-900">시간표 기준</h4>
                <p className="text-xs text-neutral-500">기존 방식 모델</p>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-500">예상 도착</span>
                <span className="text-lg font-extrabold text-neutral-700">{scheduled.arrival}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-500">소요 시간</span>
                <span className="font-semibold text-neutral-700">{scheduled.minutes}분</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-500">방식</span>
                <span className="text-xs text-neutral-400">{scheduled.note}</span>
              </div>
            </div>
          </div>

          {/* BusAI 예측 */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 to-indigo-100/50 border border-indigo-200">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white shadow-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h4 className="text-sm font-bold text-neutral-900">BusAI 예측</h4>
                <p className="text-xs text-neutral-500">시뮬레이션 (교차로·날씨·행사 반영)</p>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-500">예상 도착</span>
                <span className="text-lg font-extrabold text-indigo-600">{busai.arrival}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-500">소요 시간</span>
                <span className="font-semibold text-indigo-600">{busai.minutes}분</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs text-neutral-500">CV / 신뢰도</span>
                <span className="text-xs text-indigo-600">{busai.cv} / {busai.confidence}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 차이 표시 */}
        <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-100 mb-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600">시간 차이 (BusAI - 시간표 기준)</span>
            <span className={`text-sm font-bold ${diffColor}`}>
              {diffMinutes > 0 ? `+${diffMinutes}분` : diffMinutes < 0 ? `${diffMinutes}분` : '0분'}
              <span className="ml-1.5 text-xs font-normal text-neutral-400">{diffLabel}</span>
            </span>
          </div>
          <p className="text-sm text-neutral-600 mt-2">{comparisonNote}</p>
        </div>

        {/* 시뮬레이션 라벨 */}
        <div className="flex justify-end">
          <span className="sim-label text-xs">시뮬레이션 기반 비교 (실제 데이터 연동 시 실측치와 비교 예정)</span>
        </div>
      </div>
    </div>
  );
}

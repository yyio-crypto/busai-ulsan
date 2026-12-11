'use client';

import { useEffect, useState } from 'react';
import { RouteCVInfo } from '@/lib/simulator';

interface Props {
  routeNumber?: string; // 특정 노선만 필터링할 경우
}

export default function RouteCVChart({ routeNumber }: Props) {
  const [data, setData] = useState<RouteCVInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/route-cv-comparison');
        const result = await res.json();
        if (res.ok) {
          setData(routeNumber ? result.filter((r: RouteCVInfo) => r.routeNumber === routeNumber) : result);
        }
      } catch (e) {
        console.error('데이터 조회 실패:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeNumber]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden animate-fade-in">
        <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-5 rounded-full bg-cyan-500"></div>
            <h3 className="text-h4 text-neutral-900">노선별 CV 비교</h3>
          </div>
        </div>
        <div className="p-5 sm:p-6 text-center">
          <div className="spinner !w-6 !h-6 !border-2 !border-neutral-200 !border-t-cyan-500 mx-auto"></div>
          <p className="text-sm text-neutral-400 mt-3">데이터를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden animate-fade-in">
        <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-5 rounded-full bg-cyan-500"></div>
            <h3 className="text-h4 text-neutral-900">노선별 CV 비교</h3>
          </div>
        </div>
        <div className="p-5 sm:p-6 text-center text-neutral-400">
          데이터가 없습니다.
        </div>
      </div>
    );
  }

  // 최대 CV 기준 막대 폭 계산
  const maxCV = Math.max(...data.map(d => d.cv), 0.1);
  
  // 색상으로 신뢰도 표현
  const getConfidenceColor = (cv: number) => {
    if (cv < 0.25) return 'bg-emerald-500';
    if (cv < 0.38) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden animate-fade-in">
      <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-5 rounded-full bg-cyan-500"></div>
          <h3 className="text-h4 text-neutral-900">노선별 CV 비교</h3>
        </div>
        <p className="text-body-sm text-neutral-500 mt-1 ml-4">
          노선별 변동계수(CV)를 비교해, 어떤 노선이 가장 예측 들쭉날쭉한지 확인할 수 있습니다.
          막대가 길수록 CV가 높고, 버스 몰림 가능성이 큽니다.
        </p>
      </div>

      <div className="p-5 sm:p-6">
        {/* 범례 */}
        <div className="flex items-center gap-4 mb-4 text-xs text-neutral-500">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            <span>CV 0.25 미만 (높음)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-amber-500"></div>
            <span>CV 0.25~0.38 (보통)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>CV 0.38 이상 (낮음)</span>
          </div>
        </div>

        {/* 차트 */}
        <div className="space-y-2.5">
          {data.slice(0, 10).map((item: RouteCVInfo, i) => {
            const barWidth = (item.cv / maxCV) * 100;
            return (
              <div key={i} className="flex items-center gap-3">
                <div className="w-20 text-right">
                  <span className="text-sm font-medium text-neutral-800">{item.routeNumber}번</span>
                  <span className="text-xs text-neutral-400 block">{item.routeName}</span>
                </div>
                <div className="flex-1 h-5 bg-neutral-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${getConfidenceColor(item.cv)} transition-all`}
                    style={{ width: `${Math.max(5, barWidth)}%` }}
                  ></div>
                </div>
                <div className="w-16 text-left">
                  <span className="text-sm font-semibold text-neutral-900">{item.cv.toFixed(2)}</span>
                  <span className="text-xs text-neutral-400 block">배차 {item.headwayMin}분</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* 인사이트 */}
        <div className="mt-4 p-3 rounded-xl bg-neutral-50 border border-neutral-100">
          <h4 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">인사이트</h4>
          <ul className="space-y-1.5 text-sm text-neutral-600">
            {data.slice(0, 3).map((item: RouteCVInfo, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${getConfidenceColor(item.cv)}`}></span>
                <span className="font-medium">{item.routeNumber}번</span>은 CV {item.cv.toFixed(2)}로 
                {item.confidence === '높음' ? '예측이 안정적' : item.confidence === '보통' ? '대체로 안정적이나 변동 가능' : '예측 변동이 커요'}
                (배차 {item.headwayMin}분, 몰림 지수 {item.crowdingIndex})
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-3 flex justify-end">
          <span className="sim-label text-xs">시뮬레이션 기반 (노선별 예측 CV 비교)</span>
        </div>
      </div>
    </div>
  );
}

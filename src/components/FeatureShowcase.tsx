'use client';

export default function FeatureShowcase() {
  const features = [
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: '기점 출발 예측',
      desc: '차고지에서 대기 중인 버스의 실제 출발 시각을 앞 운행 기록으로 예측합니다.',
      tag: '핵심 차별점',
      tagColor: 'bg-blue-100 text-blue-700',
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v6a2 2 0 01-2 2h-2a2 2 0 01-2-2zm0 0h2a2 2 0 012 2v3a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      title: '변동계수 기반 신뢰도',
      desc: '예측의 들쭉날쭉 정도(CV)를 수치로 보여주고, 예상 범위와 함께 신뢰도를 표시합니다.',
      tag: '투명성',
      tagColor: 'bg-emerald-100 text-emerald-700',
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
      ),
      title: '예측 과정 시각화',
      desc: '기점 출발 → 구간 주행 → 외부 요인 → 최종 도착까지 STEP 1~4로 예측 도출 과정을 확인할 수 있습니다.',
      tag: '설명 가능성',
      tagColor: 'bg-amber-100 text-amber-700',
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v11a1 1 0 001 1h3m10-11l2 2m-2-2v11a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
      title: '15개 노선 · 33개 정류장',
      desc: '실제 울산시 버스 정보를 반영한 시뮬레이션 데이터로, 울산광역시 BIS OpenAPI 연동 준비가 완료되어 있습니다.',
      tag: '실제 데이터 연동 준비',
      tagColor: 'bg-purple-100 text-purple-700',
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: '운행 방향 선택',
      desc: '기점→종점 / 종점→기점 방향을 선택할 수 있습니다. 방향에 따라 정류장 순서가 달라집니다.',
      tag: '시뮬레이션 기능',
      tagColor: 'bg-neutral-100 text-neutral-600',
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-5 rounded-full bg-purple-500"></div>
          <h3 className="text-h4 text-neutral-900">기능 및 차별점</h3>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <div key={i} className="group p-4 rounded-xl bg-neutral-50 border border-neutral-100 hover:border-neutral-200 hover:shadow-sm transition-all">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-white flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow" style={{ color: '#2563EB' }}>
                  {f.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-neutral-900">{f.title}</h4>
                    <span className={`tag ${f.tagColor}`}>{f.tag}</span>
                  </div>
                  <p className="text-sm text-neutral-500 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 현재/향후 구분 */}
        <div className="mt-5 pt-4 border-t border-neutral-100">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100">
              <h4 className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-2">✅ 현재 구현</h4>
              <ul className="space-y-1.5">
                {[
                  '15개 노선 · 33개 정류장 (실제 정보 기반)',
                  '노선별 정류장 필터링 · 방향 선택',
                  '예측 도착 시간 + 신뢰 구간 + CV',
                  '기점 출발 예측 (차별점)',
                  '예측 과정 STEP 1~4 시각화',
                  '"시뮬레이션" 데이터 라벨 표시',
                ].map(item => (
                  <li key={item} className="flex items-center gap-2 text-sm text-neutral-600">
                    <svg className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-100">
              <h4 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">🔲 향후 계획</h4>
              <ul className="space-y-1.5">
                {[
                  '울산광역시 BIS OpenAPI 연동',
                  '기상청 API · 축제/행사 데이터 연동',
                  '교차로 신호망 GNN 학습 (실데이터)',
                  '기사 앱 개발 (음성 안내)',
                  '승객 푸시 알림 (지연/간격)',
                  '경로 탐색 (출발→목적지 최적 노선)',
                ].map(item => (
                  <li key={item} className="flex items-center gap-2 text-sm text-neutral-400">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

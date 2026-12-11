'use client';

export default function SocialValueSection() {
  const values = [
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 00-3 3v1m17 0h2a2 2 0 002-2v-1m-6 0a2 2 0 012-2v-1m-6 0a2 2 0 002-2v-1m-2 0a2 2 0 012-2v-1m-2 0a2 2 0 002-2V7m0 12v8m0 0v-8" />
        </svg>
      ),
      title: '교통약자 이동권 보장',
      desc: '들쭉날쭉한 배차로 인한 대기 시간 감소 → 노인·장애인·임산부 등 교통약자의 버스 이용 편의 향상. 정확한 예측으로 "지금 나가도 될까?" 판단 지원.',
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v11a1 1 0 001 1h3m10-11l2 2m-2-2v11a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
      title: '탄소 배출 저감',
      desc: '예측 정확도 향상 → 불필요 대기 감소 → 버스 이용 건수 증가 → 자가용 이용 감소 → 탄소 배출 저감. 배차 신뢰도 개선이 지속가능한 교통으로 이어집니다.',
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
      title: '지역 경제 활성화',
      desc: '축제·행사 시 교통 혼잡 완화 → 방문객 체류 시간 증가 → 상권 활성화. 버스 접근성 개선이 지역 경제에 기여합니다.',
    },
    {
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a7.583 7.583 0 01-2.762-2.975 7.46 7.46 0 01-2.88 2.225c-.204.137-.432.26-.672.346m0 0A8.01 8.01 0 014 15.5a7.965 7.965 0 01-2.5 2.5c-.34.34-.68.68-1.02 1.02m0 0a7.965 7.965 0 00-2.5 2.5 8.01 8.01 0 0010.02 0 7.965 7.965 0 002.5-2.5z" />
        </svg>
      ),
      title: '데이터 기반 교통 정책',
      desc: '노선별 CV, 시간대별 패턴, 지연 요인 분석 데이터를 교통 정책 수립에 활용 가능. 배차 간격 조정, 노선 개편, 정류장 개선 등 증거 기반 의사결정 지원.',
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
      <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-5 rounded-full bg-emerald-500"></div>
          <h3 className="text-h4 text-neutral-900">사회적 가치</h3>
        </div>
        <p className="text-body-sm text-neutral-500 mt-1">
          BusAI 울산은 단순한 도착 예측을 넘어, 더 나은 대중교통 환경을 만드는 데 기여합니다.
        </p>
      </div>
      <div className="p-5 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {values.map((v, i) => (
            <div key={i} className="p-4 rounded-xl bg-neutral-50 border border-neutral-100">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-sm">
                  {v.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-neutral-900 mb-1">{v.title}</h4>
                  <p className="text-sm text-neutral-500 leading-relaxed">{v.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        {/* 대기시간 공식 기반 효과 */}
        <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-100">
          <h4 className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-2">대기시간 절감 효과 (공식 기반)</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div>
              <p className="text-xs text-emerald-600 mb-0.5">배차간격 30분, CV 0.5</p>
              <p className="text-lg font-bold text-neutral-900">18.75분</p>
              <p className="text-xs text-neutral-400">현재 평균 대기시간</p>
            </div>
            <div className="flex items-center justify-center">
              <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="text-xs text-emerald-600 mb-0.5">CV 0.3 개선 시</p>
              <p className="text-lg font-bold text-emerald-600">16.35분</p>
              <p className="text-xs text-neutral-400">약 2.4분 절감</p>
            </div>
          </div>
          <p className="text-xs text-emerald-600 mt-3">* 대기시간 = (배차간격÷2) × (1+CV²) 공식 기반. 랜덤 도착, 독립 배차 가정.</p>
        </div>
      </div>
    </div>
  );
}

export default function FeatureSection() {
  const features = [
    {
      icon: '🎯',
      title: '기점 출발부터 예측',
      desc: '기존 지도 앱은 이미 달리는 버스만 예측할 수 있습니다. BusAI는 차고지에서 대기 중인 버스의 실제 출발 시각을 앞 운행 기록으로 예측합니다.',
      tag: '핵심 차별점',
      tagColor: 'bg-blue-100 text-blue-700',
    },
    {
      icon: '🔗',
      title: '교차로 신호망 학습',
      desc: '도로를 교차로끼리 이어진 망(Graph)으로 보고, 한 교차로의 정체가 다음 교차로로 번지는 흐름을 학습해 10~20분 뒤를 예측합니다.',
      tag: 'AI 기술',
      tagColor: 'bg-purple-100 text-purple-700',
    },
    {
      icon: '🌦️',
      title: '날씨·축제·행사 반영',
      desc: '교차로 신호 상태뿐 아니라 날씨, 축제 일정, 교통량까지 한곳에 모아 예측 정확도에 반영합니다.',
      tag: '다중 요인',
      tagColor: 'bg-amber-100 text-amber-700',
    },
    {
      icon: '🚌🤖',
      title: '기사 대상 피드백',
      desc: '예측 결과를 기사 앱에도 전달해 앞차와 간격이 좁으면 "속도를 줄이세요" 같은 음성 안내로 버스 간격을 맞춥니다.',
      tag: '양방향 서비스',
      tagColor: 'bg-emerald-100 text-emerald-700',
    },
    {
      icon: '📊',
      title: '변동계수 기반 신뢰도',
      desc: '예측의 들쭉날쭉 정도(변동계수, CV)를 수치로 보여줘 "지금 나가도 될까?" 판단을 돕습니다.',
      tag: '투명성',
      tagColor: 'bg-slate-100 text-slate-700',
    },
    {
      icon: '🔌',
      title: '실제 데이터 연동 구조',
      desc: '울산시 버스정보시스템, 기상청 API, 축제 데이터 등 실제 데이터 연동이 가능한 구조로 설계했습니다. 시뮬레이션 → 실데이터 전환은 인터페이스 교체만으로 가능.',
      tag: '확장성',
      tagColor: 'bg-green-100 text-green-700',
    },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 sm:p-8">
      <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
        <span className="w-1.5 h-5 bg-purple-500 rounded-full"></span>
        BusAI 울산의 차별점
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {features.map((f, i) => (
          <div key={i} className="group p-4 sm:p-5 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all bg-slate-50/50 hover:bg-white">
            <div className="text-2xl mb-2">{f.icon}</div>
            <div className="flex items-center gap-2 mb-2">
              <h4 className="font-bold text-slate-900 text-sm">{f.title}</h4>
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${f.tagColor}`}>
                {f.tag}
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

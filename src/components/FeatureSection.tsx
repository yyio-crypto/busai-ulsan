export default function FeatureSection() {
  const currentFeatures = [
    {
      icon: '🎯',
      title: '기점 출발부터 예측',
      desc: '기존 지도 앱은 이미 달리는 버스만 예측할 수 있습니다. BusAI는 차고지에서 대기 중인 버스의 실제 출발 시각을 앞 운행 기록으로 예측합니다.',
      tag: '현재 구현',
      tagColor: 'bg-blue-100 text-blue-700',
    },
    {
      icon: '📊',
      title: '변동계수 기반 신뢰도',
      desc: '예측의 들쭉날쭉 정도(변동계수, CV)를 수치로 보여줘 "지금 나가도 될까?" 판단을 돕습니다. 신뢰 구간도 함께 표시됩니다.',
      tag: '현재 구현',
      tagColor: 'bg-blue-100 text-blue-700',
    },
    {
      icon: '🔍',
      title: '예측 과정 시각화',
      desc: '기점 출발 예측 → 구간 주행 → 외부 요인 반영 → 최종 도착 시간까지의 과정을 단계별로 확인할 수 있습니다. 예측이 어떻게 도출되었는지 투명하게 공개합니다.',
      tag: '현재 구현',
      tagColor: 'bg-blue-100 text-blue-700',
    },
    {
      icon: '🚌🤖',
      title: '기사 대상 피드백 (개념)',
      desc: '앞차와 간격이 좁으면 속도 조절을 안내하는 컨셉을 시연합니다. 실제 기사 앱과 음성 안내 기능은 향후 개발 예정입니다.',
      tag: '현재: 개념 / 향후: 구현',
      tagColor: 'bg-amber-100 text-amber-700',
    },
  ];

  const futureFeatures = [
    {
      icon: '🔗',
      title: '교차로 신호망 학습 (GNN)',
      desc: '도로를 교차로끼리 이어진 망(Graph)으로 보고, 한 교차로의 정체가 다음 교차로로 번지는 흐름을 GNN으로 학습하여 10~20분 후 정체를 예측하는 기능은 향후 실제 데이터 연동 후 구현 예정입니다.',
      tag: '향후 구현',
      tagColor: 'bg-purple-100 text-purple-700',
    },
    {
      icon: '🌦️',
      title: '날씨·축제·행사 실시간 반영',
      desc: '기상청 API, 울산시 축제/행사 데이터 등 실제 외부 데이터를 연동하여 예측 정확도에 반영하는 기능은 현재 시뮬레이션으로 개념을 보여주며, 실제 데이터 연동 시 구현됩니다.',
      tag: '현재: 시뮬레이션 / 향후: 실데이터',
      tagColor: 'bg-amber-100 text-amber-600',
    },
    {
      icon: '🔌',
      title: '실제 데이터 연동 구조',
      desc: '울산시 버스정보시스템 OpenAPI, 기상청 API, 축제 데이터 등 실제 데이터 연동이 가능한 구조로 설계되었습니다. 시뮬레이션 → 실데이터 전환은 인터페이스 교체만으로 가능합니다.',
      tag: '구조 설계 완료',
      tagColor: 'bg-green-100 text-green-700',
    },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-5 sm:p-8">
      <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
        <span className="w-1.5 h-5 bg-purple-500 rounded-full"></span>
        기능 구성 — 현재 구현 / 향후 계획
      </h3>

      {/* 현재 구현 */}
      <div className="mb-6">
        <h4 className="text-sm font-bold text-blue-600 mb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500"></span>
          현재 구현된 기능
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentFeatures.map((f, i) => (
            <div key={i} className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all bg-slate-50/50 hover:bg-white">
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

      {/* 향후 구현 */}
      <div className="border-t border-slate-200 pt-6">
        <h4 className="text-sm font-bold text-purple-600 mb-3 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-purple-500"></span>
          향후 구현 예정인 기능
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {futureFeatures.map((f, i) => (
            <div key={i} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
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
    </div>
  );
}

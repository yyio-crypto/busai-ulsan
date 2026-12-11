'use client';

import { useState } from 'react';

interface Props {
  routeNumber: string;
  stopId: string;
  onResultChange: (result: any, label: string) => void;
}

const weatherOptions = [
  { label: '맑음', factor: 1.0, emoji: '☀️', description: '영향 없음' },
  { label: '흐림', factor: 1.05, emoji: '☁️', description: '5% 지연' },
  { label: '비', factor: 1.15, emoji: '🌧️', description: '15% 지연' },
  { label: '폭우/안개', factor: 1.3, emoji: '⛈️', description: '30% 지연' },
];

export default function WeatherToggle({ routeNumber, stopId, onResultChange }: Props) {
  const [selectedWeather, setSelectedWeather] = useState(0);

  const handleSelect = (index: number) => {
    setSelectedWeather(index);
    onResultChange(weatherOptions[index], `날씨: ${weatherOptions[index].label}`);
  };

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden animate-fade-in">
      <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-5 rounded-full bg-sky-500"></div>
          <h3 className="text-h4 text-neutral-900">날씨 조건 변경</h3>
        </div>
        <p className="text-body-sm text-neutral-500 mt-1 ml-4">
          날씨에 따라 버스 도착 시간이 달라질 수 있어요. 조건을 선택해 예측이 어떻게 변하는지 확인하세요.
        </p>
      </div>

      <div className="p-5 sm:p-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {weatherOptions.map((w, i) => (
            <button
              key={i}
              onClick={() => handleSelect(i)}
              className={`p-3 rounded-xl text-center border transition-all ${
                selectedWeather === i
                  ? 'bg-sky-50 border-sky-300 shadow-sm'
                  : 'bg-neutral-50 border-neutral-200 hover:bg-neutral-100'
              }`}
            >
              <span className="text-2xl mb-1">{w.emoji}</span>
              <p className={`text-sm font-semibold ${selectedWeather === i ? 'text-sky-700' : 'text-neutral-700'}`}>
                {w.label}
              </p>
              <p className="text-xs text-neutral-400 mt-0.5">{w.description}</p>
            </button>
          ))}
        </div>

        {/* 선택 결과 */}
        {selectedWeather !== -1 && (
          <div className="mt-4 p-3 rounded-xl bg-sky-50 border border-sky-100 text-center">
            <p className="text-sm text-sky-700">
              현재 선택: <strong className="text-sky-800">{weatherOptions[selectedWeather].label}</strong>
              <span className="text-sky-600"> ({weatherOptions[selectedWeather].description})</span>
            </p>
            <p className="text-xs text-sky-500 mt-1">
              ※ 실제 서비스에서는 기상청 API로 실시간 날씨를 반영합니다.
            </p>
          </div>
        )}

        <div className="mt-3 flex justify-end">
          <span className="sim-label text-xs">시뮬레이션 기반 (날씨 조건에 따른 예측 변화 체험)</span>
        </div>
      </div>
    </div>
  );
}

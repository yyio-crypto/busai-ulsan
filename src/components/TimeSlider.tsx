'use client';

import { useState, useEffect, useCallback } from 'react';

interface Props {
  routeNumber: string;
  stopId: string;
  onResultChange: (result: any, label: string) => void;
}

export default function TimeSlider({ routeNumber, stopId, onResultChange }: Props) {
  const [sliderValue, setSliderValue] = useState(0);
  const [targetTime, setTargetTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const fetchPrediction = useCallback(async (offset: number) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        routeNumber,
        stopId,
        offset: offset.toString(),
      });
      const res = await fetch(`/api/predict-at-time?${params}`);
      const data = await res.json();
      if (res.ok) {
        setResult(data);
        setTargetTime(data.targetTime);
        onResultChange(data, `출발 ${offset > 0 ? `+${offset}` : offset < 0 ? `${offset}` : '현재'}시 기준`);
      }
    } catch (e) {
      console.error('예측 조회 실패:', e);
    } finally {
      setLoading(false);
    }
  }, [routeNumber, stopId, onResultChange]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    setSliderValue(value);
    fetchPrediction(value);
  };

  // 초기 로딩
  useEffect(() => {
    fetchPrediction(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = new Date();
  const baseHour = current.getHours();
  const baseMinute = current.getMinutes();
  
  const adjustedMinutes = baseHour * 60 + baseMinute + sliderValue;
  const adjustedHour = Math.floor(adjustedMinutes / 60) % 24;
  const adjustedMinute = adjustedMinutes % 60;
  const timeLabel = `${adjustedHour.toString().padStart(2, '0')}:${adjustedMinute.toString().padStart(2, '0')}`;

  return (
    <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden animate-fade-in">
      <div className="px-5 sm:px-6 py-4 border-b border-neutral-100">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-5 rounded-full bg-amber-500"></div>
          <h3 className="text-h4 text-neutral-900">출발 시간 조절</h3>
        </div>
        <p className="text-body-sm text-neutral-500 mt-1 ml-4">
          출발 시간을 바꾸면 예측 도착 시간이 어떻게 달라질까요? 슬라이더를 움직여 확인하세요.
        </p>
      </div>

      <div className="p-5 sm:p-6">
        {/* 현재 시간 표시 */}
        <div className="text-center mb-4">
          <p className="text-xs text-neutral-400 mb-1">선택한 출발 예상 시각</p>
          <div className="flex items-center justify-center gap-2">
            <span className="text-2xl font-extrabold text-neutral-900">{targetTime || timeLabel}</span>
            {loading && (
              <span className="spinner !w-5 !h-5 !border-2 !border-neutral-200 !border-t-blue-500"></span>
            )}
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            현재({current.getHours().toString().padStart(2, '0')}:{current.getMinutes().toString().padStart(2, '0')}) 기준
            {sliderValue > 0 ? `+${sliderValue}분` : sliderValue < 0 ? `${sliderValue}분` : '정각'}
          </p>
        </div>

        {/* 슬라이더 */}
        <div className="mb-4">
          <input
            type="range"
            min="-60"
            max="60"
            value={sliderValue}
            onChange={handleSliderChange}
            className="w-full h-2 bg-neutral-200 rounded-full appearance-none cursor-pointer accent-blue-500
              [&::-webkit-slider-thumb]:appearance-none
              [&::-webkit-slider-thumb]:w-5
              [&::-webkit-slider-thumb]:h-5
              [&::-webkit-slider-thumb]:rounded-full
              [&::-webkit-slider-thumb]:bg-blue-500
              [&::-webkit-slider-thumb]:shadow-md
              [&::-webkit-slider-thumb]:cursor-pointer
              [&::-moz-range-thumb]:appearance-none
              [&::-moz-range-thumb]:w-5
              [&::-moz-range-thumb]:h-5
              [&::-moz-range-thumb]:rounded-full
              [&::-moz-range-thumb]:bg-blue-500
              [&::-moz-range-thumb]:border-0
              [&::-moz-range-thumb]:cursor-pointer"
          />
          <div className="flex justify-between text-xs text-neutral-400 mt-2">
            <span>60분 전</span>
            <span className="text-neutral-600 font-medium">현재</span>
            <span>60분 후</span>
          </div>
        </div>

        {/* 빠른 선택 버튼 */}
        <div className="flex flex-wrap gap-2 justify-center mb-4">
          {[-30, -15, 0, 15, 30].map(offset => (
            <button
              key={offset}
              onClick={() => setSliderValue(offset)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                sliderValue === offset ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
              }`}
            >
              {offset < 0 ? `${Math.abs(offset)}분 전` : offset > 0 ? `${offset}분 후` : '현재'}
            </button>
          ))}
        </div>

        {/* 결과 변화 표시 */}
        {result && (
          <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-100 text-center mb-4">
            <p className="text-xs text-neutral-400 mb-1">예측 변화</p>
            <div className="flex items-center justify-center gap-3">
              <span className="text-sm text-neutral-600">기본 예측:</span>
              <span className="text-sm font-semibold text-neutral-900">
                {result.predictedArrival} ({result.predictedMinutes}분)
              </span>
            </div>
            {result.predictedMinutes !== result.predictedMinutes && (
              <p className="text-xs text-neutral-400 mt-1">시간 변경에 따른 예측 값이 표시됩니다.</p>
            )}
          </div>
        )}

        {/* 시뮬레이션 라벨 */}
        <div className="flex justify-end">
          <span className="sim-label text-xs">시뮬레이션 기반 (출발 시간 변경 시 예측 변화 체험)</span>
        </div>
      </div>
    </div>
  );
}

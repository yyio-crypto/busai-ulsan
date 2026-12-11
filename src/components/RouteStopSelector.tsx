'use client';

import { BusRoute, BusStop } from '@/lib/simulator';

interface Props {
  routes: BusRoute[];
  stops: BusStop[];
  selectedRoute: string;
  onRouteChange: (value: string) => void;
  onStopChange: (value: string) => void;
}

export default function RouteStopSelector({ routes, stops, selectedRoute, onRouteChange, onStopChange }: Props) {
  const availableStops = selectedRoute 
    ? stops.filter(s => s.routes.includes(selectedRoute))
    : [];

  const selectedRouteInfo = routes.find(r => r.number === selectedRoute);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
      {/* 헤더 */}
      <div className="px-5 sm:px-6 py-4 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-emerald-400 flex items-center justify-center text-white text-base shadow-sm">
            🚌
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">BusAI 울산</h2>
            <p className="text-[10px] text-slate-500 font-medium">AI 기반 버스 도착 예측</p>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        {/* 노선 선택 */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-slate-700">
            버스 번호 <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <select
              value={selectedRoute}
              onChange={(e) => { onRouteChange(e.target.value); onStopChange(''); }}
              className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition appearance-none cursor-pointer bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22%23334155%22%3E%3Cpath%20d%3D%22M5.23%207.21a.75.75%200%20011.06.02L10%2011.168l3.71-3.938a.75.75%200%20111.082%201.058l-4.25%204.5a.75.75%200%2001-1.082-.02L10%2011.168%20l-3.71-3.938a.75.75%200%2001.02-1.06z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:20px_20px] bg-[right_10px_center] bg-no-repeat"
            >
              <option value="">노선을 선택하세요</option>
              {routes.map((r: BusRoute) => (
                <option key={r.id} value={r.number}>
                  {r.number}번 — {r.name}
                </option>
              ))}
            </select>
          </div>
          {!selectedRoute && (
            <p className="text-[10px] text-slate-400 pl-1">먼저 노선을 선택하면 해당 노선의 정류장 목록이 표시됩니다.</p>
          )}
        </div>

        {/* 선택된 노선 정보 */}
        {selectedRouteInfo && (
          <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-50 border border-blue-100">
            <div className="w-1 h-10 rounded-full" style={{ backgroundColor: selectedRouteInfo.color }}></div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg font-bold" style={{ color: selectedRouteInfo.color }}>{selectedRouteInfo.number}번</span>
                <span className="text-xs px-1.5 py-0.5 rounded-full bg-slate-200 text-slate-600 font-medium">{selectedRouteInfo.type}</span>
              </div>
              <p className="text-sm text-slate-700 font-medium truncate">{selectedRouteInfo.name}</p>
              <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-500">
                <span>기점: <strong>{selectedRouteInfo.originName}</strong></span>
                <span>종점: <strong>{selectedRouteInfo.terminalName}</strong></span>
                <span>배차: <strong>{selectedRouteInfo.headwayMin}분</strong></span>
                {selectedRouteInfo.headwayNote && <span className="text-slate-400">{selectedRouteInfo.headwayNote}</span>}
              </div>
            </div>
            <button
              onClick={() => onRouteChange('')}
              className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* 정류장 선택 */}
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-slate-700">
            도착 정류장 <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <select
              value={selectedRoute ? '' : ''}
              onChange={(e) => { onStopChange(e.target.value); }}
              disabled={!selectedRoute}
              className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition appearance-none cursor-pointer bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2020%2020%22%20fill%3D%22%23334155%22%3E%3Cpath%20d%3D%22M5.23%207.21a.75.75%200%20011.06.02L10%2011.168l3.71-3.938a.75.75%200%20111.082%201.058l-4.25%204.5a.75.75%200%2001-1.082-.02L10%2011.168%20l-3.71-3.938a.75.75%200%2001.02-1.06z%22%2F%3E%3C%2Fsvg%3E')] bg-[length:20px_20px] bg-[right_10px_center] bg-no-repeat ${
                !selectedRoute
                  ? 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                  : 'border-slate-200 bg-white text-slate-900 focus:border-blue-400'
              }`}
            >
              <option value="">{selectedRoute ? '정류장을 선택하세요' : '먼저 노선을 선택하세요'}</option>
              {availableStops.map((s: BusStop) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          {selectedRoute && availableStops.length === 0 && (
            <p className="text-xs text-amber-600 pl-1">이 노선은 현재 방향에서 선택하신 정류장에 정차하지 않습니다.</p>
          )}
        </div>

        {/* 방향 선택 (기점→종점 / 종점→기점) */}
        {selectedRouteInfo && (
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-slate-700">
              운행 방향
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => { /* 방향에 따른 정류장 변경 로직 */ }}
                className="flex-1 py-2 px-3 rounded-xl text-sm font-medium border transition-all bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
              >
                <span className="block">기점 → 종점</span>
                <span className="block text-[10px] text-blue-500 font-normal mt-0.5">{selectedRouteInfo.originName} → {selectedRouteInfo.terminalName}</span>
              </button>
              <button
                type="button"
                onClick={() => { /* 반대 방향 */ }}
                className="flex-1 py-2 px-3 rounded-xl text-sm font-medium border transition-all bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
              >
                <span className="block">종점 → 기점</span>
                <span className="block text-[10px] text-slate-400 font-normal mt-0.5">{selectedRouteInfo.terminalName} → {selectedRouteInfo.originName}</span>
              </button>
            </div>
            <p className="text-[10px] text-slate-400 pl-1">방향에 따라 정류장 순서가 달라집니다. (현재: 시뮬레이션 방향 선택 기능)</p>
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

interface Props {
  onPredict: () => void;
  loading: boolean;
}

export default function EmptyState({ onPredict, loading }: Props) {
  return (
    <div className="mt-4 p-5 rounded-xl bg-neutral-50 border border-neutral-100 text-center">
      <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-neutral-100 flex items-center justify-center">
        <svg className="w-6 h-6 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V4m0 0v5a2 2 0 012 2h2a2 2 0 012-2V7m0 0v3m0 0V5m0 0v3m0 0V7m0 0v3m0 0V6" />
        </svg>
      </div>
      <h4 className="text-sm font-semibold text-neutral-700 mb-1">예측 결과를 확인하세요</h4>
      <p className="text-sm text-neutral-500 max-w-xs mx-auto mb-4">
        노선과 정류장을 선택하고 'AI 예측 보기' 버튼을 누르면,
        <br/>AI가 예측한 도착 시간과 신뢰도를 확인할 수 있습니다.
      </p>
      <button
        onClick={onPredict}
        disabled={loading}
        className="btn btn-primary btn-sm mx-auto"
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <span className="spinner"></span>
            분석 중...
          </span>
        ) : (
          '예측 결과 보기'
        )}
      </button>
    </div>
  );
}

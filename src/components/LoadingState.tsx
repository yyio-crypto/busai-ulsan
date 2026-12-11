'use client';

export default function LoadingState() {
  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
      <div className="text-center max-w-sm">
        {/* 로고 애니메이션 */}
        <div className="relative mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center mx-auto shadow-xl animate-pulse">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 1v3m8 3V4m0 0v3m0 0V5m0 0v3m0 0V5m0 0v3m0 0V6m0 0v3m8 3V7m0 0v3m0 0V8m0 0v3m0 0V9m0 0v3m0 0V6" />
            </svg>
          </div>
          <div className="absolute -top-2 -right-2 w-4 h-4 bg-emerald-400 rounded-full border-2 border-white animate-ring"></div>
        </div>

        <h2 className="text-h2 text-neutral-900 mb-2">BusAI 울산</h2>
        <p className="text-body text-neutral-500 mb-6">버스 정보를 불러오는 중...</p>

        {/* 로딩 인디케이터 */}
        <div className="flex justify-center">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '450ms' }}></span>
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '600ms' }}></span>
          </div>
        </div>

        <p className="text-caption text-neutral-400 mt-6">
          잠시만 기다려주세요
        </p>
      </div>
    </div>
  );
}

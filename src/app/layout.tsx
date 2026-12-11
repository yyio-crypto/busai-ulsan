import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BusAI 울산 — AI 기반 버스 도착 예측",
  description: "버스 위치, 교차로 신호, 날씨, 축제 일정까지 함께 학습해 기점 출발부터 실제 도착까지 예측하는 AI 버스 도착 예측 서비스. 15개 노선, 33개 정류장 시뮬레이션 데이터 기반.",
  keywords: ["버스", "도착 예측", "울산", "AI", "대중교통", "기점 출발", "버스 도착 시간"],
  authors: [{ name: "BusAI 울산" }],
  openGraph: {
    title: "BusAI 울산 — AI 기반 버스 도착 예측",
    description: "버스 위치 + 교차로 신호망 + 날씨·축제 일정까지 AI가 함께 학습해 기점 출발부터 실제 도착까지 예측합니다.",
    type: "website",
    locale: "ko_KR",
  },
  twitter: {
    card: "summary_large_image",
    title: "BusAI 울산 — AI 기반 버스 도착 예측",
    description: "버스 위치 + 교차로 신호망 + 날씨·축제 일정까지 AI가 함께 학습해 기점 출발부터 실제 도착까지 예측합니다.",
  },
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'><stop offset='0%25' stop-color='%233B82F6'/><stop offset='100%25' stop-color='%2310B981'/></linearGradient></defs><rect width='100' height='100' rx='20' fill='url(%23g)'/><text x='50' y='58' text-anchor='middle' font-size='48' fill='white' font-family='sans-serif' font-weight='bold'>🚌</text></svg>",
    apple: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><defs><linearGradient id='g' x1='0%25' y1='0%25' x2='100%25' y2='100%25'><stop offset='0%25' stop-color='%233B82F6'/><stop offset='100%25' stop-color='%2310B981'/></linearGradient></defs><rect width='100' height='100' rx='20' fill='url(%23g)'/><text x='50' y='58' text-anchor='middle' font-size='48' fill='white' font-family='sans-serif' font-weight='bold'>🚌</text></svg>",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Pretendard:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-neutral-50">
        {children}
      </body>
    </html>
  );
}

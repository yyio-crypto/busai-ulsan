import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BusAI 울산 — AI 기반 버스 도착 예측",
  description: "버스 위치, 교차로 신호, 날씨, 축제 일정까지 함께 학습해 기점 출발부터 실제 도착까지 예측하는 AI 버스 도착 예측 서비스",
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='20' fill='%233B82F6'/><text x='50' y='68' text-anchor='middle' font-size='50' fill='white' font-family='sans-serif'>🚌</text></svg>",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-[#F8FAFC]">
        {children}
      </body>
    </html>
  );
}

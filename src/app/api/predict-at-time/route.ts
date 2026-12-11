import { NextRequest, NextResponse } from 'next/server';
import { simulateArrivalAtTime } from '@/lib/simulator';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const routeNumber = searchParams.get('routeNumber');
  const stopId = searchParams.get('stopId');
  const offset = searchParams.get('offset'); // 분 단위, 음수 가능

  if (!routeNumber || !stopId || offset === null) {
    return NextResponse.json(
      { error: 'routeNumber, stopId, offset이 필요합니다.' },
      { status: 400 }
    );
  }

  const offsetMinutes = parseInt(offset);
  if (isNaN(offsetMinutes) || offsetMinutes < -120 || offsetMinutes > 120) {
    return NextResponse.json(
      { error: 'offset은 -120~120 범위여야 합니다.' },
      { status: 400 }
    );
  }

  try {
    const now = new Date();
    const targetMinutes = now.getHours() * 60 + now.getMinutes() + offsetMinutes;
    const targetHour = Math.floor(targetMinutes / 60) % 24;
    const targetMinute = targetMinutes % 60;
    
    const result = simulateArrivalAtTime(routeNumber, stopId, targetHour, targetMinute);
    
    return NextResponse.json({
      ...result,
      targetTime: `${targetHour.toString().padStart(2, '0')}:${targetMinute.toString().padStart(2, '0')}`,
      offsetMinutes,
      isSimulation: true,
      dataLabel: '시뮬레이션',
    });
  } catch (error) {
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 400 }
    );
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

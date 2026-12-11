import { NextRequest, NextResponse } from 'next/server';
import { predictArrival, simulateScheduledPrediction } from '@/lib/simulator';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const routeNumber = searchParams.get('routeNumber');
  const stopId = searchParams.get('stopId');

  if (!routeNumber || !stopId) {
    return NextResponse.json(
      { error: 'routeNumber와 stopId가 필요합니다.' },
      { status: 400 }
    );
  }

  try {
    const busaiResult = predictArrival(routeNumber, stopId);
    const scheduledResult = simulateScheduledPrediction(routeNumber, stopId);
    
    const diffMinutes = busaiResult.predictedMinutes - scheduledResult.scheduledMinutes;
    
    return NextResponse.json({
      busai: {
        arrival: busaiResult.predictedArrival,
        minutes: busaiResult.predictedMinutes,
        cv: busaiResult.cv,
        confidence: busaiResult.confidence,
        isSimulation: busaiResult.isSimulation,
        dataLabel: busaiResult.dataLabel,
      },
      scheduled: {
        arrival: scheduledResult.scheduledArrival,
        minutes: scheduledResult.scheduledMinutes,
        method: scheduledResult.method,
        note: scheduledResult.note,
      },
      diffMinutes,
      comparisonNote: diffMinutes > 0
        ? `BusAI 예측이 시간표 기준보다 약 ${diffMinutes}분 더 걸려요. (교차로 신호, 날씨, 행사 등 요인 반영)`
        : diffMinutes < 0
          ? `BusAI 예측이 시간표 기준보다 약 ${Math.abs(diffMinutes)}분 덜 걸려요.`
          : '두 예측 결과가 비슷해요.',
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

import { NextRequest, NextResponse } from 'next/server';
import { predictArrival, getBusRoutes, getBusStops, getStopsForRoute } from '@/lib/simulator';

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
    const result = predictArrival(routeNumber, stopId);
    return NextResponse.json(result);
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

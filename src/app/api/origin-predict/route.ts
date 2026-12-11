import { NextResponse } from 'next/server';
import { predictOriginDeparture, getBusRoutes } from '@/lib/simulator';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const routeNumber = searchParams.get('routeNumber');

  if (!routeNumber) {
    return NextResponse.json(
      { error: 'routeNumber가 필요합니다.' },
      { status: 400 }
    );
  }

  try {
    const result = predictOriginDeparture(routeNumber);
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

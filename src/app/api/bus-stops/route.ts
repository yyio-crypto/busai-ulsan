import { NextResponse } from 'next/server';
import { getBusStops } from '@/lib/simulator';

export async function GET() {
  const stops = getBusStops();
  return NextResponse.json(stops);
}

export async function OPTIONS() {
  return new NextResponse(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
    },
  });
}

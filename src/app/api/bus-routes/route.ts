import { NextResponse } from 'next/server';
import { getBusRoutes } from '@/lib/simulator';

export async function GET() {
  const routes = getBusRoutes();
  return NextResponse.json(routes);
}

export async function OPTIONS() {
  return new NextResponse(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
    },
  });
}

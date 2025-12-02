import { NextRequest, NextResponse } from 'next/server';
import { fetchFacilityDetail } from '@/lib/api/facilities';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const detail = await fetchFacilityDetail(id);
    return NextResponse.json(detail);
  } catch (error) {
    console.error('Facility Detail API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch facility detail' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { fetchFacilities, fetchFacilitiesAlongRoute, fetchFacilitiesByCoord } from '@/lib/api/facilities';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);

        // 좌표 기반 검색 (lat, lng 파라미터가 있으면)
        const lat = searchParams.get('lat');
        const lng = searchParams.get('lng');
        
        if (lat && lng) {
            console.log(`[Facilities API] Coordinate-based search: ${lat}, ${lng}`);
            const facilities = await fetchFacilitiesByCoord(
                parseFloat(lat),
                parseFloat(lng),
                searchParams.get('category') || undefined
            );
            return NextResponse.json({ facilities });
        }

        // 기존 파라미터 기반 검색
        const facilities = await fetchFacilities({
            siDoNm: searchParams.get('siDoNm') || undefined,
            cggNm: searchParams.get('cggNm') || undefined,
            faclTyCd: searchParams.get('faclTyCd') || undefined,
            roadNm: searchParams.get('roadNm') || undefined,
            faclNm: searchParams.get('faclNm') || undefined,
            numOfRows: Number(searchParams.get('numOfRows')) || 100,
        });

        return NextResponse.json({ facilities });
    } catch (error) {
        console.error('Facilities API Error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch facilities' },
            { status: 500 }
        );
    }
}

// POST: 경로 기반 시설 조회
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { polyline, category } = body;

        if (!polyline || !Array.isArray(polyline)) {
            return NextResponse.json(
                { error: 'polyline is required' },
                { status: 400 }
            );
        }

        const facilities = await fetchFacilitiesAlongRoute(polyline, category);

        return NextResponse.json({ facilities });
    } catch (error) {
        console.error('Facilities Route API Error:', error);
        return NextResponse.json(
            { error: 'Failed to fetch facilities along route' },
            { status: 500 }
        );
    }
}

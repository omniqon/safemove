import { NextRequest, NextResponse } from 'next/server';
import { getPedestrianRoute } from '@/lib/api/tmap';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { startLat, startLng, endLat, endLng, startName, endName } = body;

        const route = await getPedestrianRoute(
            { lat: startLat, lng: startLng, name: startName },
            { lat: endLat, lng: endLng, name: endName }
        );

        return NextResponse.json(route);
    } catch (error) {
        console.error('Route Search Error:', error);
        return NextResponse.json(
            { error: 'Failed to search route' },
            { status: 500 }
        );
    }
}

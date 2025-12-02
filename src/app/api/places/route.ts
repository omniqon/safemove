import { NextRequest, NextResponse } from 'next/server';
import { searchPlaces } from '@/lib/api/kakao';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const query = searchParams.get('query');

        if (!query) {
            return NextResponse.json({ error: 'Query required' }, { status: 400 });
        }

        const places = await searchPlaces(query, {
            x: searchParams.get('x') ? Number(searchParams.get('x')) : undefined,
            y: searchParams.get('y') ? Number(searchParams.get('y')) : undefined,
        });

        return NextResponse.json({ places });
    } catch (error) {
        return NextResponse.json(
            { error: 'Failed to search places' },
            { status: 500 }
        );
    }
}

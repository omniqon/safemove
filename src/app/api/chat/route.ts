import { NextRequest, NextResponse } from 'next/server';
import { chat, Message } from '@/lib/ai/agent';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { messages, context } = body as {
            messages: Message[];
            context: {
                userType: string;
                currentLocation?: { lat: number; lng: number };
                userName?: string;
            };
        };

        const response = await chat(messages, context);

        return NextResponse.json(response);
    } catch (error) {
        console.error('Chat API Error:', error);
        return NextResponse.json(
            { error: 'AI 응답 생성에 실패했어요. 다시 시도해주세요.' },
            { status: 500 }
        );
    }
}

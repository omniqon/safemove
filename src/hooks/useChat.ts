'use client';

import { useState, useCallback } from 'react';
import { Message } from '@/lib/ai/agent';

interface UseChatOptions {
    userType: string;
    userName?: string;
    currentLocation?: { lat: number; lng: number } | null;
    onMapAction?: (action: string, data: any) => void;
}

export function useChat({
    userType,
    userName,
    currentLocation,
    onMapAction
}: UseChatOptions) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [accessibilityReport, setAccessibilityReport] = useState<any>(null);

    const sendMessage = useCallback(async (content: string) => {
        const userMessage: Message = { role: 'user', content };
        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    messages: [...messages, userMessage],
                    context: {
                        userType,
                        userName,
                        currentLocation,
                    },
                }),
            });

            if (!response.ok) throw new Error('Chat request failed');

            const data = await response.json();

            setMessages(prev => [...prev, data]);

            // Handle map actions
            if (data.mapAction && onMapAction) {
                onMapAction(data.mapAction.action, data.mapAction.data);
            }

            // Handle accessibility report if present (Note: currently not returned by agent directly, but could be added)
            // The agent returns text. If we want structured data like report, we might need to parse it or have the agent return it separately.
            // For now, let's assume the agent might return it in a special way or we just rely on text.
            // But the UI expects it. Let's see if we can extract it from tool results if we had access.
            // Since we don't easily, we might skip this or mock it for now.
            if (data.accessibilityReport) {
                setAccessibilityReport(data.accessibilityReport);
            }
        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => [
                ...prev,
                {
                    role: 'assistant',
                    content: '죄송해요, 문제가 발생했어요. 다시 시도해주세요. 🙏',
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    }, [messages, userType, userName, currentLocation, onMapAction]);

    return {
        messages,
        isLoading,
        sendMessage,
        accessibilityReport,
    };
}

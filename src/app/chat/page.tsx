'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChatInterface } from '@/components/ai/ChatInterface';

export default function ChatPage() {
    const router = useRouter();
    const [userType, setUserType] = useState('wheelchair');
    const [userName, setUserName] = useState('');

    useEffect(() => {
        const savedType = localStorage.getItem('safemove_userType');
        const savedName = localStorage.getItem('safemove_userName');
        if (savedType) setUserType(savedType);
        if (savedName) setUserName(savedName);
    }, []);

    return (
        <div className="h-screen flex flex-col bg-white">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <div className="text-center">
                    <h1 className="font-semibold">세이프버디</h1>
                    <p className="text-xs text-gray-500">AI 동행 도우미</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => router.push('/profile')}>
                    <Settings className="w-5 h-5" />
                </Button>
            </div>

            {/* Chat */}
            <div className="flex-1 overflow-hidden">
                <ChatInterface
                    userType={userType}
                    userName={userName}
                />
            </div>
        </div>
    );
}

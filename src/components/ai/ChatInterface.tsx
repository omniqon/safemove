'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, MapPin, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChatBubble } from './ChatBubble';
import { QuickActions } from './QuickActions';
import { VoiceInput } from './VoiceInput';
import { AccessibilityReport } from './AccessibilityReport';
import { RouteCard } from './RouteCard';
import { useChat } from '@/hooks/useChat';
import { useGeolocation } from '@/hooks/useGeolocation';

interface ChatInterfaceProps {
  userType: string;
  userName?: string;
  onMapAction?: (action: string, data: any) => void;
  onShowRouteDetail?: (routeData: any) => void;
  onMinimize?: () => void;
  compact?: boolean;
}

export function ChatInterface({
  userType,
  userName,
  onMapAction,
  onShowRouteDetail,
  onMinimize,
  compact = false
}: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { location } = useGeolocation();

  const {
    messages,
    isLoading,
    sendMessage,
    accessibilityReport
  } = useChat({
    userType,
    userName,
    currentLocation: location,
    onMapAction,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    await sendMessage(input);
    setInput('');
  };

  const handleVoiceResult = (text: string) => {
    setInput(text);
    setIsVoiceMode(false);
    // 자동으로 전송
    if (text.trim()) {
      setTimeout(() => {
        sendMessage(text);
        setInput('');
      }, 300);
    }
  };

  const handleQuickAction = (action: string) => {
    const quickMessages: Record<string, string> = {
      'nearby': '주변에 이용 가능한 편의시설 알려줘',
      'route': '경로 찾기 도와줘',
      'elevator': '가장 가까운 엘리베이터 어디야?',
      'toilet': '근처 장애인 화장실 찾아줘',
    };
    sendMessage(quickMessages[action] || action);
  };

  return (
    <div className={`flex flex-col ${compact ? 'h-full' : 'h-full'}`}>
      {/* Header - Only in non-compact mode */}
      {!compact && (
        <div className="p-4 border-b border-border bg-gradient-to-r from-primary/5 to-orange-50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary to-orange-400 flex items-center justify-center text-white text-2xl shadow-lg">
              🤖
            </div>
            <div>
              <h2 className="font-bold text-foreground">세이프버디</h2>
              <p className="text-sm text-muted-foreground">AI 동행 도우미</p>
            </div>
            <motion.div 
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              className="ml-auto"
            >
              <Sparkles className="w-5 h-5 text-primary" />
            </motion.div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin bg-gradient-to-b from-muted/30 to-background">
        {messages.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-8"
          >
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-5xl mb-4"
            >
              👋
            </motion.div>
            <h3 className="font-bold text-lg text-foreground mb-2">
              안녕하세요{userName ? `, ${userName}님` : ''}!
            </h3>
            <p className="text-muted-foreground mb-6">
              어디로 가고 싶으세요?<br />
              제가 안전한 길을 찾아드릴게요.
            </p>
            <QuickActions onAction={handleQuickAction} />
          </motion.div>
        )}

        <AnimatePresence>
          {messages.map((message, index) => (
            <div key={index} className="space-y-2">
              <ChatBubble message={message} />

              {/* Render Route Card if present */}
              {message.role === 'assistant' && message.mapAction?.action === 'show_route' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="pl-2"
                >
                  <RouteCard 
                    data={message.mapAction.data} 
                    userType={userType}
                    onShowOnMap={() => {
                      // 지도에 경로 표시를 다시 트리거
                      onMapAction?.('show_route', message.mapAction?.data);
                    }}
                    onShowDetail={() => {
                      onShowRouteDetail?.(message.mapAction?.data);
                    }}
                    onMinimizeChat={onMinimize}
                  />
                </motion.div>
              )}

              {/* Render Accessibility Report if present */}
              {message.role === 'assistant' && (message as any).accessibilityReport && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="pl-2"
                >
                  <AccessibilityReport report={(message as any).accessibilityReport} userType={userType} />
                </motion.div>
              )}
            </div>
          ))}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 px-4 py-3 bg-white rounded-2xl shadow-soft max-w-[200px]"
          >
            <div className="flex gap-1">
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 0.5, repeat: Infinity, delay: 0 }}
                className="w-2 h-2 rounded-full bg-primary"
              />
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 0.5, repeat: Infinity, delay: 0.1 }}
                className="w-2 h-2 rounded-full bg-primary"
              />
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 0.5, repeat: Infinity, delay: 0.2 }}
                className="w-2 h-2 rounded-full bg-primary"
              />
            </div>
            <span className="text-sm text-muted-foreground">생각 중...</span>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Voice Mode Overlay */}
      <AnimatePresence>
        {isVoiceMode && (
          <VoiceInput
            onResult={handleVoiceResult}
            onClose={() => setIsVoiceMode(false)}
          />
        )}
      </AnimatePresence>

      {/* Input Area */}
      <div className="p-4 border-t border-border bg-white">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0 rounded-xl hover:bg-primary/10"
            onClick={() => setIsVoiceMode(true)}
          >
            <Mic className="w-5 h-5 text-primary" />
          </Button>

          <div className="flex-1 relative">
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
              placeholder="메시지를 입력하세요..."
              className="pr-12 rounded-xl border-border/50 focus:border-primary bg-muted/30"
              disabled={isLoading}
            />
            {location && (
              <div className="absolute right-12 top-1/2 -translate-y-1/2">
                <MapPin className="w-4 h-4 text-emerald-500" />
              </div>
            )}
          </div>

          <Button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            size="icon"
            className="shrink-0 rounded-xl"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
        
        {/* Quick suggestion chips */}
        {messages.length > 0 && !isLoading && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex gap-2 mt-3 overflow-x-auto scrollbar-hide"
          >
            {['가까운 엘리베이터', '휴게공간 알려줘', '대중교통 이용'].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => sendMessage(suggestion)}
                className="shrink-0 px-3 py-1.5 text-sm bg-muted/50 hover:bg-muted text-muted-foreground rounded-full transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}

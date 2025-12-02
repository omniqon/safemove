'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mic, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSpeech } from '@/hooks/useSpeech';

interface VoiceInputProps {
    onResult: (text: string) => void;
    onClose: () => void;
}

export function VoiceInput({ onResult, onClose }: VoiceInputProps) {
    const { isListening, transcript, startListening, stopListening } = useSpeech();
    const [dots, setDots] = useState('');

    useEffect(() => {
        startListening();
        return () => stopListening();
    }, [startListening, stopListening]);

    useEffect(() => {
        const interval = setInterval(() => {
            setDots(d => d.length >= 3 ? '' : d + '.');
        }, 500);
        return () => clearInterval(interval);
    }, []);

    const handleConfirm = () => {
        if (transcript) {
            onResult(transcript);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-b from-blue-500 to-blue-600 flex flex-col items-center justify-center p-6 z-50"
        >
            <Button
                variant="ghost"
                size="icon"
                className="absolute top-4 right-4 text-white"
                onClick={onClose}
            >
                <X className="w-6 h-6" />
            </Button>

            <motion.div
                animate={{ scale: isListening ? [1, 1.2, 1] : 1 }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center mb-8"
            >
                <Mic className="w-12 h-12 text-white" />
            </motion.div>

            <p className="text-white text-lg mb-4">
                {isListening ? `듣고 있어요${dots}` : '음성 인식 준비 중...'}
            </p>

            {transcript && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/20 rounded-xl px-6 py-4 mb-8 max-w-full"
                >
                    <p className="text-white text-center">"{transcript}"</p>
                </motion.div>
            )}

            <div className="flex gap-4">
                <Button
                    variant="outline"
                    className="bg-white/10 border-white/30 text-white hover:bg-white/20"
                    onClick={onClose}
                >
                    취소
                </Button>
                <Button
                    className="bg-white text-blue-600 hover:bg-white/90"
                    onClick={handleConfirm}
                    disabled={!transcript}
                >
                    확인
                </Button>
            </div>
        </motion.div>
    );
}

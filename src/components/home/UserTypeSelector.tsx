'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { User, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

interface UserTypeSelectorProps {
  currentType: string;
  userName?: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (type: string) => void;
}

const userTypes = [
  {
    id: 'wheelchair',
    emoji: '♿',
    label: '휠체어 사용자',
    description: '계단 없는 경로, 넓은 통로 필요',
    color: 'bg-blue-50 border-blue-200 hover:bg-blue-100',
    activeColor: 'bg-blue-100 border-blue-400 ring-2 ring-blue-400/30',
  },
  {
    id: 'stroller',
    emoji: '👶',
    label: '유모차 이용자',
    description: '경사로, 엘리베이터 선호',
    color: 'bg-pink-50 border-pink-200 hover:bg-pink-100',
    activeColor: 'bg-pink-100 border-pink-400 ring-2 ring-pink-400/30',
  },
  {
    id: 'elderly',
    emoji: '👴',
    label: '어르신',
    description: '완만한 경사, 휴식공간 중요',
    color: 'bg-amber-50 border-amber-200 hover:bg-amber-100',
    activeColor: 'bg-amber-100 border-amber-400 ring-2 ring-amber-400/30',
  },
  {
    id: 'visual',
    emoji: '👁️',
    label: '시각장애인',
    description: '점자블록, 음향신호 필요',
    color: 'bg-purple-50 border-purple-200 hover:bg-purple-100',
    activeColor: 'bg-purple-100 border-purple-400 ring-2 ring-purple-400/30',
  },
];

export function UserTypeSelector({
  currentType,
  userName,
  isOpen,
  onOpenChange,
  onSelect,
}: UserTypeSelectorProps) {
  const currentTypeData = userTypes.find(t => t.id === currentType);

  return (
    <>
      {/* Trigger Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => onOpenChange(true)}
        className="flex items-center gap-2 px-3 py-2 bg-white rounded-xl shadow-soft border border-border"
      >
        <span className="text-xl">{currentTypeData?.emoji || '👤'}</span>
        <div className="text-left">
          <p className="text-xs text-muted-foreground">이동 유형</p>
          <p className="text-sm font-medium text-foreground">
            {currentTypeData?.label || '설정하기'}
          </p>
        </div>
      </motion.button>

      {/* Dialog */}
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">이동 유형 선택</DialogTitle>
            <DialogDescription>
              {userName ? `${userName}님의` : '나의'} 이동 특성에 맞는 유형을 선택하면
              <br />더 정확한 경로를 안내받을 수 있어요
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-3 mt-4">
            {userTypes.map((type, idx) => (
              <motion.button
                key={type.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => {
                  onSelect(type.id);
                  onOpenChange(false);
                }}
                className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${
                  currentType === type.id ? type.activeColor : type.color
                }`}
              >
                <span className="text-3xl">{type.emoji}</span>
                <div className="flex-1">
                  <p className="font-semibold text-foreground">{type.label}</p>
                  <p className="text-sm text-muted-foreground">{type.description}</p>
                </div>
                {currentType === type.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-6 h-6 rounded-full bg-primary flex items-center justify-center"
                  >
                    <Check className="w-4 h-4 text-white" />
                  </motion.div>
                )}
              </motion.button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}




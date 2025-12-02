'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Save, 
  User,
  Bell,
  Shield,
  HelpCircle,
  LogOut,
  ChevronRight,
  Check,
  Moon,
  Sun,
  Smartphone
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { BottomNav } from '@/components/layout/BottomNav';
import { toast } from 'sonner';

const userTypes = [
  {
    id: 'wheelchair',
    emoji: '♿',
    label: '휠체어 사용자',
    description: '계단 없는 경로 필수',
  },
  {
    id: 'stroller',
    emoji: '👶',
    label: '유모차 이용자',
    description: '경사로, 엘리베이터 선호',
  },
  {
    id: 'elderly',
    emoji: '👴',
    label: '어르신',
    description: '휴식공간 중요',
  },
  {
    id: 'visual',
    emoji: '👁️',
    label: '시각장애인',
    description: '점자블록 필요',
  },
];

export default function ProfilePage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [userType, setUserType] = useState('wheelchair');
  const [notifications, setNotifications] = useState(true);
  const [voiceGuide, setVoiceGuide] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    const savedName = localStorage.getItem('safemove_userName');
    const savedType = localStorage.getItem('safemove_userType');
    if (savedName) setName(savedName);
    if (savedType) setUserType(savedType);
  }, []);

  const handleSave = () => {
    localStorage.setItem('safemove_userName', name);
    localStorage.setItem('safemove_userType', userType);
    setHasChanges(false);
    toast.success('설정이 저장되었어요');
  };

  const handleChange = (setter: (value: any) => void, value: any) => {
    setter(value);
    setHasChanges(true);
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="bg-white border-b border-border/50 pt-safe shrink-0">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              className="-ml-2"
              onClick={() => router.back()}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="font-bold text-lg">프로필</h1>
          </div>
          {hasChanges && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Button size="sm" onClick={handleSave}>
                <Save className="w-4 h-4 mr-2" />
                저장
              </Button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Profile Card */}
        <Card className="overflow-hidden">
          <div className="h-20 bg-gradient-to-br from-primary to-orange-400" />
          <CardContent className="pt-0">
            <div className="flex items-end gap-4 -mt-10">
              <div className="w-20 h-20 rounded-2xl bg-white shadow-lg flex items-center justify-center text-4xl border-4 border-white">
                {userTypes.find(t => t.id === userType)?.emoji || '👤'}
              </div>
              <div className="pb-2">
                <h2 className="font-bold text-lg text-foreground">
                  {name || '이름 없음'}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {userTypes.find(t => t.id === userType)?.label}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Basic Info */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <User className="w-4 h-4" />
              기본 정보
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name" className="text-sm text-muted-foreground">
                이름 (닉네임)
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => handleChange(setName, e.target.value)}
                placeholder="세이프버디가 부를 이름"
                className="mt-1.5"
              />
            </div>
          </CardContent>
        </Card>

        {/* User Type */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">이동 유형</CardTitle>
            <CardDescription>
              나에게 맞는 경로를 추천받으세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {userTypes.map((type) => (
                <motion.button
                  key={type.id}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleChange(setUserType, type.id)}
                  className={`p-4 rounded-2xl border-2 text-left transition-all ${
                    userType === type.id
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                      : 'border-border hover:border-primary/30'
                  }`}
                >
                  <span className="text-2xl mb-2 block">{type.emoji}</span>
                  <p className="font-semibold text-sm">{type.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {type.description}
                  </p>
                  {userType === type.id && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-2 right-2 w-5 h-5 rounded-full bg-primary flex items-center justify-center"
                    >
                      <Check className="w-3 h-3 text-white" />
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Settings */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Bell className="w-4 h-4" />
              알림 설정
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">푸시 알림</p>
                <p className="text-sm text-muted-foreground">
                  주변 위험 구간 알림 받기
                </p>
              </div>
              <Switch
                checked={notifications}
                onCheckedChange={(v) => handleChange(setNotifications, v)}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-foreground">음성 안내</p>
                <p className="text-sm text-muted-foreground">
                  경로 안내 시 음성으로 듣기
                </p>
              </div>
              <Switch
                checked={voiceGuide}
                onCheckedChange={(v) => handleChange(setVoiceGuide, v)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Other Options */}
        <Card>
          <CardContent className="p-0">
            <button className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">개인정보 처리방침</span>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>
            <div className="h-px bg-border mx-4" />
            <button className="w-full flex items-center justify-between p-4 hover:bg-muted/50 transition-colors">
              <div className="flex items-center gap-3">
                <HelpCircle className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium">도움말</span>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            </button>
          </CardContent>
        </Card>

        {/* App Info */}
        <div className="text-center py-4">
          <p className="text-sm text-muted-foreground">
            SafeMove v1.0.0
          </p>
          <p className="text-xs text-muted-foreground/60 mt-1">
            교통약자를 위한 AI 네비게이션
          </p>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

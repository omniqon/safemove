'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  AlertTriangle, 
  MapPin, 
  Camera, 
  CheckCircle,
  Construction,
  Accessibility,
  Ban,
  ThumbsUp,
  Send,
  Loader2,
  Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BottomNav } from '@/components/layout/BottomNav';
import { useGeolocation } from '@/hooks/useGeolocation';
import { toast } from 'sonner';

const reportTypes = [
  {
    id: 'broken',
    icon: Ban,
    label: '시설 고장',
    description: '엘리베이터, 에스컬레이터 등 고장',
    color: 'text-red-600 bg-red-50 border-red-200',
  },
  {
    id: 'construction',
    icon: Construction,
    label: '공사 중',
    description: '보도 공사, 경로 차단 등',
    color: 'text-amber-600 bg-amber-50 border-amber-200',
  },
  {
    id: 'danger',
    icon: AlertTriangle,
    label: '위험 구간',
    description: '미끄러움, 단차, 장애물 등',
    color: 'text-orange-600 bg-orange-50 border-orange-200',
  },
  {
    id: 'new_facility',
    icon: Accessibility,
    label: '새 시설 발견',
    description: '등록되지 않은 편의시설',
    color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
  },
  {
    id: 'good',
    icon: ThumbsUp,
    label: '좋은 경로',
    description: '접근성 좋은 경로 추천',
    color: 'text-blue-600 bg-blue-50 border-blue-200',
  },
];

export default function ReportPage() {
  const router = useRouter();
  const { location } = useGeolocation();
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async () => {
    if (!selectedType || !title) {
      toast.error('제보 유형과 제목을 입력해주세요');
      return;
    }

    setIsSubmitting(true);
    
    // 시뮬레이션 (실제로는 API 호출)
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setIsSubmitting(false);
    setIsSubmitted(true);
    toast.success('제보가 등록되었어요! 감사합니다 🙏');
  };

  const handleReset = () => {
    setSelectedType(null);
    setTitle('');
    setDescription('');
    setIsSubmitted(false);
  };

  if (isSubmitted) {
    return (
      <div className="h-screen flex flex-col bg-background">
        <div className="flex-1 flex items-center justify-center p-6">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring' }}
              className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-6"
            >
              <CheckCircle className="w-10 h-10 text-emerald-600" />
            </motion.div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              제보 완료!
            </h2>
            <p className="text-muted-foreground mb-8">
              소중한 정보 감사해요.<br />
              다른 교통약자분들에게 큰 도움이 될 거예요.
            </p>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => router.push('/')}>
                홈으로
              </Button>
              <Button onClick={handleReset}>
                <Plus className="w-4 h-4 mr-2" />
                추가 제보
              </Button>
            </div>
          </motion.div>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="bg-white border-b border-border/50 pt-safe shrink-0">
        <div className="flex items-center px-4 py-3">
          <Button 
            variant="ghost" 
            size="icon" 
            className="-ml-2"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="font-bold text-lg ml-2">시설 제보</h1>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Location */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">현재 위치</p>
                <p className="font-medium text-foreground">
                  {location 
                    ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`
                    : '위치를 확인하는 중...'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Report Type Selection */}
        <div>
          <Label className="text-base font-semibold mb-3 block">
            어떤 정보를 알려주실 건가요?
          </Label>
          <div className="grid grid-cols-2 gap-3">
            {reportTypes.map((type, idx) => (
              <motion.button
                key={type.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => setSelectedType(type.id)}
                className={`p-4 rounded-2xl border-2 text-left transition-all ${
                  selectedType === type.id
                    ? `${type.color} ring-2 ring-offset-2`
                    : 'bg-white border-border hover:border-primary/30'
                }`}
              >
                <type.icon className={`w-6 h-6 mb-2 ${
                  selectedType === type.id ? '' : 'text-muted-foreground'
                }`} />
                <p className="font-semibold text-sm">{type.label}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {type.description}
                </p>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Details */}
        {selectedType && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div>
              <Label htmlFor="title" className="text-base font-semibold mb-2 block">
                제목
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="예: 강남역 2번 출구 엘리베이터 고장"
                className="h-12"
              />
            </div>

            <div>
              <Label htmlFor="description" className="text-base font-semibold mb-2 block">
                상세 설명 (선택)
              </Label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="자세한 상황을 알려주시면 더 도움이 돼요"
                className="w-full h-32 px-4 py-3 rounded-xl border border-border bg-background resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>

            {/* Photo Upload (Visual only) */}
            <div>
              <Label className="text-base font-semibold mb-2 block">
                사진 첨부 (선택)
              </Label>
              <button className="w-full h-24 rounded-xl border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 transition-colors flex flex-col items-center justify-center gap-2">
                <Camera className="w-6 h-6 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  탭하여 사진 추가
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Submit Button */}
      <div className="p-4 bg-white border-t border-border/50 shrink-0">
        <Button
          className="w-full h-12"
          disabled={!selectedType || !title || isSubmitting}
          onClick={handleSubmit}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              제출 중...
            </>
          ) : (
            <>
              <Send className="w-4 h-4 mr-2" />
              제보하기
            </>
          )}
        </Button>
      </div>

      <BottomNav />
    </div>
  );
}

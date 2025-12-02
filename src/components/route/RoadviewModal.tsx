'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Pause,
  Map,
  RotateCcw,
  Maximize2
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RoadviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  position: { lat: number; lng: number } | null;
  routePoints?: { lat: number; lng: number }[];
  title?: string;
}

export function RoadviewModal({
  isOpen,
  onClose,
  position,
  routePoints = [],
  title = '로드뷰'
}: RoadviewModalProps) {
  const roadviewContainerRef = useRef<HTMLDivElement>(null);
  const roadviewRef = useRef<kakao.maps.Roadview | null>(null);
  const roadviewClientRef = useRef<kakao.maps.RoadviewClient | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 로드뷰 초기화
  useEffect(() => {
    if (!isOpen || !position || !roadviewContainerRef.current) return;

    const initRoadview = () => {
      if (!window.kakao || !window.kakao.maps) {
        setError('카카오 맵 SDK를 불러올 수 없어요');
        return;
      }

      try {
        const container = roadviewContainerRef.current!;
        
        // 기존 로드뷰 정리
        if (roadviewRef.current) {
          // 기존 이벤트 리스너 제거
        }

        // 로드뷰 생성
        const roadview = new window.kakao.maps.Roadview(container);
        roadviewRef.current = roadview;

        // 로드뷰 클라이언트 생성
        const roadviewClient = new window.kakao.maps.RoadviewClient();
        roadviewClientRef.current = roadviewClient;

        // 위치에서 가장 가까운 로드뷰 파노ID 검색
        const pos = new window.kakao.maps.LatLng(position.lat, position.lng);
        
        roadviewClient.getNearestPanoId(pos, 100, (panoId: string) => {
          if (panoId) {
            roadview.setPanoId(panoId, pos);
            setIsLoaded(true);
            setError(null);
          } else {
            setError('이 위치에는 로드뷰가 제공되지 않아요');
          }
        });
      } catch (err) {
        console.error('Roadview initialization error:', err);
        setError('로드뷰를 불러오는데 실패했어요');
      }
    };

    // SDK가 이미 로드되었는지 확인
    if (window.kakao && window.kakao.maps) {
      window.kakao.maps.load(initRoadview);
    } else {
      // SDK 로드 대기
      const interval = setInterval(() => {
        if (window.kakao && window.kakao.maps) {
          window.kakao.maps.load(initRoadview);
          clearInterval(interval);
        }
      }, 100);
      return () => clearInterval(interval);
    }
  }, [isOpen, position]);

  // 경로 자동 재생
  useEffect(() => {
    if (!isPlaying || routePoints.length === 0) return;

    const interval = setInterval(() => {
      setCurrentIndex(prev => {
        const next = prev + 1;
        if (next >= routePoints.length) {
          setIsPlaying(false);
          return prev;
        }
        
        // 로드뷰 위치 업데이트
        if (roadviewRef.current && roadviewClientRef.current) {
          const point = routePoints[next];
          const pos = new window.kakao.maps.LatLng(point.lat, point.lng);
          
          roadviewClientRef.current.getNearestPanoId(pos, 100, (panoId: string) => {
            if (panoId) {
              roadviewRef.current?.setPanoId(panoId, pos);
            }
          });
        }
        
        return next;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isPlaying, routePoints]);

  // 특정 포인트로 이동
  const goToPoint = useCallback((index: number) => {
    if (index < 0 || index >= routePoints.length) return;
    
    setCurrentIndex(index);
    const point = routePoints[index];
    
    if (roadviewRef.current && roadviewClientRef.current) {
      const pos = new window.kakao.maps.LatLng(point.lat, point.lng);
      
      roadviewClientRef.current.getNearestPanoId(pos, 100, (panoId: string) => {
        if (panoId) {
          roadviewRef.current?.setPanoId(panoId, pos);
        }
      });
    }
  }, [routePoints]);

  const handlePrev = () => goToPoint(currentIndex - 1);
  const handleNext = () => goToPoint(currentIndex + 1);
  const togglePlay = () => setIsPlaying(!isPlaying);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] bg-black/90 flex flex-col"
      >
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex items-center justify-between px-4 py-3 bg-black/50"
        >
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10"
              onClick={onClose}
            >
              <X className="w-5 h-5" />
            </Button>
            <div>
              <h2 className="text-white font-semibold">{title}</h2>
              {routePoints.length > 0 && (
                <p className="text-white/60 text-sm">
                  {currentIndex + 1} / {routePoints.length}
                </p>
              )}
            </div>
          </div>
          
          {/* Controls */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:bg-white/10"
            >
              <Map className="w-5 h-5" />
            </Button>
          </div>
        </motion.div>

        {/* Roadview Container */}
        <div className="flex-1 relative">
          {!isLoaded && !error && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white">
                <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4" />
                <p>로드뷰를 불러오는 중...</p>
              </div>
            </div>
          )}
          
          {error && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white">
                <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-4xl">📷</span>
                </div>
                <p className="text-lg font-medium">{error}</p>
                <p className="text-white/60 mt-2">다른 위치를 선택해보세요</p>
                <Button
                  variant="outline"
                  className="mt-4 border-white/30 text-white hover:bg-white/10"
                  onClick={onClose}
                >
                  닫기
                </Button>
              </div>
            </div>
          )}
          
          <div 
            ref={roadviewContainerRef} 
            className="w-full h-full"
            style={{ display: error ? 'none' : 'block' }}
          />
        </div>

        {/* Route Navigation (if has route points) */}
        {routePoints.length > 1 && isLoaded && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="px-4 py-4 bg-black/50"
          >
            {/* Progress Bar */}
            <div className="mb-4 relative h-1 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 bg-primary rounded-full"
                initial={{ width: 0 }}
                animate={{ 
                  width: `${((currentIndex + 1) / routePoints.length) * 100}%` 
                }}
              />
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/10"
                onClick={handlePrev}
                disabled={currentIndex === 0}
              >
                <ChevronLeft className="w-6 h-6" />
              </Button>
              
              <Button
                variant="ghost"
                size="lg"
                className="w-14 h-14 rounded-full text-white hover:bg-white/10"
                onClick={togglePlay}
              >
                {isPlaying 
                  ? <Pause className="w-6 h-6" />
                  : <Play className="w-6 h-6 ml-0.5" />
                }
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/10"
                onClick={handleNext}
                disabled={currentIndex === routePoints.length - 1}
              >
                <ChevronRight className="w-6 h-6" />
              </Button>
            </div>

            <p className="text-center text-white/60 text-sm mt-3">
              경로를 따라 이동하며 미리 확인하세요
            </p>
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}




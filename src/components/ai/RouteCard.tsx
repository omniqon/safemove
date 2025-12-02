'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, 
  MapPin, 
  Navigation, 
  ChevronDown, 
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  ArrowUpDown,
  Footprints,
  Coffee,
  Ban,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  Info
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface RouteDirection {
  description: string;
  distance: number;
  turnType: number;
  coordinates: [number, number];
}

interface RouteCardProps {
  data: {
    totalDistance: number;
    totalTime: number;
    start: { name: string; lat?: number; lng?: number };
    end: { name: string; lat?: number; lng?: number };
    directions?: RouteDirection[];
    polyline?: number[][];
    accessibilityScore?: number;
    warnings?: { type: string; message: string; suggestion?: string }[];
    highlights?: { type: string; message: string }[];
    nearbyFacilities?: {
      elevators: number;
      ramps: number;
      restAreas: number;
      toilets: number;
    };
    accessibilityInfo?: {
      elevators?: { lat: number; lng: number; name: string }[];
      ramps?: { lat: number; lng: number; name: string }[];
      toilets?: { lat: number; lng: number; name: string }[];
      warnings?: { lat: number; lng: number; type: string; message: string }[];
    };
  };
  userType?: string;
  onShowOnMap?: () => void;
  onShowDetail?: () => void;
  onMinimizeChat?: () => void;
}

export function RouteCard({ 
  data, 
  userType = 'wheelchair',
  onShowOnMap,
  onShowDetail,
  onMinimizeChat
}: RouteCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showDirections, setShowDirections] = useState(false);

  const handleShowOnMap = () => {
    onMinimizeChat?.();
    onShowOnMap?.();
  };

  const formatDistance = (dist: number) => {
    if (dist >= 1000) return `${(dist / 1000).toFixed(1)}km`;
    return `${dist}m`;
  };

  const formatTime = (time: number) => {
    const minutes = Math.round(time / 60);
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${hours}시간 ${mins}분`;
    }
    return `${minutes}분`;
  };

  // 접근성 점수에 따른 색상과 라벨
  const getScoreInfo = (score: number) => {
    if (score >= 80) return { color: 'bg-emerald-500', label: '매우 좋음', emoji: '😊', textColor: 'text-emerald-600' };
    if (score >= 60) return { color: 'bg-amber-500', label: '양호', emoji: '🙂', textColor: 'text-amber-600' };
    if (score >= 40) return { color: 'bg-orange-500', label: '주의 필요', emoji: '😐', textColor: 'text-orange-600' };
    return { color: 'bg-red-500', label: '비추천', emoji: '😟', textColor: 'text-red-600' };
  };

  // 사용자 유형 라벨
  const getUserTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      wheelchair: '휠체어 사용자',
      stroller: '유모차 이용자',
      elderly: '어르신',
      visual: '시각장애인'
    };
    return labels[type] || '사용자';
  };

  // 방향 전환 아이콘 가져오기
  const getTurnIcon = (turnType: number) => {
    // TMap turnType 코드
    if (turnType === 11) return '↑ 직진';
    if (turnType === 12) return '← 좌회전';
    if (turnType === 13) return '→ 우회전';
    if (turnType === 14) return '↖ 유턴';
    if (turnType === 125) return '🚧 계단';
    if (turnType === 211) return '🚇 지하철';
    if (turnType === 212) return '🛗 엘리베이터';
    return '→';
  };

  const score = data.accessibilityScore || 70;
  const scoreInfo = getScoreInfo(score);
  
  // 예상 휴식 횟수 계산 (500m당 1회)
  const estimatedBreaks = Math.floor(data.totalDistance / 500);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="my-3"
    >
      <Card className="overflow-hidden border-0 shadow-lg">
        {/* 접근성 점수 헤더 */}
        <div className={`${scoreInfo.color} px-4 py-3 text-white`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{scoreInfo.emoji}</span>
              <div>
                <p className="font-bold text-sm">{getUserTypeLabel(userType)}를 위한 경로</p>
                <p className="text-xs opacity-90">접근성 점수: {score}점 ({scoreInfo.label})</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-lg">{formatTime(data.totalTime)}</p>
              <p className="text-xs opacity-90">{formatDistance(data.totalDistance)}</p>
            </div>
          </div>
        </div>

        {/* 메인 콘텐츠 */}
        <div className="p-4 bg-white">
          {/* 출발/도착 정보 */}
          <div className="flex items-stretch gap-3 mb-4">
            <div className="flex flex-col items-center">
              <div className="w-3 h-3 rounded-full bg-blue-500 border-2 border-white shadow" />
              <div className="flex-1 w-0.5 bg-gradient-to-b from-blue-500 to-red-500 my-1" />
              <div className="w-3 h-3 rounded-full bg-red-500 border-2 border-white shadow" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="bg-blue-50 rounded-lg px-3 py-2">
                <p className="text-xs text-blue-600 font-medium">출발</p>
                <p className="font-semibold text-gray-900 truncate">{data.start?.name || '현재 위치'}</p>
              </div>
              <div className="bg-red-50 rounded-lg px-3 py-2">
                <p className="text-xs text-red-600 font-medium">도착</p>
                <p className="font-semibold text-gray-900 truncate">{data.end?.name || '목적지'}</p>
              </div>
            </div>
          </div>

          {/* 경로 요약 정보 */}
          <div className="grid grid-cols-4 gap-2 mb-4">
            <div className="text-center p-2 bg-gray-50 rounded-lg">
              <Footprints className="w-5 h-5 mx-auto text-gray-500 mb-1" />
              <p className="text-xs text-gray-500">도보</p>
              <p className="font-semibold text-sm">{formatDistance(data.totalDistance)}</p>
            </div>
            <div className="text-center p-2 bg-gray-50 rounded-lg">
              <Clock className="w-5 h-5 mx-auto text-gray-500 mb-1" />
              <p className="text-xs text-gray-500">소요시간</p>
              <p className="font-semibold text-sm">{formatTime(data.totalTime)}</p>
            </div>
            <div className="text-center p-2 bg-amber-50 rounded-lg">
              <ArrowUpDown className="w-5 h-5 mx-auto text-amber-600 mb-1" />
              <p className="text-xs text-amber-600">엘리베이터</p>
              <p className="font-semibold text-sm text-amber-700">{data.nearbyFacilities?.elevators || 0}곳</p>
            </div>
            <div className="text-center p-2 bg-emerald-50 rounded-lg">
              <Coffee className="w-5 h-5 mx-auto text-emerald-600 mb-1" />
              <p className="text-xs text-emerald-600">휴식공간</p>
              <p className="font-semibold text-sm text-emerald-700">{data.nearbyFacilities?.restAreas || estimatedBreaks}곳</p>
            </div>
          </div>

          {/* 경고 사항 */}
          {data.warnings && data.warnings.length > 0 && (
            <div className="space-y-2 mb-4">
              {data.warnings.map((warning, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className={`flex items-start gap-2 p-3 rounded-lg ${
                    warning.type === 'danger' 
                      ? 'bg-red-50 border border-red-200' 
                      : 'bg-amber-50 border border-amber-200'
                  }`}
                >
                  {warning.type === 'danger' ? (
                    <Ban className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className={`text-sm font-medium ${
                      warning.type === 'danger' ? 'text-red-700' : 'text-amber-700'
                    }`}>
                      {warning.message}
                    </p>
                    {warning.suggestion && (
                      <p className="text-xs text-gray-600 mt-1">
                        💡 {warning.suggestion}
                      </p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* 좋은 점 */}
          {data.highlights && data.highlights.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {data.highlights.map((highlight, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {highlight.message}
                </motion.div>
              ))}
            </div>
          )}

          {/* 상세 경로 토글 */}
          {data.directions && data.directions.length > 0 && (
            <div className="border-t border-gray-100 pt-3">
              <Button
                variant="ghost"
                className="w-full justify-between h-auto py-2 px-0 hover:bg-transparent"
                onClick={() => setShowDirections(!showDirections)}
              >
                <span className="flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Navigation className="w-4 h-4" />
                  상세 경로 안내 ({data.directions.length}단계)
                </span>
                {showDirections ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </Button>

              <AnimatePresence>
                {showDirections && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-2 pt-3">
                      {data.directions.slice(0, 10).map((direction, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                            {idx + 1}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-gray-600">
                                {getTurnIcon(direction.turnType)}
                              </span>
                            </div>
                            <p className="text-sm text-gray-900 mt-0.5">
                              {direction.description}
                            </p>
                            {direction.distance > 0 && (
                              <p className="text-xs text-gray-500 mt-1">
                                {formatDistance(direction.distance)}
                              </p>
                            )}
                          </div>
                        </motion.div>
                      ))}
                      {data.directions.length > 10 && (
                        <p className="text-xs text-center text-gray-500 py-2">
                          +{data.directions.length - 10}개 더보기
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* 안전 팁 */}
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
            <div className="flex items-start gap-2">
              <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-700">이동 팁</p>
                <p className="text-xs text-blue-600 mt-1">
                  {userType === 'wheelchair' && '경사로와 엘리베이터 위치를 미리 확인하세요. 좁은 통로에서는 천천히 이동하세요.'}
                  {userType === 'stroller' && '엘리베이터를 이용해주세요. 혼잡 시간대에는 여유있게 출발하세요.'}
                  {userType === 'elderly' && '무리하지 마시고 중간에 휴식을 취하세요. 계단보다는 엘리베이터를 이용하세요.'}
                  {userType === 'visual' && '점자블록을 따라 이동하세요. 횡단보도에서는 음향신호를 확인하세요.'}
                </p>
              </div>
            </div>
          </div>

          {/* 액션 버튼 */}
          <div className="mt-4 flex gap-2">
            <Button
              onClick={handleShowOnMap}
              className="flex-1 bg-primary hover:bg-primary/90 text-white"
            >
              <MapPin className="w-4 h-4 mr-2" />
              지도에서 보기
            </Button>
            <Button
              onClick={onShowDetail}
              variant="outline"
              className="flex-1 border-primary text-primary hover:bg-primary/10"
            >
              <Navigation className="w-4 h-4 mr-2" />
              세부 안내
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

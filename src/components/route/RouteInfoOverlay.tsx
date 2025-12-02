'use client';

import { motion } from 'framer-motion';
import { 
  Clock, 
  MapPin, 
  ChevronRight, 
  AlertTriangle,
  ArrowUp,
  Navigation,
  Accessibility,
  Camera
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface RouteStep {
  index: number;
  description: string;
  distance: number;
  direction?: string;
  type?: string;
  lat?: number;
  lng?: number;
  hasWarning?: boolean;
  warningType?: 'stairs' | 'slope' | 'narrow' | 'construction';
}

interface RouteInfo {
  totalDistance: number; // meters
  totalTime: number; // seconds
  steps: RouteStep[];
  accessibilityScore?: number;
  warnings?: string[];
  start?: { lat: number; lng: number; name: string };
  end?: { lat: number; lng: number; name: string };
}

interface RouteInfoOverlayProps {
  routeInfo: RouteInfo | null;
  isVisible: boolean;
  onShowDetail: () => void;
  onShowRoadview: (lat: number, lng: number) => void;
  onClose: () => void;
}

function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${meters}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

function formatTime(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return `${minutes}분`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}시간 ${remainingMinutes}분`;
}

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600 bg-green-50';
  if (score >= 60) return 'text-yellow-600 bg-yellow-50';
  return 'text-red-600 bg-red-50';
}

function getScoreEmoji(score: number): string {
  if (score >= 80) return '👍';
  if (score >= 60) return '⚠️';
  return '🚨';
}

export function RouteInfoOverlay({
  routeInfo,
  isVisible,
  onShowDetail,
  onShowRoadview,
  onClose
}: RouteInfoOverlayProps) {
  if (!routeInfo || !isVisible) return null;

  const { totalDistance, totalTime, accessibilityScore, warnings, start, end, steps } = routeInfo;
  const hasWarnings = warnings && warnings.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 100 }}
      className="absolute bottom-24 inset-x-4 z-40"
    >
      {/* Main Route Card */}
      <div className="bg-white rounded-2xl shadow-soft-lg overflow-hidden border border-border">
        {/* Header with close button */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary/5 to-orange-50 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Navigation className="w-4 h-4 text-primary" />
            </div>
            <span className="font-semibold text-foreground">경로 안내</span>
          </div>
          <button 
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Route Summary */}
        <div className="p-4">
          {/* Start & End */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex flex-col items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-green-500 ring-2 ring-green-200" />
              <div className="w-0.5 h-8 bg-gradient-to-b from-green-400 to-primary" />
              <div className="w-3 h-3 rounded-full bg-primary ring-2 ring-primary/20" />
            </div>
            <div className="flex-1 space-y-4">
              <div>
                <p className="text-xs text-muted-foreground">출발</p>
                <p className="font-medium text-foreground truncate">{start?.name || '내 위치'}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">도착</p>
                <p className="font-medium text-foreground truncate">{end?.name || '목적지'}</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="font-semibold">{formatDistance(totalDistance)}</span>
            </div>
            <div className="flex items-center gap-2 bg-muted/50 rounded-lg px-3 py-2">
              <Clock className="w-4 h-4 text-primary" />
              <span className="font-semibold">{formatTime(totalTime)}</span>
            </div>
            {accessibilityScore !== undefined && (
              <div className={`flex items-center gap-2 rounded-lg px-3 py-2 ${getScoreColor(accessibilityScore)}`}>
                <Accessibility className="w-4 h-4" />
                <span className="font-semibold">{accessibilityScore}점</span>
                <span>{getScoreEmoji(accessibilityScore)}</span>
              </div>
            )}
          </div>

          {/* Warnings */}
          {hasWarnings && (
            <div className="bg-yellow-50 rounded-lg p-3 mb-4 border border-yellow-200">
              <div className="flex items-center gap-2 text-yellow-700 mb-1">
                <AlertTriangle className="w-4 h-4" />
                <span className="font-medium text-sm">경로 주의사항</span>
              </div>
              <ul className="text-sm text-yellow-600 space-y-1">
                {warnings.slice(0, 2).map((warning, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="shrink-0">•</span>
                    <span>{warning}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              className="flex-1 gap-2"
              onClick={() => {
                // 첫 번째 스텝의 좌표로 로드뷰 열기
                const firstStep = steps?.[0];
                if (firstStep?.lat && firstStep?.lng) {
                  onShowRoadview(firstStep.lat, firstStep.lng);
                } else if (start?.lat && start?.lng) {
                  onShowRoadview(start.lat, start.lng);
                }
              }}
            >
              <Camera className="w-4 h-4" />
              로드뷰로 미리보기
            </Button>
            <Button 
              className="flex-1 gap-2 bg-primary hover:bg-primary/90"
              onClick={onShowDetail}
            >
              상세 경로
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}




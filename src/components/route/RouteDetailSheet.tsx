'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Camera, 
  ChevronDown, 
  ChevronUp,
  ArrowUp,
  ArrowUpRight,
  ArrowRight,
  ArrowDownRight,
  ArrowDown,
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpLeft,
  AlertTriangle,
  CheckCircle,
  MapPin,
  Clock,
  Accessibility,
  Eye,
  Navigation2,
  CircleSlash2,
  Info,
  AlertCircle,
  Coffee,
  ArrowUpDown,
  Bath,
  Volume2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Report, 
  findNearbyReports, 
  reportTypeInfo, 
  getReportWarningMessage 
} from '@/lib/data/reports';

interface RouteStep {
  index: number;
  description: string;
  distance: number;
  direction?: string;
  turnType?: number;
  lat?: number;
  lng?: number;
  hasWarning?: boolean;
  warningType?: 'stairs' | 'slope' | 'narrow' | 'construction';
  warningMessage?: string;
  facilityNearby?: {
    type: string;
    name: string;
    distance: number;
  };
  // 세부 안내 정보
  detailedGuide?: string;
  nearbyFacilities?: {
    type: 'elevator' | 'toilet' | 'rest' | 'ramp';
    name: string;
    distance: number;
  }[];
  reports?: Report[];
}

interface RouteInfo {
  totalDistance: number;
  totalTime: number;
  steps: RouteStep[];
  accessibilityScore?: number;
  warnings?: string[];
  start?: { lat: number; lng: number; name: string };
  end?: { lat: number; lng: number; name: string };
  polyline?: { lat: number; lng: number }[];
}

// 사용자 유형별 이동 팁
function getMovementTip(turnType: number | undefined, userType: string): string | null {
  const tips: Record<string, Record<number, string>> = {
    wheelchair: {
      11: '직진하세요. 보도블록 상태를 확인하며 이동하세요.',
      12: '좌회전입니다. 회전 공간을 확보하고 천천히 돌아주세요.',
      13: '우회전입니다. 회전 공간을 확보하고 천천히 돌아주세요.',
      125: '⚠️ 계단 구간입니다! 반드시 엘리베이터나 경사로를 이용하세요.',
      212: '엘리베이터를 이용하세요. 버튼이 낮은 위치에 있는지 확인하세요.',
    },
    stroller: {
      11: '직진하세요. 유모차 바퀴가 걸리지 않도록 주의하세요.',
      12: '좌회전입니다. 넓게 돌아주세요.',
      13: '우회전입니다. 넓게 돌아주세요.',
      125: '⚠️ 계단 구간입니다. 유모차를 접거나 엘리베이터를 이용하세요.',
      212: '엘리베이터를 이용하세요.',
    },
    elderly: {
      11: '직진하세요. 무리하지 말고 천천히 이동하세요.',
      12: '좌회전입니다. 서두르지 마세요.',
      13: '우회전입니다. 서두르지 마세요.',
      125: '⚠️ 계단입니다. 난간을 꼭 잡고, 한 계단씩 천천히 이동하세요.',
      212: '엘리베이터를 이용하세요. 계단보다 안전합니다.',
    },
    visual: {
      11: '직진하세요. 점자블록을 따라 이동하세요.',
      12: '좌회전입니다. 방향을 확인하고 이동하세요.',
      13: '우회전입니다. 방향을 확인하고 이동하세요.',
      125: '⚠️ 계단입니다. 난간을 잡고 발끝으로 계단 끝을 확인하며 이동하세요.',
      212: '엘리베이터입니다. 음성 안내를 확인하세요.',
    },
  };
  
  if (!turnType) return null;
  return tips[userType]?.[turnType] || null;
}

// 근처 시설 아이콘
function getFacilityIcon(type: string) {
  switch (type) {
    case 'elevator': return <ArrowUpDown className="w-3 h-3" />;
    case 'toilet': return <Bath className="w-3 h-3" />;
    case 'rest': return <Coffee className="w-3 h-3" />;
    case 'ramp': return <Accessibility className="w-3 h-3" />;
    default: return <CheckCircle className="w-3 h-3" />;
  }
}

interface RouteDetailSheetProps {
  routeInfo: RouteInfo | null;
  isOpen: boolean;
  onClose: () => void;
  onStepSelect: (step: RouteStep) => void;
  onShowRoadview: (lat: number, lng: number) => void;
  userType?: string;
}

// TMap Turn Type to Direction
function getTurnIcon(turnType?: number): React.ReactNode {
  const size = 16;
  switch (turnType) {
    case 11: return <ArrowUp size={size} />;
    case 12: return <ArrowUpLeft size={size} />;
    case 13: return <ArrowLeft size={size} />;
    case 14: return <ArrowDownLeft size={size} />;
    case 15: return <ArrowDown size={size} />;
    case 16: return <ArrowDownRight size={size} />;
    case 17: return <ArrowRight size={size} />;
    case 18: return <ArrowUpRight size={size} />;
    case 125: return <CircleSlash2 size={size} className="text-red-500" />; // 계단
    default: return <Navigation2 size={size} />;
  }
}

function getWarningIcon(type?: string): React.ReactNode {
  switch (type) {
    case 'stairs':
      return <CircleSlash2 className="w-4 h-4 text-red-500" />;
    case 'slope':
      return <ArrowUp className="w-4 h-4 text-yellow-500 rotate-45" />;
    case 'narrow':
      return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
    case 'construction':
      return <AlertTriangle className="w-4 h-4 text-orange-500" />;
    default:
      return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
  }
}

function formatDistance(meters: number): string {
  if (meters < 1000) return `${meters}m`;
  return `${(meters / 1000).toFixed(1)}km`;
}

function formatTime(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}분`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}시간 ${remainingMinutes}분`;
}

export function RouteDetailSheet({
  routeInfo,
  isOpen,
  onClose,
  onStepSelect,
  onShowRoadview,
  userType = 'wheelchair'
}: RouteDetailSheetProps) {
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [stepReports, setStepReports] = useState<Map<number, Report[]>>(new Map());
  const scrollRef = useRef<HTMLDivElement>(null);

  // 각 step 근처의 제보 찾기
  useEffect(() => {
    if (!routeInfo?.steps) return;
    
    const reportsMap = new Map<number, Report[]>();
    
    routeInfo.steps.forEach((step, index) => {
      if (step.lat && step.lng) {
        const nearbyReports = findNearbyReports(step.lat, step.lng, 150); // 150m 이내
        if (nearbyReports.length > 0) {
          reportsMap.set(index, nearbyReports);
        }
      }
    });
    
    setStepReports(reportsMap);
  }, [routeInfo?.steps]);

  if (!routeInfo || !isOpen) return null;

  const { totalDistance, totalTime, steps, accessibilityScore, start, end } = routeInfo;

  // 전체 경로에서 제보 개수 계산
  const totalReports = Array.from(stepReports.values()).flat().length;
  const hasHighSeverityReport = Array.from(stepReports.values())
    .flat()
    .some(r => r.severity === 'high');

  const handleStepClick = (step: RouteStep) => {
    setExpandedStep(expandedStep === step.index ? null : step.index);
    onStepSelect(step);
  };

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed inset-x-0 bottom-0 h-[85vh] bg-white rounded-t-3xl shadow-soft-lg z-50 flex flex-col"
    >
      {/* Drag Handle */}
      <div className="flex justify-center py-3 shrink-0 cursor-pointer" onClick={onClose}>
        <div className="w-12 h-1.5 bg-gray-300 rounded-full" />
      </div>

      {/* Header */}
      <div className="px-5 pb-4 border-b border-border shrink-0">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-foreground">상세 경로 안내</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Route Summary */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 bg-primary/10 rounded-lg px-3 py-2">
            <MapPin className="w-4 h-4 text-primary" />
            <span className="font-semibold text-primary">{formatDistance(totalDistance)}</span>
          </div>
          <div className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <span className="font-medium">{formatTime(totalTime)}</span>
          </div>
          {accessibilityScore !== undefined && (
            <div className={`flex items-center gap-2 rounded-lg px-3 py-2 ${
              accessibilityScore >= 80 ? 'bg-green-100 text-green-700' :
              accessibilityScore >= 60 ? 'bg-yellow-100 text-yellow-700' :
              'bg-red-100 text-red-700'
            }`}>
              <Accessibility className="w-4 h-4" />
              <span className="font-semibold">{accessibilityScore}점</span>
            </div>
          )}
          {totalReports > 0 && (
            <div className={`flex items-center gap-2 rounded-lg px-3 py-2 ${
              hasHighSeverityReport ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
            }`}>
              <Volume2 className="w-4 h-4" />
              <span className="font-semibold">제보 {totalReports}건</span>
            </div>
          )}
        </div>

        {/* 제보 경고 배너 */}
        {hasHighSeverityReport && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-700">
                  경로에 주의가 필요한 구간이 있어요!
                </p>
                <p className="text-xs text-red-600 mt-1">
                  아래 경로 안내에서 🚨 표시된 구간을 확인하세요.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Start/End Summary */}
        <div className="mt-4 p-3 bg-muted/50 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center gap-1">
              <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
              <div className="w-0.5 h-4 bg-gradient-to-b from-green-400 to-primary" />
              <div className="w-2.5 h-2.5 rounded-full bg-primary" />
            </div>
            <div className="flex-1 text-sm">
              <p className="text-muted-foreground">{start?.name || '내 위치'}</p>
              <p className="text-foreground font-medium mt-2">{end?.name || '목적지'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Steps List */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto pb-20">
        <div className="p-4 space-y-2">
          {steps.map((step, index) => (
            <motion.div
              key={step.index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div
                className={`rounded-xl transition-all cursor-pointer ${
                  expandedStep === step.index 
                    ? 'bg-primary/5 border-2 border-primary/30' 
                    : 'bg-muted/30 hover:bg-muted/50 border border-transparent'
                } ${step.hasWarning ? 'ring-2 ring-yellow-200' : ''} ${
                  stepReports.get(index)?.some(r => r.severity === 'high') ? 'ring-2 ring-red-300' : ''
                }`}
                onClick={() => handleStepClick(step)}
              >
                {/* Step Main Row */}
                <div className="p-4 flex items-center gap-4">
                  {/* Step Number & Icon */}
                  <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                    step.hasWarning ? 'bg-yellow-100' : 'bg-primary/10'
                  }`}>
                    {step.hasWarning 
                      ? getWarningIcon(step.warningType)
                      : getTurnIcon(step.turnType)
                    }
                  </div>

                  {/* Description */}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground">{step.description}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {formatDistance(step.distance)}
                    </p>
                    
                    {/* Warning Badge */}
                    {step.hasWarning && step.warningMessage && (
                      <Badge variant="outline" className="mt-2 bg-yellow-50 text-yellow-700 border-yellow-200">
                        {step.warningMessage}
                      </Badge>
                    )}

                    {/* 제보 배지 */}
                    {stepReports.get(index) && stepReports.get(index)!.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {stepReports.get(index)!.slice(0, 2).map((report) => (
                          <Badge 
                            key={report.id}
                            variant="outline" 
                            className={`text-xs ${
                              report.severity === 'high' 
                                ? 'bg-red-50 text-red-700 border-red-200' 
                                : 'bg-orange-50 text-orange-700 border-orange-200'
                            }`}
                          >
                            {reportTypeInfo[report.type].icon} {reportTypeInfo[report.type].label}
                          </Badge>
                        ))}
                        {stepReports.get(index)!.length > 2 && (
                          <Badge variant="outline" className="text-xs bg-gray-50">
                            +{stepReports.get(index)!.length - 2}
                          </Badge>
                        )}
                      </div>
                    )}

                    {/* Nearby Facility */}
                    {step.facilityNearby && (
                      <div className="flex items-center gap-2 mt-2 text-xs text-green-600">
                        <CheckCircle className="w-3 h-3" />
                        <span>{step.facilityNearby.name} ({step.facilityNearby.distance}m)</span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="shrink-0 flex items-center gap-2">
                    {step.lat && step.lng && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-9 h-9"
                        onClick={(e) => {
                          e.stopPropagation();
                          onShowRoadview(step.lat!, step.lng!);
                        }}
                      >
                        <Camera className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    )}
                    {expandedStep === step.index 
                      ? <ChevronUp className="w-5 h-5 text-muted-foreground" />
                      : <ChevronDown className="w-5 h-5 text-muted-foreground" />
                    }
                  </div>
                </div>

                {/* Expanded Content */}
                <AnimatePresence>
                  {expandedStep === step.index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 pt-2 border-t border-border/50 space-y-3">
                        
                        {/* 세이프버디 이동 팁 */}
                        {getMovementTip(step.turnType, userType) && (
                          <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                            <div className="flex items-start gap-2">
                              <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                              <div>
                                <p className="text-xs font-medium text-blue-700 mb-1">세이프버디 안내</p>
                                <p className="text-sm text-blue-600">
                                  {getMovementTip(step.turnType, userType)}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* 경고 사항 */}
                          {step.hasWarning && (
                            <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                              <p className="text-sm text-yellow-700">
                                <strong>⚠️ 주의:</strong> {step.warningMessage || '이 구간은 주의가 필요해요'}
                              </p>
                              {userType === 'wheelchair' && step.warningType === 'stairs' && (
                                <p className="text-sm text-yellow-600 mt-2">
                                  💡 휠체어 이용자는 근처 엘리베이터나 경사로를 이용하세요.
                                </p>
                              )}
                            </div>
                          )}

                        {/* 제보된 위험/장애물 정보 */}
                        {stepReports.get(index) && stepReports.get(index)!.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-gray-500 flex items-center gap-1">
                              <Volume2 className="w-3 h-3" />
                              사용자 제보 ({stepReports.get(index)!.length}건)
                            </p>
                            {stepReports.get(index)!.map((report) => (
                              <motion.div
                                key={report.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className={`p-3 rounded-lg border ${
                                  report.severity === 'high' 
                                    ? 'bg-red-50 border-red-200' 
                                    : report.severity === 'medium'
                                    ? 'bg-orange-50 border-orange-200'
                                    : 'bg-gray-50 border-gray-200'
                                }`}
                              >
                                <div className="flex items-start gap-2">
                                  <span className="text-lg">{reportTypeInfo[report.type].icon}</span>
                                  <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-medium ${
                                      report.severity === 'high' ? 'text-red-700' : 
                                      report.severity === 'medium' ? 'text-orange-700' : 'text-gray-700'
                                    }`}>
                                      {report.title}
                                    </p>
                                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                                      {report.description}
                                    </p>
                                    <div className="flex items-center gap-2 mt-2">
                                      <Badge variant="outline" className="text-xs py-0">
                                        {reportTypeInfo[report.type].label}
                                      </Badge>
                                      <span className="text-xs text-gray-400">
                                        👍 {report.upvotes}명 공감
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        )}

                        {/* 근처 편의시설 */}
                        {step.nearbyFacilities && step.nearbyFacilities.length > 0 && (
                          <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                            <p className="text-xs font-medium text-green-700 mb-2">
                              ✅ 근처 편의시설
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {step.nearbyFacilities.map((facility, idx) => (
                                <div 
                                  key={idx}
                                  className="flex items-center gap-1.5 bg-white px-2 py-1 rounded-full text-xs text-green-700 border border-green-200"
                                >
                                  {getFacilityIcon(facility.type)}
                                  <span>{facility.name}</span>
                                  <span className="text-green-500">({facility.distance}m)</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                          {/* Roadview Button */}
                          {step.lat && step.lng && (
                            <Button
                              variant="outline"
                              className="w-full gap-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                onShowRoadview(step.lat!, step.lng!);
                              }}
                            >
                              <Eye className="w-4 h-4" />
                              이 지점 로드뷰로 확인하기
                            </Button>
                          )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}

          {/* Arrival */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: steps.length * 0.05 }}
            className="p-4 bg-gradient-to-r from-primary/10 to-orange-50 rounded-xl border-2 border-primary/20"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white">
                🎉
              </div>
              <div>
                <p className="font-bold text-foreground">도착!</p>
                <p className="text-sm text-muted-foreground">{end?.name || '목적지'}</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Action */}
      <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-white via-white to-transparent">
        <Button 
          className="w-full h-12 bg-primary hover:bg-primary/90 text-white font-semibold gap-2"
          onClick={() => {
            // 네비게이션 시작
            onClose();
          }}
        >
          <Navigation2 className="w-5 h-5" />
          길안내 시작
        </Button>
      </div>
    </motion.div>
  );
}


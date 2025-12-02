'use client';

import { motion } from 'framer-motion';
import { 
  CheckCircle, 
  AlertTriangle, 
  AlertCircle, 
  Star,
  ShieldCheck,
  ArrowUpDown,
  Footprints,
  Ban,
  Info,
  Coffee,
  Toilet
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface AccessibilityReportProps {
  report: {
    score: number;
    summary: string;
    highlights: { type: string; message: string }[];
    warnings: { type: string; message: string; suggestion?: string }[];
    recommendation: string;
    facilities?: {
      elevators?: number;
      ramps?: number;
      toilets?: number;
      restAreas?: number;
    };
  };
  userType?: string;
}

export function AccessibilityReport({ report, userType = 'wheelchair' }: AccessibilityReportProps) {
  const stars = Math.round(report.score / 20);

  const getScoreColor = (score: number) => {
    if (score >= 80) return { bg: 'bg-emerald-500', text: 'text-emerald-600', light: 'bg-emerald-50' };
    if (score >= 60) return { bg: 'bg-amber-500', text: 'text-amber-600', light: 'bg-amber-50' };
    if (score >= 40) return { bg: 'bg-orange-500', text: 'text-orange-600', light: 'bg-orange-50' };
    return { bg: 'bg-red-500', text: 'text-red-600', light: 'bg-red-50' };
  };

  const getScoreEmoji = (score: number) => {
    if (score >= 80) return '😊';
    if (score >= 60) return '🙂';
    if (score >= 40) return '😐';
    return '😟';
  };

  const getUserTypeLabel = (type: string) => {
    const labels: Record<string, { label: string; emoji: string }> = {
      wheelchair: { label: '휠체어 사용자', emoji: '♿' },
      stroller: { label: '유모차 이용자', emoji: '👶' },
      elderly: { label: '어르신', emoji: '👴' },
      visual: { label: '시각장애인', emoji: '👁️' }
    };
    return labels[type] || { label: '사용자', emoji: '👤' };
  };

  const colors = getScoreColor(report.score);
  const userTypeInfo = getUserTypeLabel(userType);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="my-3"
    >
      <Card className="overflow-hidden border-0 shadow-lg">
        {/* 헤더 - 점수 */}
        <div className={`${colors.bg} px-4 py-4 text-white`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-2xl">
                {getScoreEmoji(report.score)}
              </div>
              <div>
                <p className="font-bold">{userTypeInfo.emoji} {userTypeInfo.label}를 위한 분석</p>
                <p className="text-sm opacity-90">{report.summary}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold">{report.score}</p>
              <p className="text-xs opacity-80">/ 100점</p>
            </div>
          </div>
          
          {/* 별점 */}
          <div className="flex items-center gap-1 mt-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${
                  i < stars ? 'fill-yellow-300 text-yellow-300' : 'text-white/30'
                }`}
              />
            ))}
            <span className="ml-2 text-sm opacity-80">{stars}점 / 5점</span>
          </div>
        </div>

        <div className="p-4 bg-white space-y-4">
          {/* 시설 정보 */}
          {report.facilities && (
            <div className="grid grid-cols-4 gap-2">
              <div className={`text-center p-3 rounded-xl ${colors.light}`}>
                <ArrowUpDown className={`w-5 h-5 mx-auto ${colors.text} mb-1`} />
                <p className="text-xs text-gray-500">엘리베이터</p>
                <p className={`font-bold ${colors.text}`}>{report.facilities.elevators || 0}</p>
              </div>
              <div className={`text-center p-3 rounded-xl ${colors.light}`}>
                <Footprints className={`w-5 h-5 mx-auto ${colors.text} mb-1`} />
                <p className="text-xs text-gray-500">경사로</p>
                <p className={`font-bold ${colors.text}`}>{report.facilities.ramps || 0}</p>
              </div>
              <div className={`text-center p-3 rounded-xl ${colors.light}`}>
                <Toilet className={`w-5 h-5 mx-auto ${colors.text} mb-1`} />
                <p className="text-xs text-gray-500">화장실</p>
                <p className={`font-bold ${colors.text}`}>{report.facilities.toilets || 0}</p>
              </div>
              <div className={`text-center p-3 rounded-xl ${colors.light}`}>
                <Coffee className={`w-5 h-5 mx-auto ${colors.text} mb-1`} />
                <p className="text-xs text-gray-500">휴식공간</p>
                <p className={`font-bold ${colors.text}`}>{report.facilities.restAreas || 0}</p>
              </div>
            </div>
          )}

          {/* 좋은 점 (Highlights) */}
          {report.highlights.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm text-gray-700 mb-2 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                이 경로의 장점
              </h4>
              <div className="space-y-2">
                {report.highlights.map((item, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-2 p-2.5 bg-emerald-50 rounded-lg"
                  >
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="text-sm text-emerald-700">{item.message}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* 주의사항 (Warnings) */}
          {report.warnings.length > 0 && (
            <div>
              <h4 className="font-semibold text-sm text-gray-700 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                주의사항
              </h4>
              <div className="space-y-2">
                {report.warnings.map((item, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`p-3 rounded-lg ${
                      item.type === 'danger' 
                        ? 'bg-red-50 border border-red-200' 
                        : 'bg-amber-50 border border-amber-200'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {item.type === 'danger' ? (
                        <Ban className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className={`text-sm font-medium ${
                          item.type === 'danger' ? 'text-red-700' : 'text-amber-700'
                        }`}>
                          {item.message}
                        </p>
                        {item.suggestion && (
                          <p className="text-xs text-gray-600 mt-1 flex items-center gap-1">
                            <span>💡</span> {item.suggestion}
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* 추천 메시지 */}
          <div className={`p-4 rounded-xl ${colors.light} border ${
            report.score >= 60 ? 'border-emerald-200' : 'border-amber-200'
          }`}>
            <div className="flex items-start gap-3">
              <div className="text-2xl">{getScoreEmoji(report.score)}</div>
              <div>
                <p className={`font-medium ${colors.text}`}>세이프버디의 추천</p>
                <p className="text-sm text-gray-700 mt-1">{report.recommendation}</p>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

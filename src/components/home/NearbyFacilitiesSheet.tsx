'use client';

import { useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence, PanInfo } from 'framer-motion';
import { 
  ChevronUp, 
  MapPin, 
  Star, 
  Navigation,
  Accessibility,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Phone,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Facility } from '@/lib/types';

interface NearbyFacilitiesSheetProps {
  facilities: Facility[];
  isLoading: boolean;
  onFacilitySelect: (facility: Facility) => void;
  onNavigate: (facility: Facility) => void;
}

export function NearbyFacilitiesSheet({ 
  facilities, 
  isLoading, 
  onFacilitySelect,
  onNavigate 
}: NearbyFacilitiesSheetProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const y = useMotionValue(0);
  
  const sheetHeight = isExpanded ? 'calc(70vh - 80px)' : '180px';
  
  const handleDragEnd = (_: any, info: PanInfo) => {
    if (info.velocity.y < -100 || info.offset.y < -50) {
      setIsExpanded(true);
    } else if (info.velocity.y > 100 || info.offset.y > 50) {
      setIsExpanded(false);
    }
  };

  const getTypeColor = (type: string) => {
    if (type.includes('병원')) return 'bg-rose-100 text-rose-700';
    if (type.includes('역') || type.includes('철도')) return 'bg-indigo-100 text-indigo-700';
    if (type.includes('학교') || type.includes('대학')) return 'bg-amber-100 text-amber-700';
    if (type.includes('공원')) return 'bg-emerald-100 text-emerald-700';
    return 'bg-slate-100 text-slate-700';
  };

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ 
        height: sheetHeight,
        transition: { type: 'spring', damping: 30, stiffness: 300 }
      }}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={0.2}
      onDragEnd={handleDragEnd}
      style={{ y }}
      className="absolute bottom-16 inset-x-0 bg-white rounded-t-3xl shadow-soft-lg z-20 flex flex-col"
    >
      {/* Handle */}
      <div 
        className="flex flex-col items-center pt-3 pb-2 cursor-grab active:cursor-grabbing shrink-0"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="w-10 h-1 bg-gray-300 rounded-full" />
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          className="mt-2"
        >
          <ChevronUp className="w-5 h-5 text-muted-foreground" />
        </motion.div>
      </div>

      {/* Header */}
      <div className="px-5 pb-3 border-b border-border shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-lg text-foreground">주변 편의시설</h3>
            <p className="text-sm text-muted-foreground">
              {isLoading ? '검색 중...' : `${facilities.length}개의 시설`}
            </p>
          </div>
          <Badge variant="secondary" className="bg-primary/10 text-primary">
            <MapPin className="w-3 h-3 mr-1" />
            내 주변
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-3">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">편의시설을 검색하고 있어요...</p>
          </div>
        ) : facilities.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="w-12 h-12 text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground text-center">
              주변에 등록된 편의시설이 없어요<br />
              <span className="text-sm">다른 지역을 검색해보세요</span>
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {facilities.map((facility, idx) => (
              <motion.div
                key={facility.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-muted/30 rounded-2xl p-4 border border-border/50"
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Accessibility className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-foreground truncate">
                        {facility.name}
                      </h4>
                      <Badge 
                        variant="secondary" 
                        className={`shrink-0 text-xs ${getTypeColor(facility.type)}`}
                      >
                        {facility.type}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {facility.address}
                    </p>
                    
                    {/* Amenities */}
                    {facility.amenities && facility.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {facility.amenities.slice(0, 4).map((amenity, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            {amenity}
                          </span>
                        ))}
                        {facility.amenities.length > 4 && (
                          <span className="text-xs text-muted-foreground">
                            +{facility.amenities.length - 4}개
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-3 pt-3 border-t border-border/30">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1 h-9 text-muted-foreground hover:text-foreground"
                    onClick={() => onFacilitySelect(facility)}
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    상세보기
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1 h-9 bg-primary hover:bg-primary/90"
                    onClick={() => onNavigate(facility)}
                  >
                    <Navigation className="w-4 h-4 mr-2" />
                    길안내
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}




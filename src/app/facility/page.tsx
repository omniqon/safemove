'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Filter, 
  MapPin, 
  List, 
  Map as MapIcon,
  Loader2,
  CheckCircle2,
  Navigation,
  Phone,
  ExternalLink,
  ChevronDown,
  Accessibility,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { BottomNav } from '@/components/layout/BottomNav';
import { KakaoMap } from '@/components/map/KakaoMap';
import { useGeolocation } from '@/hooks/useGeolocation';
import { Facility } from '@/lib/types';
import { toast } from 'sonner';

const regions = [
  { value: '서울특별시', label: '서울' },
  { value: '부산광역시', label: '부산' },
  { value: '대구광역시', label: '대구' },
  { value: '인천광역시', label: '인천' },
  { value: '광주광역시', label: '광주' },
  { value: '대전광역시', label: '대전' },
  { value: '울산광역시', label: '울산' },
  { value: '경기도', label: '경기' },
];

const facilityTypes = [
  { value: 'all', label: '전체' },
  { value: '종합병원', label: '병원' },
  { value: '지하철역', label: '지하철역' },
  { value: '공공기관', label: '공공기관' },
  { value: '대학교', label: '대학교' },
];

export default function FacilityPage() {
  const router = useRouter();
  const { location } = useGeolocation();
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRegion, setSelectedRegion] = useState('서울특별시');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [facilityDetail, setFacilityDetail] = useState<{ name: string; amenities: string[] } | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);

  const fetchFacilities = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        siDoNm: selectedRegion,
        numOfRows: '100',
      });
      
      if (selectedType && selectedType !== 'all') {
        params.append('faclTyCd', selectedType);
      }

      const response = await fetch(`/api/facilities?${params}`);
      const data = await response.json();
      
      setFacilities(data.facilities || []);
    } catch (error) {
      console.error('Failed to fetch facilities:', error);
      toast.error('시설 정보를 불러오지 못했어요');
    } finally {
      setIsLoading(false);
    }
  }, [selectedRegion, selectedType]);

  useEffect(() => {
    fetchFacilities();
  }, [fetchFacilities]);

  const handleFacilityClick = async (facility: Facility) => {
    setSelectedFacility(facility);
    setIsDetailLoading(true);
    setFacilityDetail(null);

    try {
      const response = await fetch(`/api/facilities/${facility.id}`);
      const data = await response.json();
      setFacilityDetail(data);
    } catch (error) {
      console.error('Failed to fetch facility detail:', error);
    } finally {
      setIsDetailLoading(false);
    }
  };

  const handleNavigate = (facility: Facility) => {
    localStorage.setItem('safemove_selectedPlace', JSON.stringify({
      id: facility.id,
      name: facility.name,
      address: facility.address,
      lat: facility.lat,
      lng: facility.lng,
      category: facility.type,
    }));
    router.push('/');
    toast.success(`${facility.name}으로 안내를 시작해요`);
  };

  const getTypeColor = (type: string) => {
    if (type.includes('병원')) return 'bg-rose-100 text-rose-700';
    if (type.includes('역') || type.includes('철도')) return 'bg-indigo-100 text-indigo-700';
    if (type.includes('학교') || type.includes('대학')) return 'bg-amber-100 text-amber-700';
    if (type.includes('공원')) return 'bg-emerald-100 text-emerald-700';
    if (type.includes('공공')) return 'bg-blue-100 text-blue-700';
    return 'bg-slate-100 text-slate-700';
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
            <h1 className="font-bold text-lg">편의시설</h1>
          </div>
          
          {/* View Toggle */}
          <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as 'list' | 'map')}>
            <TabsList className="h-9">
              <TabsTrigger value="list" className="px-3">
                <List className="w-4 h-4" />
              </TabsTrigger>
              <TabsTrigger value="map" className="px-3">
                <MapIcon className="w-4 h-4" />
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 px-4 pb-3 overflow-x-auto scrollbar-hide">
          <Select value={selectedRegion} onValueChange={setSelectedRegion}>
            <SelectTrigger className="w-auto h-9 bg-muted/50 border-none rounded-full">
              <MapPin className="w-4 h-4 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {regions.map(region => (
                <SelectItem key={region.value} value={region.value}>
                  {region.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedType} onValueChange={setSelectedType}>
            <SelectTrigger className="w-auto h-9 bg-muted/50 border-none rounded-full">
              <Filter className="w-4 h-4 mr-1" />
              <SelectValue placeholder="시설유형" />
            </SelectTrigger>
            <SelectContent>
              {facilityTypes.map(type => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Badge variant="secondary" className="shrink-0">
            {isLoading ? '로딩중...' : `${facilities.length}개`}
          </Badge>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {viewMode === 'list' ? (
          /* List View */
          <div className="h-full overflow-y-auto p-4 space-y-3">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
                <p className="text-muted-foreground">시설을 검색하고 있어요...</p>
              </div>
            ) : facilities.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Accessibility className="w-16 h-16 text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground text-center">
                  등록된 편의시설이 없어요<br />
                  <span className="text-sm">다른 지역이나 유형을 선택해보세요</span>
                </p>
              </div>
            ) : (
              facilities.map((facility, idx) => (
                <motion.div
                  key={facility.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.03 }}
                  onClick={() => handleFacilityClick(facility)}
                  className="bg-white rounded-2xl p-4 border border-border/50 hover:border-primary/30 hover:shadow-soft transition-all cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Accessibility className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-foreground truncate">
                          {facility.name}
                        </h3>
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
                    </div>
                  </div>

                  <div className="flex gap-2 mt-3 pt-3 border-t border-border/30">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="flex-1 h-9"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFacilityClick(facility);
                      }}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      상세보기
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 h-9"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNavigate(facility);
                      }}
                    >
                      <Navigation className="w-4 h-4 mr-2" />
                      길안내
                    </Button>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        ) : (
          /* Map View */
          <div className="h-full relative">
            <KakaoMap
              center={location || { lat: 37.5665, lng: 126.978 }}
              facilities={facilities}
              onMarkerClick={handleFacilityClick}
            />
          </div>
        )}
      </div>

      {/* Facility Detail Sheet */}
      <Sheet open={!!selectedFacility} onOpenChange={(open) => !open && setSelectedFacility(null)}>
        <SheetContent side="bottom" className="rounded-t-3xl h-[60vh]">
          {selectedFacility && (
            <>
              <SheetHeader className="text-left pb-4 border-b border-border">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <Badge 
                      variant="secondary" 
                      className={`mb-2 ${getTypeColor(selectedFacility.type)}`}
                    >
                      {selectedFacility.type}
                    </Badge>
                    <SheetTitle className="text-xl">{selectedFacility.name}</SheetTitle>
                    <SheetDescription className="mt-1">
                      {selectedFacility.address}
                    </SheetDescription>
                  </div>
                </div>
              </SheetHeader>

              <div className="py-4 space-y-4 overflow-y-auto max-h-[calc(60vh-200px)]">
                {/* Amenities */}
                <div>
                  <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Accessibility className="w-4 h-4 text-primary" />
                    편의시설 정보
                  </h4>
                  
                  {isDetailLoading ? (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>정보를 불러오는 중...</span>
                    </div>
                  ) : facilityDetail?.amenities && facilityDetail.amenities.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {facilityDetail.amenities.map((amenity, i) => (
                        <motion.span
                          key={i}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: i * 0.05 }}
                          className="inline-flex items-center gap-1.5 text-sm bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {amenity}
                        </motion.span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-sm">
                      상세 편의시설 정보가 없어요
                    </p>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-border">
                <Button
                  variant="outline"
                  className="flex-1 h-12"
                  onClick={() => setSelectedFacility(null)}
                >
                  닫기
                </Button>
                <Button
                  className="flex-1 h-12"
                  onClick={() => handleNavigate(selectedFacility)}
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  길안내 시작
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <BottomNav />
    </div>
  );
}


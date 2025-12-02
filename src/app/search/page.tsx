'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  Search, 
  X, 
  Clock, 
  MapPin, 
  Building2, 
  Navigation,
  Loader2,
  Trash2,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BottomNav } from '@/components/layout/BottomNav';
import { useGeolocation } from '@/hooks/useGeolocation';
import { toast } from 'sonner';

interface SearchResult {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  category: string;
}

export default function SearchPage() {
  const router = useRouter();
  const { location } = useGeolocation();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // 추천 검색어
  const suggestedSearches = [
    { label: '가까운 엘리베이터', icon: '🛗' },
    { label: '장애인 화장실', icon: '🚻' },
    { label: '휴게공간', icon: '☕' },
    { label: '병원', icon: '🏥' },
    { label: '지하철역', icon: '🚇' },
    { label: '공원', icon: '🌳' },
  ];

  useEffect(() => {
    const saved = localStorage.getItem('safemove_recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved).slice(0, 10));
    }
  }, []);

  const saveRecentSearch = (searchQuery: string) => {
    const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 10);
    setRecentSearches(updated);
    localStorage.setItem('safemove_recentSearches', JSON.stringify(updated));
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    localStorage.removeItem('safemove_recentSearches');
    toast.success('최근 검색 기록을 삭제했어요');
  };

  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setHasSearched(true);
    
    try {
      const params = new URLSearchParams({ query: searchQuery });
      if (location) {
        params.append('x', String(location.lng));
        params.append('y', String(location.lat));
      }

      const response = await fetch(`/api/places?${params}`);
      const data = await response.json();
      
      setResults(data.places || []);
      saveRecentSearch(searchQuery);

      if (!data.places?.length) {
        toast.info('검색 결과가 없어요. 다른 키워드로 검색해보세요.');
      }
    } catch (error) {
      console.error('Search error:', error);
      toast.error('검색 중 오류가 발생했어요');
    } finally {
      setIsLoading(false);
    }
  }, [location]);

  const handleResultClick = (result: SearchResult) => {
    // 결과를 선택하면 홈으로 이동하면서 해당 위치를 표시
    localStorage.setItem('safemove_selectedPlace', JSON.stringify(result));
    router.push('/');
    toast.success(`${result.name} 위치로 이동해요`);
  };

  const getCategoryIcon = (category: string) => {
    if (category.includes('병원') || category.includes('의료')) return '🏥';
    if (category.includes('역') || category.includes('교통')) return '🚇';
    if (category.includes('공원')) return '🌳';
    if (category.includes('카페') || category.includes('음식')) return '☕';
    if (category.includes('학교') || category.includes('교육')) return '🏫';
    if (category.includes('관공서') || category.includes('공공')) return '🏛️';
    return '📍';
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="bg-white border-b border-border/50 pt-safe">
        <div className="flex items-center px-4 py-3 gap-3">
          <Button 
            variant="ghost" 
            size="icon" 
            className="shrink-0 -ml-2"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch(query)}
              placeholder="장소, 주소, 시설 검색"
              className="pl-10 pr-10 bg-muted/50 border-none rounded-xl h-11"
              autoFocus
            />
            {query && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                onClick={() => {
                  setQuery('');
                  setResults([]);
                  setHasSearched(false);
                }}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>

          <Button 
            onClick={() => handleSearch(query)}
            disabled={!query.trim() || isLoading}
            className="shrink-0 rounded-xl"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              '검색'
            )}
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {/* 로딩 상태 */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
            <p className="text-muted-foreground">검색 중...</p>
          </div>
        )}

        {/* 검색 결과 */}
        {!isLoading && hasSearched && (
          <div className="p-4">
            <p className="text-sm text-muted-foreground mb-4">
              {results.length > 0 ? `${results.length}개의 결과` : '검색 결과 없음'}
            </p>
            
            {results.length > 0 && (
              <div className="space-y-2">
                {results.map((result, idx) => (
                  <motion.button
                    key={result.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => handleResultClick(result)}
                    className="w-full flex items-start gap-4 p-4 bg-white rounded-2xl border border-border/50 hover:border-primary/30 hover:shadow-soft transition-all text-left"
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-xl shrink-0">
                      {getCategoryIcon(result.category)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground truncate">
                        {result.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-0.5 truncate">
                        {result.address}
                      </p>
                      <p className="text-xs text-muted-foreground/70 mt-1">
                        {result.category}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" className="shrink-0">
                      <Navigation className="w-4 h-4" />
                    </Button>
                  </motion.button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 검색 전 상태 */}
        {!isLoading && !hasSearched && (
          <div className="p-4 space-y-6">
            {/* 추천 검색어 */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-primary" />
                <h3 className="font-semibold text-foreground">추천 검색어</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {suggestedSearches.map((item, idx) => (
                  <motion.button
                    key={item.label}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => {
                      setQuery(item.label);
                      handleSearch(item.label);
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 bg-white border border-border/50 rounded-full hover:border-primary/30 hover:bg-primary/5 transition-all"
                  >
                    <span>{item.icon}</span>
                    <span className="text-sm font-medium">{item.label}</span>
                  </motion.button>
                ))}
              </div>
            </section>

            {/* 최근 검색 */}
            {recentSearches.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <h3 className="font-semibold text-foreground">최근 검색</h3>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-muted-foreground text-xs h-8"
                    onClick={clearRecentSearches}
                  >
                    <Trash2 className="w-3 h-3 mr-1" />
                    전체 삭제
                  </Button>
                </div>
                <div className="space-y-1">
                  {recentSearches.map((search, idx) => (
                    <motion.button
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      onClick={() => {
                        setQuery(search);
                        handleSearch(search);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/50 rounded-xl transition-colors text-left"
                    >
                      <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
                      <span className="text-foreground flex-1">{search}</span>
                      <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
                    </motion.button>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

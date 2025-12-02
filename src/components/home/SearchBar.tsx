'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, X, Clock, Building2, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface SearchResult {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  category: string;
}

interface SearchBarProps {
  onSearch: (query: string) => void;
  onResultSelect: (result: SearchResult) => void;
  currentLocation?: { lat: number; lng: number } | null;
}

export function SearchBar({ onSearch, onResultSelect, currentLocation }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('safemove_recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved).slice(0, 5));
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    try {
      const params = new URLSearchParams({ query: searchQuery });
      if (currentLocation) {
        params.append('x', String(currentLocation.lng));
        params.append('y', String(currentLocation.lat));
      }

      const response = await fetch(`/api/places?${params}`);
      const data = await response.json();
      setResults(data.places || []);

      // 최근 검색어 저장
      const updated = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem('safemove_recentSearches', JSON.stringify(updated));

      onSearch(searchQuery);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResultClick = (result: SearchResult) => {
    onResultSelect(result);
    setQuery(result.name);
    setIsExpanded(false);
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-lg mx-auto">
      <motion.div
        initial={false}
        animate={{
          boxShadow: isExpanded
            ? '0 10px 40px rgba(0, 0, 0, 0.15)'
            : '0 4px 20px rgba(0, 0, 0, 0.08)',
        }}
        className="relative bg-white rounded-2xl overflow-hidden"
      >
        <div className="flex items-center px-4 py-3 gap-3">
          <Search className="w-5 h-5 text-muted-foreground shrink-0" />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch(query)}
            placeholder="어디로 가시나요?"
            className="border-0 p-0 h-auto text-base focus-visible:ring-0 placeholder:text-muted-foreground/60"
          />
          {isLoading && <Loader2 className="w-5 h-5 text-primary animate-spin shrink-0" />}
          {query && !isLoading && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0"
              onClick={clearSearch}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>

        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
              className="border-t border-border overflow-hidden"
            >
              <div className="max-h-[60vh] overflow-y-auto scrollbar-thin">
                {/* 검색 결과 */}
                {results.length > 0 && (
                  <div className="p-2">
                    <p className="px-3 py-2 text-xs font-medium text-muted-foreground">
                      검색 결과
                    </p>
                    {results.map((result, idx) => (
                      <motion.button
                        key={result.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() => handleResultClick(result)}
                        className="w-full flex items-start gap-3 px-3 py-3 rounded-xl hover:bg-muted/50 transition-colors text-left"
                      >
                        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                          <Building2 className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">
                            {result.name}
                          </p>
                          <p className="text-sm text-muted-foreground truncate">
                            {result.address}
                          </p>
                          <p className="text-xs text-muted-foreground/70 mt-0.5">
                            {result.category}
                          </p>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                )}

                {/* 최근 검색어 */}
                {!results.length && recentSearches.length > 0 && (
                  <div className="p-2">
                    <p className="px-3 py-2 text-xs font-medium text-muted-foreground">
                      최근 검색
                    </p>
                    {recentSearches.map((search, idx) => (
                      <motion.button
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() => {
                          setQuery(search);
                          handleSearch(search);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/50 transition-colors text-left"
                      >
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="text-foreground">{search}</span>
                      </motion.button>
                    ))}
                  </div>
                )}

                {/* 빈 상태 */}
                {!results.length && !recentSearches.length && (
                  <div className="p-6 text-center">
                    <MapPin className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                    <p className="text-muted-foreground">
                      목적지를 검색해보세요
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}




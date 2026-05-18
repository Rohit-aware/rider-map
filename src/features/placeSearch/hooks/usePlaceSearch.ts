import { useState, useCallback, useRef, useEffect } from 'react';
import { searchService } from '../services/PlaceSearchService';
import { PlaceSuggestion } from '../types';
import { useTrackingStore } from '../../../ride/store/trackingStore';

export const usePlaceSearch = (debounceMs: number = 500) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PlaceSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery || searchQuery.length < 3) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    setIsLoading(true);
    setError(null);

    try {
      const userLocation = useTrackingStore.getState().userLocation;
      const location = userLocation ? { latitude: userLocation.latitude, longitude: userLocation.longitude } : undefined;
      const data = await searchService.search(searchQuery, abortControllerRef.current.signal, location);
      setResults(data);
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        setError('Failed to fetch locations. Please try again.');
        console.error('Search error:', err);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    if (!query) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    debounceTimerRef.current = setTimeout(() => {
      performSearch(query);
    }, debounceMs);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [query, debounceMs, performSearch]);

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults([]);
    setError(null);
  }, []);

  return {
    query,
    setQuery,
    results,
    isLoading,
    error,
    clearSearch
  };
};

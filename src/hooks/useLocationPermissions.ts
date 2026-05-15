import { useState, useCallback } from 'react';
import { Platform } from 'react-native';
import { request, PERMISSIONS, RESULTS, check } from 'react-native-permissions';
import { logger } from '../utils/logger';

export function useLocationPermissions() {
  const [status, setStatus] = useState<'loading' | 'granted' | 'denied' | 'blocked'>('loading');

  const requestLocationPermission = useCallback(async (): Promise<boolean> => {
    const permission = Platform.select({
      android: PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
      ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
    });

    if (!permission) {
      setStatus('denied');
      return false;
    }

    try {
      const current = await check(permission);
      if (current === RESULTS.GRANTED) {
        setStatus('granted');
        return true;
      }

      const result = await request(permission);
      if (result === RESULTS.GRANTED) {
        setStatus('granted');
        return true;
      }

      setStatus(result === RESULTS.BLOCKED ? 'blocked' : 'denied');
      return false;
    } catch (error) {
      logger.error('Permission request failed', { error });

      setStatus('denied');
      return false;
    }
  }, []);

  return { status, requestLocationPermission };
}

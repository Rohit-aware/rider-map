import { useEffect, useRef, useCallback } from 'react';
import Geolocation from 'react-native-geolocation-service';
import { useTrackingStore } from '../ride/store/trackingStore';
import { useLocationPermissions } from './useLocationPermissions';
import { LatLng } from '../types';
import { logger } from '../utils/logger';

export function useLocationTracking() {
  const { requestLocationPermission } = useLocationPermissions();
  const watchIdRef = useRef<number | null>(null);
  const mountedRef = useRef(false);

  const startTracking = useCallback(async (onLocation: (loc: LatLng) => void) => {
    const granted = await requestLocationPermission();
    if (!mountedRef.current) return;

    const fallback: LatLng = { latitude: 18.5204, longitude: 73.8567 };

    const handleLocation = (pos: Geolocation.GeoPosition) => {
      const loc = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      onLocation(loc);
    };


    if (!granted) {
      onLocation(fallback);
      return;
    }

    try {
      Geolocation.getCurrentPosition(
        handleLocation,
        (err) => {
          logger.warn('Initial location fetch failed, using fallback', { err });
          onLocation(fallback);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );

      watchIdRef.current = Geolocation.watchPosition(
        handleLocation,
        (err) => logger.error('Location watch error', { err }),
        {
          enableHighAccuracy: true,
          interval: 5000,
          fastestInterval: 2000,
          distanceFilter: 5
        }
      );
    } catch (error) {
      logger.error('Failed to start geolocation', { error });
      onLocation(fallback);
    }
  }, [requestLocationPermission]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (watchIdRef.current !== null) {
        Geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return { startTracking };
}

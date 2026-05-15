import React, { useMemo } from 'react';
import { LatLng, Polyline } from 'react-native-maps';
import { useTrackingStore } from '../../store/trackingStore';
import { COLORS } from '../../constants';

export const RoutePolyline = () => {
  const segments = useTrackingStore((s) => s.segments);
  const travelledIndex = useTrackingStore((s) => s.travelledIndex);
  const captainLocation = useTrackingStore((s) => s.captainLocation);
  const status = useTrackingStore((s) => s.status);

  // Throttled location for the polyline
  const [syncedLoc, setSyncedLoc] = React.useState(captainLocation);
  const lastUpdate = React.useRef(0);

  React.useEffect(() => {
    const now = Date.now();
    if (now - lastUpdate.current > 50 || !syncedLoc) {
      setSyncedLoc(captainLocation);
      lastUpdate.current = now;
    }
  }, [captainLocation]);

  const rideId = useTrackingStore((s) => s.rideId);

  const currentSegment = segments[segments.length - 1];
  const isExtra = currentSegment?.type === 'extension';

  const travelledCoords = useMemo(() => {
    if (segments.length === 0 || status === 'completed') return [];

    const coords: LatLng[] = [];
    // All previous segments are historical (fully travelled)
    for (let i = 0; i < segments.length - 1; i++) {
      coords.push(...segments[i].coordinates);
    }

    // Add travelled part of the current segment
    const currentCoords = currentSegment.coordinates;
    coords.push(...currentCoords.slice(0, travelledIndex + 1));
    if (syncedLoc) coords.push(syncedLoc);

    return coords;
  }, [segments, travelledIndex, syncedLoc, currentSegment, status]);

  const aheadCoords = useMemo(() => {
    if (segments.length === 0 || status === 'completed') return [];

    const currentCoords = currentSegment.coordinates;
    const ahead = currentCoords.slice(travelledIndex + 1);
    if (syncedLoc) ahead.unshift(syncedLoc);

    return ahead;
  }, [segments, travelledIndex, syncedLoc, currentSegment, status]);

  // Using a unique key based on status and segments to force native Polyline re-creation
  // This bypasses the react-native-maps bug where unmounting/empty coordinates fail to clear.
  const polylineKey = `${rideId || 'no-ride'}-${status}-${segments.length}`;

  return (
    <>
      <Polyline
        key={`travelled-${polylineKey}`}
        coordinates={travelledCoords}
        strokeColor={isExtra ? COLORS.accentOrange : COLORS.routeTravelled}
        strokeWidth={3}
        lineJoin="round"
        lineCap="round"
        zIndex={2}
      />
      <Polyline
        key={`ahead-${polylineKey}`}
        coordinates={aheadCoords}
        strokeColor={currentSegment?.color || COLORS.routeAhead}
        strokeWidth={4}
        lineJoin="round"
        lineCap="round"
        zIndex={3}
        lineDashPattern={isExtra ? [10, 10] : undefined}
      />
    </>
  );
};

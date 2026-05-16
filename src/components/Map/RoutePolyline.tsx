import React from 'react';
import { Polyline } from 'react-native-maps';
import { useTrackingStore } from '../../ride/store/trackingStore';
import { COLORS } from '../../constants';

/**
 * Component responsible for rendering the ride route on the map.
 * Supports multiple segments, including trip extensions, with distinct visual styles
 * (e.g., dashed lines for extension segments).
 * 
 * @returns A fragment containing Polyline components or null if no route is active.
 */
export const RoutePolyline = () => {
  const segments = useTrackingStore((s) => s.segments);
  const captainLocation = useTrackingStore((s) => s.captainLocation);
  const status = useTrackingStore((s) => s.status);
  const rideId = useTrackingStore((s) => s.rideId);

  const [syncedLoc, setSyncedLoc] = React.useState(captainLocation);
  const lastUpdate = React.useRef(0);

  React.useEffect(() => {
    const now = Date.now();
    if (now - lastUpdate.current > 50 || !syncedLoc) {
      setSyncedLoc(captainLocation);
      lastUpdate.current = now;
    }
  }, [captainLocation]);

  if (segments.length === 0) {
    return null;
  }

  const polylineKey = `${rideId || 'no-ride'}-${status}-${segments.length}`;

  return (
    <>
      {segments.map((segment) => {
        const isExtra = segment.type === 'extension';
        // Use transparent color for hidden segments to keep them mounted
        const isHidden = segment.visualState === 'hidden';
        const isCompleted = segment.completed;
        
        const segmentColor = isHidden 
          ? 'transparent' 
          : segment.color || (isExtra ? COLORS.accentOrange : COLORS.routeAhead);

        const travelledCoords = segment.coordinates.slice(0, segment.travelledIndex + 1);
        if (!isCompleted && syncedLoc) {
          travelledCoords.push(syncedLoc);
        }

        const aheadCoords = !isCompleted
          ? segment.coordinates.slice(segment.travelledIndex + 1)
          : [];
        if (!isCompleted && syncedLoc && aheadCoords.length > 0) {
          aheadCoords.unshift(syncedLoc);
        }

        return (
          <React.Fragment key={`${segment.id}-${polylineKey}`}>
            <Polyline
              coordinates={travelledCoords}
              strokeColor={segmentColor}
              strokeWidth={4}
              lineJoin="round"
              lineCap="round"
              zIndex={2}
            />

            {!isCompleted && aheadCoords.length > 0 && (
              <Polyline
                coordinates={aheadCoords}
                strokeColor={segmentColor}
                strokeWidth={isExtra ? 4 : 4}
                lineJoin="round"
                lineCap="round"
                zIndex={3}
                lineDashPattern={isExtra ? [10, 10] : undefined}
              />
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};

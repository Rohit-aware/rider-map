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

  const polylineKey = `${rideId || 'no-ride'}-${segments.length}`;

  return (
    <>
      {segments.map((segment) => {
        const isExtra = segment.type === 'extension';
        // Use transparent color for hidden segments to keep them mounted
        const isHidden = segment.visualState === 'hidden';
        const isCompleted = segment.completed;
        
        // Use background color or transparent to keep the component mounted while hiding it visually
        const segmentColor = isHidden 
          ? (segment.color === '#FFFFFF' ? '#FFFFFF' : 'transparent') 
          : segment.color || (isExtra ? COLORS.accentOrange : COLORS.routeAhead);
        
        const strokeWidth = isHidden ? 0 : 4;

        const travelledCoords = segment.coordinates.slice(0, segment.travelledIndex + 1);
        if (!isCompleted && syncedLoc) {
          travelledCoords.push(syncedLoc);
        }

        const aheadCoords = !isCompleted
          ? segment.coordinates.slice(segment.travelledIndex + 1)
          : [];
        
        // We MUST keep both polylines mounted to prevent native "ghost" glitches.
        // If ahead is empty, we use a single point at the end of travelled to keep it valid but hidden.
        const safeAheadCoords = aheadCoords.length > 0 
          ? (syncedLoc && !isCompleted ? [syncedLoc, ...aheadCoords] : aheadCoords)
          : [travelledCoords[travelledCoords.length - 1] || segment.coordinates[0]];

        return (
          <React.Fragment key={`${segment.id}-${polylineKey}`}>
            <Polyline
              coordinates={travelledCoords}
              strokeColor={segmentColor}
              strokeWidth={strokeWidth}
              lineJoin="round"
              lineCap="round"
              zIndex={2}
            />

            <Polyline
              coordinates={safeAheadCoords}
              strokeColor={segmentColor}
              strokeWidth={!isCompleted && aheadCoords.length > 0 ? strokeWidth : 0}
              lineJoin="round"
              lineCap="round"
              zIndex={3}
              lineDashPattern={isExtra ? [10, 10] : undefined}
            />
          </React.Fragment>
        );
      })}
    </>
  );
};

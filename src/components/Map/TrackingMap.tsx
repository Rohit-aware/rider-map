import React, { useRef, useEffect, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Marker } from 'react-native-maps';
import { useTrackingStore } from '../../ride/store/trackingStore';
import { RoutePolyline } from './RoutePolyline';
import { CaptainMarker } from './CaptainMarker';
import { UserMarker } from './UserMarker';
import { MAP_DELTA, DEFAULT_LOCATION, MAP_STYLE, GPS_UPDATE_INTERVAL_MS } from '../../constants';
import { Captain } from '../../types';
import { VehicleSvgIcon } from '../UI/VehicleSvgIcon';
import { buildPathGeometry, projectToPath } from '../../utils/mapMatching';
import { useVehicleAnimator, VehicleAnimatedState } from './animators';

interface TrackingMapProps {
  onSelectCaptain: (captain: Captain) => void;
}

const TRACKING_ZOOM = 17;
const TRACKING_PITCH = 60;
const TRACKING_DIST = 0.002;
const IDLE_PITCH = 0;

/**
 * Map component for displaying the ride route and captain's movement.
 * Manages camera positioning and rendering of map elements like routes and markers.
 * 
 * @param onSelectCaptain Callback function to handle captain selection.
 * @returns A memoized MapView component.
 */
export const TrackingMap = React.memo(({ onSelectCaptain }: TrackingMapProps) => {
  const mapRef = useRef<MapView>(null);

  const userLocation = useTrackingStore((s) => s.userLocation);
  const captainLocation = useTrackingStore((s) => s.captainLocation);
  const nearbyCaptains = useTrackingStore((s) => s.nearbyCaptains);
  const status = useTrackingStore((s) => s.status);
  const segments = useTrackingStore((s) => s.segments);

  const lastCamUpdate = useRef(0);
  const hasCenteredOnUser = useRef(false);
  const memoizedMapStyle = useMemo(() => MAP_STYLE, []);

  useEffect(() => {
    if (userLocation && mapRef.current && !hasCenteredOnUser.current) {
      if (status === 'searching' || status === 'captains_nearby') {
        hasCenteredOnUser.current = true;
        mapRef.current.animateCamera(
          {
            center: userLocation,
            pitch: IDLE_PITCH,
            heading: 0,
            zoom: 15,
          },
          { duration: 1000 },
        );
      }
    }
  }, [userLocation, status]);

  const activeSegmentCoords = useMemo(() => {
    if (segments.length === 0) return [];
    return segments[segments.length - 1].coordinates;
  }, [segments]);

  const geometry = useMemo(() => buildPathGeometry(activeSegmentCoords), [activeSegmentCoords]);

  const targetProgress = useMemo(() => {
    if (!geometry || !captainLocation) return 0;
    return projectToPath(geometry, captainLocation);
  }, [geometry, captainLocation]);

  const { derivedState } = useVehicleAnimator(
    geometry,
    targetProgress,
    GPS_UPDATE_INTERVAL_MS
  );

  useEffect(() => {
    if (
      !derivedState ||
      !mapRef.current ||
      status === 'searching' ||
      status === 'captains_nearby' ||
      status === 'captain_selected'
    ) {
      return;
    }

    const isPickupPhase =
      status === 'captain_found' ||
      status === 'captain_arriving' ||
      status === 'captain_arrived' ||
      status === 'otp_verification';

    const isTripPhase = status === 'ride_started' || status === 'extra_route_active' || status === 'approaching_destination';

    if (isPickupPhase || isTripPhase) {
      const now = Date.now();
      if (now - lastCamUpdate.current < 1000) return;
      lastCamUpdate.current = now;

      const { latitude, longitude, bearing } = derivedState.value;
      const rad = (bearing * Math.PI) / 180;

      const aheadLat = TRACKING_DIST * Math.cos(rad);
      const aheadLng = TRACKING_DIST * Math.sin(rad);

      mapRef.current.animateCamera(
        {
          center: {
            latitude: latitude + aheadLat,
            longitude: longitude + aheadLng,
          },
          pitch: TRACKING_PITCH,
          heading: bearing,
          zoom: TRACKING_ZOOM,
        },
        { duration: 1000 },
      );
    }
  }, [captainLocation, status, geometry]);

  const initialRegion = {
    ...(userLocation ?? DEFAULT_LOCATION),
    ...MAP_DELTA,
  };

  const showNearby = status !== 'ride_started' &&
    status !== 'extra_route_active' &&
    status !== 'approaching_destination' &&
    status !== 'completed';

  return (
    <MapView
      ref={mapRef}
      style={styles.map}
      provider={PROVIDER_GOOGLE}
      initialRegion={initialRegion}
      customMapStyle={memoizedMapStyle}
      showsUserLocation={false}
      showsMyLocationButton={false}
      showsCompass={false}
      showsTraffic={false}
      showsBuildings={false}
      showsIndoors={false}
      moveOnMarkerPress={false}
      rotateEnabled={false}
      toolbarEnabled={false}
      pitchEnabled={false}
    >
      <RoutePolyline />

      {showNearby &&
        nearbyCaptains.map((cap) => (
          <Marker
            key={cap.id}
            coordinate={cap.location!}
            anchor={{ x: 0.5, y: 0.5 }}
            flat
            tracksViewChanges={false}
            onPress={() => onSelectCaptain(cap)}
          >
            <VehicleSvgIcon type={cap.vehicleType} width={32} height={32} />
          </Marker>
        ))}

      {userLocation && <UserMarker coordinate={userLocation} />}

      {captainLocation &&
        status !== 'searching' &&
        status !== 'captains_nearby' &&
        status !== 'captain_selected' && (
          <CaptainMarker derivedState={derivedState} />
        )}
    </MapView>
  );
});

const styles = StyleSheet.create({
  map: {
    ...StyleSheet.absoluteFillObject,
  },
});

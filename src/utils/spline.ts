import { LatLng } from '../types';
import { getBearing } from './geo';

/**
 * Catmull-Rom spline evaluation for a single dimension.
 */
export function evaluateSpline(p0: number, p1: number, p2: number, p3: number, t: number): number {
  'worklet';
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * (
    (2 * p1) +
    (-p0 + p2) * t +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * t3
  );
}

/**
 * Interpolates between polyline vertices using Catmull-Rom splines.
 */
export function getSplinePoint(points: LatLng[], segIdx: number, t: number): LatLng {
  'worklet';
  const p1 = points[segIdx];
  const p2 = points[segIdx + 1];
  const p0 = points[Math.max(0, segIdx - 1)];
  const p3 = points[Math.min(points.length - 1, segIdx + 2)];

  return {
    latitude: evaluateSpline(p0.latitude, p1.latitude, p2.latitude, p3.latitude, t),
    longitude: evaluateSpline(p0.longitude, p1.longitude, p2.longitude, p3.longitude, t),
  };
}

/**
 * Extracts the tangent bearing at a given point on the spline.
 */
export function getSplineTangent(points: LatLng[], segIdx: number, t: number): number {
  'worklet';
  // Micro-sampling for precise tangent extraction
  const EPSILON = 0.001; 
  const t1 = Math.max(0, t - EPSILON);
  const t2 = Math.min(1, t + EPSILON);
  
  const p1 = getSplinePoint(points, segIdx, t1);
  const p2 = getSplinePoint(points, segIdx, t2);
  
  return getBearing(p1, p2);
}

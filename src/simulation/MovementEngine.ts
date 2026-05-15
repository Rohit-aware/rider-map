import { LatLng } from '../types';
import { getBearing, getDistanceMeters } from '../utils/geo';

export interface MovementSnapshot {
  location: LatLng;
  bearing: number;
  velocityFactor: number;
}

export class MovementEngine {
  private lastBearing: number | null = null;
  private minVelocityFactor = 0.4;
  private maxVelocityFactor = 1.0;
  private curvatureSensitivity = 0.05;

  public computeNextState(
    route: LatLng[],
    currentIndex: number,
    lookaheadSteps: number = 3
  ): MovementSnapshot {
    const currentPt = route[currentIndex];
    const nextPt = route[Math.min(currentIndex + 1, route.length - 1)];
    
    // 1. Calculate base bearing
    const targetBearing = getBearing(currentPt, nextPt);
    
    // 2. Curvature detection & Velocity adjustment
    const curvature = this.calculateCurvature(route, currentIndex, lookaheadSteps);
    const velocityFactor = Math.max(
      this.minVelocityFactor,
      this.maxVelocityFactor - curvature * this.curvatureSensitivity
    );

    // 3. Rotational interpolation (settle rotation before full speed)
    let finalBearing = targetBearing;
    if (this.lastBearing !== null) {
      const bearingDelta = Math.abs(this.normalizeAngle(targetBearing - this.lastBearing));
      // If turning sharply, slow down movement even more
      if (bearingDelta > 15) {
        finalBearing = this.interpolateBearing(this.lastBearing, targetBearing, 0.3);
      } else {
        finalBearing = this.interpolateBearing(this.lastBearing, targetBearing, 0.6);
      }
    }

    this.lastBearing = finalBearing;

    return {
      location: currentPt,
      bearing: finalBearing,
      velocityFactor
    };
  }

  private calculateCurvature(route: LatLng[], index: number, steps: number): number {
    if (index + steps >= route.length) return 0;
    
    let totalDelta = 0;
    for (let i = index; i < index + steps; i++) {
      const b1 = getBearing(route[i], route[i + 1]);
      const b2 = getBearing(route[i + 1], route[Math.min(i + 2, route.length - 1)]);
      totalDelta += Math.abs(this.normalizeAngle(b2 - b1));
    }
    return totalDelta;
  }

  private interpolateBearing(start: number, end: number, t: number): number {
    const delta = this.normalizeAngle(end - start);
    return this.normalizeAngle(start + delta * t);
  }

  private normalizeAngle(angle: number): number {
    let a = angle % 360;
    if (a > 180) a -= 360;
    if (a < -180) a += 360;
    return a;
  }

  public reset() {
    this.lastBearing = null;
  }
}

export const movementEngine = new MovementEngine();

import { GridCell25D, SemanticClass } from '../types/lidar';

export interface GridZoneConfig {
  nearRadius: number;  // meters (e.g. 10m)
  midRadius: number;   // meters (e.g. 30m)
  farRadius: number;   // meters (e.g. 100m)
  nearResolution: number; // e.g. 0.4m
  midResolution: number;  // e.g. 1.2m
  farResolution: number;  // e.g. 3.0m
}

export const DEFAULT_ZONE_CONFIG: GridZoneConfig = {
  nearRadius: 10,
  midRadius: 30,
  farRadius: 75,
  nearResolution: 0.5,
  midResolution: 1.5,
  farResolution: 3.5,
};

/**
 * Calculates variable cell resolution and zone based on distance from sensor origin
 */
export function getZoneAndResolution(distance: number, config: GridZoneConfig = DEFAULT_ZONE_CONFIG) {
  if (distance <= config.nearRadius) {
    return { zone: 'near' as const, resolution: config.nearResolution };
  } else if (distance <= config.midRadius) {
    return { zone: 'mid' as const, resolution: config.midResolution };
  } else {
    return { zone: 'far' as const, resolution: config.farResolution };
  }
}

/**
 * Generate a realistic synthetic 2.5D elevation grid with foveated variable resolution.
 * Represents a multi-lane autonomous urban corridor with curbs, medians, road surface,
 * and surrounding structures.
 */
export function generateSyntheticFoveatedGrid(
  vehicleProgress: number = 0,
  foveatedEnabled: boolean = true,
  config: GridZoneConfig = DEFAULT_ZONE_CONFIG
): GridCell25D[] {
  const cells: GridCell25D[] = [];
  let idCounter = 0;

  // Generate rings of cells outwards from origin (0,0)
  // Zone 1: Inner Near Ring (0 to 10m) - DENSE 5cm-scaled resolution
  const nearStep = foveatedEnabled ? config.nearResolution : 1.2;
  for (let x = -config.nearRadius; x <= config.nearRadius; x += nearStep) {
    for (let y = -config.nearRadius; y <= config.nearRadius; y += nearStep) {
      const dist = Math.sqrt(x * x + y * y);
      if (dist <= config.nearRadius) {
        cells.push(createSyntheticCell(idCounter++, x, y, dist, nearStep, 'near', vehicleProgress));
      }
    }
  }

  // Zone 2: Mid Ring (10m to 30m) - MEDIUM resolution
  const midStep = foveatedEnabled ? config.midResolution : 1.2;
  for (let x = -config.midRadius; x <= config.midRadius; x += midStep) {
    for (let y = -config.midRadius; y <= config.midRadius; y += midStep) {
      const dist = Math.sqrt(x * x + y * y);
      if (dist > config.nearRadius && dist <= config.midRadius) {
        cells.push(createSyntheticCell(idCounter++, x, y, dist, midStep, 'mid', vehicleProgress));
      }
    }
  }

  // Zone 3: Far Ring (30m to 75m) - SPARSE resolution (dramatic memory savings)
  const farStep = foveatedEnabled ? config.farResolution : 1.2;
  for (let x = -config.farRadius; x <= config.farRadius; x += farStep) {
    for (let y = -config.farRadius; y <= config.farRadius; y += farStep) {
      const dist = Math.sqrt(x * x + y * y);
      if (dist > config.midRadius && dist <= config.farRadius) {
        cells.push(createSyntheticCell(idCounter++, x, y, dist, farStep, 'far', vehicleProgress));
      }
    }
  }

  return cells;
}

/**
 * Creates individual cell attributes with realistic road elevation, curbs, and static barriers
 */
function createSyntheticCell(
  id: number,
  x: number,
  y: number,
  dist: number,
  resolution: number,
  zone: 'near' | 'mid' | 'far',
  vehicleProgress: number
): GridCell25D {
  // Road corridor is between x: -5.5 to +5.5 (4-lane street)
  const isRoad = Math.abs(x) <= 5.5;
  const isCurb = Math.abs(x) > 5.5 && Math.abs(x) <= 6.5;
  const isSidewalk = Math.abs(x) > 6.5 && Math.abs(x) <= 9.0;
  const isOuterStructure = Math.abs(x) > 9.0;

  let semantic: SemanticClass = 'terrain';
  let z = 0.04; // Baseline road height
  let confidence = 0.96;
  let occupancy = 0.05;

  if (isRoad) {
    // Slight crown on road surface for drainage
    z = 0.03 + 0.02 * (1 - Math.abs(x) / 5.5);
    semantic = 'terrain';
    confidence = 0.98 - dist * 0.003;
    occupancy = 0.02;
  } else if (isCurb) {
    // Curb ledge 15cm - critical for 2.5D elevation vs 2D flat grid
    z = 0.18 + Math.sin((y + vehicleProgress) * 0.5) * 0.02;
    semantic = 'static';
    confidence = 0.94 - dist * 0.004;
    occupancy = 0.65;
  } else if (isSidewalk) {
    z = 0.16;
    semantic = 'terrain';
    confidence = 0.91;
    occupancy = 0.15;
  } else if (isOuterStructure) {
    // Buildings, guard rails, highway walls
    const wallNoise = Math.sin((y + vehicleProgress) * 0.3) * Math.cos(x * 0.4);
    if (Math.abs(x) > 14 || (Math.abs(x) > 10 && wallNoise > 0.2)) {
      z = 0.8 + Math.abs(wallNoise) * 1.8;
      semantic = 'static';
      occupancy = 0.95;
      confidence = 0.93;
    } else {
      z = 0.14;
      semantic = 'terrain';
      occupancy = 0.1;
      confidence = 0.88;
    }
  }

  // Dynamic occasional obstacle cells in distance
  const dynamicSeed = Math.sin(x * 12.3 + y * 7.1 + vehicleProgress * 0.05);
  if (dynamicSeed > 0.985 && dist > 12 && dist < 45 && isRoad) {
    semantic = 'dynamic';
    z = 1.4;
    occupancy = 0.98;
    confidence = 0.95;
  }

  return {
    id,
    x,
    y,
    z: Math.max(0.02, z),
    resolution,
    semantic,
    occupancy,
    confidence: Math.max(0.6, confidence),
    zone,
    distance: dist,
  };
}

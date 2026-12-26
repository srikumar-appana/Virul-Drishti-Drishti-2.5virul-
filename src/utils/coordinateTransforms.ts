import * as THREE from 'three';
import { SemanticClass } from '../types/lidar';

// Semantic color palette (automotive-grade high-contrast cyberpunk)
export const SEMANTIC_COLORS = {
  terrain: new THREE.Color('#00e5ff'),         // High-tech Electric Cyan
  terrainEdge: new THREE.Color('#0ea5e9'),     // Sky Blue
  static: new THREE.Color('#94a3b8'),          // Slate Silver / Clean Grey
  staticHigh: new THREE.Color('#cbd5e1'),      // Bright Titanium
  dynamic: new THREE.Color('#ef4444'),         // High Alert Red
  dynamicAmber: new THREE.Color('#f59e0b'),    // Amber Warning
  egoVehicle: new THREE.Color('#3b82f6'),      // Autonomous Blue
};

/**
 * Get Three.js color based on cell semantic type and height
 */
export function getCellColor(semantic: SemanticClass, z: number, mode: 'semantic' | 'elevation' | 'confidence' = 'semantic', confidence: number = 0.9): THREE.Color {
  if (mode === 'elevation') {
    // Turbo/Viridis-like gradient based on height (0.0m to 2.5m)
    const norm = Math.min(1, Math.max(0, z / 2.0));
    const col = new THREE.Color();
    col.setHSL(0.6 - norm * 0.6, 0.9, 0.45 + norm * 0.15);
    return col;
  }

  if (mode === 'confidence') {
    // Green (high confidence) -> Yellow -> Red (low)
    const col = new THREE.Color();
    col.setHSL(confidence * 0.33, 0.95, 0.5);
    return col;
  }

  // Default: Semantic class coloring
  switch (semantic) {
    case 'terrain':
      return z > 0.1 ? SEMANTIC_COLORS.terrainEdge : SEMANTIC_COLORS.terrain;
    case 'static':
      return z > 1.2 ? SEMANTIC_COLORS.staticHigh : SEMANTIC_COLORS.static;
    case 'dynamic':
      return z > 1.0 ? SEMANTIC_COLORS.dynamic : SEMANTIC_COLORS.dynamicAmber;
    default:
      return SEMANTIC_COLORS.terrain;
  }
}

/**
 * Format meters to human readable distance
 */
export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }
  return `${meters.toFixed(1)} m`;
}

/**
 * Format relative velocity with sign
 */
export function formatVelocity(vx: number, vy: number): string {
  const speed = Math.sqrt(vx * vx + vy * vy) * 3.6; // m/s to km/h
  const sign = vy < 0 ? '-' : '+';
  return `${sign}${speed.toFixed(0)} km/h`;
}

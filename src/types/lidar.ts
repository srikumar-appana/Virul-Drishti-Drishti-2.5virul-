export type SemanticClass = 'terrain' | 'static' | 'dynamic';

export type ObstacleType = 
  | 'pedestrian' 
  | 'vehicle' 
  | 'cyclist' 
  | 'barrier' 
  | 'curb' 
  | 'traffic_cone'
  | 'landmine'
  | 'ied'
  | 'grenade';

export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';

export type EnvironmentMode = 'urban' | 'ghat_road';

export type ThreatPhase = 
  | 'patrol' 
  | 'bomb_escape' 
  | 'landmine_halt' 
  | 'detonating' 
  | 'post_blast_resume';

export interface GridCell25D {
  id: number;
  x: number;
  y: number;
  z: number;            // Elevation height in meters
  resolution: number;   // Grid cell width/depth in meters (e.g. 0.2m near, 1.0m mid, 3.0m far)
  semantic: SemanticClass;
  occupancy: number;    // 0.0 to 1.0
  confidence: number;   // 0.0 to 1.0 (prediction confidence from PointNet++/Sparse CNN)
  zone: 'near' | 'mid' | 'far' | 'recon';
  distance: number;
}

export interface ObstacleDetection {
  id: string;
  type: ObstacleType;
  label: string;
  position: [number, number, number]; // x, y, z relative to ego vehicle
  velocity: [number, number, number]; // vx, vy, vz in m/s
  dimensions: [number, number, number]; // width, length, height
  distance: number;                   // Radial distance in meters
  azimuth: number;                    // Angle in degrees relative to heading
  riskLevel: RiskLevel;
  timestamp: number;
  semantic: SemanticClass;
  hazardType?: 'explosive' | 'collision' | 'obstacle';
}

export interface VehicleKinematics {
  speedKmh: number;
  rpm: number;
  headingDeg: number;
  steeringAngleDeg: number;
  latitude: number;
  longitude: number;
  distanceTraveledMeters: number;
  lidarScanFrequencyHz: number;
  processedPointsPerSec: number;
  isBraking: boolean;
  egoLateralOffset: number; // Lateral X position on road (-3.5 to +3.5)
  isEvasiveActive: boolean;
  evasiveLane: 'center' | 'left' | 'right';
  threatPhase: ThreatPhase;
}

export interface SimulationConfig {
  isPlaying: boolean;
  simulationSpeed: number; // 0.5x, 1x, 2x
  foveatedEnabled: boolean;
  isEmergencyBrakeActive: boolean;
  environmentMode: EnvironmentMode;
  threatPhase: ThreatPhase;
  isDetonated: boolean;
  explosionProgress: number; // 0.0 to 1.0
  detonationPos?: [number, number, number];
  weatherNoise: 'clear' | 'rain' | 'fog';
  colorMode: 'semantic' | 'elevation' | 'confidence';
  cameraPreset: 'birdsEye' | 'driver' | 'free' | 'rear';
  layers: {
    terrain: boolean;
    staticObstacles: boolean;
    dynamicObjects: boolean;
    rangeRings: boolean;
    heightLabels: boolean;
    velocityVectors: boolean;
    buildings: boolean;
  };
}

export interface MemoryBenchmarkStats {
  rawPointsCount: number;
  rawPointVoxelMemoryMB: number;
  virulDrishtiMemoryMB: number;
  memoryReductionPercent: number;
  processingLatencyMs: number;
  traditionalLatencyMs: number;
  activeCellsCount: number;
  effectiveFovMeters: number;
}

export type Language = 'en' | 'hi' | 'te';

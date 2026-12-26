import { useState, useEffect, useRef, useCallback } from 'react';
import { 
  GridCell25D, 
  ObstacleDetection, 
  VehicleKinematics, 
  SimulationConfig, 
  MemoryBenchmarkStats,
  EnvironmentMode,
  ThreatPhase 
} from '../types/lidar';
import { generateSyntheticFoveatedGrid } from '../utils/foveatedGridEngine';
import { calculateMemoryBenchmarks } from '../utils/memoryBenchmark';

interface ThreatTemplate {
  id: string;
  type: 'ied' | 'grenade' | 'landmine';
  label: string;
  laneX: number;
  dimensions: [number, number, number];
}

const THREAT_CATALOG: ThreatTemplate[] = [
  {
    id: 'THREAT-155MM-LEFT',
    type: 'ied',
    label: '155mm Heavy Artillery Shell IED (Left Lane)',
    laneX: -3.0,
    dimensions: [0.8, 0.8, 0.3],
  },
  {
    id: 'THREAT-GRENADE-RIGHT',
    type: 'grenade',
    label: 'Shivalik HE Hand Grenade (Right Lane)',
    laneX: 2.8,
    dimensions: [0.4, 0.4, 0.3],
  },
  {
    id: 'THREAT-MINE-CENTER',
    type: 'landmine',
    label: 'Anti-Tank Pressure Mine (ND-IT)',
    laneX: -0.4,
    dimensions: [0.8, 0.8, 0.2],
  },
  {
    id: 'THREAT-LPG-RIGHT',
    type: 'ied',
    label: 'Commercial LPG Cylinder IED (Right Lane)',
    laneX: 3.0,
    dimensions: [0.8, 0.8, 0.7],
  },
  {
    id: 'THREAT-MINE-LEFT',
    type: 'landmine',
    label: 'Anti-Tank Pressure Mine (Left Corridor)',
    laneX: -2.8,
    dimensions: [0.8, 0.8, 0.2],
  },
];

export function useLidarStream() {
  // Simulation configuration
  const [config, setConfig] = useState<SimulationConfig>({
    isPlaying: true,
    simulationSpeed: 1.0,
    foveatedEnabled: true,
    isEmergencyBrakeActive: false,
    environmentMode: 'urban',
    threatPhase: 'patrol',
    isDetonated: false,
    explosionProgress: 0.0,
    weatherNoise: 'clear',
    colorMode: 'semantic',
    cameraPreset: 'free',
    layers: {
      terrain: true,
      staticObstacles: true,
      dynamicObjects: true,
      rangeRings: true,
      heightLabels: false,
      velocityVectors: true,
      buildings: true,
    },
  });

  // Vehicle Kinematics with lateral offset and steering
  const [kinematics, setKinematics] = useState<VehicleKinematics>({
    speedKmh: 34.5,
    rpm: 2150,
    headingDeg: 12.0,
    steeringAngleDeg: 0.0,
    latitude: 34.2268, // Northern Border Command (Ladakh Sector)
    longitude: 77.5619, // Zojila - Kargil Highway NH-1D
    distanceTraveledMeters: 420.5,
    lidarScanFrequencyHz: 20.0,
    processedPointsPerSec: 320000,
    isBraking: false,
    egoLateralOffset: 0.0,
    isEvasiveActive: false,
    evasiveLane: 'center',
    threatPhase: 'patrol',
  });

  // Grid cells for 2.5D elevation visualization
  const [gridCells, setGridCells] = useState<GridCell25D[]>(() => 
    generateSyntheticFoveatedGrid(0, true)
  );

  // Dynamic Obstacles & Hazards (Indian Army Sapper Counter-IED Pipeline)
  const [obstacles, setObstacles] = useState<ObstacleDetection[]>([
    {
      id: 'OBS-01',
      type: 'pedestrian',
      label: 'Border Sentry Jawan (Crossing)',
      position: [5.2, 14.5, 0.9],
      velocity: [-0.8, 0.0, 0],
      dimensions: [0.6, 0.6, 1.75],
      distance: 15.4,
      azimuth: 20,
      riskLevel: 'medium',
      timestamp: Date.now(),
      semantic: 'dynamic',
      hazardType: 'collision',
    },
    {
      id: 'OBS-02',
      type: 'vehicle',
      label: 'Leading Army Escort ALSV',
      position: [0.0, 26.0, 0.8],
      velocity: [0.0, 10.2, 0],
      dimensions: [1.9, 4.5, 1.6],
      distance: 26.0,
      azimuth: 0,
      riskLevel: 'low',
      timestamp: Date.now(),
      semantic: 'dynamic',
      hazardType: 'collision',
    },
    {
      id: 'OBS-03',
      type: 'vehicle',
      label: 'Heavy Supply Truck (Stallion)',
      position: [-4.2, 58.0, 1.5],
      velocity: [0.0, -12.5, 0],
      dimensions: [2.5, 8.0, 3.2],
      distance: 58.1,
      azimuth: -4,
      riskLevel: 'low',
      timestamp: Date.now(),
      semantic: 'dynamic',
      hazardType: 'collision',
    },
    {
      id: 'OBS-04',
      type: 'cyclist',
      label: 'Army Scout Dispatch Cyclist',
      position: [6.8, 18.5, 0.8],
      velocity: [0.0, 5.0, 0],
      dimensions: [0.7, 1.8, 1.4],
      distance: 19.8,
      azimuth: 20,
      riskLevel: 'low',
      timestamp: Date.now(),
      semantic: 'dynamic',
      hazardType: 'collision',
    },
    {
      id: 'OBS-05',
      type: 'barrier',
      label: 'Border Sandbag Fortification',
      position: [-6.2, 12.0, 0.5],
      velocity: [0, 0, 0],
      dimensions: [0.6, 20.0, 0.9],
      distance: 13.5,
      azimuth: -27,
      riskLevel: 'low',
      timestamp: Date.now(),
      semantic: 'static',
      hazardType: 'obstacle',
    },
    // Initial Threat: 155mm Heavy Artillery Shell IED on the LEFT Lane (x = -3.0m, y = 52m)
    {
      id: 'THREAT-155MM-LEFT',
      type: 'ied',
      label: '155mm Heavy Artillery Shell IED (Left Lane)',
      position: [-3.0, 52.0, 0.05],
      velocity: [0, 0, 0],
      dimensions: [0.8, 0.8, 0.3],
      distance: 52.1,
      azimuth: -3,
      riskLevel: 'high',
      timestamp: Date.now(),
      semantic: 'static',
      hazardType: 'explosive',
    },
  ]);

  // Memory & Compute benchmarks
  const [memoryStats, setMemoryStats] = useState<MemoryBenchmarkStats>(() => 
    calculateMemoryBenchmarks(gridCells.length, true, kinematics.speedKmh)
  );

  const vehicleProgressRef = useRef(0);
  const lastUpdateRef = useRef(Date.now());
  const currentLateralX = useRef(0.0);
  const threatCatalogIndexRef = useRef(1); // Next threat in rotation is 1
  const nextThreatSpawnDistanceRef = useRef<number>(0);
  const distanceTraveledRef = useRef(420.5);
  const landmineHaltTimerRef = useRef(0.0);
  const detonationProgressRef = useRef(0.0);
  const detonationPosRef = useRef<[number, number, number] | undefined>(undefined);
  const postBlastResumeTimerRef = useRef(0.0);
  const isDetonatedRef = useRef(false);

  // Main simulation loop running at sensor frequency (20 Hz - 50ms)
  useEffect(() => {
    if (!config.isPlaying) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const dt = (now - lastUpdateRef.current) / 1000;
      lastUpdateRef.current = now;

      // Locate active explosive threat (only 1 threat active at a time)
      const activeHazard = obstacles.find(
        o => o.type === 'ied' || o.type === 'grenade' || o.type === 'landmine'
      );
      const hazardDist = activeHazard ? activeHazard.position[1] : 999;
      const hazardX = activeHazard ? activeHazard.position[0] : 0;

      // SPAWN NEXT THREAT FROM CATALOG:
      // Only when no active threat exists, not currently detonating, and convoy has traveled peaceful distance
      if (!activeHazard && !isDetonatedRef.current) {
        if (distanceTraveledRef.current >= nextThreatSpawnDistanceRef.current) {
          const tmpl = THREAT_CATALOG[threatCatalogIndexRef.current];
          const spawnedHazard: ObstacleDetection = {
            id: `${tmpl.id}-${Math.round(distanceTraveledRef.current)}`,
            type: tmpl.type,
            label: tmpl.label,
            position: [tmpl.laneX, 130.0, 0.05],
            velocity: [0, 0, 0],
            dimensions: tmpl.dimensions,
            distance: 130.0,
            azimuth: Math.round((Math.atan2(tmpl.laneX, 130.0) * 180) / Math.PI),
            riskLevel: 'high',
            timestamp: now,
            semantic: 'static',
            hazardType: 'explosive',
          };
          setObstacles(prev => [...prev, spawnedHazard]);
          threatCatalogIndexRef.current = (threatCatalogIndexRef.current + 1) % THREAT_CATALOG.length;
        }
      }

      // 1. DETERMINE TACTICAL BEHAVIOR PHASE & STEERING
      let currentPhase: ThreatPhase = 'patrol';
      let isConvoyHalted = false;
      let targetSpeed = 34.0;
      let targetLateralX = 0.0;
      let targetSteering = 0.0;
      let isEvasive = false;
      let evasiveLane: 'center' | 'left' | 'right' = 'center';

      // Case 1: Active 3D Detonation Shockwave in progress
      if (isDetonatedRef.current) {
        if (detonationProgressRef.current < 1.0) {
          currentPhase = 'detonating';
          isConvoyHalted = true;
          detonationProgressRef.current = Math.min(1.0, detonationProgressRef.current + dt * 0.45);
          setConfig(c => ({ ...c, explosionProgress: detonationProgressRef.current }));
        } else {
          currentPhase = 'post_blast_resume';
          isConvoyHalted = false;
          postBlastResumeTimerRef.current += dt;

          // After 1.2s of post-blast resume, completely eliminate explosion & crater!
          if (postBlastResumeTimerRef.current >= 1.2) {
            isDetonatedRef.current = false;
            detonationProgressRef.current = 0.0;
            detonationPosRef.current = undefined;
            postBlastResumeTimerRef.current = 0;
            nextThreatSpawnDistanceRef.current = distanceTraveledRef.current + 175.0;
            setConfig(c => ({
              ...c,
              isDetonated: false,
              explosionProgress: 0.0,
              detonationPos: undefined,
            }));
          }
        }
      } else if (activeHazard && (activeHazard.type === 'ied' || activeHazard.type === 'grenade' || activeHazard.type === 'landmine') && hazardDist > -2.0 && hazardDist <= 25.0) {
        // Case 2: Bomb / Grenade / Mine at 25m standoff -> Convoy comes to a FULL STOP outside yellow danger circle!
        currentPhase = 'landmine_halt';
        isConvoyHalted = true;

        if (!isDetonatedRef.current) {
          landmineHaltTimerRef.current += dt;
          // Wait 1.4s at full stop so operator visualizes the 25m standoff and yellow circle, then detonate!
          if (landmineHaltTimerRef.current >= 1.4) {
            isDetonatedRef.current = true;
            detonationProgressRef.current = 0.05;
            detonationPosRef.current = [hazardX, 0, hazardDist];
            landmineHaltTimerRef.current = 0;
            // Instantly remove the bomb/grenade/mine mesh and sphere from the road!
            setObstacles(prev => prev.filter(o => o.type !== 'landmine' && o.type !== 'ied' && o.type !== 'grenade'));
            setConfig(c => ({
              ...c,
              isDetonated: true,
              explosionProgress: 0.05,
              detonationPos: [hazardX, 0, hazardDist],
            }));
          }
        }
      } else {
        // Case 3: Nominal Peaceful Recon Patrol (Cruising towards sector, scanning corridor)
        currentPhase = 'patrol';
        targetSpeed = 34.0;
        targetLateralX = 0.0;
        evasiveLane = 'center';
        const deltaX = targetLateralX - currentLateralX.current;
        targetSteering = Math.max(-15, Math.min(15, deltaX * 8.0));
      }

      // Incorporate Emergency Brake if manually engaged
      if (config.isEmergencyBrakeActive) {
        isConvoyHalted = true;
      }

      const speedFactor = isConvoyHalted ? 0 : config.simulationSpeed;
      const actualCruise = targetSpeed * config.simulationSpeed;
      const deltaDistMeters = isConvoyHalted ? 0 : (actualCruise / 3.6) * dt * speedFactor;
      distanceTraveledRef.current += deltaDistMeters;

      vehicleProgressRef.current += dt * (targetSpeed / 4.25) * speedFactor;
      currentLateralX.current += (targetLateralX - currentLateralX.current) * Math.min(1, dt * 4.5 * (speedFactor || 1));

      // As convoy moves forward, move detonationPos backward with the road surface
      if (detonationPosRef.current && speedFactor > 0) {
        detonationPosRef.current[2] -= (targetSpeed / 3.6) * dt * speedFactor;
      }

      // 2. UPDATE VEHICLE KINEMATICS
      setKinematics(prev => {
        if (isConvoyHalted) {
          return {
            ...prev,
            speedKmh: 0.0,
            rpm: 0,
            isBraking: true,
            steeringAngleDeg: 0.0,
            isEvasiveActive: false,
            threatPhase: currentPhase,
          };
        }

        return {
          ...prev,
          speedKmh: Number(actualCruise.toFixed(1)),
          rpm: Math.round(1800 + actualCruise * 16),
          headingDeg: Number((12 + (currentLateralX.current * 1.5)).toFixed(1)),
          steeringAngleDeg: Number(targetSteering.toFixed(1)),
          distanceTraveledMeters: Number(distanceTraveledRef.current.toFixed(1)),
          lidarScanFrequencyHz: Number((20.0 + (Math.random() - 0.5) * 0.4).toFixed(1)),
          processedPointsPerSec: Math.round(315000 + Math.random() * 10000),
          isBraking: false,
          egoLateralOffset: Number(currentLateralX.current.toFixed(2)),
          isEvasiveActive: isEvasive,
          evasiveLane,
          threatPhase: currentPhase,
        };
      });

      setConfig(c => ({ 
        ...c, 
        threatPhase: currentPhase,
        detonationPos: detonationPosRef.current ? [...detonationPosRef.current] : undefined,
      }));

      // 3. INTELLIGENT MULTI-AGENT TRAFFIC (ZERO CLIPPING & DISTANCE-BASED THREAT CLEANUP)
      setObstacles(prev => {
        const nextList: ObstacleDetection[] = [];

        for (const obs of prev) {
          let [x, y, z] = obs.position;
          const [vx, vy] = obs.velocity;

          // If convoy is halted, ALL traffic halts immediately!
          if (isConvoyHalted && obs.semantic === 'dynamic') {
            const dist = Math.sqrt((x - currentLateralX.current) ** 2 + y * y);
            nextList.push({ ...obs, distance: Number(dist.toFixed(1)), timestamp: now });
            continue;
          }

          // Explosive Hazards (ied, grenade, landmine)
          if (obs.type === 'ied' || obs.type === 'grenade' || obs.type === 'landmine') {
            if (speedFactor > 0) {
              y -= (targetSpeed / 3.6) * dt * speedFactor;
            }

            // Once the threat is safely cleared behind the vehicle (y < -3.5m), REMOVE IT FROM ROAD IMMEDIATELY!
            if (y < -3.5) {
              // Initiate long peaceful patrol distance (+175m) before the next threat is spotted!
              nextThreatSpawnDistanceRef.current = distanceTraveledRef.current + 175.0;
              continue; // Drop from obstacles list cleanly
            }

            const dist = Math.sqrt((x - currentLateralX.current) ** 2 + y * y);
            nextList.push({
              ...obs,
              position: [x, y, z],
              distance: Number(dist.toFixed(1)),
              timestamp: now,
            });
            continue;
          }

          // Static Roadside Fortification Barrier (OBS-05)
          if (obs.semantic === 'static') {
            if (speedFactor > 0) {
              y -= (targetSpeed / 3.6) * dt * speedFactor;
              if (y < -35) {
                y = 80;
              }
            }
            const dist = Math.sqrt((x - currentLateralX.current) ** 2 + y * y);
            nextList.push({
              ...obs,
              position: [x, y, z],
              distance: Number(dist.toFixed(1)),
              timestamp: now,
            });
            continue;
          }

          // Dynamic Obstacle 1: Pedestrian Sentry Jawan
          if (obs.type === 'pedestrian') {
            let pVx = vx;
            if (isConvoyHalted || Math.abs(y) < 16.0 || isEvasive) {
              pVx = 0;
              x = 5.2; // Wait safely at sidewalk curb
            } else {
              pVx = vx || -0.8;
              x += pVx * dt * (speedFactor || 1);
              if (x < -2.5) pVx = 0.8;
              if (x > 5.5) pVx = -0.8;
            }
            y -= (speedFactor ? (targetSpeed / 3.6) * dt * speedFactor : 0);
            if (y < -15) y = 45;

            const dist = Math.sqrt((x - currentLateralX.current) ** 2 + y * y);
            nextList.push({
              ...obs,
              position: [x, y, z],
              velocity: [pVx, 0, 0],
              distance: Number(dist.toFixed(1)),
              timestamp: now,
            });
            continue;
          }

          // Dynamic Obstacle 2: Leading Army Escort ALSV
          if (obs.id === 'OBS-02') {
            if (!isConvoyHalted) {
              if (y < 22.0) {
                y += 20.0 * dt * (speedFactor || 1);
              } else {
                y += (vy - (targetSpeed / 3.6)) * dt * (speedFactor || 1);
              }
              if (y > 85) y = 24;
            }
            const dist = Math.sqrt((x - currentLateralX.current) ** 2 + y * y);
            nextList.push({
              ...obs,
              position: [x, y, z],
              distance: Number(dist.toFixed(1)),
              timestamp: now,
            });
            continue;
          }

          // Dynamic Obstacle 3: Oncoming Supply Truck (Pulls to shoulder when ego car swerves left into its lane)
          if (obs.id === 'OBS-03') {
            if (!isConvoyHalted) {
              if (currentLateralX.current < -1.0 && y < 50) {
                x = -5.8; // Move to far outer shoulder to guarantee zero clipping
              } else if (currentLateralX.current > 1.0) {
                x = -4.2; // Regular opposing lane is clear
              } else {
                x = -4.2;
              }
              y += (vy - (speedFactor ? targetSpeed / 3.6 : 0)) * dt * (speedFactor || 1);
              if (y < -25) y = 80 + Math.random() * 15;
            }
            const dist = Math.sqrt((x - currentLateralX.current) ** 2 + y * y);
            nextList.push({
              ...obs,
              position: [x, y, z],
              distance: Number(dist.toFixed(1)),
              timestamp: now,
            });
            continue;
          }

          // Dynamic Obstacle 4: Scout Cyclist
          if (obs.type === 'cyclist') {
            x = 6.8;
            if (!isConvoyHalted) {
              y += (vy - (speedFactor ? targetSpeed / 3.6 : 0)) * dt * (speedFactor || 1);
              if (y < -15) y = 60;
            }
            const dist = Math.sqrt((x - currentLateralX.current) ** 2 + y * y);
            nextList.push({
              ...obs,
              position: [x, y, z],
              distance: Number(dist.toFixed(1)),
              timestamp: now,
            });
            continue;
          }

          const dist = Math.sqrt((x - currentLateralX.current) ** 2 + y * y);
          nextList.push({
            ...obs,
            distance: Number(dist.toFixed(1)),
            timestamp: now,
          });
        }

        return nextList;
      });

      // Regenerate grid cells every ~200ms
      if (speedFactor > 0 && Math.floor(vehicleProgressRef.current * 4) % 2 === 0) {
        const newCells = generateSyntheticFoveatedGrid(
          vehicleProgressRef.current,
          config.foveatedEnabled
        );
        setGridCells(newCells);
        setMemoryStats(calculateMemoryBenchmarks(newCells.length, config.foveatedEnabled, kinematics.speedKmh));
      }
    }, 50);

    return () => {
      clearInterval(interval);
    };
  }, [
    config.isPlaying, 
    config.simulationSpeed, 
    config.foveatedEnabled, 
    config.isEmergencyBrakeActive,
  ]);

  // Handler functions for controls
  const togglePlay = useCallback(() => {
    setConfig(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
  }, []);

  const setSimulationSpeed = useCallback((speed: number) => {
    setConfig(prev => ({ ...prev, simulationSpeed: speed }));
  }, []);

  const setEnvironmentMode = useCallback((mode: EnvironmentMode) => {
    setConfig(prev => ({ ...prev, environmentMode: mode }));
  }, []);

  const triggerManualBlast = useCallback(() => {
    const activeHazard = obstacles.find(o => o.type === 'landmine' || o.type === 'ied' || o.type === 'grenade');
    const pos: [number, number, number] = activeHazard 
      ? [activeHazard.position[0], 0, activeHazard.position[1]] 
      : [currentLateralX.current, 0, 30.0];
    isDetonatedRef.current = true;
    detonationProgressRef.current = 0.05;
    detonationPosRef.current = pos;
    postBlastResumeTimerRef.current = 0;
    landmineHaltTimerRef.current = 0;
    setConfig(prev => ({ ...prev, isDetonated: true, explosionProgress: 0.05, detonationPos: pos }));
    setObstacles(prev => prev.filter(o => o.type !== 'landmine' && o.type !== 'ied' && o.type !== 'grenade'));
  }, [obstacles]);

  const resetExplosion = useCallback(() => {
    isDetonatedRef.current = false;
    detonationProgressRef.current = 0.0;
    detonationPosRef.current = undefined;
    postBlastResumeTimerRef.current = 0;
    landmineHaltTimerRef.current = 0;
    setConfig(prev => ({ ...prev, isDetonated: false, explosionProgress: 0.0, detonationPos: undefined }));
    nextThreatSpawnDistanceRef.current = distanceTraveledRef.current + 120.0;
    setObstacles(prev => prev.filter(o => o.type !== 'landmine' && o.type !== 'ied' && o.type !== 'grenade'));
  }, []);

  const toggleEmergencyBrake = useCallback(() => {
    setConfig(prev => ({
      ...prev,
      isEmergencyBrakeActive: !prev.isEmergencyBrakeActive,
    }));
  }, []);

  const toggleLayer = useCallback((layerKey: keyof SimulationConfig['layers']) => {
    setConfig(prev => ({
      ...prev,
      layers: {
        ...prev.layers,
        [layerKey]: !prev.layers[layerKey],
      },
    }));
  }, []);

  const toggleFoveated = useCallback(() => {
    setConfig(prev => {
      const nextFoveated = !prev.foveatedEnabled;
      const newCells = generateSyntheticFoveatedGrid(vehicleProgressRef.current, nextFoveated);
      setGridCells(newCells);
      setMemoryStats(calculateMemoryBenchmarks(newCells.length, nextFoveated, 35));
      return { ...prev, foveatedEnabled: nextFoveated };
    });
  }, []);

  const setCameraPreset = useCallback((preset: SimulationConfig['cameraPreset']) => {
    setConfig(prev => ({ ...prev, cameraPreset: preset }));
  }, []);

  const setWeatherNoise = useCallback((weather: SimulationConfig['weatherNoise']) => {
    setConfig(prev => ({ ...prev, weatherNoise: weather }));
  }, []);

  const setColorMode = useCallback((mode: SimulationConfig['colorMode']) => {
    setConfig(prev => ({ ...prev, colorMode: mode }));
  }, []);

  const resetSimulation = useCallback(() => {
    isDetonatedRef.current = false;
    detonationProgressRef.current = 0.0;
    detonationPosRef.current = undefined;
    postBlastResumeTimerRef.current = 0;
    landmineHaltTimerRef.current = 0;
    vehicleProgressRef.current = 0;
    currentLateralX.current = 0.0;
    threatCatalogIndexRef.current = 1;
    distanceTraveledRef.current = 420.5;
    nextThreatSpawnDistanceRef.current = 0;
    setConfig(prev => ({
      ...prev,
      isEmergencyBrakeActive: false,
      isDetonated: false,
      explosionProgress: 0.0,
      detonationPos: undefined,
      threatPhase: 'patrol',
    }));
    setObstacles([
      {
        id: 'OBS-01',
        type: 'pedestrian',
        label: 'Border Sentry Jawan (Crossing)',
        position: [5.2, 14.5, 0.9],
        velocity: [-0.8, 0.0, 0],
        dimensions: [0.6, 0.6, 1.75],
        distance: 15.4,
        azimuth: 20,
        riskLevel: 'medium',
        timestamp: Date.now(),
        semantic: 'dynamic',
        hazardType: 'collision',
      },
      {
        id: 'OBS-02',
        type: 'vehicle',
        label: 'Leading Army Escort ALSV',
        position: [0.0, 26.0, 0.8],
        velocity: [0.0, 10.2, 0],
        dimensions: [1.9, 4.5, 1.6],
        distance: 26.0,
        azimuth: 0,
        riskLevel: 'low',
        timestamp: Date.now(),
        semantic: 'dynamic',
        hazardType: 'collision',
      },
      {
        id: 'OBS-03',
        type: 'vehicle',
        label: 'Heavy Supply Truck (Stallion)',
        position: [-4.2, 58.0, 1.5],
        velocity: [0.0, -12.5, 0],
        dimensions: [2.5, 8.0, 3.2],
        distance: 58.1,
        azimuth: -4,
        riskLevel: 'low',
        timestamp: Date.now(),
        semantic: 'dynamic',
        hazardType: 'collision',
      },
      {
        id: 'OBS-04',
        type: 'cyclist',
        label: 'Army Scout Dispatch Cyclist',
        position: [6.8, 18.5, 0.8],
        velocity: [0.0, 5.0, 0],
        dimensions: [0.7, 1.8, 1.4],
        distance: 19.8,
        azimuth: 20,
        riskLevel: 'low',
        timestamp: Date.now(),
        semantic: 'dynamic',
        hazardType: 'collision',
      },
      {
        id: 'OBS-05',
        type: 'barrier',
        label: 'Border Sandbag Fortification',
        position: [-6.2, 12.0, 0.5],
        velocity: [0, 0, 0],
        dimensions: [0.6, 20.0, 0.9],
        distance: 13.5,
        azimuth: -27,
        riskLevel: 'low',
        timestamp: Date.now(),
        semantic: 'static',
        hazardType: 'obstacle',
      },
      {
        id: 'THREAT-155MM-LEFT',
        type: 'ied',
        label: '155mm Heavy Artillery Shell IED (Left Lane)',
        position: [-3.0, 52.0, 0.05],
        velocity: [0, 0, 0],
        dimensions: [0.8, 0.8, 0.3],
        distance: 52.1,
        azimuth: -3,
        riskLevel: 'high',
        timestamp: Date.now(),
        semantic: 'static',
        hazardType: 'explosive',
      },
    ]);
    const initialCells = generateSyntheticFoveatedGrid(0, config.foveatedEnabled);
    setGridCells(initialCells);
    setMemoryStats(calculateMemoryBenchmarks(initialCells.length, config.foveatedEnabled, 35));
  }, [config.foveatedEnabled]);

  return {
    config,
    kinematics,
    gridCells,
    obstacles,
    memoryStats,
    togglePlay,
    setSimulationSpeed,
    setEnvironmentMode,
    triggerManualBlast,
    resetExplosion,
    toggleEmergencyBrake,
    toggleLayer,
    toggleFoveated,
    setCameraPreset,
    setWeatherNoise,
    setColorMode,
    resetSimulation,
  };
}

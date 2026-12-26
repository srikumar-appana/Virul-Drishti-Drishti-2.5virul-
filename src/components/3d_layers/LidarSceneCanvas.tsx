import React, { useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { GridCell25D, ObstacleDetection, SimulationConfig, VehicleKinematics } from '../../types/lidar';
import { EgoVehicle } from './EgoVehicle';
import { FoveatedGridMap } from './FoveatedGridMap';
import { RadarSensorRings } from './RadarSensorRings';
import { DynamicTrackers } from './DynamicTrackers';
import { CityBuildings } from './CityBuildings';
import { GhatRoadHills } from './GhatRoadHills';
import { HazardModels } from './HazardModels';
import { ExplosionEffect } from './ExplosionEffect';

interface LidarSceneCanvasProps {
  gridCells: GridCell25D[];
  obstacles: ObstacleDetection[];
  config: SimulationConfig;
  kinematics: VehicleKinematics;
}

// Camera controller that smoothly transitions to presets with explosion camera rumble
const CameraController: React.FC<{ 
  preset: SimulationConfig['cameraPreset'];
  isDetonated: boolean;
  explosionProgress: number;
}> = ({ preset, isDetonated, explosionProgress }) => {
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;

    switch (preset) {
      case 'birdsEye':
        controls.object.position.set(0, 75, 0.1);
        controls.target.set(0, 0, 15);
        break;
      case 'driver':
        controls.object.position.set(0, 2.0, 1.2);
        controls.target.set(0, 1.2, 45);
        break;
      case 'rear':
        controls.object.position.set(0, 6.0, -11.0);
        controls.target.set(0, 1.5, 25);
        break;
      case 'free':
      default:
        controls.object.position.set(24, 28, -22);
        controls.target.set(0, 1, 15);
        break;
    }
    controls.update();
  }, [preset]);

  // Screen shake on explosion detonation
  useFrame(() => {
    if (!controlsRef.current) return;
    if (isDetonated && explosionProgress > 0 && explosionProgress < 0.45) {
      const rumbleIntensity = (1.0 - explosionProgress / 0.45) * 0.45;
      controlsRef.current.object.position.x += (Math.random() - 0.5) * rumbleIntensity;
      controlsRef.current.object.position.y += (Math.random() - 0.5) * rumbleIntensity;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping={true}
      dampingFactor={0.06}
      maxDistance={180}
      minDistance={3}
      maxPolarAngle={Math.PI / 2 - 0.05} // Prevent camera going below ground plane
    />
  );
};

// Atmospheric Rain/Noise Particles
const WeatherEffect: React.FC<{ weather: SimulationConfig['weatherNoise'] }> = ({ weather }) => {
  const count = weather === 'rain' ? 3500 : weather === 'fog' ? 1500 : 0;
  const pointsRef = useRef<THREE.Points>(null);

  const [positions] = React.useState(() => {
    const arr = new Float32Array(3500 * 3);
    for (let i = 0; i < 3500; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 110;
      arr[i * 3 + 1] = Math.random() * 30;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 140;
    }
    return arr;
  });

  useFrame((_, delta) => {
    if (weather === 'clear' || !pointsRef.current) return;
    const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const speed = weather === 'rain' ? delta * 40 : delta * 2.5;

    for (let i = 0; i < count; i++) {
      positions[i * 3 + 1] -= speed;
      if (positions[i * 3 + 1] < 0) {
        positions[i * 3 + 1] = 30;
      }
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  if (weather === 'clear') return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color={weather === 'rain' ? '#38bdf8' : '#cbd5e1'}
        size={weather === 'rain' ? 0.14 : 0.45}
        transparent={true}
        opacity={weather === 'rain' ? 0.5 : 0.2}
      />
    </points>
  );
};

export const LidarSceneCanvas: React.FC<LidarSceneCanvasProps> = ({
  gridCells,
  obstacles,
  config,
  kinematics,
}) => {
  const explosiveHazard = obstacles.find(o => o.type === 'landmine' || o.type === 'ied' || o.type === 'grenade');
  const hazardPos: [number, number, number] = config.detonationPos
    ? config.detonationPos
    : (explosiveHazard 
        ? [explosiveHazard.position[0], 0, explosiveHazard.position[1]] 
        : [0, 0, 30]);

  return (
    <div className="w-full h-full relative">
      <Canvas
        shadows
        gl={{ antialias: true, alpha: false }}
        className="w-full h-full bg-[#070a12]"
      >
        <PerspectiveCamera makeDefault position={[24, 28, -22]} fov={50} near={0.1} far={400} />
        <CameraController 
          preset={config.cameraPreset} 
          isDetonated={config.isDetonated} 
          explosionProgress={config.explosionProgress} 
        />

        {/* Dynamic Lighting setup */}
        <ambientLight intensity={0.55} />
        <directionalLight
          position={[30, 50, 25]}
          intensity={1.3}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        {/* Headlight beam lights from ego vehicle */}
        <spotLight
          position={[kinematics.egoLateralOffset, 1.2, 2.0]}
          target-position={[kinematics.egoLateralOffset, 0, 50]}
          angle={0.65}
          penumbra={0.5}
          intensity={3.2}
          color="#a5f3fc"
        />

        {/* Atmospheric Fog for realism and depth */}
        <fog attach="fog" args={['#070a12', 55, 150]} />

        {/* Ground grid coordinate reference */}
        <gridHelper
          args={[220, 110, '#1e293b', '#0f172a']}
          position={[0, -0.01, 0]}
        />

        {/* 3D City Buildings OR Mountain Ghat Road Terrain */}
        {config.environmentMode === 'urban' ? (
          <CityBuildings visible={config.layers.buildings} />
        ) : (
          <GhatRoadHills visible={config.layers.buildings} />
        )}

        {/* Ego Autonomous Vehicle with lateral steering and roll */}
        <EgoVehicle
          isEmergencyBrakeActive={config.isEmergencyBrakeActive}
          egoLateralOffset={kinematics.egoLateralOffset}
          steeringAngleDeg={kinematics.steeringAngleDeg}
        />

        {/* 2.5D Foveated Elevation Grid Map */}
        <FoveatedGridMap
          cells={gridCells}
          layers={config.layers}
          colorMode={config.colorMode}
        />

        {/* Tactical Radar Defense Rings (Inner 8m & Outer 100m Recon) */}
        <RadarSensorRings
          visible={config.layers.rangeRings}
          isEmergencyBrakeActive={config.isEmergencyBrakeActive}
        />

        {/* Dynamic Trackers (Bounding Boxes & Velocity Vectors) */}
        <DynamicTrackers obstacles={obstacles} layers={config.layers} />

        {/* 3D Landmine / IED Threat Models */}
        <HazardModels 
          obstacles={obstacles} 
          isDetonated={config.isDetonated} 
        />

        {/* 3D Realistic Detonation Explosion Blast Effect */}
        <ExplosionEffect
          position={hazardPos}
          isDetonated={config.isDetonated}
          progress={config.explosionProgress}
        />

        {/* Weather Precipitation / Fog */}
        <WeatherEffect weather={config.weatherNoise} />
      </Canvas>
    </div>
  );
};

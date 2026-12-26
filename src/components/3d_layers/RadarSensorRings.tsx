import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

interface RadarSensorRingsProps {
  visible: boolean;
  isEmergencyBrakeActive?: boolean;
}

export const RadarSensorRings: React.FC<RadarSensorRingsProps> = ({ 
  visible,
  isEmergencyBrakeActive = false 
}) => {
  const sweepRef = useRef<THREE.Group>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const outerReconRef = useRef<THREE.Mesh>(null);
  const outerTicksRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (sweepRef.current) {
      sweepRef.current.rotation.y -= delta * 1.6; // Tactical military radar sweep
    }
    const t = state.clock.getElapsedTime();
    if (innerRingRef.current) {
      const s = 1.0 + Math.sin(t * 6) * 0.04;
      innerRingRef.current.scale.set(s, s, s);
    }
    if (outerReconRef.current) {
      const s = 1.0 + Math.sin(t * 1.8) * 0.015;
      outerReconRef.current.scale.set(s, s, s);
    }
    if (outerTicksRef.current) {
      outerTicksRef.current.rotation.y += delta * 0.08;
    }
  });

  if (!visible) return null;

  // Cardinal and Ordinal tick angles for 100m Outer Recon Ring
  const cardinalBearings = [
    { deg: 0, label: '0° NORTH (FORWARD)' },
    { deg: 45, label: '045° NE' },
    { deg: 90, label: '090° EAST (RIGHT)' },
    { deg: 135, label: '135° SE' },
    { deg: 180, label: '180° SOUTH (REAR)' },
    { deg: 225, label: '225° SW' },
    { deg: 270, label: '270° WEST (LEFT)' },
    { deg: 315, label: '315° NW' },
  ];

  return (
    <group position={[0, 0.03, 0]}>
      {/* 1. INNER CRITICAL HAZARD & AEB COLLISION RING (8m) */}
      <group>
        <mesh ref={innerRingRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[7.8, 8.2, 64]} />
          <meshBasicMaterial
            color={isEmergencyBrakeActive ? '#ff0055' : '#ef4444'}
            transparent
            opacity={0.95}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Soft glowing danger disc inside 8m */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.5, 7.8, 48]} />
          <meshBasicMaterial
            color="#ef4444"
            transparent
            opacity={isEmergencyBrakeActive ? 0.28 : 0.07}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* 2. MID-ZONE PERCEPTION RINGS (25m & 50m) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[24.85, 25.15, 64]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[49.85, 50.15, 64]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.4} side={THREE.DoubleSide} />
      </mesh>

      {/* 3. ENHANCED 100m BIG CIRCLE: OUTER TACTICAL RECON & LANDMINE/IED RING */}
      <group>
        {/* Main Solid Recon Ring */}
        <mesh ref={outerReconRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[99.5, 100.5, 128]} />
          <meshBasicMaterial
            color="#f59e0b"
            transparent
            opacity={0.95}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Outer Glowing Perimeter Ring */}
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[103.2, 103.8, 128]} />
          <meshBasicMaterial
            color="#fbbf24"
            transparent
            opacity={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Rotating Tactical Compass Marks */}
        <group ref={outerTicksRef}>
          {cardinalBearings.map((b) => {
            const rad = (b.deg * Math.PI) / 180;
            const x1 = Math.sin(rad) * 97.5;
            const z1 = Math.cos(rad) * 97.5;
            const x2 = Math.sin(rad) * 103.5;
            const z2 = Math.cos(rad) * 103.5;

            return (
              <line key={b.deg}>
                <bufferGeometry>
                  <bufferAttribute
                    attach="attributes-position"
                    count={2}
                    array={new Float32Array([x1, 0.05, z1, x2, 0.05, z2])}
                    itemSize={3}
                  />
                </bufferGeometry>
                <lineBasicMaterial color="#f59e0b" linewidth={2} />
              </line>
            );
          })}
        </group>
      </group>

      {/* Rotating Radar Sweep Wedge spanning 100m+ */}
      <group ref={sweepRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.8, 102, 64, 1, 0, Math.PI / 4]} />
          <meshBasicMaterial
            color="#00f0ff"
            transparent
            opacity={0.16}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Cardinal Axes Guidelines */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.06, 210]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.25} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
        <planeGeometry args={[0.06, 210]} />
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.25} />
      </mesh>

      {/* 3D Ring HUD Markers */}
      <Html position={[0, 0.2, 8]} center distanceFactor={45}>
        <div className="px-2 py-0.5 rounded bg-red-950/90 border border-red-500/70 text-red-300 font-mono text-[9px] font-bold whitespace-nowrap shadow-md flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
          8m [INNER AEB COLLISION INTERVENTION]
        </div>
      </Html>

      <Html position={[0, 0.2, 25]} center distanceFactor={50}>
        <div className="px-2 py-0.5 rounded bg-slate-900/80 border border-cyan-500/40 text-cyan-300 font-mono text-[9px] whitespace-nowrap">
          25m [MID TRAJECTORY ZONE]
        </div>
      </Html>

      <Html position={[0, 0.2, 50]} center distanceFactor={55}>
        <div className="px-2 py-0.5 rounded bg-slate-900/80 border border-blue-500/40 text-blue-300 font-mono text-[9px] whitespace-nowrap">
          50m [EXTENDED FIELD]
        </div>
      </Html>

      {/* 100m Big Circle High-Visibility Badge */}
      <Html position={[0, 0.3, 100]} center distanceFactor={60}>
        <div className="px-3 py-1 rounded-xl bg-amber-950/95 border-2 border-amber-500 text-amber-300 font-mono text-[11px] font-extrabold whitespace-nowrap shadow-[0_0_25px_rgba(245,158,11,0.7)] flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
          100m [LONG-RANGE RECON: ADVANCED LANDMINE & IED SURVEILLANCE PERIMETER]
        </div>
      </Html>
    </group>
  );
};

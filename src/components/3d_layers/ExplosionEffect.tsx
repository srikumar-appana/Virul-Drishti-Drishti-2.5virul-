import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ExplosionEffectProps {
  position: [number, number, number];
  isDetonated: boolean;
  progress: number; // 0.0 to 1.0
}

export const ExplosionEffect: React.FC<ExplosionEffectProps> = ({
  position,
  isDetonated,
  progress,
}) => {
  const fireballRef = useRef<THREE.Mesh>(null);
  const shockwaveRef = useRef<THREE.Mesh>(null);
  const sparksRef = useRef<THREE.Points>(null);
  const smokeRef = useRef<THREE.Points>(null);

  // Pre-generate spark/shrapnel particle trajectories
  const sparkCount = 450;
  const [sparkPositions, sparkVelocities] = useMemo(() => {
    const pos = new Float32Array(sparkCount * 3);
    const vel = new Float32Array(sparkCount * 3);

    for (let i = 0; i < sparkCount; i++) {
      pos[i * 3] = 0;
      pos[i * 3 + 1] = 0.2;
      pos[i * 3 + 2] = 0;

      // Hemispherical blast vectors
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * (Math.PI / 2.2);
      const speed = 12 + Math.random() * 24;

      vel[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      vel[i * 3 + 1] = Math.cos(phi) * speed * 0.8;
      vel[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;
    }
    return [pos, vel];
  }, [sparkCount]);

  // Smoke plume particles
  const smokeCount = 280;
  const [smokePositions] = useMemo(() => {
    const pos = new Float32Array(smokeCount * 3);
    for (let i = 0; i < smokeCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 3;
      pos[i * 3 + 1] = 0.5 + Math.random() * 2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }
    return [pos];
  }, [smokeCount]);

  useFrame(() => {
    if (!isDetonated) return;

    // 1. Animate Fireball
    if (fireballRef.current) {
      if (progress < 0.35) {
        // Fast expansion
        const scale = (progress / 0.35) * 12.0;
        fireballRef.current.scale.set(scale, scale * 0.85, scale);
        (fireballRef.current.material as THREE.MeshBasicMaterial).opacity = 0.95;
      } else {
        // Dissipation
        const fade = Math.max(0, 1.0 - (progress - 0.35) / 0.65);
        const scale = 12.0 + (progress - 0.35) * 4.0;
        fireballRef.current.scale.set(scale, scale * 0.9, scale);
        (fireballRef.current.material as THREE.MeshBasicMaterial).opacity = fade * 0.9;
      }
    }

    // 2. Animate Shockwave ground ring
    if (shockwaveRef.current) {
      const ringScale = progress * 28.0;
      shockwaveRef.current.scale.set(ringScale, ringScale, 1);
      const ringOpacity = Math.max(0, 1.0 - progress);
      (shockwaveRef.current.material as THREE.MeshBasicMaterial).opacity = ringOpacity * 0.85;
    }

    // 3. Update flying sparks
    if (sparksRef.current) {
      const posArr = sparksRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < sparkCount; i++) {
        posArr[i * 3] = sparkVelocities[i * 3] * progress * 1.5;
        posArr[i * 3 + 1] = Math.max(
          0.05,
          sparkVelocities[i * 3 + 1] * progress * 1.5 - 9.8 * 0.5 * (progress * 1.5) ** 2
        );
        posArr[i * 3 + 2] = sparkVelocities[i * 3 + 2] * progress * 1.5;
      }
      sparksRef.current.geometry.attributes.position.needsUpdate = true;
    }

    // 4. Update smoke rising
    if (smokeRef.current) {
      const sArr = smokeRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < smokeCount; i++) {
        sArr[i * 3 + 1] += progress * 0.08;
      }
      smokeRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  // Completely unmount and clear when not detonated or when explosion completes
  if (!isDetonated || progress >= 1.0) return null;

  return (
    <group position={position}>
      {/* Charred Blast Crater Decal on Asphalt - Fades out completely as progress reaches 1.0 */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.5, 32]} />
        <meshBasicMaterial 
          color="#09090b" 
          transparent 
          opacity={Math.max(0, (1.0 - progress) * 0.85)} 
        />
      </mesh>

      {/* Incandescent Core Fireball */}
      <mesh ref={fireballRef} position={[0, 2.5, 0]}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color={progress < 0.25 ? '#ffffff' : progress < 0.6 ? '#f97316' : '#ef4444'}
          transparent
          opacity={Math.max(0, (1.0 - progress) * 0.95)}
        />
      </mesh>

      {/* Ground Radial Shockwave Ring */}
      <mesh ref={shockwaveRef} position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.95, 1.05, 64]} />
        <meshBasicMaterial
          color="#00f0ff"
          transparent
          opacity={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Flying Shrapnel & Spark Particles */}
      <points ref={sparksRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={sparkCount}
            array={sparkPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#fbbf24"
          size={0.25}
          transparent
          opacity={Math.max(0, 1.0 - progress * 0.9)}
        />
      </points>

      {/* Billowing Volumetric Smoke Plume */}
      <points ref={smokeRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={smokeCount}
            array={smokePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#18181b"
          size={0.9}
          transparent
          opacity={Math.max(0, 0.7 - progress * 0.5)}
        />
      </points>

      {/* Blinding Flash Light Pool */}
      {progress < 0.3 && (
        <pointLight
          position={[0, 3, 0]}
          color="#fef08a"
          intensity={progress < 0.15 ? 18.0 : 8.0}
          distance={45}
        />
      )}
    </group>
  );
};

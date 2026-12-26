import React from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ObstacleDetection, SimulationConfig } from '../../types/lidar';

interface DynamicTrackersProps {
  obstacles: ObstacleDetection[];
  layers: SimulationConfig['layers'];
}

export const DynamicTrackers: React.FC<DynamicTrackersProps> = ({
  obstacles,
  layers,
}) => {
  // Filter based on dynamic layer toggle
  const visibleObstacles = obstacles.filter(obs => {
    if (obs.semantic === 'dynamic' && !layers.dynamicObjects) return false;
    if (obs.semantic === 'static' && !layers.staticObstacles) return false;
    return true;
  });

  return (
    <group>
      {visibleObstacles.map((obs) => {
        const [x, y, z] = obs.position;
        const [vx, vy] = obs.velocity;
        const [w, l, h] = obs.dimensions;
        const isDynamic = obs.semantic === 'dynamic';

        const color =
          obs.riskLevel === 'critical'
            ? '#ef4444'
            : obs.riskLevel === 'high'
            ? '#f97316'
            : obs.riskLevel === 'medium'
            ? '#f59e0b'
            : isDynamic
            ? '#ef4444'
            : '#94a3b8';

        // Velocity vector endpoint
        const velLen = Math.sqrt(vx * vx + vy * vy);
        const vectorTarget: [number, number, number] = [
          x + (vx / (velLen || 1)) * Math.min(3, velLen * 0.4),
          h / 2,
          y + (vy / (velLen || 1)) * Math.min(3, velLen * 0.4),
        ];

        return (
          <group key={obs.id} position={[x, h / 2, y]}>
            {/* 3D Wireframe Bounding Box */}
            <mesh>
              <boxGeometry args={[w, h, l]} />
              <meshBasicMaterial
                color={color}
                wireframe={true}
                transparent={true}
                opacity={0.8}
              />
            </mesh>

            {/* Translucent Solid Fill */}
            <mesh>
              <boxGeometry args={[w, h, l]} />
              <meshStandardMaterial
                color={color}
                transparent={true}
                opacity={0.35}
                roughness={0.2}
              />
            </mesh>

            {/* Ground footprint ring */}
            <mesh position={[0, -h / 2 + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[w * 0.6, w * 0.68, 16]} />
              <meshBasicMaterial color={color} transparent opacity={0.6} />
            </mesh>

            {/* Velocity Vector Arrow if dynamic and velocity > 0 */}
            {isDynamic && layers.velocityVectors && velLen > 0.2 && (
              <group position={[0, 0, 0]}>
                <line>
                  <bufferGeometry>
                    <bufferAttribute
                      attach="attributes-position"
                      count={2}
                      array={new Float32Array([0, 0, 0, vx * 0.3, 0, vy * 0.3])}
                      itemSize={3}
                    />
                  </bufferGeometry>
                  <lineBasicMaterial color="#00f0ff" linewidth={2} />
                </line>
                {/* Arrow Head */}
                <mesh position={[vx * 0.3, 0, vy * 0.3]}>
                  <sphereGeometry args={[0.12, 8, 8]} />
                  <meshBasicMaterial color="#00f0ff" />
                </mesh>
              </group>
            )}

            {/* Holographic 3D HUD Tag */}
            <Html
              position={[0, h / 2 + 0.5, 0]}
              center
              distanceFactor={28}
              className="pointer-events-none select-none"
            >
              <div className="flex flex-col items-center gap-0.5">
                <div
                  className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold tracking-wider uppercase border shadow-lg backdrop-blur-md whitespace-nowrap flex items-center gap-1.5"
                  style={{
                    backgroundColor: 'rgba(10, 15, 26, 0.88)',
                    borderColor: color,
                    color: color,
                  }}
                >
                  <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: color }} />
                  {obs.id} | {obs.distance.toFixed(1)}m
                </div>
                <div className="text-[9px] font-mono text-slate-300 bg-black/60 px-1 rounded">
                  {obs.type}
                </div>
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
};

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ObstacleDetection } from '../../types/lidar';

interface HazardModelsProps {
  obstacles: ObstacleDetection[];
  isDetonated?: boolean;
}

/**
 * Indian Army Counter-IED Threat Arsenal Models:
 * 1. 155mm Heavy Artillery Howitzer Shell IED (with nose fuse, yellow HE band & command wires)
 * 2. Indian Army Shivalik HE Fragmentation Hand Grenade (with pineapple body, striker lever & pull ring)
 * 3. Commercial LPG Gas Cylinder IED (Red Indian cylinder with collar ring & detonator)
 * 4. Heavy Anti-Tank Blast Mine (Circular ribbed casing, pressure fuze, arming pin & carry handle)
 */
/**
 * High-Visibility Pulsating Yellow Standoff Blast Circle for Hostile Ordnance
 */
const YellowDangerCircle: React.FC<{ radius?: number }> = ({ radius = 4.2 }) => {
  const pulseRef = useRef<THREE.Group>(null);
  const dashRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (pulseRef.current) {
      const s = 1.0 + Math.sin(t * 5.0) * 0.06;
      pulseRef.current.scale.set(s, s, s);
    }
    if (dashRef.current) {
      dashRef.current.rotation.z += delta * 0.35;
    }
  });

  return (
    <group position={[0, 0.03, 0]}>
      {/* 1. Translucent Yellow Danger Zone Disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius, 32]} />
        <meshBasicMaterial
          color="#facc15"
          transparent
          opacity={0.18}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* 2. Main Pulsating Yellow Perimeter Rings */}
      <group ref={pulseRef}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius - 0.22, radius + 0.16, 64]} />
          <meshBasicMaterial
            color="#eab308"
            transparent
            opacity={0.95}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius + 0.2, radius + 0.35, 64]} />
          <meshBasicMaterial
            color="#fde047"
            transparent
            opacity={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* 3. Rotating Tactical Dashed Yellow Radar Ring */}
      <group ref={dashRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius + 0.6, radius + 0.78, 32, 1, 0, Math.PI * 1.85]} />
        <meshBasicMaterial
          color="#facc15"
          transparent
          opacity={0.75}
          side={THREE.DoubleSide}
        />
      </group>

      {/* 4. Cardinal Yellow Inward Guide Ticks */}
      {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle, idx) => (
        <group key={idx} rotation={[-Math.PI / 2, 0, angle]}>
          <mesh position={[radius + 0.35, 0, 0]}>
            <planeGeometry args={[0.55, 0.08]} />
            <meshBasicMaterial color="#facc15" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* 5. 3D Floating Holographic Tag on Ground Ring */}
      <Html position={[0, 0.25, radius + 0.8]} center distanceFactor={35}>
        <div className="px-2.5 py-0.5 rounded-full bg-yellow-950/90 border border-yellow-400 text-yellow-300 font-mono text-[9px] font-extrabold whitespace-nowrap shadow-[0_0_20px_rgba(250,204,21,0.85)] flex items-center gap-1 animate-pulse select-none pointer-events-none">
          <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-ping" />
          <span>⚠️ 25m STANDOFF BLAST ENVELOPE</span>
        </div>
      </Html>
    </group>
  );
};

export const HazardModels: React.FC<HazardModelsProps> = ({ 
  obstacles,
  isDetonated = false 
}) => {
  const beaconRef = useRef<THREE.Mesh>(null);

  const explosiveHazards = obstacles.filter(
    (o) => o.type === 'landmine' || o.type === 'ied' || o.type === 'grenade'
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (beaconRef.current) {
      beaconRef.current.scale.setScalar(1.0 + Math.sin(t * 10) * 0.35);
    }
  });

  if (explosiveHazards.length === 0 || isDetonated) return null;

  return (
    <group>
      {explosiveHazards.map((hazard) => {
        const [x, y, z] = hazard.position;
        const isGrenade = hazard.type === 'grenade';
        const isLandmine = hazard.type === 'landmine';
        const isIED = hazard.type === 'ied';
        const isArtillery = isIED && (hazard.label.toLowerCase().includes('155mm') || hazard.id.includes('SHELL') || hazard.id.includes('BOMB'));

        return (
          <group key={hazard.id} position={[x, 0.05, y]}>
            {/* Ground Soil & Gravel Disruption Mound (Disturbed Earth Signature) */}
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[isGrenade ? 0.6 : 1.0, isGrenade ? 0.9 : 1.4, 0.08, 16]} />
              <meshStandardMaterial color="#3f2e1e" roughness={0.95} />
            </mesh>
            {/* Gravel rock scatter around burial site */}
            {[-0.6, 0.5, 0.1].map((rx, idx) => (
              <mesh key={idx} position={[rx * (isGrenade ? 0.5 : 1.0), 0.05, rx * 0.7]}>
                <dodecahedronGeometry args={[0.07, 0]} />
                <meshStandardMaterial color="#57534e" roughness={0.9} />
              </mesh>
            ))}

            {isGrenade ? (
              /* MODEL: INDIAN ARMY SHIVALIK HE DEFENSIVE HAND GRENADE */
              <group position={[0, 0.22, 0]} rotation={[0.2, 0.3, 0]}>
                {/* Oval Segmented Cast-Iron Pineapple Fragmentation Body - Authentic Indian Army Olive Drab */}
                <mesh castShadow scale={[1.0, 1.35, 1.0]}>
                  <sphereGeometry args={[0.2, 16, 12]} />
                  <meshStandardMaterial color="#4d603e" roughness={0.65} metalness={0.4} />
                </mesh>

                {/* Indian Army High-Explosive (HE) Yellow Identification Band */}
                <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.205, 0.205, 0.05, 16]} />
                  <meshStandardMaterial color="#facc15" roughness={0.3} metalness={0.2} />
                </mesh>

                {/* Circumferential Fragmentation Rib Grooves */}
                <mesh position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.19, 0.022, 6, 16]} />
                  <meshStandardMaterial color="#2d3a24" roughness={0.8} />
                </mesh>
                <mesh position={[0, -0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.19, 0.022, 6, 16]} />
                  <meshStandardMaterial color="#2d3a24" roughness={0.8} />
                </mesh>

                {/* Threaded Fuze Mechanism Neck */}
                <mesh position={[0, 0.3, 0]}>
                  <cylinderGeometry args={[0.06, 0.07, 0.14, 10]} />
                  <meshStandardMaterial color="#64748b" metalness={0.85} roughness={0.25} />
                </mesh>

                {/* Curved Fly-Off Safety Striker Lever / Spoon */}
                <mesh position={[0.1, 0.18, 0]} rotation={[0, 0, -0.15]}>
                  <boxGeometry args={[0.04, 0.32, 0.07]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
                </mesh>

                {/* Steel Pull Ring & Safety Cotter Pin */}
                <group position={[-0.08, 0.34, 0]} rotation={[0, Math.PI / 4, 0]}>
                  <mesh>
                    <torusGeometry args={[0.065, 0.012, 8, 16]} />
                    <meshStandardMaterial color="#f8fafc" metalness={0.95} />
                  </mesh>
                </group>

                {/* Blinking Danger Fuze LED */}
                <mesh ref={beaconRef} position={[0, 0.4, 0]}>
                  <sphereGeometry args={[0.04, 8, 8]} />
                  <meshBasicMaterial color="#ef4444" />
                </mesh>
              </group>
            ) : isIED ? (
              isArtillery ? (
                /* MODEL 1: 155mm HEAVY ARTILLERY HOWITZER SHELL IED */
                <group position={[0, 0.16, 0]} rotation={[0, 0.4, Math.PI / 2]}>
                  {/* Heavy Shell Main Cylindrical Body */}
                  <mesh castShadow>
                    <cylinderGeometry args={[0.2, 0.2, 1.1, 20]} />
                    <meshStandardMaterial color="#2d3725" metalness={0.8} roughness={0.4} />
                  </mesh>

                  {/* Ogive Tapered Nose Projectile */}
                  <mesh position={[0, 0.75, 0]}>
                    <coneGeometry args={[0.2, 0.45, 20]} />
                    <meshStandardMaterial color="#2d3725" metalness={0.8} roughness={0.4} />
                  </mesh>

                  {/* Brass Detonating Nose Fuse */}
                  <mesh position={[0, 1.02, 0]}>
                    <cylinderGeometry args={[0.06, 0.08, 0.12, 12]} />
                    <meshStandardMaterial color="#d97706" metalness={0.95} roughness={0.2} />
                  </mesh>

                  {/* Yellow High-Explosive (HE) Threat Band */}
                  <mesh position={[0, 0.42, 0]}>
                    <cylinderGeometry args={[0.205, 0.205, 0.08, 20]} />
                    <meshBasicMaterial color="#eab308" />
                  </mesh>

                  {/* Copper Driving Rotating Band near Base */}
                  <mesh position={[0, -0.42, 0]}>
                    <cylinderGeometry args={[0.206, 0.206, 0.09, 20]} />
                    <meshStandardMaterial color="#b45309" metalness={0.9} />
                  </mesh>

                  {/* External RCIED Radio Receiver & Detonator Pack */}
                  <group position={[0.22, 0.05, 0]} rotation={[0, 0, -Math.PI / 2]}>
                    <mesh>
                      <boxGeometry args={[0.22, 0.12, 0.18]} />
                      <meshStandardMaterial color="#09090b" roughness={0.5} />
                    </mesh>
                    {/* Blinking Red Detonation LED */}
                    <mesh ref={beaconRef} position={[0, 0.07, 0]}>
                      <sphereGeometry args={[0.05, 8, 8]} />
                      <meshBasicMaterial color="#ef4444" />
                    </mesh>
                    {/* Detonator Command Wire to Shell Nose */}
                    <mesh position={[-0.1, 0.2, 0]}>
                      <cylinderGeometry args={[0.015, 0.015, 0.45, 6]} />
                      <meshBasicMaterial color="#ef4444" />
                    </mesh>
                  </group>
                </group>
              ) : (
                /* MODEL 2: COMMERCIAL LPG GAS CYLINDER IED */
                <group position={[0, 0.42, 0]}>
                  {/* Red Gas Tank Body */}
                  <mesh castShadow>
                    <cylinderGeometry args={[0.3, 0.3, 0.7, 24]} />
                    <meshStandardMaterial color="#dc2626" metalness={0.7} roughness={0.3} />
                  </mesh>
                  {/* Top Dome */}
                  <mesh position={[0, 0.35, 0]}>
                    <sphereGeometry args={[0.3, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
                    <meshStandardMaterial color="#dc2626" metalness={0.7} />
                  </mesh>
                  {/* Top Collar Ring Handle */}
                  <mesh position={[0, 0.52, 0]}>
                    <cylinderGeometry args={[0.22, 0.22, 0.18, 16, 1, true]} />
                    <meshStandardMaterial color="#991b1b" metalness={0.8} />
                  </mesh>
                  {/* Brass Outlet Valve */}
                  <mesh position={[0, 0.45, 0]}>
                    <cylinderGeometry args={[0.04, 0.05, 0.12, 10]} />
                    <meshStandardMaterial color="#eab308" metalness={0.9} />
                  </mesh>
                  {/* Digital Detonator Pack with Blinking Beacon */}
                  <mesh position={[0.28, 0.2, 0]}>
                    <boxGeometry args={[0.15, 0.12, 0.12]} />
                    <meshStandardMaterial color="#18181b" />
                  </mesh>
                  <mesh ref={beaconRef} position={[0.32, 0.28, 0]}>
                    <sphereGeometry args={[0.045, 8, 8]} />
                    <meshBasicMaterial color="#ef4444" />
                  </mesh>
                </group>
              )
            ) : (
              /* MODEL 3: INDIAN ARMY HEAVY ANTI-TANK PRESSURE BLAST MINE (ND-IT) */
              <group position={[0, 0.1, 0]}>
                {/* Main Circular Ribbed Steel Casing */}
                <mesh castShadow>
                  <cylinderGeometry args={[0.62, 0.68, 0.15, 28]} />
                  <meshStandardMaterial
                    color="#2c3826"
                    metalness={0.85}
                    roughness={0.35}
                  />
                </mesh>

                {/* Outer Strengthening Flange Rib */}
                <mesh position={[0, 0.03, 0]}>
                  <cylinderGeometry args={[0.66, 0.66, 0.04, 28]} />
                  <meshStandardMaterial color="#1f291e" metalness={0.9} />
                </mesh>

                {/* Central Heavy Pressure Spider Fuze Plate */}
                <mesh position={[0, 0.09, 0]}>
                  <cylinderGeometry args={[0.26, 0.28, 0.08, 20]} />
                  <meshStandardMaterial color="#4b5563" metalness={0.95} roughness={0.2} />
                </mesh>

                {/* Fuze Safety Arming Cap & Release Ring */}
                <mesh position={[0, 0.14, 0]}>
                  <cylinderGeometry args={[0.1, 0.12, 0.05, 16]} />
                  <meshStandardMaterial color="#d97706" metalness={0.9} />
                </mesh>

                {/* Steel Carrying Handle on Rim */}
                <mesh position={[0.65, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <torusGeometry args={[0.1, 0.02, 8, 16, Math.PI]} />
                  <meshStandardMaterial color="#374151" metalness={0.9} />
                </mesh>

                {/* 4 Radial Pressure Detonator Trigger Nodes */}
                {[0, Math.PI / 2, Math.PI, Math.PI * 1.5].map((angle, idx) => (
                  <mesh 
                    key={idx} 
                    position={[Math.cos(angle) * 0.42, 0.08, Math.sin(angle) * 0.42]}
                  >
                    <cylinderGeometry args={[0.035, 0.035, 0.07, 8]} />
                    <meshBasicMaterial color="#ef4444" />
                  </mesh>
                ))}

                {/* Center Flashing Detonation Threat LED */}
                <mesh ref={beaconRef} position={[0, 0.18, 0]}>
                  <sphereGeometry args={[0.065, 8, 8]} />
                  <meshBasicMaterial color="#ef4444" />
                </mesh>
              </group>
            )}

            {/* High-Visibility Radiant Yellow Standoff Circle */}
            <YellowDangerCircle radius={isGrenade ? 3.2 : 4.6} />

            {/* Indian Army EOD Sapper Tactical Standoff Holographic Alert */}
            <Html position={[0, isGrenade ? 1.4 : 1.75, 0]} center distanceFactor={28}>
              <div className="flex flex-col items-center select-none pointer-events-none">
                <div className="px-3 py-1 rounded-lg bg-yellow-950/95 border-2 border-yellow-400 text-yellow-100 font-mono text-[11px] font-extrabold tracking-wider shadow-[0_0_25px_rgba(250,204,21,0.9)] flex items-center gap-1.5 whitespace-nowrap animate-pulse">
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 animate-ping" />
                  INDIAN ARMY EOD: {isGrenade ? 'SHIVALIK HE HAND GRENADE' : isIED ? (isArtillery ? '155mm ARTILLERY SHELL IED' : 'LPG CYLINDER IED') : 'ANTI-TANK PRESSURE MINE'}
                </div>
                <div className="text-[10px] font-mono font-bold text-yellow-300 bg-black/90 px-2.5 py-0.5 rounded mt-1 border border-yellow-500/50 shadow-md">
                  RANGE: {hazard.distance.toFixed(1)}m | SOP 7A: 25M STANDOFF FULL STOP & DETONATION
                </div>
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
};

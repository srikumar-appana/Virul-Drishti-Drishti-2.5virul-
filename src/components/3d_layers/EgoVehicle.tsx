import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface EgoVehicleProps {
  isEmergencyBrakeActive?: boolean;
  egoLateralOffset?: number;
  steeringAngleDeg?: number;
}

/**
 * Indian Army Armored Quick Reaction Force Vehicle (QRFV / ALSV)
 * Equipped with roof-mounted 360° LiDAR reconnaissance turret,
 * dual tactical whip antennas, heavy-duty bullbar winch,
 * and authentic Indian Armed Forces Tri-Color insignia.
 */
export const EgoVehicle: React.FC<EgoVehicleProps> = ({ 
  isEmergencyBrakeActive = false,
  egoLateralOffset = 0,
  steeringAngleDeg = 0
}) => {
  const rootGroupRef = useRef<THREE.Group>(null);
  const lidarPodRef = useRef<THREE.Group>(null);
  const brakeLightRef = useRef<THREE.Mesh>(null);
  const hazardLightRef1 = useRef<THREE.Mesh>(null);
  const hazardLightRef2 = useRef<THREE.Mesh>(null);
  const frontWheelLeftRef = useRef<THREE.Group>(null);
  const frontWheelRightRef = useRef<THREE.Group>(null);
  const antennaTipRef1 = useRef<THREE.Mesh>(null);
  const antennaTipRef2 = useRef<THREE.Mesh>(null);

  // Smooth position interpolation, steering wheel turning & dynamic military roll
  useFrame((state, delta) => {
    if (rootGroupRef.current) {
      // Lateral positioning (x)
      rootGroupRef.current.position.x = THREE.MathUtils.lerp(
        rootGroupRef.current.position.x,
        egoLateralOffset,
        delta * 6.5
      );
      // Suspension roll during evasive swerves
      const targetRoll = -(steeringAngleDeg * Math.PI / 180) * 0.18;
      rootGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.z,
        targetRoll,
        delta * 5.5
      );
      // Body yaw into cornering
      const targetYaw = -(steeringAngleDeg * Math.PI / 180) * 0.32;
      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.y,
        targetYaw,
        delta * 5.5
      );
    }

    // Turn heavy front combat wheels
    const steerRad = (steeringAngleDeg * Math.PI) / 180;
    if (frontWheelLeftRef.current) frontWheelLeftRef.current.rotation.y = steerRad;
    if (frontWheelRightRef.current) frontWheelRightRef.current.rotation.y = steerRad;

    // Spin roof-mounted armored military LiDAR turret
    if (lidarPodRef.current) {
      lidarPodRef.current.rotation.y += delta * 14.0;
    }

    const t = state.clock.getElapsedTime();

    // Antenna LED beacon pulsation
    if (antennaTipRef1.current && antennaTipRef2.current) {
      const pulse = 0.5 + Math.sin(t * 5.0) * 0.5;
      antennaTipRef1.current.scale.setScalar(0.8 + pulse * 0.4);
      antennaTipRef2.current.scale.setScalar(0.8 + pulse * 0.4);
    }

    // Tactical Hazard & Sapper Standoff emergency lighting
    if (isEmergencyBrakeActive) {
      const flash = Math.sin(t * 14) > 0;
      if (brakeLightRef.current) {
        brakeLightRef.current.scale.set(1.0, flash ? 1.6 : 1.0, 1.0);
      }
      if (hazardLightRef1.current) hazardLightRef1.current.visible = flash;
      if (hazardLightRef2.current) hazardLightRef2.current.visible = flash;
    } else {
      if (hazardLightRef1.current) hazardLightRef1.current.visible = false;
      if (hazardLightRef2.current) hazardLightRef2.current.visible = false;
      if (brakeLightRef.current) brakeLightRef.current.scale.set(1, 1, 1);
    }
  });

  return (
    <group ref={rootGroupRef} position={[egoLateralOffset, 0.48, 0]}>
      {/* 1. LOWER ARMORED CHASSIS (Military Skid-Plated Hull) */}
      <mesh position={[0, 0.35, 0]} castShadow>
        <boxGeometry args={[1.9, 0.5, 4.1]} />
        <meshStandardMaterial
          color="#283618"
          roughness={0.7}
          metalness={0.4}
        />
      </mesh>

      {/* 2. ANGULAR ARMORED CREW CABIN (Matte Olive Drab Ballistic Steel) */}
      <mesh position={[0, 0.78, -0.1]} castShadow>
        <boxGeometry args={[1.75, 0.55, 2.6]} />
        <meshStandardMaterial
          color="#314120"
          roughness={0.65}
          metalness={0.35}
        />
      </mesh>

      {/* Sloped Hood Armor */}
      <mesh position={[0, 0.62, 1.45]} rotation={[-0.15, 0, 0]} castShadow>
        <boxGeometry args={[1.72, 0.3, 1.2]} />
        <meshStandardMaterial color="#2a381c" roughness={0.7} metalness={0.35} />
      </mesh>

      {/* 3. ARMORED BALLISTIC WINDSHIELD (Narrow Tactical Slits) */}
      {/* Left Windshield Slit */}
      <mesh position={[-0.45, 0.88, 1.15]} rotation={[-0.25, 0, 0]}>
        <boxGeometry args={[0.65, 0.26, 0.08]} />
        <meshStandardMaterial color="#0f2e24" metalness={0.8} roughness={0.15} />
      </mesh>
      {/* Right Windshield Slit */}
      <mesh position={[0.45, 0.88, 1.15]} rotation={[-0.25, 0, 0]}>
        <boxGeometry args={[0.65, 0.26, 0.08]} />
        <meshStandardMaterial color="#0f2e24" metalness={0.8} roughness={0.15} />
      </mesh>

      {/* Side Armored Slit Windows */}
      {[-0.89, 0.89].map((sideX) => (
        <React.Fragment key={sideX}>
          <mesh position={[sideX, 0.86, 0.1]}>
            <boxGeometry args={[0.04, 0.2, 1.6]} />
            <meshStandardMaterial color="#0f2e24" metalness={0.8} roughness={0.15} />
          </mesh>
        </React.Fragment>
      ))}

      {/* 4. INDIAN ARMY TRI-COLOR (TIRANGA) INSIGNIA CHEVRONS */}
      {/* Left Side Tiranga Roundel */}
      <group position={[-0.96, 0.6, 0.2]}>
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[0.03, 0.06, 0.4]} />
          <meshBasicMaterial color="#FF9933" /> {/* Saffron */}
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.03, 0.06, 0.4]} />
          <meshBasicMaterial color="#FFFFFF" /> {/* White */}
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[0.03, 0.06, 0.4]} />
          <meshBasicMaterial color="#138808" /> {/* India Green */}
        </mesh>
        {/* Navy Ashoka dot */}
        <mesh position={[-0.018, 0.04, 0]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshBasicMaterial color="#000080" />
        </mesh>
      </group>

      {/* Right Side Tiranga Roundel */}
      <group position={[0.96, 0.6, 0.2]}>
        <mesh position={[0, 0.1, 0]}>
          <boxGeometry args={[0.03, 0.06, 0.4]} />
          <meshBasicMaterial color="#FF9933" />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.03, 0.06, 0.4]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[0.03, 0.06, 0.4]} />
          <meshBasicMaterial color="#138808" />
        </mesh>
        <mesh position={[0.018, 0.04, 0]}>
          <sphereGeometry args={[0.02, 8, 8]} />
          <meshBasicMaterial color="#000080" />
        </mesh>
      </group>

      {/* Hood Indian Army Chevron Badge */}
      <group position={[0, 0.77, 1.45]} rotation={[-0.15, 0, 0]}>
        <mesh position={[0, 0.01, 0.1]}>
          <planeGeometry args={[0.35, 0.05]} />
          <meshBasicMaterial color="#FF9933" />
        </mesh>
        <mesh position={[0, 0.01, 0.05]}>
          <planeGeometry args={[0.35, 0.05]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, 0.01, 0.0]}>
          <planeGeometry args={[0.35, 0.05]} />
          <meshBasicMaterial color="#138808" />
        </mesh>
      </group>

      {/* 5. FRONT HEAVY-DUTY BULLBAR & WINCH */}
      <group position={[0, 0.35, 2.1]}>
        {/* Main Bumper Beam */}
        <mesh>
          <boxGeometry args={[1.96, 0.25, 0.15]} />
          <meshStandardMaterial color="#111827" metalness={0.9} roughness={0.4} />
        </mesh>
        {/* Steel Bullbar Tubular Bars */}
        <mesh position={[0, 0.28, 0.05]}>
          <boxGeometry args={[1.6, 0.06, 0.06]} />
          <meshStandardMaterial color="#1f2937" metalness={0.9} />
        </mesh>
        <mesh position={[-0.75, 0.15, 0.05]}>
          <cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />
          <meshStandardMaterial color="#1f2937" metalness={0.9} />
        </mesh>
        <mesh position={[0.75, 0.15, 0.05]}>
          <cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />
          <meshStandardMaterial color="#1f2937" metalness={0.9} />
        </mesh>
        {/* Recovery Winch Drum */}
        <mesh position={[0, 0.02, 0.1]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.1, 0.1, 0.35, 12]} />
          <meshStandardMaterial color="#475569" metalness={0.95} />
        </mesh>
        {/* Winch Cable Fairlead */}
        <mesh position={[0, 0.02, 0.2]}>
          <boxGeometry args={[0.2, 0.08, 0.04]} />
          <meshBasicMaterial color="#e2e8f0" />
        </mesh>
      </group>

      {/* 6. COMBAT HEADLIGHTS (Protected with steel wire mesh guards) */}
      <mesh position={[0.72, 0.42, 2.06]}>
        <boxGeometry args={[0.3, 0.14, 0.05]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>
      <mesh position={[-0.72, 0.42, 2.06]}>
        <boxGeometry args={[0.3, 0.14, 0.05]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>

      {/* Front Amber Tactical Convoy Markers */}
      <mesh ref={hazardLightRef1} position={[0.9, 0.42, 2.06]} visible={false}>
        <boxGeometry args={[0.08, 0.1, 0.05]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>
      <mesh ref={hazardLightRef2} position={[-0.9, 0.42, 2.06]} visible={false}>
        <boxGeometry args={[0.08, 0.1, 0.05]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>

      {/* 7. REAR CONVOY LIGHT BAR & TAILLIGHTS */}
      <mesh ref={brakeLightRef} position={[0, 0.5, -2.06]}>
        <boxGeometry args={[1.7, isEmergencyBrakeActive ? 0.22 : 0.1, 0.05]} />
        <meshBasicMaterial color={isEmergencyBrakeActive ? '#ff0033' : '#b91c1c'} />
      </mesh>
      {/* Infrared Convoy Formation Marker (Blackout Mode) */}
      <mesh position={[0, 0.8, -2.06]}>
        <boxGeometry args={[0.2, 0.06, 0.02]} />
        <meshBasicMaterial color="#10b981" />
      </mesh>

      {/* 8. DUAL HIGH-GAIN TACTICAL WHIP ANTENNAS (Rear Corner Mounts) */}
      {/* Left Antenna */}
      <group position={[-0.82, 1.05, -1.2]}>
        {/* Spring Mount Base */}
        <mesh>
          <cylinderGeometry args={[0.04, 0.05, 0.15, 8]} />
          <meshStandardMaterial color="#111827" metalness={0.9} />
        </mesh>
        {/* Flexible Whip Mast */}
        <mesh position={[0, 0.8, -0.1]} rotation={[-0.15, 0, -0.05]}>
          <cylinderGeometry args={[0.008, 0.015, 1.6, 6]} />
          <meshStandardMaterial color="#334155" metalness={0.9} />
        </mesh>
        {/* Glowing Orange Tactical Tip */}
        <mesh ref={antennaTipRef1} position={[0, 1.6, -0.22]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshBasicMaterial color="#f97316" />
        </mesh>
      </group>

      {/* Right Antenna */}
      <group position={[0.82, 1.05, -1.2]}>
        <mesh>
          <cylinderGeometry args={[0.04, 0.05, 0.15, 8]} />
          <meshStandardMaterial color="#111827" metalness={0.9} />
        </mesh>
        <mesh position={[0, 0.8, -0.1]} rotation={[-0.15, 0, 0.05]}>
          <cylinderGeometry args={[0.008, 0.015, 1.6, 6]} />
          <meshStandardMaterial color="#334155" metalness={0.9} />
        </mesh>
        <mesh ref={antennaTipRef2} position={[0, 1.6, -0.22]}>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
      </group>

      {/* 9. HEAVY-DUTY MILITARY COMBAT RUN-FLAT WHEELS */}
      {/* Front Left Wheel (Steerable) */}
      <group ref={frontWheelLeftRef} position={[1.02, -0.05, 1.15]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.38, 0.38, 0.28, 24]} />
          <meshStandardMaterial color="#18181b" roughness={0.9} />
        </mesh>
        {/* Steel Beadlock Rim */}
        <mesh position={[0.15, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 0.05, 16]} />
          <meshStandardMaterial color="#283618" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>

      {/* Front Right Wheel (Steerable) */}
      <group ref={frontWheelRightRef} position={[-1.02, -0.05, 1.15]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.38, 0.38, 0.28, 24]} />
          <meshStandardMaterial color="#18181b" roughness={0.9} />
        </mesh>
        <mesh position={[-0.15, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 0.05, 16]} />
          <meshStandardMaterial color="#283618" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>

      {/* Rear Left Wheel */}
      <group position={[1.02, -0.05, -1.15]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.38, 0.38, 0.28, 24]} />
          <meshStandardMaterial color="#18181b" roughness={0.9} />
        </mesh>
        <mesh position={[0.15, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 0.05, 16]} />
          <meshStandardMaterial color="#283618" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>

      {/* Rear Right Wheel */}
      <group position={[-1.02, -0.05, -1.15]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.38, 0.38, 0.28, 24]} />
          <meshStandardMaterial color="#18181b" roughness={0.9} />
        </mesh>
        <mesh position={[-0.15, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 0.05, 16]} />
          <meshStandardMaterial color="#283618" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>

      {/* 10. ROOF-MOUNTED ARMORED LIDAR RECON TURRET */}
      {/* Heavy Turret Base Plate */}
      <mesh position={[0, 1.08, 0.1]}>
        <cylinderGeometry args={[0.32, 0.38, 0.12, 16]} />
        <meshStandardMaterial color="#1e293b" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Turret Protective Steel Rollcage Struts */}
      {[-0.26, 0.26].map((stX) => (
        <React.Fragment key={stX}>
          <mesh position={[stX, 1.25, 0.1]}>
            <cylinderGeometry args={[0.02, 0.02, 0.35, 6]} />
            <meshStandardMaterial color="#334155" metalness={0.9} />
          </mesh>
        </React.Fragment>
      ))}

      {/* High-Speed Rotating LiDAR Scanner Unit */}
      <group ref={lidarPodRef} position={[0, 1.25, 0.1]}>
        {/* Main Scanner Cylinder */}
        <mesh>
          <cylinderGeometry args={[0.22, 0.22, 0.22, 16]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} roughness={0.25} />
        </mesh>
        {/* Optical Glass Sensor Band */}
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.225, 0.225, 0.09, 16]} />
          <meshBasicMaterial color="#00f0ff" transparent opacity={0.7} />
        </mesh>
        {/* Forward Laser Emitter Lens */}
        <mesh position={[0, 0.02, 0.22]}>
          <boxGeometry args={[0.07, 0.08, 0.04]} />
          <meshBasicMaterial color="#00f0ff" />
        </mesh>
        {/* Laser Recon Fan Projection Cone */}
        <mesh position={[0, 0, 4.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[1.8, 9.0, 16, 1, true]} />
          <meshBasicMaterial
            color={isEmergencyBrakeActive ? '#ff0055' : '#00f0ff'}
            transparent
            opacity={0.09}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* 11. INDIAN ARMY EOD SAPPER GROUND STENCIL ANCHOR */}
      <mesh position={[0, -0.38, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.65, 1.72, 32]} />
        <meshBasicMaterial
          color={isEmergencyBrakeActive ? '#ef4444' : '#10b981'}
          transparent
          opacity={0.75}
        />
      </mesh>
    </group>
  );
};

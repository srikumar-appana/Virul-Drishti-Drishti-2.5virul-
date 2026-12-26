import React, { useMemo } from 'react';
import * as THREE from 'three';

interface CityBuildingsProps {
  visible: boolean;
}

interface BuildingData {
  id: number;
  x: number;
  y: number;
  width: number;
  depth: number;
  height: number;
  color: string;
  hasSpire: boolean;
  accentColor: string;
}

export const CityBuildings: React.FC<CityBuildingsProps> = ({ visible }) => {
  if (!visible) return null;

  // Generate procedural city blocks on left & right sides of the road corridor
  const buildings = useMemo<BuildingData[]>(() => {
    const list: BuildingData[] = [];
    let idCounter = 0;

    const buildingColors = [
      '#0f172a', '#1e293b', '#111827', '#1e1b4b', '#030712'
    ];
    const accentColors = [
      '#00f0ff', '#38bdf8', '#818cf8', '#a855f7', '#06b6d4'
    ];

    // Left flank: x from -32 to -14
    for (let y = -90; y <= 90; y += 18) {
      const h = 14 + ((Math.abs(y * 13) % 35));
      const w = 8 + ((Math.abs(y * 7) % 6));
      const d = 12 + ((Math.abs(y * 11) % 5));
      list.push({
        id: idCounter++,
        x: -20 - (idCounter % 3) * 3,
        y,
        width: w,
        depth: d,
        height: h,
        color: buildingColors[idCounter % buildingColors.length],
        hasSpire: h > 30,
        accentColor: accentColors[idCounter % accentColors.length],
      });
    }

    // Right flank: x from 14 to 32
    for (let y = -90; y <= 90; y += 18) {
      const h = 12 + ((Math.abs((y + 5) * 17) % 38));
      const w = 9 + ((Math.abs((y + 3) * 5) % 5));
      const d = 11 + ((Math.abs((y + 9) * 9) % 6));
      list.push({
        id: idCounter++,
        x: 20 + (idCounter % 3) * 3,
        y,
        width: w,
        depth: d,
        height: h,
        color: buildingColors[idCounter % buildingColors.length],
        hasSpire: h > 28,
        accentColor: accentColors[idCounter % accentColors.length],
      });
    }

    return list;
  }, []);

  // Street lights placed along curbs (x = -6.5 and x = +6.5) every 22m
  const streetLights = useMemo(() => {
    const list: Array<{ x: number; y: number; id: number }> = [];
    let id = 0;
    for (let y = -80; y <= 80; y += 22) {
      list.push({ x: -6.5, y, id: id++ });
      list.push({ x: 6.5, y, id: id++ });
    }
    return list;
  }, []);

  // Lane markings along y
  const laneDashes = useMemo(() => {
    const list: number[] = [];
    for (let y = -85; y <= 85; y += 4.5) {
      list.push(y);
    }
    return list;
  }, []);

  return (
    <group>
      {/* Asphalt Highway Road Base Plate */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[13, 190]} />
        <meshStandardMaterial color="#0b0f19" roughness={0.9} metalness={0.1} />
      </mesh>

      {/* Sidewalks (Left & Right) */}
      <mesh position={[-7.5, 0.08, 0]} receiveShadow>
        <boxGeometry args={[2.2, 0.15, 190]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>
      <mesh position={[7.5, 0.08, 0]} receiveShadow>
        <boxGeometry args={[2.2, 0.15, 190]} />
        <meshStandardMaterial color="#1e293b" roughness={0.7} />
      </mesh>

      {/* Yellow Double Center Divider Line */}
      <mesh position={[-0.1, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.1, 190]} />
        <meshBasicMaterial color="#eab308" />
      </mesh>
      <mesh position={[0.1, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.1, 190]} />
        <meshBasicMaterial color="#eab308" />
      </mesh>

      {/* White Dashed Lane Dividers (Lane 1 & Lane 2) */}
      {laneDashes.map((y) => (
        <React.Fragment key={y}>
          <mesh position={[-3.0, 0.025, y]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.15, 2.2]} />
            <meshBasicMaterial color="#e2e8f0" transparent opacity={0.85} />
          </mesh>
          <mesh position={[3.0, 0.025, y]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.15, 2.2]} />
            <meshBasicMaterial color="#e2e8f0" transparent opacity={0.85} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Pedestrian Zebra Crosswalk at y = 10m */}
      <group position={[0, 0.025, 10]}>
        {[-4.5, -3.5, -2.5, -1.5, -0.5, 0.5, 1.5, 2.5, 3.5, 4.5].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.5, 2.8]} />
            <meshBasicMaterial color="#f8fafc" transparent opacity={0.9} />
          </mesh>
        ))}
      </group>

      {/* Street Light Poles */}
      {streetLights.map((light) => (
        <group key={light.id} position={[light.x, 0, light.y]}>
          {/* Vertical Pole */}
          <mesh position={[0, 2.5, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 5.0, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.8} />
          </mesh>
          {/* Overhanging Arm */}
          <mesh position={[light.x > 0 ? -0.5 : 0.5, 4.9, 0]} rotation={[0, 0, light.x > 0 ? 0.3 : -0.3]}>
            <cylinderGeometry args={[0.04, 0.04, 1.2, 8]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          {/* Lamp Fixture */}
          <mesh position={[light.x > 0 ? -0.9 : 0.9, 4.8, 0]}>
            <boxGeometry args={[0.3, 0.1, 0.2]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
        </group>
      ))}

      {/* 3D City Skyscrapers */}
      {buildings.map((b) => (
        <group key={b.id} position={[b.x, b.height / 2, b.y]}>
          {/* Main Building Body */}
          <mesh castShadow receiveShadow>
            <boxGeometry args={[b.width, b.height, b.depth]} />
            <meshStandardMaterial
              color={b.color}
              roughness={0.3}
              metalness={0.7}
            />
          </mesh>

          {/* Glowing Window Lines (Horizontal facade strips) */}
          <mesh position={[b.x > 0 ? -b.width / 2 - 0.02 : b.width / 2 + 0.02, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[b.depth * 0.9, b.height * 0.88]} />
            <meshBasicMaterial
              color={b.accentColor}
              transparent
              opacity={0.25}
            />
          </mesh>

          {/* Roof Edge Accent Neon Glow Trim */}
          <mesh position={[0, b.height / 2 + 0.05, 0]}>
            <boxGeometry args={[b.width + 0.1, 0.1, b.depth + 0.1]} />
            <meshBasicMaterial color={b.accentColor} />
          </mesh>

          {/* Rooftop Antenna / Spire with Red Aircraft Warning Beacon */}
          {b.hasSpire && (
            <group position={[0, b.height / 2, 0]}>
              <mesh position={[0, 2.5, 0]}>
                <cylinderGeometry args={[0.05, 0.15, 5.0, 8]} />
                <meshStandardMaterial color="#64748b" metalness={0.9} />
              </mesh>
              {/* Flashing Red Beacon */}
              <mesh position={[0, 5.0, 0]}>
                <sphereGeometry args={[0.2, 8, 8]} />
                <meshBasicMaterial color="#ef4444" />
              </mesh>
            </group>
          )}
        </group>
      ))}

      {/* INDIAN ARMY URBAN CI CHECKPOST (y = 25m on left sidewalk) */}
      <group position={[-7.8, 0, 25]}>
        {/* Sandbag Wall Protector */}
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[1.4, 0.65, 3.2]} />
          <meshStandardMaterial color="#854d0e" roughness={0.95} />
        </mesh>
        {/* Security Post Guard Booth */}
        <mesh position={[-1.2, 1.2, 0]}>
          <boxGeometry args={[1.6, 2.2, 1.6]} />
          <meshStandardMaterial color="#2d3725" metalness={0.4} roughness={0.6} />
        </mesh>
        {/* Checkpoint Barrier Gate Arm */}
        <mesh position={[0.8, 0.85, 0]} rotation={[0, 0, -0.05]}>
          <boxGeometry args={[2.8, 0.1, 0.1]} />
          <meshStandardMaterial color="#dc2626" />
        </mesh>
        {/* Indian Flaglet */}
        <group position={[-1.2, 2.6, 0]}>
          <mesh position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 1.0, 6]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.9} />
          </mesh>
          <mesh position={[0.3, 0.85, 0]}>
            <boxGeometry args={[0.5, 0.12, 0.01]} />
            <meshBasicMaterial color="#FF9933" />
          </mesh>
          <mesh position={[0.3, 0.73, 0]}>
            <boxGeometry args={[0.5, 0.12, 0.01]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0.3, 0.61, 0]}>
            <boxGeometry args={[0.5, 0.12, 0.01]} />
            <meshBasicMaterial color="#138808" />
          </mesh>
        </group>
      </group>
    </group>
  );
};

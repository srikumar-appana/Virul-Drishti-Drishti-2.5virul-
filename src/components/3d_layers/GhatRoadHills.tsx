import React, { useMemo } from 'react';
import * as THREE from 'three';

interface GhatRoadHillsProps {
  visible: boolean;
}

interface MountainPeak {
  id: number;
  x: number;
  y: number;
  height: number;
  radius: number;
  color: string;
}

interface PineTreeData {
  id: number;
  x: number;
  y: number;
  scale: number;
}

export const GhatRoadHills: React.FC<GhatRoadHillsProps> = ({ visible }) => {
  if (!visible) return null;

  // Procedural mountain peaks along left and right flanks
  const mountains = useMemo<MountainPeak[]>(() => {
    const list: MountainPeak[] = [];
    let id = 0;
    const hillColors = ['#1e293b', '#334155', '#1e3a5f', '#1f2937', '#0f172a'];

    // Left mountain range
    for (let y = -90; y <= 90; y += 25) {
      const h = 28 + (Math.abs(y * 11) % 25);
      const r = 18 + (Math.abs(y * 7) % 10);
      list.push({
        id: id++,
        x: -24 - (id % 3) * 4,
        y,
        height: h,
        radius: r,
        color: hillColors[id % hillColors.length],
      });
    }

    // Right mountain range & cliff drops
    for (let y = -90; y <= 90; y += 25) {
      const h = 32 + (Math.abs((y + 8) * 13) % 28);
      const r = 20 + (Math.abs(y * 5) % 8);
      list.push({
        id: id++,
        x: 25 + (id % 3) * 4,
        y,
        height: h,
        radius: r,
        color: hillColors[id % hillColors.length],
      });
    }

    return list;
  }, []);

  // Pine trees scattered along the mountain shoulders
  const pineTrees = useMemo<PineTreeData[]>(() => {
    const list: PineTreeData[] = [];
    let id = 0;
    for (let y = -85; y <= 85; y += 10) {
      // Left side trees
      list.push({ id: id++, x: -10.5 - (Math.abs(y * 3) % 4), y: y + 2, scale: 0.8 + (id % 4) * 0.2 });
      list.push({ id: id++, x: -15.0 - (Math.abs(y * 5) % 5), y: y - 3, scale: 1.0 + (id % 3) * 0.3 });
      // Right side trees
      list.push({ id: id++, x: 10.5 + (Math.abs(y * 4) % 4), y: y + 1, scale: 0.8 + (id % 4) * 0.2 });
      list.push({ id: id++, x: 16.0 + (Math.abs(y * 7) % 5), y: y - 2, scale: 1.1 + (id % 3) * 0.3 });
    }
    return list;
  }, []);

  // Mountain boulders and rock clusters
  const rocks = useMemo(() => {
    const list: Array<{ id: number; x: number; y: number; s: number }> = [];
    let id = 0;
    for (let y = -80; y <= 80; y += 16) {
      list.push({ id: id++, x: -8.5, y: y + 4, s: 0.9 + (id % 3) * 0.4 });
      list.push({ id: id++, x: 8.5, y: y - 5, s: 1.1 + (id % 4) * 0.3 });
    }
    return list;
  }, []);

  // Guardrail posts along the cliff edge
  const guardrails = useMemo(() => {
    const list: Array<{ id: number; y: number }> = [];
    for (let y = -90; y <= 90; y += 4) {
      list.push({ id: y, y });
    }
    return list;
  }, []);

  return (
    <group>
      {/* Mountain Pass Asphalt Road */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 190]} />
        <meshStandardMaterial color="#171e2e" roughness={0.95} metalness={0.05} />
      </mesh>

      {/* Ghat Road Center Yellow Line */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.18, 190]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>

      {/* Mountain Cliffside Guardrails (Left and Right) */}
      <mesh position={[-6.2, 0.45, 0]}>
        <boxGeometry args={[0.08, 0.4, 190]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh position={[6.2, 0.45, 0]}>
        <boxGeometry args={[0.08, 0.4, 190]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Guardrail Support Posts */}
      {guardrails.map((post) => (
        <React.Fragment key={post.id}>
          <mesh position={[-6.2, 0.25, post.y]}>
            <cylinderGeometry args={[0.04, 0.04, 0.6, 6]} />
            <meshStandardMaterial color="#64748b" metalness={0.9} />
          </mesh>
          <mesh position={[6.2, 0.25, post.y]}>
            <cylinderGeometry args={[0.04, 0.04, 0.6, 6]} />
            <meshStandardMaterial color="#64748b" metalness={0.9} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Procedural Rolling Mountain Hills */}
      {mountains.map((m) => (
        <group key={m.id} position={[m.x, m.height / 2, m.y]}>
          <mesh castShadow receiveShadow>
            <coneGeometry args={[m.radius, m.height, 7]} />
            <meshStandardMaterial
              color={m.color}
              roughness={0.95}
              metalness={0.1}
              flatShading={true}
            />
          </mesh>
          {/* Subtle ridge rim glow */}
          <mesh position={[0, m.height * 0.35, 0]}>
            <coneGeometry args={[m.radius * 0.6, m.height * 0.4, 6]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.08} wireframe />
          </mesh>
        </group>
      ))}

      {/* Mountain Boulders */}
      {rocks.map((rock) => (
        <mesh key={rock.id} position={[rock.x, rock.s * 0.5, rock.y]}>
          <dodecahedronGeometry args={[rock.s, 0]} />
          <meshStandardMaterial color="#475569" roughness={0.9} flatShading />
        </mesh>
      ))}

      {/* 3D Pine Trees */}
      {pineTrees.map((tree) => (
        <group key={tree.id} position={[tree.x, 0, tree.y]} scale={tree.scale}>
          {/* Trunk */}
          <mesh position={[0, 0.7, 0]}>
            <cylinderGeometry args={[0.12, 0.18, 1.4, 6]} />
            <meshStandardMaterial color="#451a03" roughness={0.9} />
          </mesh>
          {/* Tier 1 Foliage */}
          <mesh position={[0, 1.8, 0]}>
            <coneGeometry args={[1.2, 1.6, 6]} />
            <meshStandardMaterial color="#064e3b" roughness={0.8} flatShading />
          </mesh>
          {/* Tier 2 Foliage */}
          <mesh position={[0, 2.7, 0]}>
            <coneGeometry args={[0.9, 1.4, 6]} />
            <meshStandardMaterial color="#047857" roughness={0.8} flatShading />
          </mesh>
          {/* Tier 3 Foliage Tip */}
          <mesh position={[0, 3.5, 0]}>
            <coneGeometry args={[0.55, 1.1, 6]} />
            <meshStandardMaterial color="#10b981" roughness={0.8} flatShading />
          </mesh>
        </group>
      ))}

      {/* INDIAN ARMY BORDER POST (Checkpost & Fortified Sandbag Bunker at y = 35) */}
      <group position={[-8.5, 0, 35]}>
        {/* Bunker Concrete Foundation Base */}
        <mesh position={[0, 0.2, 0]}>
          <boxGeometry args={[4.2, 0.4, 4.2]} />
          <meshStandardMaterial color="#334155" roughness={0.9} />
        </mesh>

        {/* Sandbag Wall Rings (Tier 1 & 2) */}
        {[0.5, 0.9].map((sy, i) => (
          <mesh key={i} position={[0, sy, 1.4]}>
            <boxGeometry args={[3.8, 0.35, 0.7]} />
            <meshStandardMaterial color="#a16207" roughness={0.95} />
          </mesh>
        ))}
        {[0.5, 0.9].map((sy, i) => (
          <mesh key={i} position={[-1.7, sy, 0]}>
            <boxGeometry args={[0.7, 0.35, 3.4]} />
            <meshStandardMaterial color="#a16207" roughness={0.95} />
          </mesh>
        ))}

        {/* Slit Observation Opening & Steel Bunker Roof */}
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[4.4, 0.25, 4.4]} />
          <meshStandardMaterial color="#2d3725" metalness={0.5} roughness={0.6} />
        </mesh>
        {/* Camouflage Canopy Netting Roof */}
        <mesh position={[0, 1.65, 0]}>
          <boxGeometry args={[4.6, 0.05, 4.6]} />
          <meshStandardMaterial color="#1c2615" roughness={0.9} />
        </mesh>

        {/* Indian Border Security Checkpoint Barrier Gate */}
        <group position={[2.4, 0, 2.0]}>
          {/* Support Post */}
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.1, 0.12, 1.2, 8]} />
            <meshStandardMaterial color="#eab308" metalness={0.7} />
          </mesh>
          {/* Barrier Arm extending across border road */}
          <mesh position={[2.5, 0.9, 0]} rotation={[0, 0, -0.08]}>
            <boxGeometry args={[5.2, 0.12, 0.12]} />
            <meshStandardMaterial color="#dc2626" />
          </mesh>
          {/* Alternating White Barrier Stripes */}
          {[0.8, 2.2, 3.6].map((bx) => (
            <mesh key={bx} position={[bx, 0.91, 0]}>
              <boxGeometry args={[0.6, 0.14, 0.14]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          ))}
        </group>

        {/* Indian Army Border Flagpost */}
        <group position={[-1.8, 0, -1.8]}>
          {/* Flagpole Mast */}
          <mesh position={[0, 3.5, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 7.0, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.9} />
          </mesh>
          {/* Indian National Flag (Tricolor Tiranga) */}
          <group position={[0.7, 6.2, 0]}>
            <mesh position={[0, 0.35, 0]}>
              <boxGeometry args={[1.3, 0.25, 0.02]} />
              <meshBasicMaterial color="#FF9933" />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[1.3, 0.25, 0.02]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>
            <mesh position={[0, -0.15, 0]}>
              <boxGeometry args={[1.3, 0.25, 0.02]} />
              <meshBasicMaterial color="#138808" />
            </mesh>
            {/* Ashoka Chakra Center Dot */}
            <mesh position={[0, 0.1, 0.02]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshBasicMaterial color="#000080" />
            </mesh>
          </group>
        </group>
      </group>

      {/* Concrete Dragon's Teeth Anti-Tank Barricades along Right Shoulder */}
      {[-30, -10, 15, 55].map((py, idx) => (
        <group key={idx} position={[7.8, 0, py]}>
          <mesh position={[0, 0.4, 0]}>
            <coneGeometry args={[0.55, 0.8, 4]} />
            <meshStandardMaterial color="#64748b" roughness={0.9} />
          </mesh>
          <mesh position={[1.0, 0.35, 0.6]}>
            <coneGeometry args={[0.45, 0.7, 4]} />
            <meshStandardMaterial color="#64748b" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

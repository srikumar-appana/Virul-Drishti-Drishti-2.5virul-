import React, { useRef, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { GridCell25D, SimulationConfig } from '../../types/lidar';
import { getCellColor } from '../../utils/coordinateTransforms';

interface FoveatedGridMapProps {
  cells: GridCell25D[];
  layers: SimulationConfig['layers'];
  colorMode: SimulationConfig['colorMode'];
}

export const FoveatedGridMap: React.FC<FoveatedGridMapProps> = ({
  cells,
  layers,
  colorMode,
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const edgesRef = useRef<THREE.LineSegments>(null);

  // Filter cells based on active semantic layer toggles
  const visibleCells = useMemo(() => {
    return cells.filter(cell => {
      if (cell.semantic === 'terrain' && !layers.terrain) return false;
      if (cell.semantic === 'static' && !layers.staticObstacles) return false;
      if (cell.semantic === 'dynamic' && !layers.dynamicObjects) return false;
      return true;
    });
  }, [cells, layers]);

  // Re-populate instance matrices and colors whenever cells change
  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    const count = visibleCells.length;

    for (let i = 0; i < count; i++) {
      const cell = visibleCells[i];
      const cellSize = cell.resolution * 0.92; // Slight spacing gap between cells for grid aesthetic
      const cellHeight = Math.max(0.04, cell.z);

      // Position: center elevation block on ground
      dummy.position.set(cell.x, cellHeight / 2, cell.y);
      dummy.scale.set(cellSize, cellHeight, cellSize);
      dummy.updateMatrix();

      mesh.setMatrixAt(i, dummy.matrix);

      // Color based on semantic layer or elevation or confidence
      const color = getCellColor(cell.semantic, cell.z, colorMode, cell.confidence);
      mesh.setColorAt(i, color);
    }

    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [visibleCells, colorMode]);

  // Maximum cells allocated for buffer
  const maxCells = 12000;

  return (
    <group>
      {/* 2.5D Elevation Blocks - Instanced for 60+ FPS high-performance WebGL */}
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, maxCells]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          roughness={0.4}
          metalness={0.2}
          transparent={true}
          opacity={0.88}
        />
      </instancedMesh>
    </group>
  );
};

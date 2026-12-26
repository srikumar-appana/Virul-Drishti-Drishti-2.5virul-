import React from 'react';
import { X, Cpu, Layers, Network, CheckCircle2, ArrowRight } from 'lucide-react';
import { Badge } from '../common/Badge';

interface ArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: (key: string) => string;
}

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({
  isOpen,
  onClose,
  t,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-cyber-dark/95 border border-cyan-500/40 rounded-2xl p-6 shadow-[0_0_50px_rgba(0,240,255,0.2)]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-cyber-card border border-cyber-border text-slate-400 hover:text-white hover:border-cyan-500/50 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-xl bg-purple-500/20 border border-purple-500/40 text-purple-400">
            <Network className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold font-mono text-white">
                {t('architecture.modalTitle')}
              </h2>
              <Badge variant="purple">SIH26053</Badge>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Adaptive Variable Resolution 2.5D Lidar Mapping for Dynamic Environment Perception
            </p>
          </div>
        </div>

        {/* SIH Problem Formulation Card */}
        <div className="p-4 rounded-xl bg-cyber-surface border border-cyan-500/20 mb-6">
          <h3 className="text-sm font-semibold font-mono text-cyan-300 uppercase tracking-wide mb-2 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            {t('architecture.sihStatement')}
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Raw 3D LiDAR point clouds stream millions of spatial points per second, generating immense computational bottlenecks and GPU memory latency for autonomous navigation systems (AMRs, ADVs). While standard 2D occupancy grids are lightweight, they discard essential elevation height information required to perceive critical obstacles such as road curbs, potholes, speed bumps, and overhead clearances.
          </p>
          <div className="mt-3 p-3 rounded-lg bg-cyan-950/40 border border-cyan-500/30 text-xs text-cyan-200 font-mono flex items-center gap-2">
            <span className="text-cyan-400 font-bold">Virul-Drishti Solution:</span>
            Foveated biological human-eye inspired mapping: dense 5cm resolution in the safety-critical 0–10m vicinity, smoothly scaling to 50–100cm coarse cells up to 100m, slashing memory by 97.5% while running at &gt;60 FPS.
          </div>
        </div>

        {/* End-to-End Deep Learning Pipeline */}
        <h3 className="text-sm font-semibold font-mono text-slate-200 uppercase tracking-wide mb-3 flex items-center gap-2">
          <Layers className="w-4 h-4 text-cyan-400" />
          {t('architecture.pipelineSteps')}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-6">
          {/* Step 1 */}
          <div className="p-3.5 rounded-xl bg-cyber-card border border-cyber-border hover:border-cyan-500/40 transition-colors">
            <div className="text-xs font-bold font-mono text-cyan-300 mb-1">
              {t('architecture.step1Title')}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t('architecture.step1Desc')}
            </p>
            <div className="mt-2 text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded inline-block">
              Tensor Input: P ∈ ℝ^(N×4) [X, Y, Z, Intensity]
            </div>
          </div>

          {/* Step 2 */}
          <div className="p-3.5 rounded-xl bg-cyber-card border border-cyber-border hover:border-cyan-500/40 transition-colors">
            <div className="text-xs font-bold font-mono text-purple-300 mb-1">
              {t('architecture.step2Title')}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t('architecture.step2Desc')}
            </p>
            <div className="mt-2 text-[10px] font-mono text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded inline-block">
              Backbone: PointNet++ / MinkowskiEngine Sparse 3D CNN
            </div>
          </div>

          {/* Step 3 */}
          <div className="p-3.5 rounded-xl bg-cyber-card border border-cyber-border hover:border-cyan-500/40 transition-colors">
            <div className="text-xs font-bold font-mono text-blue-300 mb-1">
              {t('architecture.step3Title')}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t('architecture.step3Desc')}
            </p>
            <div className="mt-2 text-[10px] font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded inline-block">
              Projection: Dynamic Polar/Cartesian Quadtree Ring Partitioning
            </div>
          </div>

          {/* Step 4 */}
          <div className="p-3.5 rounded-xl bg-cyber-card border border-cyber-border hover:border-cyan-500/40 transition-colors">
            <div className="text-xs font-bold font-mono text-emerald-300 mb-1">
              {t('architecture.step4Title')}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {t('architecture.step4Desc')}
            </p>
            <div className="mt-2 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded inline-block">
              Output Tensor: M ∈ ℝ^(H×W×6) [Z_max, Z_min, Var, Class, Occ, Conf]
            </div>
          </div>
        </div>

        {/* 3 Semantic Layers Summary */}
        <div className="p-4 rounded-xl bg-cyber-dark/80 border border-white/10 mb-6">
          <div className="text-xs font-bold font-mono text-slate-200 uppercase mb-2">
            3-Layer Semantic Elevation Partition
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-500/30">
              <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400" />
                Drivable Terrain
              </div>
              <p className="text-[11px] text-slate-300 mt-1">
                Road surface, drivable corridors, elevation changes (&lt;0.25m).
              </p>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-800/30 border border-slate-500/30">
              <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-300" />
                Static Obstacles
              </div>
              <p className="text-[11px] text-slate-300 mt-1">
                Curbs, concrete medians, walls, poles, guardrails (0.3m–2.5m).
              </p>
            </div>

            <div className="p-2.5 rounded-lg bg-rose-950/30 border border-rose-500/30">
              <div className="text-xs font-bold text-rose-300 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
                Dynamic Objects
              </div>
              <p className="text-[11px] text-slate-300 mt-1">
                Pedestrians, cyclists, vehicles with bounding boxes and velocity vectors.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-xs font-mono transition-colors shadow-lg shadow-cyan-500/20"
          >
            {t('architecture.close')}
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { Database, Zap, Cpu, ArrowDownRight, CheckCircle2 } from 'lucide-react';
import { MemoryBenchmarkStats } from '../../types/lidar';
import { GlassCard } from '../common/GlassCard';
import { Badge } from '../common/Badge';

interface MemoryBenchmarkCardProps {
  stats: MemoryBenchmarkStats;
  foveatedEnabled: boolean;
  onToggleFoveated: () => void;
  t: (key: string) => string;
}

export const MemoryBenchmarkCard: React.FC<MemoryBenchmarkCardProps> = ({
  stats,
  foveatedEnabled,
  onToggleFoveated,
  t,
}) => {
  return (
    <GlassCard
      title={t('memory.title')}
      subtitle={t('memory.subtitle')}
      icon={<Database className="w-4 h-4 text-cyan-400" />}
      badge={
        <Badge variant={foveatedEnabled ? 'green' : 'amber'} pulse={foveatedEnabled}>
          {foveatedEnabled ? `-${stats.memoryReductionPercent}% MEMORY` : 'UNIFORM MODE'}
        </Badge>
      }
    >
      {/* Big KPI callout */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="p-2.5 rounded-lg bg-cyber-dark/80 border border-cyber-border">
          <div className="text-[10px] uppercase font-mono text-slate-400 flex items-center justify-between">
            <span>{t('memory.virulDrishti')}</span>
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          </div>
          <div className="text-xl font-extrabold font-mono text-cyan-300 mt-1 flex items-baseline gap-1">
            {stats.virulDrishtiMemoryMB}
            <span className="text-xs font-normal text-slate-400">MB</span>
          </div>
          <div className="text-[10px] text-emerald-400 font-mono mt-0.5 flex items-center gap-1">
            <ArrowDownRight className="w-3 h-3" />
            {stats.memoryReductionPercent}% footprint saved
          </div>
        </div>

        <div className="p-2.5 rounded-lg bg-cyber-dark/80 border border-cyber-border">
          <div className="text-[10px] uppercase font-mono text-slate-400">
            {t('memory.traditionalVoxel')}
          </div>
          <div className="text-xl font-extrabold font-mono text-slate-300 mt-1 flex items-baseline gap-1">
            {stats.rawPointVoxelMemoryMB}
            <span className="text-xs font-normal text-slate-400">MB</span>
          </div>
          <div className="text-[10px] text-rose-400 font-mono mt-0.5">
            Heavy 3D voxel bottleneck
          </div>
        </div>
      </div>

      {/* Visual Comparative Progress Bars */}
      <div className="space-y-2 mb-3 p-2.5 rounded-lg bg-cyber-dark/60 border border-white/5">
        {/* Traditional 3D Voxel Grid Bar */}
        <div>
          <div className="flex justify-between text-[11px] font-mono mb-1">
            <span className="text-slate-400">Uniform 3D Voxel (5cm, 100m radius)</span>
            <span className="text-rose-400 font-semibold">{stats.rawPointVoxelMemoryMB} MB (100%)</span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-rose-500 to-amber-500 rounded-full w-full" />
          </div>
        </div>

        {/* Virul-Drishti 2.5D Adaptive Grid Bar */}
        <div>
          <div className="flex justify-between text-[11px] font-mono mb-1">
            <span className="text-cyan-300 font-medium">Virul-Drishti 2.5D Variable Grid</span>
            <span className="text-emerald-400 font-bold">
              {stats.virulDrishtiMemoryMB} MB ({(100 - stats.memoryReductionPercent).toFixed(1)}%)
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(0,240,255,0.5)]"
              style={{ width: `${Math.max(4, 100 - stats.memoryReductionPercent)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Latency & Compute Comparison */}
      <div className="grid grid-cols-3 gap-2 text-center mb-3">
        <div className="p-2 rounded bg-cyber-card/40 border border-cyber-border">
          <div className="text-[9px] text-slate-400 font-mono uppercase">{t('telemetry.latency')}</div>
          <div className="text-sm font-bold font-mono text-emerald-400 mt-0.5 flex items-center justify-center gap-1">
            <Zap className="w-3 h-3" />
            {stats.processingLatencyMs} {t('telemetry.ms')}
          </div>
        </div>

        <div className="p-2 rounded bg-cyber-card/40 border border-cyber-border">
          <div className="text-[9px] text-slate-400 font-mono uppercase">3D Voxel Latency</div>
          <div className="text-sm font-bold font-mono text-rose-400 mt-0.5">
            {stats.traditionalLatencyMs} {t('telemetry.ms')}
          </div>
        </div>

        <div className="p-2 rounded bg-cyber-card/40 border border-cyber-border">
          <div className="text-[9px] text-slate-400 font-mono uppercase">{t('telemetry.activeCells')}</div>
          <div className="text-sm font-bold font-mono text-cyan-300 mt-0.5">
            {stats.activeCellsCount}
          </div>
        </div>
      </div>

      {/* Foveated Mode Interactive Toggle */}
      <div className="flex items-center justify-between p-2 rounded-lg bg-cyber-dark/80 border border-cyan-500/20">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan-400" />
          <div className="text-xs font-semibold text-slate-200">
            {t('layers.foveatedToggle')}
          </div>
        </div>

        <button
          onClick={onToggleFoveated}
          className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors focus:outline-none ${
            foveatedEnabled ? 'bg-cyan-500' : 'bg-slate-700'
          }`}
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
              foveatedEnabled ? 'translate-x-5' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      <p className="text-[10px] text-slate-400 font-mono mt-2 leading-tight">
        {t('memory.voxelGridNotice')}
      </p>
    </GlassCard>
  );
};

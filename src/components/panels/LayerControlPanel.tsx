import React from 'react';
import { 
  Layers, 
  Eye, 
  EyeOff, 
  Camera, 
  CloudRain, 
  Sun, 
  CloudFog, 
  Palette, 
  Compass, 
  Move3d,
  Building2,
  ShieldAlert
} from 'lucide-react';
import { SimulationConfig } from '../../types/lidar';
import { GlassCard } from '../common/GlassCard';

interface LayerControlPanelProps {
  config: SimulationConfig;
  onToggleLayer: (layer: keyof SimulationConfig['layers']) => void;
  onSelectCamera: (preset: SimulationConfig['cameraPreset']) => void;
  onSelectWeather: (weather: SimulationConfig['weatherNoise']) => void;
  onSelectColorMode: (mode: SimulationConfig['colorMode']) => void;
  t: (key: string) => string;
}

export const LayerControlPanel: React.FC<LayerControlPanelProps> = ({
  config,
  onToggleLayer,
  onSelectCamera,
  onSelectWeather,
  onSelectColorMode,
  t,
}) => {
  return (
    <GlassCard
      title={t('layers.title')}
      subtitle={t('layers.subtitle')}
      icon={<Layers className="w-4 h-4 text-cyan-400" />}
    >
      {/* 4 Core Environment & Semantic Layers */}
      <div className="space-y-2 mb-4">
        {/* Layer 1: Drivable Terrain */}
        <button
          onClick={() => onToggleLayer('terrain')}
          className={`w-full flex items-center justify-between p-2.5 rounded-lg border transition-all text-left ${
            config.layers.terrain
              ? 'bg-cyan-950/30 border-cyan-500/40 text-white'
              : 'bg-cyber-dark/40 border-slate-800 text-slate-400 opacity-60'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-3.5 h-3.5 rounded bg-cyan-400 border border-cyan-300 shadow-[0_0_8px_rgba(0,240,255,0.6)]" />
            <div>
              <div className="text-xs font-semibold">{t('layers.terrain')}</div>
              <div className="text-[10px] text-slate-400 font-mono">{t('layers.terrainDesc')}</div>
            </div>
          </div>
          {config.layers.terrain ? (
            <Eye className="w-4 h-4 text-cyan-400" />
          ) : (
            <EyeOff className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {/* Layer 2: Static Obstacles & Barriers */}
        <button
          onClick={() => onToggleLayer('staticObstacles')}
          className={`w-full flex items-center justify-between p-2.5 rounded-lg border transition-all text-left ${
            config.layers.staticObstacles
              ? 'bg-slate-800/30 border-slate-400/40 text-white'
              : 'bg-cyber-dark/40 border-slate-800 text-slate-400 opacity-60'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-3.5 h-3.5 rounded bg-slate-300 border border-white shadow-[0_0_8px_rgba(203,213,225,0.5)]" />
            <div>
              <div className="text-xs font-semibold">{t('layers.staticObstacles')}</div>
              <div className="text-[10px] text-slate-400 font-mono">{t('layers.staticDesc')}</div>
            </div>
          </div>
          {config.layers.staticObstacles ? (
            <Eye className="w-4 h-4 text-slate-300" />
          ) : (
            <EyeOff className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {/* Layer 3: Dynamic Objects & Hazards */}
        <button
          onClick={() => onToggleLayer('dynamicObjects')}
          className={`w-full flex items-center justify-between p-2.5 rounded-lg border transition-all text-left ${
            config.layers.dynamicObjects
              ? 'bg-rose-950/30 border-rose-500/40 text-white'
              : 'bg-cyber-dark/40 border-slate-800 text-slate-400 opacity-60'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-3.5 h-3.5 rounded bg-rose-500 border border-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.7)] animate-pulse" />
            <div>
              <div className="text-xs font-semibold">{t('layers.dynamicObjects')}</div>
              <div className="text-[10px] text-slate-400 font-mono">{t('layers.dynamicDesc')}</div>
            </div>
          </div>
          {config.layers.dynamicObjects ? (
            <Eye className="w-4 h-4 text-rose-400" />
          ) : (
            <EyeOff className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {/* Layer 4: 3D City Buildings & Architecture */}
        <button
          onClick={() => onToggleLayer('buildings')}
          className={`w-full flex items-center justify-between p-2.5 rounded-lg border transition-all text-left ${
            config.layers.buildings
              ? 'bg-purple-950/30 border-purple-500/40 text-white'
              : 'bg-cyber-dark/40 border-slate-800 text-slate-400 opacity-60'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-3.5 h-3.5 rounded bg-purple-400 border border-purple-300 shadow-[0_0_8px_rgba(168,85,247,0.6)] flex items-center justify-center">
              <Building2 className="w-2.5 h-2.5 text-black" />
            </div>
            <div>
              <div className="text-xs font-semibold">{t('layers.buildings')}</div>
              <div className="text-[10px] text-slate-400 font-mono">{t('layers.buildingsDesc')}</div>
            </div>
          </div>
          {config.layers.buildings ? (
            <Eye className="w-4 h-4 text-purple-400" />
          ) : (
            <EyeOff className="w-4 h-4 text-slate-500" />
          )}
        </button>
      </div>

      {/* Multi-Zone Defense Rings & Velocity Vectors */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <button
          onClick={() => onToggleLayer('rangeRings')}
          className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-all flex items-center justify-center gap-1.5 ${
            config.layers.rangeRings
              ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold shadow-[0_0_10px_rgba(245,158,11,0.3)]'
              : 'bg-cyber-dark/40 border-slate-800 text-slate-400'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
          {t('layers.rangeRings')}
        </button>

        <button
          onClick={() => onToggleLayer('velocityVectors')}
          className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-all flex items-center justify-center gap-1.5 ${
            config.layers.velocityVectors
              ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300'
              : 'bg-cyber-dark/40 border-slate-800 text-slate-400'
          }`}
        >
          <Move3d className="w-3.5 h-3.5" />
          {t('layers.velocityVectors')}
        </button>
      </div>

      {/* Camera Perspective Switcher */}
      <div className="mb-4">
        <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
          <Camera className="w-3.5 h-3.5 text-cyan-400" />
          {t('camera.title')}
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {(['free', 'birdsEye', 'driver', 'rear'] as const).map((cam) => (
            <button
              key={cam}
              onClick={() => onSelectCamera(cam)}
              className={`px-2 py-1.5 rounded-lg text-xs font-mono transition-all text-center border ${
                config.cameraPreset === cam
                  ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200 font-bold shadow-[0_0_10px_rgba(0,240,255,0.2)]'
                  : 'bg-cyber-dark/60 border-cyber-border text-slate-300 hover:text-white'
              }`}
            >
              {t(`camera.${cam}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Color Mode & Atmospheric Weather */}
      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
        {/* Color Mode */}
        <div>
          <div className="text-[9px] uppercase font-mono text-slate-400 mb-1 flex items-center gap-1">
            <Palette className="w-3 h-3 text-cyan-400" />
            Color Mode
          </div>
          <select
            value={config.colorMode}
            onChange={(e) => onSelectColorMode(e.target.value as any)}
            className="w-full bg-cyber-dark border border-cyber-border rounded px-2 py-1 text-[11px] font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="semantic">Semantic Class</option>
            <option value="elevation">Elevation Height</option>
            <option value="confidence">Confidence Score</option>
          </select>
        </div>

        {/* Weather Noise */}
        <div>
          <div className="text-[9px] uppercase font-mono text-slate-400 mb-1 flex items-center gap-1">
            <CloudRain className="w-3 h-3 text-cyan-400" />
            Atmosphere
          </div>
          <div className="flex bg-cyber-dark rounded border border-cyber-border p-0.5">
            {(['clear', 'rain', 'fog'] as const).map((w) => (
              <button
                key={w}
                onClick={() => onSelectWeather(w)}
                className={`flex-1 py-0.5 text-[10px] uppercase font-mono rounded text-center transition-colors ${
                  config.weatherNoise === w
                    ? 'bg-cyan-500/30 text-cyan-300 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
                title={w}
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      </div>
    </GlassCard>
  );
};

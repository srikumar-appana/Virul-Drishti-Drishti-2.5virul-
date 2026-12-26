import React from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Activity, 
  Cpu, 
  Layers, 
  Radio,
  Gauge,
  Compass,
  Navigation,
  AlertOctagon,
  ShieldAlert,
  Mountain,
  Building2,
  Bomb,
  Sparkles,
  Flame,
  Zap
} from 'lucide-react';
import { EnvironmentMode, Language, SimulationConfig, VehicleKinematics } from '../../types/lidar';
import { LanguageSelector } from '../common/LanguageSelector';
import { Badge } from '../common/Badge';

interface HeaderNavProps {
  kinematics: VehicleKinematics;
  config: SimulationConfig;
  fps: number;
  isAdequateHz: boolean;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  onSelectEnvironmentMode: (mode: EnvironmentMode) => void;
  onTriggerBlast: () => void;
  onTogglePlay: () => void;
  onToggleEmergencyBrake: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onOpenArchitecture: () => void;
  t: (key: string) => string;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  kinematics,
  config,
  fps,
  isAdequateHz,
  language,
  onSelectLanguage,
  onSelectEnvironmentMode,
  onTriggerBlast,
  onTogglePlay,
  onToggleEmergencyBrake,
  onReset,
  onSpeedChange,
  onOpenArchitecture,
  t,
}) => {
  const getPhaseBadge = () => {
    switch (kinematics.threatPhase) {
      case 'bomb_escape':
        return (
          <Badge variant="cyan" pulse={true} dot={true} className="bg-cyan-500/20 text-cyan-300 border-cyan-400">
            <Zap className="w-3.5 h-3.5 mr-0.5 text-cyan-300" />
            BOMB ESCAPE: +52 KM/H SPEED BOOST & SWERVE
          </Badge>
        );
      case 'landmine_halt':
        return (
          <Badge variant="amber" pulse={true} dot={true} className="bg-amber-500/20 text-amber-300 border-amber-400">
            <AlertOctagon className="w-3.5 h-3.5 mr-0.5 text-amber-300" />
            LANDMINE DETECTED: ALL VEHICLES FULL STOP
          </Badge>
        );
      case 'detonating':
        return (
          <Badge variant="red" pulse={true} dot={true} className="bg-red-500/25 text-red-300 border-red-500 animate-bounce">
            <Flame className="w-3.5 h-3.5 mr-0.5 text-yellow-300" />
            💥 DETONATION ACTIVE (SHOCKWAVE EXPANDING)
          </Badge>
        );
      case 'post_blast_resume':
        return (
          <Badge variant="green" dot={true} className="bg-emerald-500/20 text-emerald-300 border-emerald-400">
            🚀 BLAST CLEARED: CONVOY RESUMING PATROL
          </Badge>
        );
      case 'patrol':
      default:
        return (
          <Badge variant="green" dot={true}>
            AUTONOMOUS PATROL (ACTIVE RADAR)
          </Badge>
        );
    }
  };

  return (
    <header className="hud-panel border-b border-cyan-500/20 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 relative z-30">
      {/* Left: Indian Army Branding, Motto & SIH Tag */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          {/* Indian Army Crest / Tri-Color Badge */}
          <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-[#FF9933]/30 via-white/10 to-[#138808]/30 border border-amber-500/50 flex flex-col items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.3)] relative overflow-hidden">
            <div className="text-[13px] leading-none select-none font-bold">🇮🇳</div>
            <div className="text-[7px] font-mono font-extrabold text-amber-300 tracking-tighter uppercase mt-0.5">ARMY</div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-extrabold tracking-wider text-white font-mono flex items-center gap-1.5">
                {t('app.title')}
                <span className="text-amber-400 text-[10px] font-bold border border-amber-500/40 px-1.5 py-0.5 rounded bg-amber-950/40 tracking-wider">
                  {t('app.version')}
                </span>
              </h1>
              <Badge variant="purple" size="sm">
                {t('app.sihCode')}
              </Badge>
              {/* Indian Army Motto Badge */}
              <span className="hidden xl:inline-flex items-center text-[10px] font-mono font-bold text-amber-200/90 bg-amber-950/50 border border-amber-500/40 px-2 py-0.5 rounded">
                सेवा परमो धर्मः | Service Before Self
              </span>
            </div>
            <div className="flex items-center gap-2 text-[10px] text-slate-300 font-mono tracking-tight">
              <span className="text-cyan-300 font-semibold">{t('app.subheading')}</span>
              <span className="text-slate-600 hidden md:inline">•</span>
              <span className="text-emerald-400 hidden md:inline flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                {t('app.jammer')}
              </span>
            </div>
          </div>
        </div>

        {/* Live Unified Autonomous Tactical Status */}
        <div className="hidden lg:flex items-center gap-2 pl-3 border-l border-white/10">
          {getPhaseBadge()}
        </div>
      </div>

      {/* Middle: Vehicle Telemetry Readouts */}
      <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto py-1">
        {/* Speed */}
        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-all ${
          kinematics.threatPhase === 'bomb_escape'
            ? 'bg-cyan-950/60 border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.6)]'
            : config.isEmergencyBrakeActive || kinematics.isBraking
            ? 'bg-red-950/60 border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]'
            : 'bg-cyber-card/60 border-cyber-border'
        }`}>
          <Gauge className={`w-3.5 h-3.5 ${
            kinematics.threatPhase === 'bomb_escape' 
              ? 'text-cyan-300 animate-bounce' 
              : kinematics.isBraking 
              ? 'text-red-400 animate-pulse' 
              : 'text-cyan-400'
          }`} />
          <div className="flex flex-col">
            <span className="text-[9px] text-slate-400 font-mono leading-none">
              {kinematics.threatPhase === 'bomb_escape' ? 'BOOST SPEED' : t('telemetry.speed')}
            </span>
            <span className={`text-xs font-bold font-mono ${
              kinematics.threatPhase === 'bomb_escape'
                ? 'text-cyan-200'
                : kinematics.isBraking 
                ? 'text-red-300' 
                : 'text-cyan-300'
            }`}>
              {kinematics.speedKmh} <span className="text-[10px] font-normal text-slate-400">{t('telemetry.kmh')}</span>
            </span>
          </div>
        </div>

        {/* Heading & Steering */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyber-card/60 border border-cyber-border">
          <Compass className="w-3.5 h-3.5 text-blue-400" />
          <div className="flex flex-col">
            <span className="text-[9px] text-slate-400 font-mono leading-none">
              Steering / Heading
            </span>
            <span className="text-xs font-bold font-mono text-blue-300">
              {kinematics.steeringAngleDeg > 0 ? `+${kinematics.steeringAngleDeg}` : kinematics.steeringAngleDeg}° | {kinematics.headingDeg}°
            </span>
          </div>
        </div>

        {/* Northern Command Border Sector Coordinates */}
        <div className="hidden 2xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyber-card/60 border border-cyber-border">
          <Navigation className="w-3.5 h-3.5 text-amber-400" />
          <div className="flex flex-col">
            <span className="text-[9px] text-slate-400 font-mono leading-none">
              Ladakh Sector (NH-1D)
            </span>
            <span className="text-xs font-bold font-mono text-amber-300">
              {kinematics.latitude.toFixed(4)}°N, {kinematics.longitude.toFixed(4)}°E
            </span>
          </div>
        </div>

        {/* FPS & 20Hz Perception standard */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyber-card/60 border border-cyber-border">
          <Activity className={`w-3.5 h-3.5 ${isAdequateHz ? 'text-emerald-400' : 'text-amber-400'}`} />
          <div className="flex flex-col">
            <span className="text-[9px] text-slate-400 font-mono leading-none">
              {t('telemetry.fps')}
            </span>
            <span className="text-xs font-bold font-mono text-emerald-300 flex items-center gap-1">
              {fps} FPS
              <span className="text-[9px] px-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                &gt;20Hz
              </span>
            </span>
          </div>
        </div>

        {/* Manual Blast Trigger button for testing */}
        <button
          onClick={onTriggerBlast}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-all shadow cursor-pointer ${
            config.isDetonated
              ? 'bg-slate-700 text-slate-300 border border-slate-600'
              : 'bg-gradient-to-r from-amber-600 to-red-600 hover:from-amber-500 hover:to-red-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.6)]'
          }`}
          title="Force 3D Detonation Explosion"
        >
          <Flame className="w-3.5 h-3.5 text-yellow-300" />
          <span>{config.isDetonated ? 'DETONATED' : 'DETONATE BLAST'}</span>
        </button>
      </div>

      {/* Right: Environment Mode, Emergency Brake, Speed, Controls, Language */}
      <div className="flex items-center gap-2">
        {/* Environment Mode Switcher (Urban vs Ghat Road) */}
        <div className="flex items-center bg-cyber-surface rounded-lg p-0.5 border border-cyan-500/30 text-xs font-mono">
          <button
            onClick={() => onSelectEnvironmentMode('urban')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded transition-all font-semibold cursor-pointer ${
              config.environmentMode === 'urban'
                ? 'bg-cyan-500 text-black font-extrabold shadow-[0_0_10px_rgba(0,240,255,0.6)]'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Urban City Mode / నగర రహదారి"
          >
            <Building2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Urban</span>
          </button>
          <button
            onClick={() => onSelectEnvironmentMode('ghat_road')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded transition-all font-semibold cursor-pointer ${
              config.environmentMode === 'ghat_road'
                ? 'bg-amber-500 text-black font-extrabold shadow-[0_0_10px_rgba(245,158,11,0.6)]'
                : 'text-slate-400 hover:text-white'
            }`}
            title="Ghat Road Mountain Mode / కొండ ప్రాంతం"
          >
            <Mountain className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ghat Road</span>
          </button>
        </div>

        {/* PHYSICAL EMERGENCY BRAKE (E-STOP) BUTTON */}
        <button
          onClick={onToggleEmergencyBrake}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-xs font-extrabold tracking-wider uppercase transition-all shadow-lg cursor-pointer ${
            config.isEmergencyBrakeActive
              ? 'bg-red-600 text-white border-2 border-red-300 shadow-[0_0_25px_rgba(239,68,68,0.9)] animate-pulse'
              : 'bg-red-950/80 hover:bg-red-600/90 text-red-300 hover:text-white border border-red-500/70 shadow-[0_0_15px_rgba(239,68,68,0.4)]'
          }`}
          title="Physical Emergency Brake Stop / కార్‌ను వెంటనే ఆపు"
        >
          <AlertOctagon className="w-4 h-4 animate-spin-slow text-white" />
          <span>
            {config.isEmergencyBrakeActive
              ? t('controls.resumeBrake')
              : t('controls.emergencyBrake')}
          </span>
        </button>

        {/* Play/Pause Button */}
        <button
          onClick={onTogglePlay}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-mono text-xs font-semibold border transition-all cursor-pointer ${
            config.isPlaying
              ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20'
              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
          }`}
          title={config.isPlaying ? t('controls.pause') : t('controls.play')}
        >
          {config.isPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('controls.pause')}</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t('controls.play')}</span>
            </>
          )}
        </button>

        {/* Functional Speed Multiplier (0.5x, 1.0x, 2.0x) */}
        <div className="flex items-center bg-cyber-surface rounded-lg p-0.5 border border-cyber-border text-xs font-mono">
          {[0.5, 1.0, 2.0].map((s) => (
            <button
              key={s}
              onClick={() => onSpeedChange(s)}
              className={`px-2 py-1 rounded transition-all font-semibold cursor-pointer ${
                config.simulationSpeed === s
                  ? 'bg-cyan-500 text-black font-extrabold shadow-[0_0_10px_rgba(0,240,255,0.6)]'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

        {/* Reset */}
        <button
          onClick={onReset}
          className="p-1.5 rounded-lg bg-cyber-card/80 border border-cyber-border text-slate-400 hover:text-cyan-400 hover:border-cyan-500/40 transition-all cursor-pointer"
          title={t('controls.reset')}
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        {/* Multi-language selector */}
        <LanguageSelector
          currentLanguage={language}
          onSelectLanguage={onSelectLanguage}
        />
      </div>
    </header>
  );
};

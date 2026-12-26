import React, { useState } from 'react';
import { 
  Maximize2, 
  Minimize2, 
  Layers, 
  Activity, 
  Cpu, 
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  AlertOctagon,
  Bomb,
  Radio,
  Play,
  CornerUpRight,
  ShieldCheck,
  Flame,
  RotateCcw,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { useLidarStream } from '../hooks/useLidarStream';
import { useTranslation } from '../hooks/useTranslation';
import { useFpsMeter } from '../hooks/useFpsMeter';
import { HeaderNav } from '../components/panels/HeaderNav';
import { LidarSceneCanvas } from '../components/3d_layers/LidarSceneCanvas';
import { LayerControlPanel } from '../components/panels/LayerControlPanel';
import { MemoryBenchmarkCard } from '../components/panels/MemoryBenchmarkCard';
import { ObjectDetectionLog } from '../components/panels/ObjectDetectionLog';
import { ArchitectureModal } from '../components/panels/ArchitectureModal';
import { Badge } from '../components/common/Badge';

export const VirulDrishtiDashboard: React.FC = () => {
  const { language, setLanguage, t } = useTranslation();
  const { fps, frameTimeMs, isAdequateHz } = useFpsMeter();
  const {
    config,
    kinematics,
    gridCells,
    obstacles,
    memoryStats,
    togglePlay,
    setSimulationSpeed,
    setEnvironmentMode,
    triggerManualBlast,
    resetExplosion,
    toggleEmergencyBrake,
    toggleLayer,
    toggleFoveated,
    setCameraPreset,
    setWeatherNoise,
    setColorMode,
    resetSimulation,
  } = useLidarStream();

  const [isArchModalOpen, setIsArchModalOpen] = useState(false);
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);

  return (
    <div className="relative w-screen h-screen bg-[#070a12] text-slate-100 flex flex-col overflow-hidden font-sans select-none">
      {/* Top Telemetry & Controls HUD Header */}
      <HeaderNav
        kinematics={kinematics}
        config={config}
        fps={fps}
        isAdequateHz={isAdequateHz}
        language={language}
        onSelectLanguage={setLanguage}
        onSelectEnvironmentMode={setEnvironmentMode}
        onTriggerBlast={triggerManualBlast}
        onTogglePlay={togglePlay}
        onToggleEmergencyBrake={toggleEmergencyBrake}
        onReset={resetSimulation}
        onSpeedChange={setSimulationSpeed}
        onOpenArchitecture={() => setIsArchModalOpen(true)}
        t={t}
      />

      {/* Main 3D Viewport & HUD Overlay Workspace */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        {/* Full-bleed 3D WebGL Canvas Visualizer */}
        <div className="absolute inset-0 z-0">
          <LidarSceneCanvas
            gridCells={gridCells}
            obstacles={obstacles}
            config={config}
            kinematics={kinematics}
          />
        </div>

        {/* Scanline CRT Cyberpunk effect overlay */}
        <div className="absolute inset-0 scanline z-10 pointer-events-none" />

        {/* Floating HUD Side Panels */}
        <div className="absolute inset-0 z-20 pointer-events-none p-3 flex justify-between gap-3 overflow-hidden">
          {/* Left Floating Panel: Layers, Views & Environment Controls */}
          <div className="relative flex pointer-events-auto h-full max-h-[calc(100vh-5.5rem)]">
            <div
              className={`transition-all duration-300 overflow-y-auto flex flex-col gap-3 ${
                leftPanelOpen ? 'w-80 opacity-100 mr-2' : 'w-0 opacity-0 pointer-events-none'
              }`}
            >
              <LayerControlPanel
                config={config}
                onToggleLayer={toggleLayer}
                onSelectCamera={setCameraPreset}
                onSelectWeather={setWeatherNoise}
                onSelectColorMode={setColorMode}
                t={t}
              />
            </div>

            {/* Left Panel Toggle Button */}
            <button
              onClick={() => setLeftPanelOpen(!leftPanelOpen)}
              className="self-start p-2 rounded-xl hud-panel text-cyan-400 hover:text-white hover:border-cyan-400/50 transition-all shadow-lg cursor-pointer"
              title={leftPanelOpen ? 'Collapse Controls' : 'Expand Controls'}
            >
              {leftPanelOpen ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>

          {/* Center Bottom HUD Floating Telemetry & Real-Time Dynamic Tactical Alerts */}
          <div className="self-end pointer-events-auto flex flex-col items-center gap-2 mb-1 max-w-2xl">
            {/* 1. PHASE: BOMB DETECTED -> SPEED BOOST TO 52 KM/H & EVASIVE SWERVE */}
            {kinematics.threatPhase === 'bomb_escape' && (
              <div className="flex items-center gap-3 px-5 py-2.5 rounded-xl bg-cyan-950/95 border-2 border-cyan-400 text-cyan-200 text-xs font-mono font-extrabold shadow-[0_0_30px_rgba(0,240,255,0.8)] animate-pulse">
                <Zap className="w-6 h-6 text-cyan-300 animate-bounce" />
                <div>
                  <div className="text-cyan-300 text-sm font-bold flex items-center gap-1.5">
                    <span>INDIAN ARMY EOD ESCAPE: BOOSTED TO {kinematics.speedKmh} KM/H!</span>
                  </div>
                  <div className="text-[11px] text-slate-300 font-normal">
                    SOP 4B: Autonomous evasive swerve to {kinematics.evasiveLane.toUpperCase()} corridor | Multi-lane ordnance bypass with ZERO clipping
                  </div>
                </div>
              </div>
            )}

            {/* 2. PHASE: HOSTILE BOMB / ORDNANCE DETECTED WITHIN 25M -> CONVOY FULL STOP */}
            {kinematics.threatPhase === 'landmine_halt' && (
              <div className="flex items-center gap-3 px-5 py-2.5 rounded-xl bg-yellow-950/95 border-2 border-yellow-400 text-yellow-100 text-xs font-mono font-bold shadow-[0_0_35px_rgba(250,204,21,0.95)] animate-pulse">
                <AlertOctagon className="w-6 h-6 text-yellow-400 animate-spin" />
                <div>
                  <div className="text-yellow-300 text-sm font-bold flex items-center gap-1.5">
                    <span>INDIAN ARMY EOD: BOMB DETECTED AT 25M! CONVOY FULL STOP!</span>
                  </div>
                  <div className="text-[11px] text-slate-300 font-normal">
                    Yellow Standoff Circle Active | Sapper Remote Detonation Initiated... Convoy Moves Only After Threat Is Blasted!
                  </div>
                </div>
              </div>
            )}

            {/* 3. PHASE: DETONATION SHOCKWAVE ACTIVE */}
            {kinematics.threatPhase === 'detonating' && (
              <div className="flex items-center justify-between gap-4 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-950/95 via-amber-950/95 to-red-950/95 border-2 border-red-500 text-white text-xs font-mono font-extrabold shadow-[0_0_40px_rgba(239,68,68,0.95)] animate-bounce">
                <div className="flex items-center gap-2.5">
                  <Flame className="w-6 h-6 text-yellow-400 animate-spin" />
                  <div>
                    <div className="text-amber-300 text-sm">HIGH-YIELD 3D EXPLOSION SHOCKWAVE IN PROGRESS!</div>
                    <div className="text-[10px] text-slate-300 font-normal">
                      Sapper Blast Standoff: 28.0m | Sapper Convoy Shielded Behind Armored ALSV Hull
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. PHASE: BLAST CLEARED -> ALL VEHICLES AUTO-RESUME MOTION */}
            {kinematics.threatPhase === 'post_blast_resume' && (
              <div className="flex items-center gap-3 px-5 py-2 rounded-xl bg-emerald-950/90 border-2 border-emerald-400 text-emerald-200 text-xs font-mono font-bold shadow-[0_0_25px_rgba(16,185,129,0.7)] animate-pulse">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>
                  THREAT NEUTRALIZED & ROUTE CLEARED: CONVOY AUTOMATICALLY RESUMING BORDER RECON PATROL!
                </span>
              </div>
            )}

            {/* 5. EMERGENCY BRAKE ACTIVE BANNER IF MANUALLY ENGAGED */}
            {config.isEmergencyBrakeActive && (
              <div className="flex items-center justify-between gap-4 px-4 py-2 rounded-xl bg-red-950/95 border-2 border-red-500 text-white text-xs font-mono font-bold shadow-[0_0_30px_rgba(239,68,68,0.9)] animate-pulse">
                <div className="flex items-center gap-2">
                  <AlertOctagon className="w-5 h-5 text-red-400" />
                  <span>{t('telemetry.brakeEngaged')}</span>
                </div>
                <button
                  onClick={toggleEmergencyBrake}
                  className="px-3 py-1 rounded bg-white text-red-700 hover:bg-slate-200 font-extrabold text-xs transition-colors flex items-center gap-1 shadow cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-red-700" />
                  {t('telemetry.releaseBrake')}
                </button>
              </div>
            )}

            {/* Tactical Multi-Zone Defense Indicator Pill */}
            <div className="hud-panel px-4 py-1.5 rounded-full flex items-center gap-2.5 text-xs font-mono border-cyan-500/30">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                <span className="text-red-400 font-semibold">Inner Ring (8m):</span>
                <span className="text-slate-300">AEB Collision</span>
              </div>
              <span className="text-slate-500">|</span>
              <div className="flex items-center gap-1.5">
                <span className="text-cyan-300 font-semibold">Near (10m):</span>
                <span className="text-slate-300">5cm Fovea</span>
              </div>
              <span className="text-slate-500">|</span>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span className="text-amber-400 font-semibold">Outer Ring (100m):</span>
                <span className="text-slate-300">Tactical Recon</span>
              </div>
            </div>
          </div>

          {/* Right Floating Panel: Memory Benchmarks & Detection Feed */}
          <div className="relative flex pointer-events-auto h-full max-h-[calc(100vh-5.5rem)]">
            {/* Right Panel Toggle Button */}
            <button
              onClick={() => setRightPanelOpen(!rightPanelOpen)}
              className="self-start p-2 rounded-xl hud-panel text-cyan-400 hover:text-white hover:border-cyan-400/50 transition-all shadow-lg mr-2 cursor-pointer"
              title={rightPanelOpen ? 'Collapse Metrics' : 'Expand Metrics'}
            >
              {rightPanelOpen ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>

            <div
              className={`transition-all duration-300 overflow-y-auto flex flex-col gap-3 ${
                rightPanelOpen ? 'w-88 sm:w-96 opacity-100' : 'w-0 opacity-0 pointer-events-none'
              }`}
            >
              {/* Memory Optimization Benchmark Chart */}
              <MemoryBenchmarkCard
                stats={memoryStats}
                foveatedEnabled={config.foveatedEnabled}
                onToggleFoveated={toggleFoveated}
                t={t}
              />

              {/* Real-time Object Detection Stream Log with Landmine/IED threats */}
              <ObjectDetectionLog obstacles={obstacles} t={t} />
            </div>
          </div>
        </div>
      </div>

      {/* Deep Learning Architecture & SIH Modal */}
      <ArchitectureModal
        isOpen={isArchModalOpen}
        onClose={() => setIsArchModalOpen(false)}
        t={t}
      />
    </div>
  );
};

import React from 'react';
import { ShieldAlert, Crosshair, AlertTriangle, CheckCircle } from 'lucide-react';
import { ObstacleDetection, RiskLevel } from '../../types/lidar';
import { GlassCard } from '../common/GlassCard';
import { Badge } from '../common/Badge';

interface ObjectDetectionLogProps {
  obstacles: ObstacleDetection[];
  t: (key: string) => string;
}

export const ObjectDetectionLog: React.FC<ObjectDetectionLogProps> = ({
  obstacles,
  t,
}) => {
  // Sort obstacles: highest risk and nearest first
  const sortedObstacles = [...obstacles].sort((a, b) => {
    const riskScore: Record<RiskLevel, number> = { critical: 4, high: 3, medium: 2, low: 1 };
    if (riskScore[b.riskLevel] !== riskScore[a.riskLevel]) {
      return riskScore[b.riskLevel] - riskScore[a.riskLevel];
    }
    return a.distance - b.distance;
  });

  const getRiskBadge = (risk: RiskLevel) => {
    switch (risk) {
      case 'critical':
        return <Badge variant="red" pulse={true}>{t('detectionLog.threats.critical')}</Badge>;
      case 'high':
        return <Badge variant="red">{t('detectionLog.threats.high')}</Badge>;
      case 'medium':
        return <Badge variant="amber">{t('detectionLog.threats.medium')}</Badge>;
      case 'low':
      default:
        return <Badge variant="green">{t('detectionLog.threats.low')}</Badge>;
    }
  };

  return (
    <GlassCard
      title={t('detectionLog.title')}
      subtitle={t('detectionLog.subtitle')}
      icon={<Crosshair className="w-4 h-4 text-cyan-400" />}
      badge={
        <Badge variant="cyan" dot={true}>
          {obstacles.length} {t('detectionLog.liveDetections')}
        </Badge>
      }
    >
      <div className="overflow-hidden">
        {/* Table Header */}
        <div className="grid grid-cols-12 gap-2 pb-2 text-[10px] uppercase font-mono tracking-wider text-slate-400 border-b border-white/10 px-1">
          <div className="col-span-3">{t('detectionLog.id')}</div>
          <div className="col-span-3">{t('detectionLog.class')}</div>
          <div className="col-span-2 text-right">{t('detectionLog.distance')}</div>
          <div className="col-span-2 text-right">{t('detectionLog.velocity')}</div>
          <div className="col-span-2 text-right">{t('detectionLog.threatLevel')}</div>
        </div>

        {/* Streaming Object Rows */}
        <div className="max-h-48 overflow-y-auto space-y-1.5 mt-2 pr-1">
          {sortedObstacles.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-400 font-mono">
              {t('detectionLog.noObstacles')}
            </div>
          ) : (
            sortedObstacles.map((obs) => {
              const speedKmh = (
                Math.sqrt(obs.velocity[0] ** 2 + obs.velocity[1] ** 2) * 3.6
              ).toFixed(0);

              return (
                <div
                  key={obs.id}
                  className={`grid grid-cols-12 gap-2 items-center p-2 rounded-lg text-xs font-mono transition-all ${
                    obs.riskLevel === 'critical'
                      ? 'bg-rose-950/40 border border-rose-500/50 text-rose-200'
                      : obs.riskLevel === 'high'
                      ? 'bg-amber-950/20 border border-amber-500/30 text-amber-200'
                      : 'bg-cyber-dark/60 border border-cyber-border/80 text-slate-300 hover:border-cyan-500/30'
                  }`}
                >
                  {/* ID */}
                  <div className="col-span-3 font-semibold text-cyan-300 flex items-center gap-1.5 truncate">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        obs.semantic === 'dynamic' ? 'bg-rose-400 animate-ping' : 'bg-slate-400'
                      }`}
                    />
                    {obs.id}
                  </div>

                  {/* Class */}
                  <div className="col-span-3 truncate text-slate-200">
                    {t(`detectionLog.classes.${obs.type}`)}
                  </div>

                  {/* Distance */}
                  <div className="col-span-2 text-right font-bold text-white">
                    {obs.distance.toFixed(1)}m
                  </div>

                  {/* Velocity */}
                  <div className="col-span-2 text-right text-slate-400">
                    {obs.semantic === 'dynamic' ? `${speedKmh} km/h` : '0 km/h'}
                  </div>

                  {/* Risk Badge */}
                  <div className="col-span-2 flex justify-end">
                    {getRiskBadge(obs.riskLevel)}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </GlassCard>
  );
};

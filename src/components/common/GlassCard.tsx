import React from 'react';

interface GlassCardProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  badge?: React.ReactNode;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'danger' | 'accent' | 'compact';
  headerAction?: React.ReactNode;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  title,
  subtitle,
  badge,
  icon,
  children,
  className = '',
  variant = 'default',
  headerAction,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'danger':
        return 'hud-panel-danger border-red-500/40';
      case 'accent':
        return 'hud-panel border-cyan-500/40 shadow-[0_0_20px_rgba(0,240,255,0.15)]';
      case 'compact':
        return 'hud-panel p-3';
      default:
        return 'hud-panel';
    }
  };

  return (
    <div
      className={`rounded-xl transition-all duration-300 relative overflow-hidden backdrop-blur-md ${getVariantStyles()} ${
        variant !== 'compact' ? 'p-4' : ''
      } ${className}`}
    >
      {/* Subtle top border accent glow line */}
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent" />

      {/* Card Header if title or icon provided */}
      {(title || icon || badge || headerAction) && (
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/5 gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {icon && (
              <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                {icon}
              </div>
            )}
            <div className="min-w-0">
              {title && (
                <div className="text-sm font-semibold tracking-wide text-slate-100 uppercase flex items-center gap-2 truncate">
                  {title}
                </div>
              )}
              {subtitle && (
                <div className="text-[11px] text-slate-400 font-mono tracking-tight truncate">
                  {subtitle}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {badge}
            {headerAction}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
};

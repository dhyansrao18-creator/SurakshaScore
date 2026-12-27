import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { RiskLevel } from '../engine/analyzer';

interface RiskGaugeProps {
  score: number;
  level: RiskLevel;
  hasInput: boolean;
}

export function RiskGauge({ score, level, hasInput }: RiskGaugeProps) {
  const radius = 78;
  const strokeWidth = 14;
  const circumference = Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const dashOffset = circumference * (1 - clamped / 100);

  const palette = !hasInput
    ? { stroke: '#cbd5e1', text: 'text-slate-500', label: 'Ready to Scan' }
    : level === 'High Risk'
      ? { stroke: '#b91c1c', text: 'text-red-700', label: 'High Risk' }
      : level === 'Medium Risk'
        ? { stroke: '#b45309', text: 'text-amber-700', label: 'Medium Risk' }
        : { stroke: '#047857', text: 'text-emerald-700', label: 'Low Risk' };

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[230px]">
        <svg viewBox="0 0 200 116" className="w-full h-auto overflow-visible" aria-hidden="true">
          {/* Background semicircle track */}
          <path
            d="M 22 98 A 78 78 0 0 1 178 98"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Threshold tick marks at 28 and 60 */}
          <line x1="51" y1="36" x2="43" y2="27" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="124" y1="24" x2="127" y2="12" stroke="#94a3b8" strokeWidth="1.5" />
          {/* Active arc */}
          <path
            d="M 22 98 A 78 78 0 0 1 178 98"
            fill="none"
            stroke={palette.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{
              transition: 'stroke-dashoffset 450ms cubic-bezier(0.16, 1, 0.3, 1), stroke 250ms ease',
            }}
          />
        </svg>
        <div className="absolute inset-x-0 bottom-1 flex flex-col items-center text-center">
          <span className="font-mono text-4xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {hasInput ? clamped : '--'}
          </span>
          <span className="text-xs font-medium text-slate-500">out of 100</span>
        </div>
      </div>

      <div className={`mt-3 flex items-center gap-1.5 text-sm font-semibold ${palette.text}`}>
        {hasInput && level === 'High Risk' && <ShieldAlert className="h-4 w-4 shrink-0" />}
        {hasInput && level === 'Medium Risk' && <AlertTriangle className="h-4 w-4 shrink-0" />}
        {hasInput && level === 'Low Risk' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
        <span>{palette.label}</span>
      </div>

      <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-500 tabular-nums">
        <span>0–27 Low</span>
        <span aria-hidden="true">·</span>
        <span>28–59 Medium</span>
        <span aria-hidden="true">·</span>
        <span>60–100 High</span>
      </div>
    </div>
  );
}

import clsx from 'clsx'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface KpiCardProps {
  label:    string
  value:    string | number
  unit?:    string
  target?:  string
  status?:  'ok' | 'warn' | 'critical'
  trend?:   'up' | 'down' | 'flat'
  icon?:    React.ReactNode
  subtitle?: string
}

export default function KpiCard({ label, value, unit, target, status = 'ok', trend, icon, subtitle }: KpiCardProps) {
  const colors = {
    ok:       'border-emerald-700/40 bg-emerald-900/10',
    warn:     'border-amber-700/40   bg-amber-900/10',
    critical: 'border-red-700/40     bg-red-900/10',
  }
  const valueColors = {
    ok:       'text-emerald-300',
    warn:     'text-amber-300',
    critical: 'text-red-400',
  }
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus

  return (
    <div className={clsx('card border', colors[status])}>
      <div className="flex items-start justify-between mb-3">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
        {icon && <div className="text-slate-600">{icon}</div>}
      </div>
      <div className="flex items-end gap-2">
        <span className={clsx('text-3xl font-bold tabular-nums', valueColors[status])}>{value}</span>
        {unit && <span className="text-sm text-slate-500 mb-1">{unit}</span>}
      </div>
      {subtitle && <p className="text-xs text-slate-600 mt-1">{subtitle}</p>}
      {target && (
        <div className="flex items-center gap-1.5 mt-2">
          {trend && <TrendIcon className={clsx('w-3 h-3', status === 'ok' ? 'text-emerald-400' : 'text-red-400')} />}
          <p className="text-[11px] text-slate-500">Objetivo: {target}</p>
        </div>
      )}
    </div>
  )
}

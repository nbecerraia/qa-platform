import clsx from 'clsx'
import { CheckCircle2, XCircle, AlertTriangle, SkipForward, Clock } from 'lucide-react'

interface BadgeProps { status: string; size?: 'sm' | 'md' }

const cfg: Record<string, { cls: string; icon: React.ElementType; label: string }> = {
  passed:  { cls: 'badge-pass',  icon: CheckCircle2,  label: 'Pasado'   },
  failed:  { cls: 'badge-fail',  icon: XCircle,       label: 'Fallido'  },
  flaky:   { cls: 'badge-flaky', icon: AlertTriangle, label: 'Inestable'},
  skipped: { cls: 'badge-skip',  icon: SkipForward,   label: 'Omitido'  },
  pending: { cls: 'badge-skip',  icon: Clock,         label: 'Pendiente'},
}

export default function StatusBadge({ status, size = 'md' }: BadgeProps) {
  const c = cfg[status] ?? cfg['pending']
  const Icon = c.icon
  return (
    <span className={c.cls}>
      <Icon className={size === 'sm' ? 'w-2.5 h-2.5' : 'w-3 h-3'} />
      {c.label}
    </span>
  )
}

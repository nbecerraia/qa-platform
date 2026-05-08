import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, FolderOpen, PlayCircle, BarChart3,
  Eye, Settings, Zap, Shield
} from 'lucide-react'
import clsx from 'clsx'

const nav = [
  { to: '/',              icon: LayoutDashboard, label: 'Dashboard'      },
  { to: '/projects',      icon: FolderOpen,      label: 'Proyectos'      },
  { to: '/test-runs',     icon: PlayCircle,       label: 'Ejecuciones'    },
  { to: '/kpis',          icon: BarChart3,        label: 'KPIs & ROI'     },
  { to: '/accessibility', icon: Eye,              label: 'Accesibilidad'  },
  { to: '/genai',         icon: Zap,              label: 'GenAI Prompts'  },
]

export default function Sidebar() {
  return (
    <aside className="w-60 shrink-0 bg-slate-900 border-r border-slate-800 flex flex-col">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-tight">QA Dashboard</p>
            <p className="text-[10px] text-slate-500">ISTQB Expert Level</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              isActive
                ? 'bg-blue-600/20 text-blue-300 border border-blue-600/30'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-slate-800">
        <p className="text-[10px] text-slate-600 leading-relaxed">
          Playwright · TypeScript · POM<br />
          ISO/IEC 25010 · WCAG 2.1 AA<br />
          v2025.1.0
        </p>
      </div>
    </aside>
  )
}

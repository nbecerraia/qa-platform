import { useEffect, useState } from 'react'
import { kpisApi, runsApi, a11yApi } from '../api/client'
import { KPISummary, TestRun } from '../types'
import KpiCard from '../components/KpiCard'
import StatusBadge from '../components/StatusBadge'
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import {
  CheckCircle2, TrendingUp, Clock, AlertTriangle,
  DollarSign, Eye, RefreshCw, Activity
} from 'lucide-react'

export default function Dashboard() {
  const [kpi,   setKpi]   = useState<KPISummary | null>(null)
  const [trend, setTrend] = useState<any[]>([])
  const [runs,  setRuns]  = useState<TestRun[]>([])
  const [a11y,  setA11y]  = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      kpisApi.summary(30),
      kpisApi.trend(14),
      runsApi.list(),
      a11yApi.summary(),
    ]).then(([k, t, r, a]) => {
      setKpi(k)
      setTrend(t.trend ?? [])
      setRuns(r.slice(0, 8))
      setA11y(a)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-full">
      <div className="flex items-center gap-3 text-slate-400">
        <RefreshCw className="w-5 h-5 animate-spin" />
        <span className="text-sm">Cargando métricas...</span>
      </div>
    </div>
  )

  const passStatus  = (kpi?.pass_rate ?? 0) >= 95 ? 'ok' : (kpi?.pass_rate ?? 0) >= 85 ? 'warn' : 'critical'
  const flakyStatus = (kpi?.flakiness_ratio ?? 0) <= 2 ? 'ok' : (kpi?.flakiness_ratio ?? 0) <= 5 ? 'warn' : 'critical'
  const roiStatus   = (kpi?.automation_roi ?? 0) >= 300 ? 'ok' : (kpi?.automation_roi ?? 0) >= 100 ? 'warn' : 'critical'

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Panel de Control QA</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Últimos {kpi?.period_days ?? 30} días · {kpi?.total_projects ?? 0} proyectos activos
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Pass Rate"
          value={kpi ? kpi.pass_rate.toFixed(1) : '—'}
          unit="%"
          target="≥ 95 %"
          status={passStatus}
          trend="up"
          icon={<CheckCircle2 className="w-5 h-5" />}
          subtitle={`${kpi?.total_tests_run ?? 0} tests ejecutados`}
        />
        <KpiCard
          label="Flakiness Ratio"
          value={kpi ? kpi.flakiness_ratio.toFixed(1) : '—'}
          unit="%"
          target="< 2 %"
          status={flakyStatus}
          trend="down"
          icon={<AlertTriangle className="w-5 h-5" />}
          subtitle="Tests inestables"
        />
        <KpiCard
          label="Tiempo de Ejecución"
          value={kpi ? kpi.avg_execution_time.toFixed(0) : '—'}
          unit="s"
          target="< 300 s"
          status={(kpi?.avg_execution_time ?? 0) < 300 ? 'ok' : 'warn'}
          icon={<Clock className="w-5 h-5" />}
          subtitle="Suite completa CI"
        />
        <KpiCard
          label="Automation ROI"
          value={kpi ? kpi.automation_roi.toFixed(0) : '—'}
          unit="%"
          target="> 300 %"
          status={roiStatus}
          trend="up"
          icon={<DollarSign className="w-5 h-5" />}
          subtitle="Retorno de inversión"
        />
      </div>

      {/* Secondary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard
          label="Defect Escape Rate"
          value={kpi ? kpi.defect_escape_rate.toFixed(1) : '—'}
          unit="%"
          target="< 5 %"
          status={(kpi?.defect_escape_rate ?? 0) < 5 ? 'ok' : 'warn'}
          icon={<TrendingUp className="w-5 h-5" />}
        />
        <KpiCard
          label="Mean Time to Detect"
          value={kpi ? kpi.mean_time_to_detect.toFixed(1) : '—'}
          unit="hrs"
          target="< 4 hrs"
          status={(kpi?.mean_time_to_detect ?? 0) < 4 ? 'ok' : 'warn'}
          icon={<Activity className="w-5 h-5" />}
        />
        <KpiCard
          label="WCAG AA Compliance"
          value={a11y ? a11y.aa_compliance_pct : '—'}
          unit="%"
          target="100 %"
          status={(a11y?.aa_compliance_pct ?? 0) >= 90 ? 'ok' : 'warn'}
          icon={<Eye className="w-5 h-5" />}
          subtitle={`${a11y?.total_violations ?? 0} violaciones activas`}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pass Rate Trend */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Pass Rate — Tendencia 14 días</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="gPass" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date"     tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={d => d.slice(5)} />
              <YAxis domain={[0, 100]}  tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }} />
              <Area type="monotone" dataKey="pass_rate" stroke="#22c55e" fill="url(#gPass)" strokeWidth={2} name="Pass Rate %" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Flakiness Trend */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Flakiness & Volumen — 14 días</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date"  tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="total"           fill="#3b82f6" name="Total tests" radius={[2,2,0,0]} />
              <Bar dataKey="flakiness_ratio" fill="#f59e0b" name="Flakiness %"  radius={[2,2,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Runs */}
      <div className="card">
        <h3 className="text-sm font-semibold text-slate-300 mb-4">Últimas Ejecuciones</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-slate-800">
                <th className="pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase">Ejecución</th>
                <th className="pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase">Entorno</th>
                <th className="pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase">Navegador</th>
                <th className="pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase">Resultado</th>
                <th className="pb-3 pr-4 text-xs font-semibold text-slate-500 uppercase">Pass %</th>
                <th className="pb-3 text-xs font-semibold text-slate-500 uppercase">Duración</th>
              </tr>
            </thead>
            <tbody>
              {runs.map(run => {
                const pct = run.total_tests > 0 ? Math.round(run.passed_tests / run.total_tests * 100) : 0
                const status = run.failed_tests > 0 ? 'failed' : run.flaky_tests > 0 ? 'flaky' : 'passed'
                return (
                  <tr key={run.id} className="table-row">
                    <td className="py-3 pr-4 text-slate-300 font-medium">{run.name ?? run.id.slice(0,8)}</td>
                    <td className="py-3 pr-4">
                      <span className="px-2 py-0.5 bg-slate-800 rounded text-xs text-slate-400">{run.environment}</span>
                    </td>
                    <td className="py-3 pr-4 text-slate-400 capitalize">{run.browser}</td>
                    <td className="py-3 pr-4"><StatusBadge status={status} size="sm" /></td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-slate-400">{pct}%</span>
                      </div>
                    </td>
                    <td className="py-3 text-slate-500 text-xs">
                      {run.duration_ms ? `${(run.duration_ms / 1000).toFixed(0)}s` : '—'}
                    </td>
                  </tr>
                )
              })}
              {runs.length === 0 && (
                <tr><td colSpan={6} className="py-8 text-center text-slate-600 text-sm">No hay ejecuciones registradas</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

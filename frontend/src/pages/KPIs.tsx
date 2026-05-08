import { useEffect, useState } from 'react'
import { kpisApi } from '../api/client'
import KpiCard from '../components/KpiCard'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts'
import { Calculator, TrendingUp, DollarSign } from 'lucide-react'

export default function KPIs() {
  const [kpi,   setKpi]   = useState<any>(null)
  const [trend, setTrend] = useState<any[]>([])
  const [days,  setDays]  = useState(30)

  useEffect(() => {
    Promise.all([kpisApi.summary(days), kpisApi.trend(14)]).then(([k, t]) => {
      setKpi(k)
      setTrend(t.trend ?? [])
    })
  }, [days])

  // Radar data
  const radarData = kpi ? [
    { metric: 'Pass Rate',    value: Math.min(kpi.pass_rate, 100),         full: 100 },
    { metric: 'Estabilidad',  value: Math.max(100 - kpi.flakiness_ratio * 10, 0), full: 100 },
    { metric: 'Velocidad',    value: Math.min(100 - kpi.avg_execution_time / 10, 100), full: 100 },
    { metric: 'Cobertura',    value: 80, full: 100 },
    { metric: 'Accesibilidad',value: 85, full: 100 },
    { metric: 'ROI',          value: Math.min(kpi.automation_roi / 10, 100), full: 100 },
  ] : []

  // ROI calculation example
  const totalTests = kpi?.total_tests_run ?? 0
  const manualMin  = totalTests * 3
  const autoMin    = kpi?.avg_execution_time ? kpi.avg_execution_time / 60 : 0
  const cycles     = 12
  const saving_h   = ((manualMin - autoMin) * cycles) / 60
  const roi_usd    = saving_h * 35

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">KPIs & ROI</h1>
          <p className="text-sm text-slate-500 mt-0.5">Panel ejecutivo — métricas de negocio</p>
        </div>
        <div className="flex gap-2">
          {[7, 14, 30, 90].map(d => (
            <button key={d} onClick={() => setDays(d)}
              className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${days === d ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}>
              {d}d
            </button>
          ))}
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Pass Rate"          value={kpi?.pass_rate?.toFixed(1) ?? '—'}         unit="%" target="≥ 95 %"  status={(kpi?.pass_rate ?? 0) >= 95 ? 'ok' : 'warn'} />
        <KpiCard label="Flakiness Ratio"    value={kpi?.flakiness_ratio?.toFixed(1) ?? '—'}   unit="%" target="< 2 %"   status={(kpi?.flakiness_ratio ?? 0) <= 2 ? 'ok' : 'warn'} />
        <KpiCard label="Exec Time Promedio" value={kpi?.avg_execution_time?.toFixed(0) ?? '—'} unit="s" target="< 300 s" status={(kpi?.avg_execution_time ?? 0) < 300 ? 'ok' : 'warn'} />
        <KpiCard label="Automation ROI"     value={kpi?.automation_roi?.toFixed(0) ?? '—'}    unit="%" target="> 300 %" status={(kpi?.automation_roi ?? 0) >= 300 ? 'ok' : 'warn'} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Radar chart — Framework Health */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Salud del Framework — Radar</h3>
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#1e293b" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#64748b', fontSize: 11 }} />
              <Radar name="Score" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Pass Rate vs Flakiness trend */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Pass Rate vs Flakiness — Tendencia</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={d => d.slice(5)} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="pass_rate"        stroke="#22c55e" fill="#22c55e" fillOpacity={0.1} strokeWidth={2} name="Pass Rate %" />
              <Area type="monotone" dataKey="flakiness_ratio"  stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} strokeWidth={2} name="Flakiness %" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ROI Breakdown */}
      <div className="card border border-emerald-700/30 bg-emerald-900/5">
        <div className="flex items-center gap-2 mb-4">
          <Calculator className="w-5 h-5 text-emerald-400" />
          <h3 className="text-sm font-semibold text-emerald-300">Cálculo de ROI — Desglose ejecutivo</h3>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          {[
            { label: 'Tests ejecutados',  value: totalTests.toLocaleString(),        unit: 'tests'  },
            { label: 'Tiempo manual',     value: manualMin.toFixed(0),               unit: 'min/ciclo' },
            { label: 'Tiempo automatizado', value: kpi?.avg_execution_time?.toFixed(0) ?? '—', unit: 's' },
            { label: 'Ahorro mensual',    value: saving_h.toFixed(0),               unit: 'horas'  },
          ].map(({ label, value, unit }) => (
            <div key={label} className="bg-slate-800/50 rounded-lg p-3">
              <p className="text-xs text-slate-500">{label}</p>
              <p className="text-lg font-bold text-white mt-1">{value} <span className="text-xs text-slate-500">{unit}</span></p>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 p-4 bg-emerald-900/20 border border-emerald-700/40 rounded-lg">
          <DollarSign className="w-6 h-6 text-emerald-400 shrink-0" />
          <div>
            <p className="text-sm text-slate-400">Ahorro estimado este mes (@ $35/hora)</p>
            <p className="text-2xl font-bold text-emerald-300">${roi_usd.toLocaleString('en', { maximumFractionDigits: 0 })}</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-xs text-slate-500">ROI</p>
            <p className="text-2xl font-bold text-emerald-400">{kpi?.automation_roi?.toFixed(0) ?? 0}%</p>
          </div>
        </div>
        <p className="text-xs text-slate-600 mt-3">
          Fórmula: ((Tiempo_manual - Tiempo_auto) × Ciclos/mes × Costo_hora) / Costo_framework − 1
        </p>
      </div>

      {/* KPI Reference Table */}
      <div className="card">
        <h3 className="text-sm font-semibold text-slate-300 mb-4">Tabla de Referencia KPIs — Guía Maestra 2025</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-left">
                <th className="pb-2 pr-4 text-slate-500 uppercase font-semibold">KPI</th>
                <th className="pb-2 pr-4 text-slate-500 uppercase font-semibold">Fórmula</th>
                <th className="pb-2 pr-4 text-slate-500 uppercase font-semibold">Objetivo</th>
                <th className="pb-2 text-slate-500 uppercase font-semibold">Alerta Crítica</th>
              </tr>
            </thead>
            <tbody className="space-y-1">
              {[
                ['Pass Rate',          '(Tests OK / Total) × 100',                           '≥ 95 %',    '< 85 %'  ],
                ['Flakiness Ratio',    '(Tests inestables / Total) × 100',                   '< 2 %',     '> 5 %'   ],
                ['Avg Execution Time', 'Σ duración / nº tests',                              '< 5 min',   '> 15 min'],
                ['Test Coverage Delta','(Nuevas features / Features auto.) × 100',           '≥ 80 %',    '< 60 %'  ],
                ['Defect Escape Rate', '(Bugs en prod / Bugs totales) × 100',                '< 5 %',     '> 15 %'  ],
                ['Automation ROI',     '(Tiempo manual ahorrado / Costo QA) × 100',          '> 300 %',   '< 100 %' ],
                ['Mean Time to Detect','Tiempo promedio bug → detección',                    '< 4 horas', '> 24 hrs'],
              ].map(([kpiName, formula, target, alert]) => (
                <tr key={kpiName} className="table-row">
                  <td className="py-2.5 pr-4 font-semibold text-slate-300">{kpiName}</td>
                  <td className="py-2.5 pr-4 text-slate-500 font-mono">{formula}</td>
                  <td className="py-2.5 pr-4"><span className="px-2 py-0.5 bg-emerald-900/40 text-emerald-400 rounded border border-emerald-700/40">{target}</span></td>
                  <td className="py-2.5"><span className="px-2 py-0.5 bg-red-900/40 text-red-400 rounded border border-red-700/40">{alert}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

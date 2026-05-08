import { useEffect, useState } from 'react'
import { a11yApi, projectsApi } from '../api/client'
import { AccessibilityReport, Project } from '../types'
import { Eye, CheckCircle2, XCircle, AlertTriangle, Plus } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function Accessibility() {
  const [reports,  setReports]  = useState<AccessibilityReport[]>([])
  const [summary,  setSummary]  = useState<any>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ project_id: '', page_url: '', violations_count: 0, passes_count: 0, wcag_level: 'AA' })

  useEffect(() => {
    Promise.all([a11yApi.list(), a11yApi.summary(), projectsApi.list()]).then(([r, s, p]) => {
      setReports(r)
      setSummary(s)
      setProjects(p)
      setLoading(false)
    })
  }, [])

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!form.project_id || !form.page_url) return
    await a11yApi.create(form)
    setShowForm(false)
    const [r, s] = await Promise.all([a11yApi.list(), a11yApi.summary()])
    setReports(r); setSummary(s)
  }

  const chartData = reports.slice(0, 10).map(r => ({
    page:       r.page_url.split('/').pop() || '/',
    violations: r.violations_count,
    passes:     r.passes_count,
  }))

  const levelBadge = (level: string) => ({
    A:   'bg-blue-900/40 text-blue-300 border-blue-700/40',
    AA:  'bg-purple-900/40 text-purple-300 border-purple-700/40',
    AAA: 'bg-pink-900/40 text-pink-300 border-pink-700/40',
  }[level] ?? 'bg-slate-800 text-slate-400')

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Accesibilidad WCAG 2.1</h1>
          <p className="text-sm text-slate-500 mt-0.5">Monitoreo continuo — axe-core + Playwright</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4" /> Nuevo reporte
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card text-center">
          <p className="text-3xl font-bold text-white">{summary?.total_reports ?? '—'}</p>
          <p className="text-xs text-slate-500 mt-1">Páginas auditadas</p>
        </div>
        <div className="card text-center">
          <p className={`text-3xl font-bold ${(summary?.aa_compliance_pct ?? 0) >= 90 ? 'text-emerald-300' : 'text-amber-300'}`}>
            {summary?.aa_compliance_pct ?? '—'}%
          </p>
          <p className="text-xs text-slate-500 mt-1">Cumplimiento AA</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-red-400">{summary?.total_violations ?? '—'}</p>
          <p className="text-xs text-slate-500 mt-1">Violaciones totales</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-emerald-400">{summary?.total_passes ?? '—'}</p>
          <p className="text-xs text-slate-500 mt-1">Reglas superadas</p>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card border border-purple-700/30 bg-purple-900/10 space-y-4">
          <h3 className="text-sm font-semibold text-purple-300">Registrar reporte de accesibilidad</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <select className="input" value={form.project_id} onChange={e => setForm(f => ({ ...f, project_id: e.target.value }))}>
              <option value="">Proyecto *</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <input className="input" placeholder="URL de página *" value={form.page_url}
              onChange={e => setForm(f => ({ ...f, page_url: e.target.value }))} />
            <input className="input" type="number" placeholder="Violaciones" min={0} value={form.violations_count}
              onChange={e => setForm(f => ({ ...f, violations_count: Number(e.target.value) }))} />
            <input className="input" type="number" placeholder="Aprobadas" min={0} value={form.passes_count}
              onChange={e => setForm(f => ({ ...f, passes_count: Number(e.target.value) }))} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary">Guardar</button>
            <button type="button" className="btn-ghost" onClick={() => setShowForm(false)}>Cancelar</button>
          </div>
        </form>
      )}

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-300 mb-4">Violaciones vs Aprobadas por página</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="page" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8 }} />
              <Bar dataKey="passes"     fill="#22c55e" name="Aprobadas"   radius={[2,2,0,0]} />
              <Bar dataKey="violations" fill="#ef4444" name="Violaciones" radius={[2,2,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Reports table */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-slate-300">Historial de auditorías</h3>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-slate-950/40">
            <tr className="text-left border-b border-slate-800">
              <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Página</th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Nivel</th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Violaciones</th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Aprobadas</th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Compliance</th>
              <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Fecha</th>
            </tr>
          </thead>
          <tbody>
            {reports.map(r => {
              const total = r.violations_count + r.passes_count || 1
              const pct   = Math.round(r.passes_count / total * 100)
              return (
                <tr key={r.id} className="table-row">
                  <td className="px-4 py-3 font-mono text-xs text-slate-300">{r.page_url}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${levelBadge(r.wcag_level)}`}>
                      WCAG {r.wcag_level}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {r.violations_count > 0
                        ? <XCircle className="w-3.5 h-3.5 text-red-400" />
                        : <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                      <span className={r.violations_count > 0 ? 'text-red-400' : 'text-emerald-400'}>
                        {r.violations_count}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-emerald-400">{r.passes_count}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${pct >= 90 ? 'bg-emerald-500' : pct >= 70 ? 'bg-amber-500' : 'bg-red-500'}`}
                          style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-slate-400">{pct}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500 text-xs">
                    {new Date(r.created_at).toLocaleDateString('es', { dateStyle: 'medium' })}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* WCAG Reference */}
      <div className="card">
        <h3 className="text-sm font-semibold text-slate-300 mb-4">Niveles WCAG 2.1 — Referencia</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { level: 'A',   color: 'blue',   title: 'Nivel A — Básico',    desc: 'Barreras básicas de acceso. Obligatorio por ley en muchos países. Automatizable con axe-core.', items: ['Texto alternativo en imágenes', 'Formularios etiquetados', 'Sin contenido parpadeante'] },
            { level: 'AA',  color: 'purple', title: 'Nivel AA — Estándar', desc: 'Estándar de la industria. WCAG 2.1 AA es el mínimo recomendado para aplicaciones empresariales.', items: ['Contraste de color 4.5:1', 'Navegación por teclado', 'Mensajes de error claros'] },
            { level: 'AAA', color: 'pink',   title: 'Nivel AAA — Avanzado', desc: 'Máxima accesibilidad. No siempre alcanzable. Se recomienda para audiencias con necesidades especiales.', items: ['Contraste 7:1', 'Lenguaje de señas', 'Sin límite de tiempo'] },
          ].map(({ level, color, title, desc, items }) => (
            <div key={level} className={`p-4 rounded-lg border bg-${color}-900/10 border-${color}-700/30`}>
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2 py-0.5 rounded text-xs font-bold bg-${color}-600 text-white`}>WCAG {level}</span>
                <h4 className={`text-sm font-semibold text-${color}-300`}>{title}</h4>
              </div>
              <p className="text-xs text-slate-500 mb-3">{desc}</p>
              <ul className="space-y-1">
                {items.map(item => (
                  <li key={item} className="flex items-start gap-1.5 text-xs text-slate-400">
                    <CheckCircle2 className={`w-3 h-3 mt-0.5 text-${color}-400 shrink-0`} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { runsApi, projectsApi } from '../api/client'
import { TestRun, Project } from '../types'
import StatusBadge from '../components/StatusBadge'
import { PlayCircle, Filter, Clock, Cpu, Globe } from 'lucide-react'

function RunProgressBar({ run }: { run: TestRun }) {
  const t = run.total_tests || 1
  const pPct  = (run.passed_tests  / t * 100)
  const fPct  = (run.failed_tests  / t * 100)
  const flPct = (run.flaky_tests   / t * 100)
  const sPct  = (run.skipped_tests / t * 100)
  return (
    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden flex">
      <div className="h-full bg-emerald-500" style={{ width: `${pPct}%` }}  title={`Passed: ${run.passed_tests}`} />
      <div className="h-full bg-red-500"     style={{ width: `${fPct}%` }}  title={`Failed: ${run.failed_tests}`} />
      <div className="h-full bg-amber-500"   style={{ width: `${flPct}%` }} title={`Flaky: ${run.flaky_tests}`} />
      <div className="h-full bg-slate-600"   style={{ width: `${sPct}%` }}  title={`Skipped: ${run.skipped_tests}`} />
    </div>
  )
}

export default function TestRuns() {
  const [runs,     setRuns]     = useState<TestRun[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [filter,   setFilter]   = useState('')
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    Promise.all([runsApi.list(), projectsApi.list()]).then(([r, p]) => {
      setRuns(r)
      setProjects(p)
      setLoading(false)
    })
  }, [])

  const projectMap = Object.fromEntries(projects.map(p => [p.id, p.name]))
  const filtered   = filter ? runs.filter(r => r.project_id === filter) : runs

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Ejecuciones de Tests</h1>
          <p className="text-sm text-slate-500 mt-0.5">{filtered.length} ejecuciones</p>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <select className="bg-slate-800 border border-slate-700 text-sm text-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">Todos los proyectos</option>
            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-600">Cargando ejecuciones...</div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-950/50">
              <tr className="text-left border-b border-slate-800">
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Ejecución</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Proyecto</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Entorno</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Navegador</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Origen</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Resultado</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Progreso</th>
                <th className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase">Duración</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(run => {
                const status = run.failed_tests > 0 ? 'failed' : run.flaky_tests > 0 ? 'flaky' : 'passed'
                return (
                  <tr key={run.id} className="table-row">
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-slate-200 font-medium text-xs">{run.name ?? `Run ${run.id.slice(0,8)}`}</p>
                        <p className="text-slate-600 text-[10px] mt-0.5">{new Date(run.started_at).toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' })}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-xs">{projectMap[run.project_id] ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 bg-slate-800 rounded text-xs text-slate-400 capitalize">{run.environment}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Globe className="w-3 h-3" />
                        <span className="capitalize">{run.browser}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Cpu className="w-3 h-3" />
                        <span className="capitalize">{run.triggered_by}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={status} size="sm" /></td>
                    <td className="px-4 py-3 min-w-[160px]">
                      <RunProgressBar run={run} />
                      <p className="text-[10px] text-slate-600 mt-1">
                        {run.passed_tests}P · {run.failed_tests}F · {run.flaky_tests}Fl · {run.total_tests}T
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="w-3 h-3" />
                        {run.duration_ms ? `${(run.duration_ms / 1000).toFixed(0)}s` : '—'}
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-12 text-center text-slate-600">No hay ejecuciones</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

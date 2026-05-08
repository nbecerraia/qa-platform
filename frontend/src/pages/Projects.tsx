import { useEffect, useState } from 'react'
import { projectsApi, suitesApi } from '../api/client'
import { Project, TestSuite } from '../types'
import { FolderOpen, Plus, Globe, Calendar, ChevronRight, Trash2, Layers } from 'lucide-react'

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([])
  const [suites,   setSuites]   = useState<Record<string, TestSuite[]>>({})
  const [loading,  setLoading]  = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', base_url: '' })

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    const ps = await projectsApi.list()
    setProjects(ps)
    const suiteMap: Record<string, TestSuite[]> = {}
    await Promise.all(ps.map(async (p: Project) => {
      suiteMap[p.id] = await suitesApi.list(p.id)
    }))
    setSuites(suiteMap)
    setLoading(false)
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) return
    await projectsApi.create(form)
    setForm({ name: '', description: '', base_url: '' })
    setShowForm(false)
    load()
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este proyecto?')) return
    await projectsApi.delete(id)
    load()
  }

  const quadrantColors: Record<string, string> = {
    Q1: 'bg-blue-900/40 text-blue-300 border-blue-700/40',
    Q2: 'bg-purple-900/40 text-purple-300 border-purple-700/40',
    Q3: 'bg-amber-900/40 text-amber-300 border-amber-700/40',
    Q4: 'bg-rose-900/40 text-rose-300 border-rose-700/40',
  }

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Proyectos</h1>
          <p className="text-sm text-slate-500 mt-0.5">{projects.length} proyectos activos</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4" /> Nuevo proyecto
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card border border-blue-700/30 bg-blue-900/10 space-y-4">
          <h3 className="text-sm font-semibold text-blue-300">Crear nuevo proyecto</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input className="input" placeholder="Nombre del proyecto *" value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            <input className="input" placeholder="Descripción" value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            <input className="input" placeholder="URL base (https://...)" value={form.base_url}
              onChange={e => setForm(f => ({ ...f, base_url: e.target.value }))} />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="btn-primary">Crear</button>
            <button type="button" className="btn-ghost" onClick={() => setShowForm(false)}>Cancelar</button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-600">Cargando proyectos...</div>
      ) : projects.length === 0 ? (
        <div className="text-center py-16">
          <FolderOpen className="w-12 h-12 text-slate-700 mx-auto mb-3" />
          <p className="text-slate-500">No hay proyectos. Crea el primero.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map(project => {
            const ps = suites[project.id] ?? []
            return (
              <div key={project.id} className="card hover:border-slate-700 transition-colors group">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-600/20 border border-blue-600/30 flex items-center justify-center">
                    <FolderOpen className="w-4 h-4 text-blue-400" />
                  </div>
                  <button onClick={() => handleDelete(project.id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-900/30 rounded text-slate-600 hover:text-red-400 transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <h3 className="font-semibold text-white mb-1">{project.name}</h3>
                {project.description && <p className="text-xs text-slate-500 mb-3 line-clamp-2">{project.description}</p>}
                {project.base_url && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 mb-3">
                    <Globe className="w-3 h-3" />
                    <span className="truncate">{project.base_url}</span>
                  </div>
                )}
                <div className="border-t border-slate-800 pt-3 mt-3">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-2">
                    <Layers className="w-3 h-3" />
                    <span>{ps.length} suites de prueba</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {ps.slice(0, 4).map(s => (
                      <span key={s.id} className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] border ${quadrantColors[s.quadrant ?? ''] ?? 'bg-slate-800 text-slate-400 border-slate-700'}`}>
                        {s.quadrant && `${s.quadrant} · `}{s.technology}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-slate-600 mt-3">
                  <Calendar className="w-3 h-3" />
                  {new Date(project.created_at).toLocaleDateString('es', { year: 'numeric', month: 'short', day: 'numeric' })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

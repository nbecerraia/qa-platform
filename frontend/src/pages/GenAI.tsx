import { useState } from 'react'
import { Zap, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react'

const prompts = [
  {
    id: 1,
    category: 'Page Object',
    title: 'Generar Page Object desde HTML',
    description: 'Transforma un fragmento HTML en una clase TypeScript completa siguiendo POM.',
    template: `## ROL
Eres un Senior Playwright Automation Engineer experto en TypeScript.

## OBJETIVO
Genera una clase TypeScript siguiendo el patrón Page Object Model
para el siguiente fragmento HTML.

## CONTEXTO
- Framework: Playwright 1.45+
- Lenguaje: TypeScript estricto
- Patrón: POM con clase base que ya tiene métodos: navigate(), fillField(),
  waitAndClick(), assertVisible()

## RESTRICCIONES
- Selectores: prioridad getByRole() > getByTestId() > getByLabel() > CSS
- NO usar XPath
- Todos los métodos deben ser async/await
- Incluir JSDoc en métodos públicos
- Extender de BasePage

## HTML
[PEGAR FRAGMENTO HTML AQUÍ]`,
    tags: ['POM', 'TypeScript', 'Selectores'],
    savings: '70 % del tiempo de escritura manual',
  },
  {
    id: 2,
    category: 'Test Cases',
    title: 'Generar specs Playwright desde User Story',
    description: 'Convierte una User Story con criterios de aceptación en specs de Playwright.',
    template: `## ROL
Eres un ISTQB Expert Level QA Engineer especializado en automatización con Playwright.

## OBJETIVO
Genera specs de Playwright TypeScript completos a partir de la siguiente User Story.

## CONTEXTO
- Framework: Playwright 1.45+ con fixtures personalizados
- Patrón: POM + Hybrid API+UI
- Formato de datos: DataGenerator de @faker-js/faker
- Setup de estado: via API cuando sea posible

## RESTRICCIONES
- Cada test debe ser completamente autónomo (setup + teardown)
- Incluir assertions explícitas con expect()
- Usar await para todas las operaciones async
- Máximo 1 assertion lógica por test
- Incluir comentarios SETUP / ACTION / ASSERT

## USER STORY
[PEGAR USER STORY AQUÍ]

## CRITERIOS DE ACEPTACIÓN
[PEGAR CRITERIOS DE ACEPTACIÓN EN GHERKIN AQUÍ]`,
    tags: ['Gherkin', 'Shift-Left', 'E2E'],
    savings: '50 % del tiempo de diseño de tests',
  },
  {
    id: 3,
    category: 'Mantenimiento',
    title: 'Mantenimiento predictivo de selectores',
    description: 'Analiza un diff de UI y propone los cambios necesarios en el Page Object.',
    template: `## TAREA
Analiza el diff de UI y propón los cambios necesarios en el Page Object.

## TEST FALLIDO
Error: [PEGAR MENSAJE DE ERROR AQUÍ]

## DIFF DE HTML (antes → después)
- [ELEMENTO ANTERIOR]
+ [ELEMENTO NUEVO]

## PAGE OBJECT ACTUAL
[PEGAR CÓDIGO DEL PAGE OBJECT AQUÍ]

## OUTPUT REQUERIDO
1. Líneas específicas a modificar (con número de línea)
2. Código corregido con justificación
3. Estrategia de selector más resiliente para evitar roturas futuras
4. Test de regresión adicional recomendado`,
    tags: ['Mantenimiento', 'Selectores', 'Debug'],
    savings: '80 % del tiempo de debug y fix',
  },
  {
    id: 4,
    category: 'Datos de Prueba',
    title: 'Generar dataset sintético desde JSON Schema',
    description: 'Crea datos de prueba realistas y válidos a partir de un JSON Schema.',
    template: `## ROL
Eres un experto en generación de datos sintéticos para pruebas de software.

## OBJETIVO
Genera un dataset de datos de prueba usando @faker-js/faker en TypeScript
a partir del siguiente JSON Schema.

## RESTRICCIONES
- NUNCA uses datos reales (PII, datos de producción)
- Los datos deben ser válidos según el schema
- Incluir casos borde: valores mínimos, máximos, caracteres especiales
- Exportar como función factory con parámetros de override
- Compatible con GDPR/LGPD (no reproducir datos de personas reales)

## JSON SCHEMA
[PEGAR JSON SCHEMA AQUÍ]

## CASOS A INCLUIR
1. Happy path (datos típicos)
2. Valores extremos (min/max)
3. Caracteres especiales y Unicode
4. Campos opcionales vacíos vs presentes`,
    tags: ['Faker', 'Datos Sintéticos', 'GDPR'],
    savings: '90 % del tiempo de creación de datasets',
  },
  {
    id: 5,
    category: 'Análisis',
    title: 'Análisis de flakiness — Root Cause',
    description: 'Diagnostica tests inestables a partir de logs de ejecución.',
    template: `## TAREA
Analiza los logs de ejecución de un test inestable (flaky) y determina el root cause.

## TEST FLAKY
Nombre: [NOMBRE DEL TEST]
Tasa de fallo: [X de Y ejecuciones]

## LOGS DE EJECUCIÓN (3 fallos consecutivos)
--- Fallo 1 ---
[PEGAR LOG AQUÍ]

--- Fallo 2 ---
[PEGAR LOG AQUÍ]

--- Fallo 3 ---
[PEGAR LOG AQUÍ]

## OUTPUT REQUERIDO
1. Root cause identificado (timing, estado de datos, red, concurrencia)
2. Patrón del fallo (consistente / aleatorio / por hora del día)
3. Fix propuesto con código
4. Estrategia de prevención para el equipo
5. KPI impacto: cómo mejora el Flakiness Ratio`,
    tags: ['Flakiness', 'Debug', 'KPI'],
    savings: '60 % del tiempo de investigación',
  },
]

export default function GenAI() {
  const [expanded, setExpanded] = useState<number | null>(null)
  const [copied,   setCopied]   = useState<number | null>(null)

  function handleCopy(id: number, text: string) {
    navigator.clipboard.writeText(text)
    setCopied(id)
    setTimeout(() => setCopied(null), 2000)
  }

  const categoryColor: Record<string, string> = {
    'Page Object':   'bg-blue-900/40 text-blue-300 border-blue-700/40',
    'Test Cases':    'bg-purple-900/40 text-purple-300 border-purple-700/40',
    'Mantenimiento': 'bg-amber-900/40 text-amber-300 border-amber-700/40',
    'Datos de Prueba':'bg-emerald-900/40 text-emerald-300 border-emerald-700/40',
    'Análisis':      'bg-rose-900/40 text-rose-300 border-rose-700/40',
  }

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Zap className="w-6 h-6 text-yellow-400" />
          Prompts GenAI — Biblioteca
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Prompts de alta precisión estructura ROC: Rol + Objetivo + Contexto + Restricciones
        </p>
      </div>

      {/* ROC Framework explanation */}
      <div className="card border border-yellow-700/30 bg-yellow-900/5">
        <h3 className="text-sm font-semibold text-yellow-300 mb-3">Estructura ROC — Prompt Engineering</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'R — Rol',          desc: 'Define el perfil de experto. "Eres un Senior Playwright Engineer..."', color: 'blue' },
            { label: 'O — Objetivo',     desc: 'Tarea específica y medible. "Genera una clase TypeScript..."', color: 'purple' },
            { label: 'C — Contexto',     desc: 'Versiones, patrones, dependencias. "Framework: Playwright 1.45+"', color: 'emerald' },
            { label: 'R — Restricciones',desc: 'Límites y prioridades. "NO usar XPath. Prioridad getByRole()"', color: 'amber' },
          ].map(({ label, desc, color }) => (
            <div key={label} className={`p-3 rounded-lg bg-${color}-900/20 border border-${color}-700/30`}>
              <p className={`text-xs font-bold text-${color}-300 mb-1`}>{label}</p>
              <p className="text-[11px] text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Prompts */}
      <div className="space-y-3">
        {prompts.map(prompt => (
          <div key={prompt.id} className="card hover:border-slate-700 transition-colors">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${categoryColor[prompt.category] ?? ''}`}>
                    {prompt.category}
                  </span>
                  {prompt.tags.map(tag => (
                    <span key={tag} className="px-1.5 py-0.5 bg-slate-800 rounded text-[10px] text-slate-500">{tag}</span>
                  ))}
                </div>
                <h3 className="font-semibold text-white text-sm">{prompt.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{prompt.description}</p>
                <p className="text-xs text-emerald-500 mt-1">⚡ Ahorro estimado: {prompt.savings}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => handleCopy(prompt.id, prompt.template)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs text-slate-300 transition-colors">
                  {copied === prompt.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied === prompt.id ? 'Copiado' : 'Copiar'}
                </button>
                <button onClick={() => setExpanded(expanded === prompt.id ? null : prompt.id)}
                  className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 transition-colors">
                  {expanded === prompt.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {expanded === prompt.id && (
              <div className="mt-4 pt-4 border-t border-slate-800">
                <pre className="text-xs text-slate-400 font-mono bg-slate-950 rounded-lg p-4 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                  {prompt.template}
                </pre>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Best Practices */}
      <div className="card border border-slate-700/50">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">Runbook de IA — Buenas prácticas del equipo</h3>
        <div className="space-y-2">
          {[
            'Code review obligatorio para todo código generado por IA (sin excepciones)',
            'Medir el % de código generado que pasa sin modificación (KPI de precisión)',
            'El criterio de aceptación final siempre lo define un humano ISTQB certificado',
            'GenAI es copiloto, no piloto: automatiza la escritura, no el juicio técnico',
            'Actualizar la biblioteca de prompts trimestralmente con los aprendizajes del equipo',
            'Documentar los prompts que producen resultados subóptimos para mejorarlos',
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-slate-400">
              <span className="text-blue-400 font-bold shrink-0 mt-0.5">{i + 1}.</span>
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

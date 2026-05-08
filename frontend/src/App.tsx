import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard     from './pages/Dashboard'
import Projects      from './pages/Projects'
import TestRuns      from './pages/TestRuns'
import KPIs          from './pages/KPIs'
import Accessibility from './pages/Accessibility'
import GenAI         from './pages/GenAI'

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/"              element={<Dashboard />} />
            <Route path="/projects"      element={<Projects />} />
            <Route path="/test-runs"     element={<TestRuns />} />
            <Route path="/kpis"          element={<KPIs />} />
            <Route path="/accessibility" element={<Accessibility />} />
            <Route path="/genai"         element={<GenAI />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}

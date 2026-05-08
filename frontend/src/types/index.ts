export interface Project {
  id: string
  name: string
  description?: string
  base_url?: string
  is_active: boolean
  created_at: string
}

export interface TestSuite {
  id: string
  project_id: string
  name: string
  description?: string
  quadrant?: string
  technology?: string
  created_at: string
}

export interface TestCase {
  id: string
  suite_id: string
  name: string
  gherkin_text?: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  is_automated: boolean
  created_at: string
}

export interface TestRun {
  id: string
  project_id: string
  name?: string
  environment: string
  browser: string
  triggered_by: string
  started_at: string
  finished_at?: string
  duration_ms?: number
  total_tests: number
  passed_tests: number
  failed_tests: number
  skipped_tests: number
  flaky_tests: number
}

export interface KPISummary {
  pass_rate: number
  flakiness_ratio: number
  avg_execution_time: number
  defect_escape_rate: number
  automation_roi: number
  mean_time_to_detect: number
  total_tests_run: number
  total_projects: number
  period_days: number
}

export interface AccessibilityReport {
  id: string
  project_id: string
  page_url: string
  wcag_level: 'A' | 'AA' | 'AAA'
  violations_count: number
  passes_count: number
  created_at: string
}

export interface GitHubRun {
  id: number
  name: string
  status: 'completed' | 'in_progress' | 'queued'
  conclusion: 'success' | 'failure' | 'cancelled' | 'skipped' | null
  html_url: string
  created_at: string
  updated_at: string
  run_number: number
  head_branch: string
}

export interface LogData {
  tail: string
  fullSizeBytes: number
  runId: number
}

export interface ExplanationResult {
  title: string
  explanation: string
  fixes: string[]
  backend: 'rule-based' | 'ai-stub' | 'ai-powered'
  pattern?: string
  confidence?: 'low' | 'medium' | 'high'
  run?: GitHubRun
}

export interface AppSettings {
  owner: string
  repo: string
  githubToken?: string
  useMockData: boolean
}

export type RunStatus = 'failure' | 'success' | 'in_progress' | 'cancelled' | 'skipped'

import type { GitHubRun, LogData, ExplanationResult, AppSettings } from './types'
import { MOCK_RUNS, MOCK_LOGS } from './mock-data'
import { explainLog } from './log-analyzer'

export const API_BASE_URL = 'https://chats-bot-api.onrender.com'

function getSettings(): AppSettings {
  const stored = localStorage.getItem('chatops-settings')
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch {
      return {
        owner: '',
        repo: '',
        useMockData: true
      }
    }
  }
  return {
    owner: '',
    repo: '',
    useMockData: true
  }
}

export function shouldUseMockData(): boolean {
  const settings = getSettings()
  return settings.useMockData === true
}

export async function fetchRuns(status: string = 'failure', perPage: number = 10): Promise<GitHubRun[]> {
  if (shouldUseMockData()) {
    await new Promise(resolve => setTimeout(resolve, 800))
    return MOCK_RUNS.slice(0, perPage)
  }

  try {
    const response = await fetch(`${API_BASE_URL}/runs?status=${status}&per_page=${perPage}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`)
    }

    const runs = await response.json()
    
    if (Array.isArray(runs)) {
      return runs.map((run: any) => ({
        id: run.id,
        name: run.name,
        html_url: run.html_url,
        status: run.status,
        conclusion: run.conclusion,
        created_at: run.created_at,
        updated_at: run.updated_at || run.created_at,
        run_number: run.run_number || run.id,
        head_branch: run.head_branch
      }))
    }
    
    return []
  } catch (error) {
    console.error('Failed to fetch runs from API:', error)
    throw error
  }
}

export async function fetchRunLogs(runId: number): Promise<LogData> {
  if (shouldUseMockData()) {
    await new Promise(resolve => setTimeout(resolve, 1200))
    const mockLog = MOCK_LOGS[runId]
    if (mockLog) {
      return mockLog
    }
    return {
      tail: `2024-01-15T10:00:00.000Z Sample log data for run ${runId}\n2024-01-15T10:00:01.000Z Error: Process completed with exit code 1.`,
      fullSizeBytes: 2048,
      runId
    }
  }

  try {
    const response = await fetch(`${API_BASE_URL}/runs/${runId}/logs`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`)
    }

    const data = await response.json()
    
    return {
      tail: data.tail || data.log_content || '',
      fullSizeBytes: data.size || data.full_size_bytes || data.fullSizeBytes || 0,
      runId
    }
  } catch (error) {
    console.error('Failed to fetch logs from API:', error)
    throw error
  }
}

export async function explainRunLog(logContent: string, runId?: number): Promise<ExplanationResult> {
  if (shouldUseMockData()) {
    await new Promise(resolve => setTimeout(resolve, 600))
    return explainLog(logContent)
  }

  try {
    // Prefer backend analysis when runId is available
    if (runId !== undefined) {
      const response = await fetch(`${API_BASE_URL}/runs/${runId}/analysis`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }

      const data = await response.json()
      const rawBackend = (data.backend || '').toString()
      const backend: ExplanationResult['backend'] =
        rawBackend === 'rule-based'
          ? 'rule-based'
          : (rawBackend === 'ollama' || rawBackend === 'openai' || rawBackend === 'ai')
            ? 'ai-powered'
            : (rawBackend === 'ai-powered' || rawBackend === 'ai-stub')
              ? rawBackend
              : 'ai-powered'

      return {
        title: data.title || 'Analysis Result',
        explanation: data.explanation || data.analysis || '',
        fixes: data.fixes || data.suggestions || [],
        backend,
        pattern: data.pattern
      }
    }

    // Fallback path (no runId): POST raw logs to /explain
    const response = await fetch(`${API_BASE_URL}/explain`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ rawLog: logContent })
    })

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`)
    }

    const data = await response.json()
    const rawBackend = (data.backend || '').toString()
    const backend: ExplanationResult['backend'] =
      rawBackend === 'rule-based'
        ? 'rule-based'
        : (rawBackend === 'ollama' || rawBackend === 'openai' || rawBackend === 'ai')
          ? 'ai-powered'
          : (rawBackend === 'ai-powered' || rawBackend === 'ai-stub')
            ? rawBackend
            : 'ai-powered'
    
    return {
      title: data.title || 'Analysis Result',
      explanation: data.explanation || data.analysis || '',
      fixes: data.fixes || data.suggestions || [],
      backend,
      pattern: data.pattern
    }
  } catch (error) {
    console.error('Failed to get explanation from API:', error)
    throw error
  }
}

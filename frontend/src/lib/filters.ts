import type { GitHubRun } from './types'

export interface RunFilters {
  workflow: string
  branch: string
  timeRange: '24h' | '7d' | 'All'
  searchQuery: string
}

export function getUniqueWorkflows(runs: GitHubRun[]): string[] {
  const workflows = runs.map(r => r.name)
  return ['All', ...Array.from(new Set(workflows)).sort()]
}

export function getUniqueBranches(runs: GitHubRun[]): string[] {
  const branches = runs.map(r => r.head_branch)
  return ['All', ...Array.from(new Set(branches)).sort()]
}

export function filterRunsByTimeRange(runs: GitHubRun[], timeRange: '24h' | '7d' | 'All'): GitHubRun[] {
  if (timeRange === 'All') return runs
  
  const now = new Date()
  const cutoff = new Date(now)
  
  if (timeRange === '24h') {
    cutoff.setHours(now.getHours() - 24)
  } else if (timeRange === '7d') {
    cutoff.setDate(now.getDate() - 7)
  }
  
  return runs.filter(run => new Date(run.created_at) >= cutoff)
}

export function applyFilters(runs: GitHubRun[], filters: RunFilters): GitHubRun[] {
  let filtered = [...runs]
  
  if (filters.workflow !== 'All') {
    filtered = filtered.filter(r => r.name === filters.workflow)
  }
  
  if (filters.branch !== 'All') {
    filtered = filtered.filter(r => r.head_branch === filters.branch)
  }
  
  filtered = filterRunsByTimeRange(filtered, filters.timeRange)
  
  if (filters.searchQuery) {
    const query = filters.searchQuery.toLowerCase()
    filtered = filtered.filter(r => 
      r.name.toLowerCase().includes(query) ||
      r.head_branch.toLowerCase().includes(query) ||
      r.id.toString().includes(query) ||
      r.run_number.toString().includes(query)
    )
  }
  
  return filtered
}

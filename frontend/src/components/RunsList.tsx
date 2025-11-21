import { useState, useEffect, useMemo } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { StatusBadge } from './StatusBadge'
import { fetchRuns } from '@/lib/api'
import { applyFilters, getUniqueWorkflows, getUniqueBranches } from '@/lib/filters'
import type { GitHubRun } from '@/lib/types'
import type { RunFilters } from '@/lib/filters'
import { toast } from 'sonner'
import { MagnifyingGlass, ArrowSquareOut, GitDiff, Lightbulb } from '@phosphor-icons/react'

interface RunsListProps {
  onSelectRun: (run: GitHubRun) => void
  onCompare?: (runA: GitHubRun, runB: GitHubRun) => void
  onExplain?: (run: GitHubRun) => void
}

export function RunsList({ onSelectRun, onCompare, onExplain }: RunsListProps) {
  const [runs, setRuns] = useState<GitHubRun[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRunIds, setSelectedRunIds] = useState<Set<number>>(new Set())
  const [filters, setFilters] = useState<RunFilters>({
    workflow: 'All',
    branch: 'All',
    timeRange: 'All',
    searchQuery: ''
  })
  const [searchInput, setSearchInput] = useState('')

  useEffect(() => {
    loadRuns()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(prev => ({ ...prev, searchQuery: searchInput }))
    }, 250)

    return () => clearTimeout(timer)
  }, [searchInput])

  const loadRuns = async () => {
    setLoading(true)
    try {
      const data = await fetchRuns('failure', 20)
      setRuns(data)
    } catch (error) {
      toast.error('Failed to load runs')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const workflows = useMemo(() => getUniqueWorkflows(runs), [runs])
  const branches = useMemo(() => getUniqueBranches(runs), [runs])
  const filteredRuns = useMemo(() => applyFilters(runs, filters), [runs, filters])

  const handleRunClick = (run: GitHubRun) => {
    if (selectedRunIds.size > 0) {
      toggleRunSelection(run.id)
    } else {
      onSelectRun(run)
    }
  }

  const toggleRunSelection = (runId: number) => {
    setSelectedRunIds(prev => {
      const newSet = new Set(prev)
      if (newSet.has(runId)) {
        newSet.delete(runId)
      } else {
        if (newSet.size >= 2) {
          toast.error('You can only compare two runs at a time')
          return prev
        }
        newSet.add(runId)
      }
      return newSet
    })
  }

  const handleCompare = () => {
    if (selectedRunIds.size !== 2) return

    const [idA, idB] = Array.from(selectedRunIds)
    const runA = runs.find(r => r.id === idA)
    const runB = runs.find(r => r.id === idB)

    if (runA && runB && onCompare) {
      onCompare(runA, runB)
    }
  }

  const clearSelection = () => {
    setSelectedRunIds(new Set())
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const timeRanges: Array<'24h' | '7d' | 'All'> = ['24h', '7d', 'All']

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4 mb-4">
          <CardTitle>Failed Workflow Runs</CardTitle>
          <Button size="sm" variant="outline" onClick={loadRuns}>
            Refresh
          </Button>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Workflow</label>
              <Select
                value={filters.workflow}
                onValueChange={(value) => setFilters(prev => ({ ...prev, workflow: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {workflows.map(workflow => (
                    <SelectItem key={workflow} value={workflow}>
                      {workflow}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Branch</label>
              <Select
                value={filters.branch}
                onValueChange={(value) => setFilters(prev => ({ ...prev, branch: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {branches.map(branch => (
                    <SelectItem key={branch} value={branch}>
                      {branch}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Time Range</label>
              <div className="flex gap-1 p-1 bg-muted rounded-lg">
                {timeRanges.map(range => (
                  <button
                    key={range}
                    onClick={() => setFilters(prev => ({ ...prev, timeRange: range }))}
                    className={`
                      flex-1 px-3 py-1.5 text-sm font-medium rounded-md transition-colors
                      ${filters.timeRange === range
                        ? 'bg-background text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground'
                      }
                    `}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="relative">
            <MagnifyingGlass size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name, branch, or run number..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {selectedRunIds.size > 0 && (
          <div className="mb-4 p-3 bg-accent/10 border border-accent/30 rounded-lg flex items-center justify-between">
            <span className="text-sm font-medium">
              {selectedRunIds.size} run{selectedRunIds.size > 1 ? 's' : ''} selected
            </span>
            <div className="flex gap-2">
              {selectedRunIds.size === 2 && (
                <Button size="sm" onClick={handleCompare}>
                  <GitDiff size={16} />
                  <span className="ml-2">Compare</span>
                </Button>
              )}
              <Button size="sm" variant="outline" onClick={clearSelection}>
                Clear
              </Button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        ) : filteredRuns.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p className="text-lg font-medium mb-2">No failed runs found</p>
            {(filters.searchQuery || filters.workflow !== 'All' || filters.branch !== 'All' || filters.timeRange !== 'All') ? (
              <p className="text-sm">Try adjusting your filters</p>
            ) : (
              <p className="text-sm">
                No failures in this time range.{' '}
                <a 
                  href="https://github.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  Open GitHub Actions
                </a>
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredRuns.map((run) => {
              const isSelected = selectedRunIds.has(run.id)
              return (
                <div
                  key={run.id}
                  className={`
                    group p-4 rounded-lg border transition-all cursor-pointer
                    ${isSelected
                      ? 'border-accent bg-accent/10 shadow-sm'
                      : 'border-border bg-card hover:bg-accent/5 hover:border-accent/50 hover:shadow-md'
                    }
                  `}
                  onClick={() => handleRunClick(run)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleRunSelection(run.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="mt-1"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold truncate">{run.name}</h3>
                          <StatusBadge status={run.conclusion || 'failure'} />
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-muted-foreground">
                          <div>
                            <span className="text-xs block mb-0.5">Run</span>
                            <span className="font-medium text-foreground">#{run.run_number}</span>
                          </div>
                          <div>
                            <span className="text-xs block mb-0.5">Branch</span>
                            <span className="font-medium text-foreground truncate block">{run.head_branch}</span>
                          </div>
                          <div>
                            <span className="text-xs block mb-0.5">Started</span>
                            <span className="font-medium text-foreground">{formatDate(run.created_at)}</span>
                          </div>
                          <div>
                            <span className="text-xs block mb-0.5">ID</span>
                            <span className="font-medium text-foreground font-mono text-xs">{run.id}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {onExplain && (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={(e) => {
                            e.stopPropagation()
                            onExplain(run)
                          }}
                          className="gap-1"
                        >
                          <Lightbulb size={16} />
                          <span>Explain</span>
                        </Button>
                      )}
                      <a
                        href={run.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="opacity-60 group-hover:opacity-100 transition-opacity"
                      >
                        <Button size="sm" variant="ghost">
                          <ArrowSquareOut size={16} />
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default RunsList

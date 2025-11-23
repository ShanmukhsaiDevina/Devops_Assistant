import { useState, useEffect, forwardRef, useImperativeHandle, useRef } from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusBadge } from './StatusBadge'
import { ExplanationCard } from './ExplanationCard'
import { fetchRuns, fetchRunLogs, explainRunLog } from '@/lib/api'
import type { GitHubRun, ExplanationResult } from '@/lib/types'
import { toast } from 'sonner'
import { ArrowRight, Terminal } from '@phosphor-icons/react'

interface DashboardProps {
  initialExplanation?: ExplanationResult | null
  processingRunId?: number | null
}

export interface DashboardRef {
  focusRunInput: () => void
}

export const Dashboard = forwardRef<DashboardRef, DashboardProps>(({ initialExplanation, processingRunId: externalProcessingRunId }, ref) => {
  const [runs, setRuns] = useState<GitHubRun[]>([])
  const [loading, setLoading] = useState(true)
  const [runIdInput, setRunIdInput] = useState('')
  const [internalProcessingRunId, setInternalProcessingRunId] = useState<number | null>(null)
  const [latestExplanation, setLatestExplanation] = useState<ExplanationResult | null>(initialExplanation || null)
  const runInputRef = useRef<HTMLInputElement>(null)

  const processingRunId = externalProcessingRunId || internalProcessingRunId

  useImperativeHandle(ref, () => ({
    focusRunInput: () => {
      runInputRef.current?.focus()
    }
  }))

  useEffect(() => {
    if (initialExplanation) {
      setLatestExplanation(initialExplanation)
    }
  }, [initialExplanation])

  useEffect(() => {
    loadRuns()
  }, [])

  const loadRuns = async () => {
    setLoading(true)
    try {
      const data = await fetchRuns('failure', 5)
      setRuns(data)
    } catch (error) {
      toast.error('Failed to load runs')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleExplain = async (runId: number) => {
    setInternalProcessingRunId(runId)
    try {
      const run = runs.find(r => r.id === runId)
      const logData = await fetchRunLogs(runId)
      const explanation = await explainRunLog(logData.tail, runId)
      setLatestExplanation({
        ...explanation,
        run: run
      })
      toast.success('Analysis complete!')
    } catch (error) {
      toast.error('Failed to analyze run')
      console.error(error)
    } finally {
      setInternalProcessingRunId(null)
    }
  }

  const handleQuickExplain = async () => {
    const runId = parseInt(runIdInput)
    if (!runId || isNaN(runId)) {
      toast.error('Please enter a valid run ID')
      return
    }
    await handleExplain(runId)
  }

  const formatDate = (date: string) => {
    const d = new Date(date)
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    const hours = Math.floor(diff / (1000 * 60 * 60))
    
    if (hours < 1) {
      const minutes = Math.floor(diff / (1000 * 60))
      return `${minutes}m ago`
    }
    if (hours < 24) {
      return `${hours}h ago`
    }
    const days = Math.floor(hours / 24)
    return `${days}d ago`
  }

  return (
    <div className="space-y-6">

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Terminal size={24} />
              Recent Failures
            </CardTitle>
            <CardDescription>Last 5 failed workflow runs</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : runs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No failed runs found</p>
                <p className="text-sm mt-2">Your builds are healthy! 🎉</p>
              </div>
            ) : (
              <div className="space-y-2">
                {runs.map((run) => (
                  <div
                    key={run.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border bg-card hover:bg-accent/10 transition-all"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-semibold text-sm truncate">{run.name}</p>
                        <StatusBadge status="failure" />
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground/80">
                        <span className="font-medium">#{run.run_number}</span>
                        <span>•</span>
                        <span className="font-mono">{run.head_branch}</span>
                        <span>•</span>
                        <span>{formatDate(run.created_at)}</span>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleExplain(run.id)}
                      disabled={processingRunId === run.id}
                    >
                      {processingRunId === run.id ? 'Analyzing...' : 'Explain'}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
            <CardDescription>Analyze by Run ID</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium">Run ID</label>
                <span className="text-xs text-muted-foreground">Press <kbd className="px-1.5 py-0.5 rounded bg-muted font-mono">/</kbd> to focus</span>
              </div>
              <Input
                ref={runInputRef}
                type="number"
                placeholder="e.g., 7891234567"
                value={runIdInput}
                onChange={(e) => setRunIdInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleQuickExplain()
                  }
                }}
              />
            </div>
            <Button
              className="w-full"
              onClick={handleQuickExplain}
              disabled={processingRunId !== null}
            >
              {processingRunId !== null ? 'Processing...' : 'Fetch & Explain'}
              <ArrowRight size={16} className="ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Latest Analysis</h2>
        {latestExplanation ? (
          <ExplanationCard result={latestExplanation} />
        ) : (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center text-muted-foreground">
              <p className="text-lg font-medium mb-2">No analysis yet</p>
              <p className="text-sm">Pick a failed run and click Explain to see details here.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
})

Dashboard.displayName = 'Dashboard'

export default Dashboard

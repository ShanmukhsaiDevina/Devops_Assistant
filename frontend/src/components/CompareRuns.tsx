import { useState, useEffect, useRef } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CodeBlock } from './CodeBlock'
import { ExplanationCard } from './ExplanationCard'
import { StatusBadge } from './StatusBadge'
import { fetchRunLogs, explainRunLog } from '@/lib/api'
import { diffLines } from '@/lib/diff'
import type { GitHubRun, LogData, ExplanationResult } from '@/lib/types'
import type { DiffLine } from '@/lib/diff'
import { toast } from 'sonner'
import { X, Sparkle, ArrowSquareOut } from '@phosphor-icons/react'

interface CompareRunsProps {
  runA: GitHubRun
  runB: GitHubRun
  onClose: () => void
}

export function CompareRuns({ runA, runB, onClose }: CompareRunsProps) {
  const [logsA, setLogsA] = useState<LogData | null>(null)
  const [logsB, setLogsB] = useState<LogData | null>(null)
  const [explanationA, setExplanationA] = useState<ExplanationResult | null>(null)
  const [explanationB, setExplanationB] = useState<ExplanationResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [explainingA, setExplainingA] = useState(false)
  const [explainingB, setExplainingB] = useState(false)

  const scrollRefA = useRef<HTMLDivElement>(null)
  const scrollRefB = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadLogs()
  }, [runA.id, runB.id])

  const loadLogs = async () => {
    setLoading(true)
    try {
      const [dataA, dataB] = await Promise.all([
        fetchRunLogs(runA.id),
        fetchRunLogs(runB.id)
      ])
      setLogsA(dataA)
      setLogsB(dataB)
    } catch (error) {
      toast.error('Failed to load logs')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleExplainA = async () => {
    if (!logsA) return
    
    setExplainingA(true)
    try {
      const result = await explainRunLog(logsA.tail)
      setExplanationA(result)
      toast.success('Analysis A complete!')
    } catch (error) {
      toast.error('Failed to explain logs A')
      console.error(error)
    } finally {
      setExplainingA(false)
    }
  }

  const handleExplainB = async () => {
    if (!logsB) return
    
    setExplainingB(true)
    try {
      const result = await explainRunLog(logsB.tail)
      setExplanationB(result)
      toast.success('Analysis B complete!')
    } catch (error) {
      toast.error('Failed to explain logs B')
      console.error(error)
    } finally {
      setExplainingB(false)
    }
  }

  const handleSyncScroll = (source: 'A' | 'B') => (e: React.UIEvent<HTMLDivElement>) => {
    const target = source === 'A' ? scrollRefB.current : scrollRefA.current
    const sourceElement = e.currentTarget
    
    if (target && sourceElement) {
      const scrollPercentage = sourceElement.scrollTop / (sourceElement.scrollHeight - sourceElement.clientHeight)
      target.scrollTop = scrollPercentage * (target.scrollHeight - target.clientHeight)
    }
  }

  const getTailLines = (tail: string, maxLines: number = 120) => {
    const lines = tail.split('\n')
    return lines.slice(-maxLines).join('\n')
  }

  const diff = logsA && logsB ? diffLines(logsA.tail, logsB.tail) : []

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-7xl my-8">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <CardTitle className="text-2xl mb-4">Compare Runs</CardTitle>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{runA.name}</h3>
                      <StatusBadge status={runA.conclusion || 'failure'} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Run #{runA.run_number} • {runA.head_branch} • {formatDate(runA.created_at)}
                    </p>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{runB.name}</h3>
                      <StatusBadge status={runB.conclusion || 'failure'} />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Run #{runB.run_number} • {runB.head_branch} • {formatDate(runB.created_at)}
                    </p>
                  </div>
                </div>
              </div>
              <Button size="sm" variant="ghost" onClick={onClose}>
                <X size={20} />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent>
            <Tabs defaultValue="side-by-side" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="side-by-side">Side by Side</TabsTrigger>
                <TabsTrigger value="diff">Diff View</TabsTrigger>
                <TabsTrigger value="explanations">Explanations</TabsTrigger>
              </TabsList>

              <TabsContent value="side-by-side" className="mt-4">
                {loading ? (
                  <Skeleton className="h-96 w-full" />
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold">Run A (Last 120 lines)</h4>
                        <a href={runA.html_url} target="_blank" rel="noopener noreferrer">
                          <Button size="sm" variant="ghost">
                            <ArrowSquareOut size={14} />
                          </Button>
                        </a>
                      </div>
                      <div 
                        ref={scrollRefA} 
                        onScroll={handleSyncScroll('A')}
                        className="overflow-auto"
                      >
                        <CodeBlock 
                          content={logsA ? getTailLines(logsA.tail) : ''} 
                          maxHeight="500px"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-semibold">Run B (Last 120 lines)</h4>
                        <a href={runB.html_url} target="_blank" rel="noopener noreferrer">
                          <Button size="sm" variant="ghost">
                            <ArrowSquareOut size={14} />
                          </Button>
                        </a>
                      </div>
                      <div 
                        ref={scrollRefB}
                        onScroll={handleSyncScroll('B')}
                        className="overflow-auto"
                      >
                        <CodeBlock 
                          content={logsB ? getTailLines(logsB.tail) : ''} 
                          maxHeight="500px"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="diff" className="mt-4">
                {loading ? (
                  <Skeleton className="h-96 w-full" />
                ) : (
                  <div className="border border-border rounded-lg overflow-hidden">
                    <div className="bg-muted px-4 py-2 border-b border-border">
                      <p className="text-sm font-medium">Line-level Diff</p>
                    </div>
                    <div className="max-h-[600px] overflow-auto font-mono text-xs">
                      {diff.map((line, idx) => (
                        <div
                          key={idx}
                          className={`
                            px-4 py-1 whitespace-pre-wrap break-all
                            ${line.type === 'add' ? 'bg-success/10 text-success-foreground' : ''}
                            ${line.type === 'remove' ? 'bg-destructive/10 text-destructive-foreground' : ''}
                          `}
                        >
                          <span className="inline-block w-8 text-muted-foreground select-none">
                            {line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' '}
                          </span>
                          {line.content}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="explanations" className="mt-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold">Run A Analysis</h4>
                      <Button 
                        size="sm" 
                        onClick={handleExplainA} 
                        disabled={explainingA || !logsA}
                      >
                        <Sparkle size={16} weight="fill" />
                        <span className="ml-2">{explainingA ? 'Analyzing...' : 'Explain A'}</span>
                      </Button>
                    </div>
                    {explanationA ? (
                      <ExplanationCard result={explanationA} />
                    ) : (
                      <Card>
                        <CardContent className="py-12 text-center text-muted-foreground">
                          Click "Explain A" to analyze this run
                        </CardContent>
                      </Card>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold">Run B Analysis</h4>
                      <Button 
                        size="sm" 
                        onClick={handleExplainB} 
                        disabled={explainingB || !logsB}
                      >
                        <Sparkle size={16} weight="fill" />
                        <span className="ml-2">{explainingB ? 'Analyzing...' : 'Explain B'}</span>
                      </Button>
                    </div>
                    {explanationB ? (
                      <ExplanationCard result={explanationB} />
                    ) : (
                      <Card>
                        <CardContent className="py-12 text-center text-muted-foreground">
                          Click "Explain B" to analyze this run
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default CompareRuns

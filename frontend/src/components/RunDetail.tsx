import { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { StatusBadge } from './StatusBadge'
import { CodeBlock } from './CodeBlock'
import { ExplanationCard } from './ExplanationCard'
import { UploadPanel } from './UploadPanel'
import { fetchRunLogs, explainRunLog } from '@/lib/api'
import type { GitHubRun, LogData, ExplanationResult } from '@/lib/types'
import { toast } from 'sonner'
import { ArrowSquareOut, Download, Sparkle, X } from '@phosphor-icons/react'

interface RunDetailProps {
  run: GitHubRun
  onClose: () => void
}

export function RunDetail({ run, onClose }: RunDetailProps) {
  const [logData, setLogData] = useState<LogData | null>(null)
  const [uploadedTail, setUploadedTail] = useState<string | null>(null)
  const [explanation, setExplanation] = useState<ExplanationResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [explaining, setExplaining] = useState(false)

  useEffect(() => {
    loadLogs()
  }, [run.id])

  const loadLogs = async () => {
    setLoading(true)
    try {
      const data = await fetchRunLogs(run.id)
      setLogData(data)
    } catch (error) {
      toast.error('Failed to load logs')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const handleExplain = async () => {
    const tailToAnalyze = uploadedTail || logData?.tail
    if (!tailToAnalyze) return
    
    setExplaining(true)
    try {
      const result = uploadedTail 
        ? await explainRunLog(tailToAnalyze)
        : await explainRunLog(tailToAnalyze, run.id)
      setExplanation(result)
      toast.success('Analysis complete!')
    } catch (error) {
      toast.error('Failed to explain logs')
      console.error(error)
    } finally {
      setExplaining(false)
    }
  }

  const handleUpload = (tail: string) => {
    setUploadedTail(tail)
    setExplanation(null)
  }

  const handleResetUpload = () => {
    setUploadedTail(null)
    setExplanation(null)
  }

  const handleDownload = () => {
    const contentToDownload = uploadedTail || logData?.tail
    if (!contentToDownload) return
    
    const blob = new Blob([contentToDownload], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `run-${run.id}-logs.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    toast.success('Logs downloaded')
  }

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const displayTail = uploadedTail || logData?.tail

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-5xl my-8">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <CardTitle className="text-2xl">{run.name}</CardTitle>
                  <StatusBadge status={run.conclusion || 'failure'} />
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>Run #{run.run_number}</span>
                  <span>•</span>
                  <span>{run.head_branch}</span>
                  <span>•</span>
                  <span>{formatDate(run.created_at)}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <a href={run.html_url} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" variant="outline">
                    <ArrowSquareOut size={16} />
                    <span className="ml-2">GitHub</span>
                  </Button>
                </a>
                <Button size="sm" variant="ghost" onClick={onClose}>
                  <X size={20} />
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <Tabs defaultValue="logs" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="logs">Logs</TabsTrigger>
                <TabsTrigger value="upload">Upload</TabsTrigger>
                <TabsTrigger value="explanation" disabled={!explanation}>
                  Explanation
                </TabsTrigger>
                <TabsTrigger value="metadata">Metadata</TabsTrigger>
              </TabsList>

              <TabsContent value="logs" className="space-y-4 mt-4">
                {uploadedTail && (
                  <UploadPanel 
                    onUpload={handleUpload}
                    isActive={true}
                    onReset={handleResetUpload}
                  />
                )}
                {loading ? (
                  <div className="space-y-3">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-64 w-full" />
                  </div>
                ) : displayTail ? (
                  <>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">
                        {uploadedTail 
                          ? 'Showing uploaded logs (last 300 lines)'
                          : `Showing last 300 lines • Full size: ${formatBytes(logData?.fullSizeBytes || 0)}`
                        }
                      </p>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={handleDownload}>
                          <Download size={16} />
                          <span className="ml-2">Download</span>
                        </Button>
                        <Button size="sm" onClick={handleExplain} disabled={explaining}>
                          <Sparkle size={16} weight="fill" />
                          <span className="ml-2">{explaining ? 'Analyzing...' : 'Explain'}</span>
                        </Button>
                      </div>
                    </div>
                    <CodeBlock content={displayTail} maxHeight="500px" />
                  </>
                ) : (
                  <p className="text-center py-8 text-muted-foreground">Failed to load logs</p>
                )}
              </TabsContent>

              <TabsContent value="upload" className="mt-4">
                <UploadPanel 
                  onUpload={handleUpload}
                  isActive={!!uploadedTail}
                  onReset={handleResetUpload}
                />
              </TabsContent>

              <TabsContent value="explanation" className="mt-4">
                {explanation ? (
                  <ExplanationCard result={explanation} />
                ) : (
                  <p className="text-center py-8 text-muted-foreground">
                    Click "Explain" in the Logs tab to analyze this failure
                  </p>
                )}
              </TabsContent>

              <TabsContent value="metadata" className="mt-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-semibold mb-1 text-muted-foreground">Run ID</h4>
                      <code className="text-sm bg-muted px-2 py-1 rounded">{run.id}</code>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold mb-1 text-muted-foreground">Status</h4>
                      <p className="text-sm">{run.status}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold mb-1 text-muted-foreground">Conclusion</h4>
                      <p className="text-sm">{run.conclusion || 'N/A'}</p>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <h4 className="text-sm font-semibold mb-1 text-muted-foreground">Created</h4>
                      <p className="text-sm">{formatDate(run.created_at)}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold mb-1 text-muted-foreground">Updated</h4>
                      <p className="text-sm">{formatDate(run.updated_at)}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold mb-1 text-muted-foreground">GitHub URL</h4>
                      <a
                        href={run.html_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-accent hover:underline break-all"
                      >
                        {run.html_url}
                      </a>
                    </div>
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

export default RunDetail

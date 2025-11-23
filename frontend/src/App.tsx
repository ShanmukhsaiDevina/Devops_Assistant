import { useState, useRef } from 'react'
import { Dashboard, type DashboardRef } from './components/Dashboard'
import { RunsList } from './components/RunsList'
import { RunDetail } from './components/RunDetail'
import { CompareRuns } from './components/CompareRuns'
import { Settings } from './components/Settings'
import { Button } from './components/ui/button'
import { Toaster } from './components/ui/sonner'
import { Tooltip, TooltipContent, TooltipTrigger } from './components/ui/tooltip'
import type { GitHubRun } from './lib/types'
import { ChartBar, ListBullets, Gear, Terminal } from '@phosphor-icons/react'
import { fetchRunLogs, explainRunLog } from './lib/api'
import type { ExplanationResult } from './lib/types'
import { toast } from 'sonner'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'

type View = 'dashboard' | 'runs' | 'settings'

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard')
  const [selectedRun, setSelectedRun] = useState<GitHubRun | null>(null)
  const [compareRuns, setCompareRuns] = useState<{ runA: GitHubRun; runB: GitHubRun } | null>(null)
  const [latestExplanation, setLatestExplanation] = useState<ExplanationResult | null>(null)
  const [processingRunId, setProcessingRunId] = useState<number | null>(null)
  const dashboardRef = useRef<DashboardRef>(null)

  useKeyboardShortcuts({
    onDashboard: () => setCurrentView('dashboard'),
    onRuns: () => setCurrentView('runs'),
    onSettings: () => setCurrentView('settings'),
    onFocusRunInput: () => {
      if (currentView !== 'dashboard') {
        setCurrentView('dashboard')
      }
      setTimeout(() => {
        dashboardRef.current?.focusRunInput()
      }, 100)
    }
  })

  const handleSelectRun = (run: GitHubRun) => {
    setSelectedRun(run)
  }

  const handleCloseDetail = () => {
    setSelectedRun(null)
  }

  const handleCompare = (runA: GitHubRun, runB: GitHubRun) => {
    setCompareRuns({ runA, runB })
  }

  const handleCloseCompare = () => {
    setCompareRuns(null)
  }

  const handleExplain = async (run: GitHubRun) => {
    setProcessingRunId(run.id)
    setCurrentView('dashboard')
    try {
      const logData = await fetchRunLogs(run.id)
      const explanation = await explainRunLog(logData.tail,run.id)
      setLatestExplanation({
        ...explanation,
        run: run
      })
      toast.success('Analysis complete!')
    } catch (error) {
      toast.error('Failed to analyze run')
      console.error(error)
    } finally {
      setProcessingRunId(null)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <Terminal size={24} weight="bold" className="text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold">ChatOps Bot</h1>
                <p className="text-xs text-muted-foreground">DevOps Assistant</p>
              </div>
            </div>

            <nav className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={currentView === 'dashboard' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setCurrentView('dashboard')}
                  >
                    <ChartBar size={18} />
                    <span className="ml-2 hidden sm:inline">Dashboard</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <p>Dashboard <span className="text-muted-foreground text-xs ml-2">g d</span></p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={currentView === 'runs' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setCurrentView('runs')}
                  >
                    <ListBullets size={18} />
                    <span className="ml-2 hidden sm:inline">Runs</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <p>Runs <span className="text-muted-foreground text-xs ml-2">g r</span></p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={currentView === 'settings' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setCurrentView('settings')}
                  >
                    <Gear size={18} />
                    <span className="ml-2 hidden sm:inline">Settings</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <p>Settings <span className="text-muted-foreground text-xs ml-2">g s</span></p>
                </TooltipContent>
              </Tooltip>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {currentView === 'dashboard' && (
          <Dashboard 
            ref={dashboardRef}
            initialExplanation={latestExplanation}
            processingRunId={processingRunId}
          />
        )}
        {currentView === 'runs' && (
          <RunsList 
            onSelectRun={handleSelectRun} 
            onCompare={handleCompare}
            onExplain={handleExplain}
          />
        )}
        {currentView === 'settings' && <Settings />}
      </main>

      {selectedRun && <RunDetail run={selectedRun} onClose={handleCloseDetail} />}
      {compareRuns && <CompareRuns runA={compareRuns.runA} runB={compareRuns.runB} onClose={handleCloseCompare} />}

      <Toaster position="bottom-right" />
    </div>
  )
}

export default App
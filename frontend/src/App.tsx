import { useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { RunsList } from './components/RunsList'
import { RunDetail } from './components/RunDetail'
import { CompareRuns } from './components/CompareRuns'
import { Settings } from './components/Settings'
import { Button } from './components/ui/button'
import { Toaster } from './components/ui/sonner'
import type { GitHubRun } from './lib/types'
import { ChartBar, ListBullets, Gear, Terminal } from '@phosphor-icons/react'

type View = 'dashboard' | 'runs' | 'settings'

function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard')
  const [selectedRun, setSelectedRun] = useState<GitHubRun | null>(null)
  const [compareRuns, setCompareRuns] = useState<{ runA: GitHubRun; runB: GitHubRun } | null>(null)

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
              <Button
                variant={currentView === 'dashboard' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setCurrentView('dashboard')}
              >
                <ChartBar size={18} />
                <span className="ml-2 hidden sm:inline">Dashboard</span>
              </Button>
              <Button
                variant={currentView === 'runs' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setCurrentView('runs')}
              >
                <ListBullets size={18} />
                <span className="ml-2 hidden sm:inline">Runs</span>
              </Button>
              <Button
                variant={currentView === 'settings' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setCurrentView('settings')}
              >
                <Gear size={18} />
                <span className="ml-2 hidden sm:inline">Settings</span>
              </Button>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {currentView === 'dashboard' && <Dashboard />}
        {currentView === 'runs' && <RunsList onSelectRun={handleSelectRun} onCompare={handleCompare} />}
        {currentView === 'settings' && <Settings />}
      </main>

      {selectedRun && <RunDetail run={selectedRun} onClose={handleCloseDetail} />}
      {compareRuns && <CompareRuns runA={compareRuns.runA} runB={compareRuns.runB} onClose={handleCloseCompare} />}

      <Toaster position="top-right" />
    </div>
  )
}

export default App
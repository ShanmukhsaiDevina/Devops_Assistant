import { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import type { AppSettings } from '@/lib/types'
import { API_BASE_URL } from '@/lib/api'
import { toast } from 'sonner'
import { FloppyDisk, CheckCircle, XCircle, CircleNotch } from '@phosphor-icons/react'

export function Settings() {
  const [settings, setSettings] = useState<AppSettings>({
    owner: '',
    repo: '',
    githubToken: '',
    useMockData: true
  })
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem('chatops-settings')
    if (stored) {
      try {
        setSettings(JSON.parse(stored))
      } catch (error) {
        console.error('Failed to load settings:', error)
      }
    }
  }, [])

  const handleSave = () => {
    localStorage.setItem('chatops-settings', JSON.stringify(settings))
    toast.success('Settings saved successfully')
    setTestResult(null)
  }

  const handleTest = async () => {
    setTesting(true)
    setTestResult(null)
    try {
      const response = await fetch(`${API_BASE_URL}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const data = await response.json()
      
      if (data.ok === true) {
        setTestResult({
          success: true,
          message: 'Connected successfully to API'
        })
        toast.success('Test passed')
      } else {
        setTestResult({
          success: false,
          message: 'API returned unexpected response'
        })
        toast.error('Test failed: Unexpected response')
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error'
      setTestResult({
        success: false,
        message: `Unable to reach backend: ${errorMsg}`
      })
      toast.error(`Test failed: ${errorMsg}`)
    } finally {
      setTesting(false)
    }
  }

  const handleFieldChange = (field: keyof AppSettings, value: string | boolean) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value
    }))
    setTestResult(null)
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground">Configure data source and GitHub repository information</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data Source</CardTitle>
          <CardDescription>
            Choose between mock data for demos or live API for real workflow runs
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg border border-border bg-muted/30">
            <div className="space-y-0.5">
              <Label htmlFor="mock-mode">Use Mock Data</Label>
              <p className="text-xs text-muted-foreground">
                When ON: uses sample CI failure data (frontend only, no backend calls). When OFF: uses the backend API to fetch runs and logs from GitHub.
              </p>
            </div>
            <Switch
              id="mock-mode"
              checked={settings.useMockData}
              onCheckedChange={(checked) => handleFieldChange('useMockData', checked)}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>GitHub Configuration</CardTitle>
          <CardDescription>
            Configure your repository and personal access token for backend API access
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="owner">Repository Owner</Label>
              <Input
                id="owner"
                placeholder="e.g., octocat"
                value={settings.owner}
                onChange={(e) => handleFieldChange('owner', e.target.value)}
              />
              <p className="text-xs text-muted-foreground">GitHub username or organization name</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="repo">Repository Name</Label>
              <Input
                id="repo"
                placeholder="e.g., hello-world"
                value={settings.repo}
                onChange={(e) => handleFieldChange('repo', e.target.value)}
              />
              <p className="text-xs text-muted-foreground">The name of your repository</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="token">GitHub Personal Access Token</Label>
            <Input
              id="token"
              type="password"
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              value={settings.githubToken || ''}
              onChange={(e) => handleFieldChange('githubToken', e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Requires <code className="text-xs bg-muted px-1 py-0.5 rounded">repo</code> or <code className="text-xs bg-muted px-1 py-0.5 rounded">actions:read</code> permissions.{' '}
              <a 
                href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                How to create a PAT
              </a>
            </p>
          </div>

          <div className="p-3 bg-muted/50 border border-border rounded-lg">
            <p className="text-xs text-foreground/80">
              These GitHub settings are stored so the backend can call the GitHub API on your behalf. The frontend never talks to GitHub directly.
            </p>
          </div>

          {testResult && (
            <div
              className={`flex items-center gap-3 p-4 rounded-lg border ${
                testResult.success
                  ? 'bg-success/10 border-success/50 text-success-foreground'
                  : 'bg-destructive/10 border-destructive/50 text-destructive-foreground'
              }`}
            >
              {testResult.success ? (
                <CheckCircle size={20} weight="fill" />
              ) : (
                <XCircle size={20} weight="fill" />
              )}
              <p className="text-sm">{testResult.message}</p>
            </div>
          )}

          <div className="flex gap-3">
            <Button onClick={handleSave}>
              <FloppyDisk size={16} />
              <span className="ml-2">Save Settings</span>
            </Button>
            <Button variant="outline" onClick={handleTest} disabled={testing}>
              {testing && <CircleNotch size={16} className="animate-spin" />}
              <span className={testing ? 'ml-2' : ''}>{testing ? 'Testing...' : 'Test Connection'}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Backend Connection</CardTitle>
          <CardDescription>
            Backend API endpoint configuration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Backend URL</Label>
            <div className="p-3 bg-muted/50 border border-border rounded-lg">
              <code className="text-sm font-mono">{API_BASE_URL}</code>
            </div>
            <p className="text-xs text-muted-foreground">
              The backend URL is typically set by deployment (Render/Vercel). GitHub credentials are configured in the section above.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quick Setup Guide</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <h4 className="font-semibold mb-1">1. Data Source</h4>
            <p className="text-muted-foreground">
              Turn on Use Mock Data for demo mode, or turn it off to use your real GitHub data via the backend API.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-1">2. GitHub Configuration</h4>
            <p className="text-muted-foreground">
              Enter your Repository Owner, Repository Name, and a GitHub Personal Access Token with repo or actions:read permissions.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-1">3. Backend Connection</h4>
            <p className="text-muted-foreground">
              Verify the backend URL is correctly configured and test the connection to ensure the API can reach GitHub.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-1">4. Dashboard</h4>
            <p className="text-muted-foreground">
              Go back to the Dashboard to see your latest failing runs and get AI-powered explanations.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default Settings

import { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import type { AppSettings } from '@/lib/types'
import { toast } from 'sonner'
import { FloppyDisk, CheckCircle, XCircle } from '@phosphor-icons/react'

export function Settings() {
  const [settings, setSettings] = useState<AppSettings>({
    owner: '',
    repo: '',
    githubToken: '',
    useMockData: true,
    apiBaseUrl: ''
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
    if (!settings.apiBaseUrl) {
      toast.error('Please enter an API Base URL first')
      return
    }

    localStorage.setItem('chatops-settings', JSON.stringify(settings))
    
    setTesting(true)
    setTestResult(null)
    try {
      const apiUrl = settings.apiBaseUrl.endsWith('/') 
        ? settings.apiBaseUrl.slice(0, -1) 
        : settings.apiBaseUrl
      
      const response = await fetch(`${apiUrl}/health`, {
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
        toast.success('Connected successfully to API')
      } else {
        setTestResult({
          success: false,
          message: 'API returned unexpected response'
        })
        toast.error('Unable to reach FastAPI backend')
      }
    } catch (error) {
      setTestResult({
        success: false,
        message: `Unable to reach FastAPI backend: ${error instanceof Error ? error.message : 'Unknown error'}`
      })
      toast.error('Unable to reach FastAPI backend')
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
        <p className="text-muted-foreground">Configure API connection and app preferences</p>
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
                Enable to use sample data without API calls
              </p>
            </div>
            <Switch
              id="mock-mode"
              checked={settings.useMockData}
              onCheckedChange={(checked) => handleFieldChange('useMockData', checked)}
            />
          </div>

          <div className="p-3 bg-muted/50 border border-border rounded-lg">
            <p className="text-xs text-foreground/80">
              When mock data is disabled, the app will fetch runs and logs from the API Base URL below.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>API Configuration</CardTitle>
          <CardDescription>
            Configure the backend API connection
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="api-base-url">API Base URL</Label>
            <Input
              id="api-base-url"
              placeholder="e.g., http://127.0.0.1:8000"
              value={settings.apiBaseUrl || ''}
              onChange={(e) => handleFieldChange('apiBaseUrl', e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              The base URL of the backend API for this app.
            </p>
            <div className="p-3 bg-muted/50 border border-border rounded-lg">
              <p className="text-xs text-foreground/80">
                <strong>Note:</strong> For local testing, use <code className="bg-background px-1.5 py-0.5 rounded">http://127.0.0.1:8000</code>. 
                For deployed version, use your Render URL.
              </p>
            </div>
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
            <Button variant="outline" onClick={handleTest} disabled={testing || !settings.apiBaseUrl}>
              {testing ? 'Testing...' : 'Test Connection'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>GitHub Configuration (Optional)</CardTitle>
          <CardDescription>
            These fields are for reference only and not used by the app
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
              <p className="text-xs text-muted-foreground">GitHub username or organization</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="repo">Repository Name</Label>
              <Input
                id="repo"
                placeholder="e.g., hello-world"
                value={settings.repo}
                onChange={(e) => handleFieldChange('repo', e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Repository name</p>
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
            <div className="p-3 bg-muted/50 border border-border rounded-lg">
              <p className="text-xs text-foreground/80">
                <strong>Note:</strong> These GitHub fields are stored for reference but not used by the application.
                The backend API handles all GitHub authentication.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quick Setup Guide</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <h4 className="font-semibold mb-1">1. Choose Data Source</h4>
            <p className="text-muted-foreground">
              Enable "Use Mock Data" to work with sample data, or disable it to connect to a live API
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-1">2. Configure API URL</h4>
            <p className="text-muted-foreground">
              Enter the base URL of your backend API (e.g., http://127.0.0.1:8000)
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-1">3. Test Connection</h4>
            <p className="text-muted-foreground">
              Click "Test Connection" to verify the API is reachable
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-1">4. Save Settings</h4>
            <p className="text-muted-foreground">
              Click "Save Settings" to persist your configuration
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

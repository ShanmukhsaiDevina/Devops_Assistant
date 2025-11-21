import { useState, useCallback } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Upload, X } from '@phosphor-icons/react'
import { extractLargestThreeFromZip } from '@/lib/zip-parser'

interface UploadPanelProps {
  onUpload: (tail: string) => void
  isActive: boolean
  onReset: () => void
}

export function UploadPanel({ onUpload, isActive, onReset }: UploadPanelProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [processing, setProcessing] = useState(false)

  const handleDrop = useCallback(async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)

    const files = Array.from(e.dataTransfer.files)
    const zipFile = files.find(f => f.name.endsWith('.zip'))

    if (!zipFile) {
      toast.error('Please upload a .zip file')
      return
    }

    await processZipFile(zipFile)
  }, [])

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.name.endsWith('.zip')) {
      toast.error('Please upload a .zip file')
      return
    }

    await processZipFile(file)
  }, [])

  const processZipFile = async (file: File) => {
    setProcessing(true)
    try {
      const result = await extractLargestThreeFromZip(file)
      onUpload(result.tail300)
      toast.success('Logs extracted successfully')
    } catch (error) {
      console.error('Failed to process zip file:', error)
      toast.error('Failed to process zip file')
    } finally {
      setProcessing(false)
    }
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  if (isActive) {
    return (
      <Card className="border-accent/50 bg-accent/5">
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-accent/20 text-accent-foreground border-accent">
                <Upload size={14} className="mr-1" />
                Using uploaded logs
              </Badge>
              <span className="text-sm text-muted-foreground">
                Analyzing from uploaded logs.zip
              </span>
            </div>
            <Button size="sm" variant="outline" onClick={onReset}>
              <X size={16} />
              <span className="ml-2">Reset to live run</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Upload Logs</CardTitle>
      </CardHeader>
      <CardContent>
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          className={`
            border-2 border-dashed rounded-lg p-8 text-center transition-colors
            ${isDragging ? 'border-accent bg-accent/10' : 'border-border hover:border-accent/50'}
          `}
        >
          <Upload 
            size={48} 
            className={`mx-auto mb-4 ${isDragging ? 'text-accent' : 'text-muted-foreground'}`}
          />
          <h3 className="text-sm font-semibold mb-2">Drop logs.zip here</h3>
          <p className="text-xs text-muted-foreground mb-4">
            Upload GitHub Actions logs archive to analyze offline
          </p>
          <label>
            <input
              type="file"
              accept=".zip"
              onChange={handleFileSelect}
              className="hidden"
              disabled={processing}
            />
            <Button size="sm" variant="outline" disabled={processing} asChild>
              <span>{processing ? 'Processing...' : 'Select File'}</span>
            </Button>
          </label>
        </div>
      </CardContent>
    </Card>
  )
}

export default UploadPanel

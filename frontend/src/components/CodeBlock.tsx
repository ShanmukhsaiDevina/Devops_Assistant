import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Copy, Check } from '@phosphor-icons/react'
import { toast } from 'sonner'

interface CodeBlockProps {
  content: string
  maxHeight?: string
  showLineNumbers?: boolean
}

export function CodeBlock({ content, maxHeight = '400px', showLineNumbers = false }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      toast.success('Copied to clipboard')
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      toast.error('Failed to copy')
    }
  }

  const lines = content.split('\n')

  return (
    <div className="relative rounded-lg border border-border bg-card overflow-hidden">
      <div className="absolute top-2 right-2 z-10">
        <Button
          size="sm"
          variant="secondary"
          onClick={handleCopy}
          className="h-8 px-2"
        >
          {copied ? (
            <>
              <Check size={16} weight="bold" />
              <span className="ml-1 text-xs">Copied</span>
            </>
          ) : (
            <>
              <Copy size={16} />
              <span className="ml-1 text-xs">Copy</span>
            </>
          )}
        </Button>
      </div>
      
      <ScrollArea style={{ maxHeight }} className="w-full">
        <pre className="p-4 pt-12 text-xs font-mono leading-relaxed">
          {showLineNumbers ? (
            <code>
              {lines.map((line, i) => (
                <div key={i} className="flex">
                  <span className="text-muted-foreground select-none mr-4 text-right" style={{ minWidth: '3ch' }}>
                    {i + 1}
                  </span>
                  <span>{line}</span>
                </div>
              ))}
            </code>
          ) : (
            <code>{content}</code>
          )}
        </pre>
      </ScrollArea>
    </div>
  )
}

export default CodeBlock

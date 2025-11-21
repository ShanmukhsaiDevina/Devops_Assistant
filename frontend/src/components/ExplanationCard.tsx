import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BackendBadge } from './BackendBadge'
import { ConfidenceBadge } from './ConfidenceBadge'
import { CopyCommandButton } from './CopyCommandButton'
import type { ExplanationResult } from '@/lib/types'
import { isGenericTitle, isAIBackend } from '@/lib/detection'
import { isCommandLike } from '@/lib/clipboard'
import { ArrowSquareOut } from '@phosphor-icons/react'

interface ExplanationCardProps {
  result: ExplanationResult
}

export function ExplanationCard({ result }: ExplanationCardProps) {
  const isAI = isAIBackend(result.backend)
  const confidence = result.confidence || (isGenericTitle(result.title) ? 'low' : undefined)
  const showConfidenceBadge = isAI && !!confidence
  
  return (
    <Card className="border-accent/50">
      <CardHeader className="space-y-3">
        {result.run && (
          <div className="flex items-center justify-between gap-4 text-xs text-muted-foreground border-b border-border pb-3">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-medium">Run #{result.run.run_number}</span>
              <span>•</span>
              <span className="truncate">{result.run.name}</span>
              <span>•</span>
              <span className="font-mono">{result.run.head_branch}</span>
            </div>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 gap-1 text-xs"
              asChild
            >
              <a
                href={result.run.html_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                View in GitHub
                <ArrowSquareOut size={14} />
              </a>
            </Button>
          </div>
        )}
        
        <div className="flex items-start justify-between gap-4">
          <CardTitle className="text-xl">{result.title}</CardTitle>
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
          <BackendBadge backend={result.backend} />
          {showConfidenceBadge && <ConfidenceBadge show={true} confidence={confidence} />}
          {result.pattern && result.backend === 'rule-based' && (
            <span className="text-xs text-muted-foreground">
              Detected pattern: <code className="bg-muted px-1.5 py-0.5 rounded text-foreground">{result.pattern}</code>
            </span>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div>
          <h4 className="text-sm font-semibold mb-2 text-muted-foreground">Explanation</h4>
          <p className="text-sm leading-relaxed">{result.explanation}</p>
        </div>
        
        {result.fixes && result.fixes.length > 0 && (
          <div>
            <h4 className="text-sm font-semibold mb-2 text-muted-foreground">Suggested Fixes</h4>
            <ol className="space-y-2 list-decimal list-inside">
              {result.fixes.map((fix, index) => {
                const hasCommand = isCommandLike(fix)
                return (
                  <li key={index} className="text-sm">
                    <span className="ml-1">{fix}</span>
                    {hasCommand && (
                      <span className="ml-2 inline-block">
                        <CopyCommandButton command={fix} />
                      </span>
                    )}
                  </li>
                )
              })}
            </ol>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default ExplanationCard

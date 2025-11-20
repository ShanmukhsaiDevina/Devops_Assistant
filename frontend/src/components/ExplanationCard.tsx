import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { BackendBadge } from './BackendBadge'
import { ConfidenceBadge } from './ConfidenceBadge'
import { CopyCommandButton } from './CopyCommandButton'
import type { ExplanationResult } from '@/lib/types'
import { isGenericTitle, isAIBackend } from '@/lib/detection'
import { isCommandLike } from '@/lib/clipboard'

interface ExplanationCardProps {
  result: ExplanationResult
}

export function ExplanationCard({ result }: ExplanationCardProps) {
  const showConfidenceBadge = isAIBackend(result.backend) && isGenericTitle(result.title)
  
  return (
    <Card className="border-accent/50">
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <CardTitle className="text-xl">{result.title}</CardTitle>
          <div className="flex items-center gap-2">
            <BackendBadge backend={result.backend} />
            <ConfidenceBadge show={showConfidenceBadge} />
          </div>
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
            <ul className="space-y-2">
              {result.fixes.map((fix, index) => {
                const hasCommand = isCommandLike(fix)
                return (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <span className="text-accent mt-0.5 font-bold">•</span>
                    <span className="flex-1">{fix}</span>
                    {hasCommand && <CopyCommandButton command={fix} />}
                  </li>
                )
              })}
            </ul>
          </div>
        )}

        {result.pattern && (
          <div className="pt-2 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Detected pattern: <code className="bg-muted px-1.5 py-0.5 rounded text-foreground">{result.pattern}</code>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

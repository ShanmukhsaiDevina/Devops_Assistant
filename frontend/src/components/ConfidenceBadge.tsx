import { Badge } from '@/components/ui/badge'
import { Warning } from '@phosphor-icons/react'

interface ConfidenceBadgeProps {
  show: boolean
}

export function ConfidenceBadge({ show }: ConfidenceBadgeProps) {
  if (!show) return null
  
  return (
    <Badge variant="outline" className="bg-muted text-muted-foreground border-muted-foreground/30">
      <Warning size={14} weight="fill" className="mr-1" />
      Low Confidence
    </Badge>
  )
}

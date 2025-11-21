import { Badge } from '@/components/ui/badge'
import { Warning, CheckCircle, Lightbulb } from '@phosphor-icons/react'

interface ConfidenceBadgeProps {
  show: boolean
  confidence?: 'low' | 'medium' | 'high'
}

export function ConfidenceBadge({ show, confidence = 'low' }: ConfidenceBadgeProps) {
  if (!show) return null
  
  const config = {
    low: {
      icon: Warning,
      label: 'Low Confidence',
      className: 'bg-muted text-muted-foreground border-muted-foreground/30'
    },
    medium: {
      icon: Lightbulb,
      label: 'Medium Confidence',
      className: 'bg-primary/10 text-primary border-primary/30'
    },
    high: {
      icon: CheckCircle,
      label: 'High Confidence',
      className: 'bg-success/10 text-success-foreground border-success/30'
    }
  }
  
  const { icon: Icon, label, className } = config[confidence]
  
  return (
    <Badge variant="outline" className={className}>
      <Icon size={14} weight="fill" className="mr-1" />
      {label}
    </Badge>
  )
}

export default ConfidenceBadge

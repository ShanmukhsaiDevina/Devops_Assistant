import { Badge } from '@/components/ui/badge'
import { CheckCircle, XCircle, Clock, MinusCircle } from '@phosphor-icons/react'
import type { RunStatus } from '@/lib/types'

interface StatusBadgeProps {
  status: RunStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = {
    failure: {
      icon: XCircle,
      label: 'Failed',
      className: 'bg-destructive/20 text-destructive border-destructive/50'
    },
    success: {
      icon: CheckCircle,
      label: 'Success',
      className: 'bg-success/20 text-success border-success/50'
    },
    in_progress: {
      icon: Clock,
      label: 'Running',
      className: 'bg-accent/20 text-accent border-accent/50 animate-pulse'
    },
    cancelled: {
      icon: MinusCircle,
      label: 'Cancelled',
      className: 'bg-muted-foreground/20 text-muted-foreground border-muted-foreground/50'
    },
    skipped: {
      icon: MinusCircle,
      label: 'Skipped',
      className: 'bg-muted-foreground/20 text-muted-foreground border-muted-foreground/50'
    }
  }

  const { icon: Icon, label, className: statusClassName } = config[status]

  return (
    <Badge variant="outline" className={`flex items-center gap-1 ${statusClassName} ${className || ''}`}>
      <Icon size={14} weight="fill" />
      <span>{label}</span>
    </Badge>
  )
}

export default StatusBadge

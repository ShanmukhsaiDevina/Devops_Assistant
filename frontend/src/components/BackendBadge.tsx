import { Badge } from '@/components/ui/badge'
import { Sparkle, GitBranch } from '@phosphor-icons/react'

interface BackendBadgeProps {
  backend: 'rule-based' | 'ai-stub' | 'ai-powered'
  className?: string
}

export function BackendBadge({ backend, className }: BackendBadgeProps) {
  const config = {
    'rule-based': {
      icon: GitBranch,
      label: 'rule-based',
      className: 'bg-secondary text-secondary-foreground'
    },
    'ai-stub': {
      icon: Sparkle,
      label: 'ai',
      className: 'bg-accent text-accent-foreground'
    },
    'ai-powered': {
      icon: Sparkle,
      label: 'ai',
      className: 'bg-accent text-accent-foreground'
    }
  }

  const backendConfig = config[backend] || config['ai-powered']
  const { icon: Icon, label, className: badgeClassName } = backendConfig

  return (
    <Badge className={`flex items-center gap-1 ${badgeClassName} ${className || ''}`}>
      <Icon size={14} weight="bold" />
      <span>{label}</span>
    </Badge>
  )
}

export default BackendBadge

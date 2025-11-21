import { Button } from '@/components/ui/button'
import { Copy } from '@phosphor-icons/react'
import { copyToClipboard, extractCommand } from '@/lib/clipboard'

interface CopyCommandButtonProps {
  command: string
}

export function CopyCommandButton({ command }: CopyCommandButtonProps) {
  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    const extractedCommand = extractCommand(command)
    copyToClipboard(extractedCommand)
  }
  
  return (
    <Button 
      size="sm" 
      variant="outline" 
      onClick={handleCopy}
      className="h-6 px-2 text-xs"
    >
      <Copy size={12} />
      <span className="ml-1">Copy</span>
    </Button>
  )
}

export default CopyCommandButton

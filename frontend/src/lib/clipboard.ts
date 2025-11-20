import { toast } from 'sonner'

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard')
    return true
  } catch (error) {
    console.error('Failed to copy to clipboard:', error)
    toast.error('Failed to copy to clipboard')
    return false
  }
}

export function isCommandLike(line: string): boolean {
  const trimmed = line.trim()
  
  const commandPrefixes = [
    'pip install',
    'pip3 install',
    'npm install',
    'npm ci',
    'npm run',
    'yarn install',
    'yarn add',
    'pnpm install',
    'pnpm add',
    'chmod +x',
    'chmod ',
    'pytest',
    'python ',
    'python3 ',
    'bash ',
    'sh ',
    'git ',
    'docker ',
    'kubectl ',
    'make ',
    'cargo ',
    'go ',
    'mvn ',
    'gradle '
  ]
  
  return commandPrefixes.some(prefix => trimmed.startsWith(prefix))
}

export function extractCommand(line: string): string {
  const trimmed = line.trim()
  
  const backtickMatch = trimmed.match(/`([^`]+)`/)
  if (backtickMatch) {
    return backtickMatch[1]
  }
  
  const codeMatch = trimmed.match(/^(?:Run|Execute|Use):\s*(.+)$/i)
  if (codeMatch) {
    return codeMatch[1]
  }
  
  return trimmed
}

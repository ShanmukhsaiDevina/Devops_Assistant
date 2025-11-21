import { useEffect, useRef } from 'react'

export interface KeyboardShortcutHandlers {
  onDashboard?: () => void
  onRuns?: () => void
  onSettings?: () => void
  onFocusRunInput?: () => void
}

export function useKeyboardShortcuts(handlers: KeyboardShortcutHandlers) {
  const sequenceRef = useRef<string>('')
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      const isTyping = 
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable

      if (isTyping && event.key !== '/') {
        return
      }

      if (event.key === '/') {
        if (isTyping) return
        event.preventDefault()
        handlers.onFocusRunInput?.()
        return
      }

      if (event.key === 'g') {
        sequenceRef.current = 'g'
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current)
        }
        timeoutRef.current = setTimeout(() => {
          sequenceRef.current = ''
        }, 1000)
        return
      }

      if (sequenceRef.current === 'g') {
        if (event.key === 'd') {
          event.preventDefault()
          handlers.onDashboard?.()
          sequenceRef.current = ''
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current)
          }
        } else if (event.key === 'r') {
          event.preventDefault()
          handlers.onRuns?.()
          sequenceRef.current = ''
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current)
          }
        } else if (event.key === 's') {
          event.preventDefault()
          handlers.onSettings?.()
          sequenceRef.current = ''
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current)
          }
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [handlers])
}

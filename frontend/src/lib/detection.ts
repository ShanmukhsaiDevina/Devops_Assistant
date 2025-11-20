export function isGenericTitle(title: string): boolean {
  const lowerTitle = title.toLowerCase()
  return lowerTitle.includes('auto-detect') || 
         lowerTitle.includes('generic') ||
         (lowerTitle.includes('build') && lowerTitle.includes('failure'))
}

export function isAIBackend(backend: string): boolean {
  return backend === 'ai-stub' || backend === 'ai-powered'
}

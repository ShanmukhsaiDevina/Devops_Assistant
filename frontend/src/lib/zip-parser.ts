import JSZip from 'jszip'

export interface ZipParseResult {
  combinedText: string
  tail300: string
}

export async function extractLargestThreeFromZip(file: File): Promise<ZipParseResult> {
  const zip = new JSZip()
  
  const contents = await zip.loadAsync(file)
  
  const textFiles: Array<{ name: string; content: string }> = []
  
  for (const [filename, zipEntry] of Object.entries(contents.files)) {
    if (!zipEntry.dir && (filename.endsWith('.txt') || filename.endsWith('.log') || !filename.includes('.'))) {
      try {
        const content = await zipEntry.async('text')
        textFiles.push({ name: filename, content })
      } catch (error) {
        console.warn(`Failed to read ${filename}:`, error)
      }
    }
  }
  
  textFiles.sort((a, b) => b.content.length - a.content.length)
  
  const largestThree = textFiles.slice(0, 3)
  const combinedText = largestThree.map(f => f.content).join('\n\n')
  
  const lines = combinedText.split('\n')
  const tail300 = lines.slice(-300).join('\n')
  
  return {
    combinedText,
    tail300
  }
}

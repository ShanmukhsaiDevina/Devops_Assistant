export interface DiffLine {
  type: 'same' | 'add' | 'remove'
  content: string
  lineNumber?: number
}

export function diffLines(textA: string, textB: string): DiffLine[] {
  const linesA = textA.split('\n')
  const linesB = textB.split('\n')
  
  const result: DiffLine[] = []
  
  let i = 0
  let j = 0
  
  while (i < linesA.length || j < linesB.length) {
    if (i >= linesA.length) {
      result.push({ type: 'add', content: linesB[j], lineNumber: j + 1 })
      j++
    } else if (j >= linesB.length) {
      result.push({ type: 'remove', content: linesA[i], lineNumber: i + 1 })
      i++
    } else if (linesA[i] === linesB[j]) {
      result.push({ type: 'same', content: linesA[i] })
      i++
      j++
    } else {
      const lookAhead = 3
      let foundMatch = false
      
      for (let k = 1; k <= lookAhead; k++) {
        if (i + k < linesA.length && linesA[i + k] === linesB[j]) {
          for (let m = 0; m < k; m++) {
            result.push({ type: 'remove', content: linesA[i + m], lineNumber: i + m + 1 })
          }
          i += k
          foundMatch = true
          break
        }
        if (j + k < linesB.length && linesA[i] === linesB[j + k]) {
          for (let m = 0; m < k; m++) {
            result.push({ type: 'add', content: linesB[j + m], lineNumber: j + m + 1 })
          }
          j += k
          foundMatch = true
          break
        }
      }
      
      if (!foundMatch) {
        result.push({ type: 'remove', content: linesA[i], lineNumber: i + 1 })
        result.push({ type: 'add', content: linesB[j], lineNumber: j + 1 })
        i++
        j++
      }
    }
  }
  
  return result
}

export function getSideBySideDiff(textA: string, textB: string): { left: DiffLine[]; right: DiffLine[] } {
  const linesA = textA.split('\n')
  const linesB = textB.split('\n')
  
  const left: DiffLine[] = linesA.map((line, idx) => ({
    type: 'same' as const,
    content: line,
    lineNumber: idx + 1
  }))
  
  const right: DiffLine[] = linesB.map((line, idx) => ({
    type: 'same' as const,
    content: line,
    lineNumber: idx + 1
  }))
  
  return { left, right }
}

// Small display helpers without domain knowledge.

/** "Persona Uno" → "PU"; one word → its first two letters. */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[words.length - 1][0]).toUpperCase()
}

export function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)))
}

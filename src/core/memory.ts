import type { MemoryEntry } from '@/types'

class VectorStore {
  private entries: MemoryEntry[] = []
  private idCounter = 0

  private tokenize(text: string): string[] {
    return text.toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(t => t.length > 2)
  }

  private computeTfIdf(tokens: string[], allDocs: string[][]): number[] {
    const vocab = Array.from(new Set(allDocs.flat()))
    const tf = vocab.map(word => {
      const count = tokens.filter(t => t === word).length
      return count / tokens.length
    })
    const idf = vocab.map(word => {
      const docsWithWord = allDocs.filter(doc => doc.includes(word)).length
      return Math.log((allDocs.length + 1) / (docsWithWord + 1)) + 1
    })
    return tf.map((t, i) => t * idf[i])
  }

  private cosineSimilarity(a: number[], b: number[]): number {
    let dot = 0, magA = 0, magB = 0
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i]
      magA += a[i] * a[i]
      magB += b[i] * b[i]
    }
    return dot / (Math.sqrt(magA) * Math.sqrt(magB) + 1e-10)
  }

  add(content: string, type: MemoryEntry['type'], metadata: Record<string, unknown> = {}, importance = 0.5): MemoryEntry {
    const entry: MemoryEntry = {
      id: `mem_${++this.idCounter}`,
      content,
      type,
      timestamp: Date.now(),
      metadata,
      importance,
    }
    this.entries.push(entry)
    this.persist()
    return entry
  }

  search(query: string, limit = 5): MemoryEntry[] {
    if (this.entries.length === 0) return []
    if (!query.trim()) return this.entries.slice(-limit).reverse()

    const queryTokens = this.tokenize(query)
    const allDocs = this.entries.map(e => this.tokenize(e.content))
    allDocs.push(queryTokens)

    const queryVector = this.computeTfIdf(queryTokens, allDocs)

    const scored = this.entries.map(entry => {
      const tokens = this.tokenize(entry.content)
      const entryVector = this.computeTfIdf(tokens, allDocs)
      const similarity = this.cosineSimilarity(queryVector, entryVector)
      const recencyBoost = Math.exp(-(Date.now() - entry.timestamp) / (7 * 24 * 60 * 60 * 1000))
      const score = similarity * 0.7 + recencyBoost * 0.2 + entry.importance * 0.1
      return { entry, score }
    })

    scored.sort((a, b) => b.score - a.score)
    return scored.slice(0, limit).map(s => s.entry)
  }

  getByType(type: MemoryEntry['type']): MemoryEntry[] {
    return this.entries.filter(e => e.type === type).sort((a, b) => b.timestamp - a.timestamp)
  }

  getRecent(limit = 20): MemoryEntry[] {
    return this.entries.slice(-limit).reverse()
  }

  getAll(): MemoryEntry[] {
    return [...this.entries]
  }

  clear(): void {
    this.entries = []
    this.persist()
  }

  private persist(): void {
    try {
      localStorage.setItem('vanguard_memory', JSON.stringify(this.entries.slice(-500)))
    } catch {
      // Storage full, trim more
      this.entries = this.entries.slice(-250)
      try {
        localStorage.setItem('vanguard_memory', JSON.stringify(this.entries))
      } catch {
        // Give up persistence
      }
    }
  }

  load(): void {
    try {
      const stored = localStorage.getItem('vanguard_memory')
      if (stored) {
        this.entries = JSON.parse(stored)
        this.idCounter = this.entries.length
      }
    } catch {
      this.entries = []
    }
  }

  getStats(): { total: number; byType: Record<string, number> } {
    const byType: Record<string, number> = {}
    this.entries.forEach(e => {
      byType[e.type] = (byType[e.type] || 0) + 1
    })
    return { total: this.entries.length, byType }
  }
}

export const memoryStore = new VectorStore()

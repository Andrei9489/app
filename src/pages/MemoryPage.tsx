import { useState } from 'react'
import { Search, Database, Clock, MessageSquare, Code, AlertTriangle } from 'lucide-react'
import { memoryStore } from '@/core/memory'
import type { MemoryEntry } from '@/types'

const TYPE_ICONS: Record<string, React.ReactNode> = {
  conversation: <MessageSquare className="w-3.5 h-3.5" />,
  task: <Code className="w-3.5 h-3.5" />,
  knowledge: <Database className="w-3.5 h-3.5" />,
  code: <Code className="w-3.5 h-3.5" />,
  error: <AlertTriangle className="w-3.5 h-3.5" />,
}

const TYPE_COLORS: Record<string, string> = {
  conversation: 'text-cyan bg-cyan/10',
  task: 'text-emerald-400 bg-emerald-400/10',
  knowledge: 'text-violet-400 bg-violet-400/10',
  code: 'text-amber-400 bg-amber-400/10',
  error: 'text-red-400 bg-red-400/10',
}

export default function MemoryPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<MemoryEntry[]>(memoryStore.getRecent(20))
  const [stats] = useState(() => memoryStore.getStats())

  const handleSearch = () => {
    const searched = memoryStore.search(query, 20)
    setResults(searched)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch()
  }

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })
  }

  return (
    <div className="pb-20">
      <div className="px-4 py-3 border-b border-border/50">
        <h2 className="font-display text-lg font-semibold text-foreground">Memory Explorer</h2>
        <p className="text-[10px] text-muted-foreground font-mono">LOCAL VECTOR DATABASE</p>
      </div>

      {/* Stats */}
      <div className="px-4 mt-4">
        <div className="flex gap-3 overflow-x-auto scrollbar-thin snap-x pb-2">
          <div className="glass-card snap-start px-4 py-3 min-w-[100px] flex-shrink-0">
            <div className="text-2xl font-display font-bold text-foreground">{stats.total}</div>
            <div className="text-[10px] font-mono text-muted-foreground tracking-wider uppercase mt-1">Total Entries</div>
          </div>
          {Object.entries(stats.byType).map(([type, count]) => (
            <div key={type} className="glass-card snap-start px-4 py-3 min-w-[100px] flex-shrink-0">
              <div className="text-2xl font-display font-bold text-foreground">{count}</div>
              <div className="text-[10px] font-mono text-muted-foreground tracking-wider uppercase mt-1">{type}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="px-4 mt-4">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search memory..."
              className="w-full bg-navy-surface/60 border border-border/50 rounded-lg pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-cyan/50 transition-colors"
            />
          </div>
          <button
            onClick={handleSearch}
            className="bg-cyan text-navy-base px-4 rounded-lg font-medium hover:bg-cyan/90 transition-all text-sm"
          >
            Search
          </button>
        </div>
      </div>

      {/* Results */}
      <div className="px-4 mt-4 space-y-2">
        {results.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <Database className="w-8 h-8 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No memory entries found</p>
          </div>
        )}

        {results.map((entry) => (
          <div key={entry.id} className="glass-card p-3 hover:bg-white/[0.03] transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className={`p-1 rounded ${TYPE_COLORS[entry.type] || 'text-muted-foreground bg-white/5'}`}>
                  {TYPE_ICONS[entry.type] || <Database className="w-3.5 h-3.5" />}
                </span>
                <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                  {entry.type}
                </span>
              </div>
              <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                <Clock className="w-3 h-3" />
                {formatTime(entry.timestamp)}
              </div>
            </div>
            <p className="text-xs text-foreground leading-relaxed line-clamp-3">{entry.content}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

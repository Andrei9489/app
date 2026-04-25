import { useState, useRef, useEffect } from 'react'
import { Send, Trash2 } from 'lucide-react'
import type { OrchestratorState } from '@/types'

interface TerminalPageProps {
  state: OrchestratorState
  onExecuteCommand: (command: string) => Promise<string>
}

export default function TerminalPage({ state, onExecuteCommand }: TerminalPageProps) {
  const [input, setInput] = useState('')
  const [localHistory, setLocalHistory] = useState<{ type: string; content: string }[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [state.terminalHistory, localHistory])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    const command = input
    setInput('')
    setLocalHistory(prev => [...prev, { type: 'command', content: command }])

    try {
      const output = await onExecuteCommand(command)
      if (output) {
        setLocalHistory(prev => [...prev, { type: 'output', content: output }])
      }
    } catch (error) {
      setLocalHistory(prev => [...prev, { type: 'error', content: String(error) }])
    }
  }

  const allEntries = [
    ...state.terminalHistory.map(e => ({ type: e.type, content: e.content })),
    ...localHistory,
  ].slice(-200)

  const clearHistory = () => {
    setLocalHistory([])
  }

  return (
    <div className="h-full flex flex-col pb-20">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
        <div>
          <h2 className="font-display text-lg font-semibold text-foreground">Terminal</h2>
          <p className="text-[10px] text-muted-foreground font-mono">LOCAL EXECUTION ENVIRONMENT</p>
        </div>
        <button
          onClick={clearHistory}
          className="p-2 rounded-lg hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-4 font-mono text-xs space-y-1 scrollbar-thin"
      >
        <div className="text-muted-foreground mb-4">
          Vanguard OS Terminal v1.0.0
          <br />
          Type 'help' for available commands
        </div>

        {allEntries.map((entry, i) => (
          <div key={i} className="break-words">
            {entry.type === 'command' && (
              <div className="flex items-start gap-2 mt-2">
                <span className="text-cyan shrink-0">$</span>
                <span className="text-foreground">{entry.content}</span>
              </div>
            )}
            {entry.type === 'output' && (
              <div className="text-muted-foreground whitespace-pre-wrap pl-4">{entry.content}</div>
            )}
            {entry.type === 'error' && (
              <div className="text-red-400 whitespace-pre-wrap pl-4">{entry.content}</div>
            )}
            {entry.type === 'system' && (
              <div className="text-amber-400/70 whitespace-pre-wrap pl-4">{entry.content}</div>
            )}
          </div>
        ))}

        <div className="flex items-center gap-2 mt-2">
          <span className="text-cyan">$</span>
          <span className="w-2 h-4 bg-cyan/80 animate-terminal-cursor" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="px-4 py-3 border-t border-border/50">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter command..."
              className="w-full bg-navy-surface/60 border border-border/50 rounded-lg px-4 py-2.5 text-sm font-mono text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-cyan/50 transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={!input.trim()}
            className="bg-cyan text-navy-base p-2.5 rounded-lg hover:bg-cyan/90 disabled:opacity-30 transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  )
}

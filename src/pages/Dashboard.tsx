import { useState } from 'react'
import { Activity, Bot, Shield, Code2, Sparkles, Zap, Send } from 'lucide-react'
import VortexCanvas from '@/components/effects/VortexCanvas'
import type { OrchestratorState } from '@/types'

interface DashboardProps {
  state: OrchestratorState
  onProcessIntent: (input: string) => Promise<void>
}

function BreathRing() {
  return (
    <svg
      className="absolute inset-0 w-full h-full animate-rotate-ring pointer-events-none"
      viewBox="0 0 200 200"
    >
      <circle
        cx="100"
        cy="100"
        r="80"
        fill="none"
        stroke="rgba(34, 211, 238, 0.15)"
        strokeWidth="1.5"
        strokeDasharray="300 100"
        strokeLinecap="round"
        style={{
          animation: 'breathe-ring 6s ease-in-out infinite',
          transformOrigin: 'center',
        }}
      />
      <circle
        cx="100"
        cy="100"
        r="60"
        fill="none"
        stroke="rgba(34, 211, 238, 0.08)"
        strokeWidth="0.5"
        strokeDasharray="200 150"
        strokeLinecap="round"
        style={{
          animation: 'breathe-ring 8s ease-in-out infinite reverse',
          transformOrigin: 'center',
        }}
      />
    </svg>
  )
}

export default function Dashboard({ state, onProcessIntent }: DashboardProps) {
  const [command, setCommand] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!command.trim()) return
    await onProcessIntent(command)
    setCommand('')
  }

  const quickActions = [
    { label: 'Build a React app', icon: <Code2 className="w-4 h-4" />, prompt: 'Create a complete React web application with TypeScript and Tailwind CSS' },
    { label: 'Debug code', icon: <Zap className="w-4 h-4" />, prompt: 'Help me debug this code and find any errors' },
    { label: 'Analyze system', icon: <Activity className="w-4 h-4" />, prompt: 'Analyze the current system status and provide recommendations' },
    { label: 'Generate API', icon: <Sparkles className="w-4 h-4" />, prompt: 'Create a REST API with Node.js and Express' },
  ]

  const statusCards = [
    { label: 'Active Agents', value: state.systemStatus.activeAgents, icon: <Bot className="w-4 h-4" />, color: 'text-cyan' },
    { label: 'Tasks Done', value: state.systemStatus.completedTasks, icon: <Activity className="w-4 h-4" />, color: 'text-emerald-400' },
    { label: 'Threat Level', value: 'LOW', icon: <Shield className="w-4 h-4" />, color: 'text-emerald-400' },
  ]

  return (
    <div className="pb-20">
      {/* Hero State Monitor */}
      <section className="relative mx-4 mt-4 rounded-2xl overflow-hidden" style={{ height: '260px' }}>
        <VortexCanvas />
        <BreathRing />

        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
          <div className="glass-panel rounded-xl px-4 py-3 flex flex-col items-center gap-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-status-pulse" />
              <span className="font-mono text-[10px] tracking-[0.2em] text-emerald-400 uppercase">
                System Online
              </span>
            </div>
            <h1 className="font-display text-4xl font-bold text-foreground tracking-tight text-glow-cyan">
              VANGUARD OS
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-1.5 h-1.5 rounded-full bg-cyan" />
              <span className="text-xs text-muted-foreground">Ready for commands</span>
            </div>
          </div>
        </div>
      </section>

      {/* Orchestrator Status Cards */}
      <section className="px-4 mt-4">
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin snap-x">
          {statusCards.map((card, i) => (
            <div
              key={i}
              className="glass-card flex-shrink-0 snap-start px-4 py-3 min-w-[110px]"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className={`${card.color} mb-1`}>{card.icon}</div>
              <div className="font-display text-2xl font-bold text-foreground">
                {typeof card.value === 'number' ? card.value.toLocaleString() : card.value}
              </div>
              <div className="font-mono text-[10px] text-muted-foreground tracking-wider uppercase mt-1">
                {card.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Action Terminal */}
      <section className="px-4 mt-5">
        <form onSubmit={handleSubmit}>
          <div
            className={`relative rounded-lg transition-all duration-300 ${
              isFocused
                ? 'border-transparent animate-pulse-ring'
                : 'border border-border/50'
            }`}
            style={{
              background: 'rgba(15, 23, 42, 0.8)',
            }}
          >
            <input
              type="text"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Issue Command..."
              className="w-full bg-transparent text-foreground placeholder:text-muted-foreground/60 px-4 py-3.5 pr-14 text-sm font-body outline-none"
            />
            <button
              type="submit"
              disabled={!command.trim() || state.isRunning}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-cyan text-navy-base p-2 rounded-md hover:bg-cyan/90 disabled:opacity-30 disabled:hover:bg-cyan transition-all duration-200"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>

        {state.isRunning && (
          <div className="flex items-center gap-2 mt-3 px-1">
            <div className="w-3 h-3 border-2 border-cyan border-t-transparent rounded-full animate-spin" />
            <span className="text-xs text-cyan font-mono">Processing command...</span>
          </div>
        )}
      </section>

      {/* Recent Conversation */}
      {state.conversation.length > 0 && (
        <section className="px-4 mt-5">
          <div className="glass-card rounded-lg overflow-hidden">
            {state.conversation.slice(-3).map((msg, i) => (
              <div
                key={msg.id}
                className={`px-4 py-3 ${i < state.conversation.slice(-3).length - 1 ? 'border-b border-border/30' : ''}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className={`w-1.5 h-1.5 rounded-full ${msg.role === 'user' ? 'bg-amber-400' : 'bg-cyan'}`} />
                  <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
                    {msg.role === 'user' ? 'Operator' : msg.agentId || 'System'}
                  </span>
                </div>
                <p className="text-xs text-foreground leading-relaxed line-clamp-3">{msg.content}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Quick Actions */}
      <section className="px-4 mt-5">
        <div className="font-mono text-[10px] text-muted-foreground tracking-wider uppercase mb-3">
          Quick Actions
        </div>
        <div className="grid grid-cols-2 gap-3">
          {quickActions.map((action, i) => (
            <button
              key={i}
              onClick={() => onProcessIntent(action.prompt)}
              className="glass-card px-4 py-3 text-left hover:bg-white/5 active:scale-[0.98] transition-all duration-200 group"
            >
              <div className="text-cyan mb-2 group-hover:scale-110 transition-transform duration-200">
                {action.icon}
              </div>
              <div className="text-xs text-foreground font-medium">{action.label}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Active Modules */}
      <section className="px-4 mt-5 mb-6">
        <div className="font-mono text-[10px] text-muted-foreground tracking-wider uppercase mb-3">
          Active Modules
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { name: 'Intelligence Engine', status: 'Accessing OpenRouter...', color: 'border-t-cyan' },
            { name: 'Code Synthesis', status: state.isRunning ? 'Building...' : 'Idle', color: 'border-t-emerald-400' },
            { name: 'Agent Swarm', status: '18 agents active', color: 'border-t-amber-400' },
            { name: 'Secure Vault', status: 'Encrypted', color: 'border-t-violet-400' },
          ].map((mod, i) => (
            <div
              key={i}
              className={`glass-card px-4 py-3 border-t-2 ${mod.color}`}
            >
              <div className="text-xs text-foreground font-medium mb-1">{mod.name}</div>
              <div className="text-[10px] text-muted-foreground font-mono">{mod.status}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

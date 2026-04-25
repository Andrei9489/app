import {
  Brain, Lightbulb, Zap, FileCode, Bug, TestTube, RefreshCw, Gauge,
  Server, Layout, Braces, FileType, Terminal, Atom, Palette, CloudCog,
  Rocket, Shield, FolderTree
} from 'lucide-react'
import type { OrchestratorState, Agent } from '@/types'

const ICON_MAP: Record<string, React.ReactNode> = {
  Brain: <Brain className="w-5 h-5" />,
  Lightbulb: <Lightbulb className="w-5 h-5" />,
  Zap: <Zap className="w-5 h-5" />,
  FileCode: <FileCode className="w-5 h-5" />,
  Bug: <Bug className="w-5 h-5" />,
  TestTube: <TestTube className="w-5 h-5" />,
  RefreshCw: <RefreshCw className="w-5 h-5" />,
  Gauge: <Gauge className="w-5 h-5" />,
  Server: <Server className="w-5 h-5" />,
  Layout: <Layout className="w-5 h-5" />,
  Braces: <Braces className="w-5 h-5" />,
  FileType: <FileType className="w-5 h-5" />,
  Terminal: <Terminal className="w-5 h-5" />,
  Atom: <Atom className="w-5 h-5" />,
  Palette: <Palette className="w-5 h-5" />,
  CloudCog: <CloudCog className="w-5 h-5" />,
  Rocket: <Rocket className="w-5 h-5" />,
  Shield: <Shield className="w-5 h-5" />,
  FolderTree: <FolderTree className="w-5 h-5" />,
}

const STATUS_COLORS: Record<string, string> = {
  idle: 'bg-muted-foreground/30',
  working: 'bg-cyan animate-pulse',
  completed: 'bg-emerald-400',
  error: 'bg-red-400',
  queued: 'bg-amber-400 animate-pulse',
}

interface AgentsPageProps {
  state: OrchestratorState
}

export default function AgentsPage({ state }: AgentsPageProps) {
  const agents = state.activeAgents
  const activeCount = agents.filter((a: Agent) => a.status === 'working').length

  return (
    <div className="pb-20">
      <div className="px-4 py-3 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-foreground">Agent Swarm</h2>
            <p className="text-[10px] text-muted-foreground font-mono">AUTONOMOUS AGENT ECOSYSTEM</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyan animate-pulse" />
            <span className="text-xs font-mono text-cyan">{activeCount} active</span>
          </div>
        </div>
      </div>

      <div className="px-4 mt-4 space-y-3">
        {agents.map((agent, i) => (
          <AgentCard key={agent.id} agent={agent} index={i} />
        ))}
      </div>
    </div>
  )
}

function AgentCard({ agent, index }: { agent: Agent; index: number }) {
  return (
    <div
      className="glass-card p-4 transition-all hover:bg-white/[0.03]"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${agent.color}15`, color: agent.color }}
          >
            {ICON_MAP[agent.icon] || <Brain className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-foreground">{agent.name}</h3>
              <div className={`w-1.5 h-1.5 rounded-full ${STATUS_COLORS[agent.status]}`} />
            </div>
            <p className="text-[10px] text-muted-foreground font-mono mt-0.5">{agent.specialization}</p>
            {agent.currentTask && (
              <p className="text-[10px] text-cyan mt-1 truncate max-w-[200px]">{agent.currentTask}</p>
            )}
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-xs font-mono text-muted-foreground">
            {agent.completedTasks} done
          </div>
          {agent.errorCount > 0 && (
            <div className="text-[10px] font-mono text-red-400 mt-0.5">
              {agent.errorCount} errors
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex gap-1.5 flex-wrap">
        {agent.preferredModels.slice(0, 3).map(model => (
          <span
            key={model}
            className="text-[9px] font-mono px-2 py-0.5 rounded bg-white/5 text-muted-foreground border border-border/30"
          >
            {model.split('/').pop()?.substring(0, 20)}
          </span>
        ))}
      </div>

      <div className="mt-2 text-[10px] text-muted-foreground leading-relaxed">
        {agent.description}
      </div>
    </div>
  )
}

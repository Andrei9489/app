import { Wifi, Battery, Cpu, HardDrive } from 'lucide-react'
import type { SystemStatus } from '@/types'

interface StatusBarProps {
  status: SystemStatus
}

export default function StatusBar({ status }: StatusBarProps) {
  const now = new Date()
  const timeStr = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })

  return (
    <header className="flex items-center justify-between px-4 py-2 bg-navy-panel/80 backdrop-blur-md border-b border-border/50 z-40 sticky top-0">
      <div className="flex items-center gap-2">
        <div className="font-display font-bold text-xs tracking-wider text-cyan">
          VANGUARD
        </div>
        <div className="text-[10px] text-muted-foreground tracking-[0.2em]">// LOCAL</div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
          <Cpu className="w-3 h-3" />
          <span>{status.cpu}%</span>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
          <HardDrive className="w-3 h-3" />
          <span>{status.ram}%</span>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Wifi className="w-3 h-3" />
          <span>{status.openRouterLatency > 0 ? `${status.openRouterLatency}ms` : '--'}</span>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Battery className="w-3 h-3" />
          <span>{status.battery}%</span>
        </div>
        <div className="font-mono text-[10px] text-foreground tabular-nums">
          {timeStr}
        </div>
      </div>
    </header>
  )
}

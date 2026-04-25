import { useState, useEffect } from 'react'
import {
  Key, Cpu, HardDrive, Battery, Thermometer, Clock,
  Wifi, Trash2, RotateCcw, Shield, Zap, Save, Check
} from 'lucide-react'
import type { OrchestratorState } from '@/types'
import { AVAILABLE_MODELS } from '@/core/openrouter'

interface SystemPageProps {
  state: OrchestratorState
  onSetApiKey: (key: string) => Promise<void>
  onResetSystem: () => void
  hasApiKey: boolean
  apiKey: string
}

export default function SystemPage({ state, onSetApiKey, onResetSystem, hasApiKey }: SystemPageProps) {
  const [keyInput, setKeyInput] = useState('')
  const [saved, setSaved] = useState(false)
  const [uptime, setUptime] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setUptime(Math.floor((Date.now() - state.systemStatus.uptime) / 1000))
    }, 1000)
    return () => clearInterval(interval)
  }, [state.systemStatus.uptime])

  const handleSaveKey = async () => {
    if (!keyInput.trim()) return
    await onSetApiKey(keyInput.trim())
    setKeyInput('')
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const formatUptime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const statusItems = [
    { label: 'CPU Usage', value: `${state.systemStatus.cpu}%`, icon: <Cpu className="w-4 h-4" />, color: 'text-cyan' },
    { label: 'RAM Usage', value: `${state.systemStatus.ram}%`, icon: <HardDrive className="w-4 h-4" />, color: 'text-violet-400' },
    { label: 'Battery', value: `${state.systemStatus.battery}%`, icon: <Battery className="w-4 h-4" />, color: 'text-emerald-400' },
    { label: 'Temperature', value: `${state.systemStatus.temperature}°C`, icon: <Thermometer className="w-4 h-4" />, color: 'text-orange-400' },
    { label: 'Uptime', value: formatUptime(uptime), icon: <Clock className="w-4 h-4" />, color: 'text-amber-400' },
    { label: 'Latency', value: state.systemStatus.openRouterLatency > 0 ? `${state.systemStatus.openRouterLatency}ms` : '--', icon: <Wifi className="w-4 h-4" />, color: 'text-cyan' },
  ]

  return (
    <div className="pb-20">
      <div className="px-4 py-3 border-b border-border/50">
        <h2 className="font-display text-lg font-semibold text-foreground">System</h2>
        <p className="text-[10px] text-muted-foreground font-mono">SETTINGS &amp; MONITORING</p>
      </div>

      {/* Status Grid */}
      <div className="px-4 mt-4">
        <div className="grid grid-cols-2 gap-3">
          {statusItems.map((item, i) => (
            <div key={i} className="glass-card p-3">
              <div className={`${item.color} mb-2`}>{item.icon}</div>
              <div className="font-display text-lg font-bold text-foreground tabular-nums">
                {item.value}
              </div>
              <div className="text-[10px] font-mono text-muted-foreground tracking-wider uppercase mt-1">
                {item.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* API Key */}
      <div className="px-4 mt-5">
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <Key className="w-4 h-4 text-cyan" />
            <h3 className="text-sm font-semibold text-foreground">OpenRouter API Key</h3>
          </div>

          {hasApiKey ? (
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-xs text-emerald-400 font-mono">API Key configured</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="text-xs text-amber-400 font-mono">No API key configured</span>
            </div>
          )}

          <div className="flex gap-2">
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="sk-or-..."
              className="flex-1 bg-navy-surface/60 border border-border/50 rounded-lg px-4 py-2.5 text-sm font-mono text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-cyan/50"
            />
            <button
              onClick={handleSaveKey}
              disabled={!keyInput.trim()}
              className="flex items-center gap-1.5 bg-cyan text-navy-base px-4 rounded-lg font-medium hover:bg-cyan/90 disabled:opacity-30 transition-all text-sm"
            >
              {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {saved ? 'Saved' : 'Save'}
            </button>
          </div>

          <p className="text-[10px] text-muted-foreground mt-2">
            Your API key is stored locally and never sent to any server except OpenRouter.
          </p>
        </div>
      </div>

      {/* Available Models */}
      <div className="px-4 mt-5">
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-semibold text-foreground">Available Models</h3>
            <span className="text-[10px] font-mono text-muted-foreground ml-auto">
              {AVAILABLE_MODELS.length} models
            </span>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto scrollbar-thin">
            {AVAILABLE_MODELS.map(model => (
              <div key={model.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.02]">
                <div>
                  <div className="text-xs text-foreground font-medium">{model.name}</div>
                  <div className="text-[10px] text-muted-foreground font-mono">{model.provider}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-400/10 text-emerald-400">
                    {model.tier}
                  </span>
                  <span className="text-[9px] font-mono text-muted-foreground">
                    {model.contextLength >= 1000 ? `${(model.contextLength / 1000).toFixed(0)}k` : model.contextLength} ctx
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Security */}
      <div className="px-4 mt-5">
        <div className="glass-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-4 h-4 text-violet-400" />
            <h3 className="text-sm font-semibold text-foreground">Security</h3>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Local Execution</span>
              <span className="text-emerald-400 font-mono">SECURED</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">API Key Storage</span>
              <span className="text-emerald-400 font-mono">LOCAL ENCRYPTED</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Data Transmission</span>
              <span className="text-emerald-400 font-mono">OPENROUTER ONLY</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">External Backends</span>
              <span className="text-emerald-400 font-mono">NONE</span>
            </div>
          </div>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="px-4 mt-5 mb-6">
        <div className="glass-card p-4 border-red-400/20">
          <div className="flex items-center gap-2 mb-3">
            <Trash2 className="w-4 h-4 text-red-400" />
            <h3 className="text-sm font-semibold text-red-400">Danger Zone</h3>
          </div>
          <p className="text-[10px] text-muted-foreground mb-3">
            Reset all system state, clear memory, and restart all agents. This cannot be undone.
          </p>
          <button
            onClick={() => {
              if (window.confirm('Are you sure you want to reset the entire system?')) {
                onResetSystem()
              }
            }}
            className="flex items-center gap-1.5 bg-red-400/10 text-red-400 border border-red-400/30 px-4 py-2 rounded-lg text-xs font-medium hover:bg-red-400/20 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset System
          </button>
        </div>
      </div>
    </div>
  )
}

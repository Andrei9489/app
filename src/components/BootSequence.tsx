import { useState, useEffect, useRef } from 'react'

const BOOT_LINES = [
  { text: 'Initializing Vanguard Kernel v1.0.0...', delay: 200 },
  { text: 'Loading local memory subsystem...', delay: 400 },
  { text: 'Mounting vector database...', delay: 600 },
  { text: 'Initializing agent swarm (18 agents)...', delay: 800 },
  { text: '  [OK] Planner Agent', delay: 900 },
  { text: '  [OK] Reasoning Agent', delay: 950 },
  { text: '  [OK] Code Generator', delay: 1000 },
  { text: '  [OK] Debugger', delay: 1050 },
  { text: '  [OK] Testing Agent', delay: 1100 },
  { text: '  [OK] +13 specialized agents', delay: 1150 },
  { text: 'Loading OpenRouter inference layer...', delay: 1300 },
  { text: '  Available models: 17 free tier', delay: 1400 },
  { text: '  Fallback chain: ACTIVE', delay: 1450 },
  { text: 'Initializing local file system...', delay: 1600 },
  { text: '  Workspace: /local/workspace', delay: 1650 },
  { text: '  Sandbox: SECURED', delay: 1700 },
  { text: 'Loading execution engine...', delay: 1800 },
  { text: '  Sandboxed execution: READY', delay: 1850 },
  { text: '  Auto-debug loops: ENABLED', delay: 1900 },
  { text: 'Initializing security module...', delay: 2000 },
  { text: '  Encryption: AES-256-GCM', delay: 2050 },
  { text: '  API key storage: SECURED', delay: 2100 },
  { text: 'Starting resource monitor...', delay: 2200 },
  { text: '  CPU/RAM/Battery: TRACKING', delay: 2250 },
  { text: 'Optimizing for mobile architecture...', delay: 2400 },
  { text: '  Samsung Galaxy S25 Ultra: DETECTED', delay: 2500 },
  { text: '  Snapdragon 8 Elite: OPTIMIZED', delay: 2550 },
  { text: 'Starting orchestrator core...', delay: 2700 },
  { text: 'Orchestrator: OPERATIONAL', delay: 2800 },
  { text: 'VANGUARD OS READY', delay: 3200, highlight: true },
]

interface BootSequenceProps {
  onComplete: () => void
}

export default function BootSequence({ onComplete }: BootSequenceProps) {
  const [visibleLines, setVisibleLines] = useState<number>(0)
  const [showPrompt, setShowPrompt] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let timeouts: ReturnType<typeof setTimeout>[] = []

    BOOT_LINES.forEach((line, index) => {
      const t = setTimeout(() => {
        setVisibleLines(index + 1)
        if (containerRef.current) {
          containerRef.current.scrollTop = containerRef.current.scrollHeight
        }
      }, line.delay)
      timeouts.push(t)
    })

    const promptTimeout = setTimeout(() => {
      setShowPrompt(true)
    }, 3600)
    timeouts.push(promptTimeout)

    const completeTimeout = setTimeout(() => {
      onComplete()
    }, 4200)
    timeouts.push(completeTimeout)

    return () => timeouts.forEach(t => clearTimeout(t))
  }, [onComplete])

  return (
    <div className="fixed inset-0 z-50 bg-navy-base flex flex-col items-center justify-center">
      <div
        ref={containerRef}
        className="w-full max-w-lg px-6 py-8 font-mono text-sm max-h-[70vh] overflow-y-auto scrollbar-thin"
      >
        <div className="text-cyan mb-6 text-center">
          <div className="text-2xl font-display font-bold tracking-wider mb-1">VANGUARD</div>
          <div className="text-xs text-muted-foreground tracking-[0.3em]">AUTONOMOUS OS v1.0.0</div>
        </div>

        {BOOT_LINES.slice(0, visibleLines).map((line, i) => (
          <div
            key={i}
            className={`mb-1 ${line.highlight
              ? 'text-cyan font-bold text-lg mt-4 text-center'
              : line.text.startsWith('  ')
                ? 'text-muted-foreground text-xs ml-4'
                : 'text-foreground'
              }`}
            style={{ animation: `boot-text 0.2s ease-out forwards` }}
          >
            {line.text}
          </div>
        ))}

        {showPrompt && (
          <div className="mt-6 text-center animate-fade-in-up">
            <div className="text-cyan text-sm mb-3">System initialization complete</div>
            <div className="text-muted-foreground text-xs animate-terminal-cursor">_</div>
          </div>
        )}
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-navy-base to-transparent pointer-events-none" />
    </div>
  )
}

import { useState } from 'react'
import { FileCode, Copy, Check, Wand2 } from 'lucide-react'
import type { OrchestratorState } from '@/types'

interface EditorPageProps {
  state: OrchestratorState
  onGenerateCode: (filePath: string, description: string, projectId?: string) => Promise<string>
}

const LANGUAGE_COLORS: Record<string, string> = {
  typescript: 'text-blue-400',
  javascript: 'text-yellow-400',
  css: 'text-cyan-400',
  html: 'text-orange-400',
  json: 'text-green-400',
  python: 'text-green-300',
  rust: 'text-orange-300',
  go: 'text-cyan-300',
  text: 'text-muted-foreground',
}

export default function EditorPage({ state, onGenerateCode }: EditorPageProps) {
  const [activeFile, setActiveFile] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [genPrompt, setGenPrompt] = useState('')
  const [genPath, setGenPath] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeProject, setActiveProject] = useState<string | null>(null)

  const currentProject = state.projects.find(p => p.id === activeProject)
  const currentFile = currentProject?.files.find(f => f.path === activeFile)

  const handleCopy = () => {
    if (currentFile) {
      navigator.clipboard.writeText(currentFile.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleGenerate = async () => {
    if (!genPath || !genPrompt) return
    setIsGenerating(true)
    try {
      await onGenerateCode(genPath, genPrompt, activeProject || undefined)
      setGenPrompt('')
      setGenPath('')
    } catch {
      // Error handled in orchestrator
    }
    setIsGenerating(false)
  }

  const formatContent = (content: string) => {
    return content.split('\n').map((line, i) => (
      <div key={i} className="flex">
        <span className="text-muted-foreground/40 w-8 text-right pr-3 select-none shrink-0 text-[11px]">
          {i + 1}
        </span>
        <span className="text-[13px] leading-5 whitespace-pre">{line || ' '}</span>
      </div>
    ))
  }

  return (
    <div className="h-full flex flex-col pb-20">
      <div className="px-4 py-3 border-b border-border/50">
        <h2 className="font-display text-lg font-semibold text-foreground">Code Editor</h2>
        <p className="text-[10px] text-muted-foreground font-mono">LOCAL CODE SYNTHESIS</p>
      </div>

      {/* Project Selector */}
      {state.projects.length > 0 && (
        <div className="px-4 py-2 border-b border-border/50 overflow-x-auto scrollbar-thin">
          <div className="flex gap-2">
            {state.projects.map(project => (
              <button
                key={project.id}
                onClick={() => { setActiveProject(project.id); setActiveFile(null) }}
                className={`px-3 py-1.5 rounded-md text-xs font-mono whitespace-nowrap transition-all ${
                  activeProject === project.id
                    ? 'bg-cyan/20 text-cyan border border-cyan/30'
                    : 'bg-white/5 text-muted-foreground border border-transparent hover:text-foreground'
                }`}
              >
                {project.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* File Explorer */}
        <div className="w-48 shrink-0 border-r border-border/50 overflow-y-auto scrollbar-thin">
          <div className="p-2">
            {currentProject ? (
              currentProject.files.map(file => (
                <button
                  key={file.path}
                  onClick={() => setActiveFile(file.path)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-left text-xs font-mono transition-all ${
                    activeFile === file.path
                      ? 'bg-cyan/10 text-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                  }`}
                >
                  <FileCode className={`w-3.5 h-3.5 shrink-0 ${LANGUAGE_COLORS[file.language] || 'text-muted-foreground'}`} />
                  <span className="truncate">{file.path.split('/').pop()}</span>
                </button>
              ))
            ) : (
              <div className="text-[10px] text-muted-foreground p-3 text-center">
                No active project
                <br />
                Create one from the dashboard
              </div>
            )}
          </div>
        </div>

        {/* Editor Area */}
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          {currentFile ? (
            <div>
              <div className="flex items-center justify-between px-4 py-2 border-b border-border/30 bg-navy-panel/50">
                <div className="flex items-center gap-2">
                  <span className={`text-xs ${LANGUAGE_COLORS[currentFile.language] || 'text-muted-foreground'}`}>
                    {currentFile.language.toUpperCase()}
                  </span>
                  <span className="text-xs text-muted-foreground font-mono">{currentFile.path}</span>
                </div>
                <button
                  onClick={handleCopy}
                  className="p-1.5 rounded-md hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="p-4 font-mono">
                {formatContent(currentFile.content)}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <FileCode className="w-12 h-12 text-muted-foreground/30 mb-4" />
              <p className="text-sm text-muted-foreground mb-6">Select a file or generate new code</p>

              <div className="w-full max-w-sm space-y-3">
                <input
                  type="text"
                  value={genPath}
                  onChange={(e) => setGenPath(e.target.value)}
                  placeholder="File path (e.g., src/App.tsx)"
                  className="w-full bg-navy-surface/60 border border-border/50 rounded-lg px-4 py-2.5 text-sm font-mono text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-cyan/50"
                />
                <textarea
                  value={genPrompt}
                  onChange={(e) => setGenPrompt(e.target.value)}
                  placeholder="Describe what to generate..."
                  rows={3}
                  className="w-full bg-navy-surface/60 border border-border/50 rounded-lg px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-cyan/50 resize-none"
                />
                <button
                  onClick={handleGenerate}
                  disabled={!genPath || !genPrompt || isGenerating}
                  className="w-full flex items-center justify-center gap-2 bg-cyan text-navy-base py-2.5 rounded-lg font-medium hover:bg-cyan/90 disabled:opacity-30 transition-all"
                >
                  <Wand2 className="w-4 h-4" />
                  {isGenerating ? 'Generating...' : 'Generate Code'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

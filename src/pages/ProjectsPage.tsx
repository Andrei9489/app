import { useState } from 'react'
import { FolderKanban, FileCode, GitBranch, Wand2, ChevronRight } from 'lucide-react'
import type { OrchestratorState, Project } from '@/types'

interface ProjectsPageProps {
  state: OrchestratorState
  onGenerateCode: (filePath: string, description: string, projectId?: string) => Promise<string>
}

const STATUS_COLORS: Record<string, string> = {
  planning: 'text-amber-400 bg-amber-400/10',
  building: 'text-cyan bg-cyan/10',
  testing: 'text-violet-400 bg-violet-400/10',
  deploying: 'text-orange-400 bg-orange-400/10',
  completed: 'text-emerald-400 bg-emerald-400/10',
  error: 'text-red-400 bg-red-400/10',
}

export default function ProjectsPage({ state, onGenerateCode }: ProjectsPageProps) {
  const [activeProject, setActiveProject] = useState<string | null>(null)
  const [expandedProject, setExpandedProject] = useState<string | null>(null)

  const toggleExpand = (projectId: string) => {
    setExpandedProject(expandedProject === projectId ? null : projectId)
    setActiveProject(projectId)
  }

  return (
    <div className="pb-20">
      <div className="px-4 py-3 border-b border-border/50">
        <h2 className="font-display text-lg font-semibold text-foreground">Workspace</h2>
        <p className="text-[10px] text-muted-foreground font-mono">PROJECT MANAGEMENT</p>
      </div>

      <div className="px-4 mt-4">
        {state.projects.length === 0 ? (
          <div className="text-center py-16">
            <FolderKanban className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-sm text-muted-foreground mb-2">No active projects</p>
            <p className="text-xs text-muted-foreground/60">
              Use the dashboard to create a new project
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {state.projects.map(project => (
              <ProjectCard
                key={project.id}
                project={project}
                isExpanded={expandedProject === project.id}
                onToggle={() => toggleExpand(project.id)}
                onGenerateCode={onGenerateCode}
                isActive={activeProject === project.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function ProjectCard({
  project,
  isExpanded,
  onToggle,
  onGenerateCode,
  isActive,
}: {
  project: Project
  isExpanded: boolean
  onToggle: () => void
  onGenerateCode: (filePath: string, description: string, projectId?: string) => Promise<string>
  isActive: boolean
}) {
  const [genFile, setGenFile] = useState('')
  const [genDesc, setGenDesc] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerate = async () => {
    if (!genFile || !genDesc) return
    setIsGenerating(true)
    try {
      await onGenerateCode(genFile, genDesc, project.id)
      setGenFile('')
      setGenDesc('')
    } catch {
      // Error handled in orchestrator
    }
    setIsGenerating(false)
  }

  const doneTasks = project.tasks.filter(t => t.status === 'completed').length
  const totalTasks = project.tasks.length

  return (
    <div className={`glass-card overflow-hidden transition-all ${isActive ? 'border-cyan/30' : ''}`}>
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-white/[0.02] transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${STATUS_COLORS[project.status]}`}>
            <FolderKanban className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">{project.name}</h3>
            <p className="text-[10px] text-muted-foreground line-clamp-1 mt-0.5">{project.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${STATUS_COLORS[project.status]}`}>
            {project.status.toUpperCase()}
          </span>
          <ChevronRight
            className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}
          />
        </div>
      </button>

      {isExpanded && (
        <div className="px-4 pb-4 border-t border-border/30">
          {/* Tech Stack */}
          <div className="flex gap-1.5 mt-3 flex-wrap">
            {project.techStack.map(tech => (
              <span key={tech} className="text-[9px] font-mono px-2 py-0.5 rounded bg-white/5 text-muted-foreground border border-border/30 uppercase">
                {tech}
              </span>
            ))}
          </div>

          {/* Task Progress */}
          {totalTasks > 0 && (
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-mono text-muted-foreground">Tasks</span>
                <span className="text-[10px] font-mono text-foreground">{doneTasks}/{totalTasks}</span>
              </div>
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-cyan rounded-full transition-all duration-500"
                  style={{ width: `${totalTasks > 0 ? (doneTasks / totalTasks) * 100 : 0}%` }}
                />
              </div>
            </div>
          )}

          {/* Files */}
          {project.files.length > 0 && (
            <div className="mt-3">
              <div className="text-[10px] font-mono text-muted-foreground mb-2 flex items-center gap-1">
                <FileCode className="w-3 h-3" />
                Files ({project.files.length})
              </div>
              <div className="space-y-1">
                {project.files.map(file => (
                  <div key={file.path} className="flex items-center gap-2 px-2 py-1.5 rounded bg-white/[0.02]">
                    <GitBranch className="w-3 h-3 text-muted-foreground/50" />
                    <span className="text-[10px] font-mono text-foreground truncate">{file.path}</span>
                    <span className="text-[9px] text-muted-foreground ml-auto shrink-0">{file.language}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Generate Code */}
          <div className="mt-3 pt-3 border-t border-border/30">
            <div className="text-[10px] font-mono text-muted-foreground mb-2 flex items-center gap-1">
              <Wand2 className="w-3 h-3" />
              Generate Code
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={genFile}
                onChange={(e) => setGenFile(e.target.value)}
                placeholder="File path"
                className="flex-1 min-w-0 bg-navy-surface/60 border border-border/50 rounded-md px-3 py-1.5 text-[11px] font-mono text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-cyan/50"
              />
            </div>
            <textarea
              value={genDesc}
              onChange={(e) => setGenDesc(e.target.value)}
              placeholder="Describe the code to generate..."
              rows={2}
              className="w-full mt-2 bg-navy-surface/60 border border-border/50 rounded-md px-3 py-1.5 text-[11px] text-foreground placeholder:text-muted-foreground/50 outline-none focus:border-cyan/50 resize-none"
            />
            <button
              onClick={handleGenerate}
              disabled={!genFile || !genDesc || isGenerating}
              className="mt-2 w-full flex items-center justify-center gap-1.5 bg-cyan/20 text-cyan py-1.5 rounded-md text-[11px] font-medium hover:bg-cyan/30 disabled:opacity-30 transition-all border border-cyan/30"
            >
              <Wand2 className="w-3 h-3" />
              {isGenerating ? 'Generating...' : 'Generate'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

import { LayoutDashboard, Terminal, Code2, Bot, Database, FolderKanban, Settings } from 'lucide-react'
import type { PageId } from '@/types'

interface NavigationProps {
  currentPage: PageId
  onNavigate: (page: PageId) => void
}

const NAV_ITEMS: { id: PageId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'System', icon: <LayoutDashboard className="w-5 h-5" /> },
  { id: 'agents', label: 'Agents', icon: <Bot className="w-5 h-5" /> },
  { id: 'terminal', label: 'Execute', icon: <Terminal className="w-5 h-5" /> },
  { id: 'editor', label: 'Code', icon: <Code2 className="w-5 h-5" /> },
  { id: 'projects', label: 'Projects', icon: <FolderKanban className="w-5 h-5" /> },
  { id: 'memory', label: 'Memory', icon: <Database className="w-5 h-5" /> },
  { id: 'system', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
]

export default function Navigation({ currentPage, onNavigate }: NavigationProps) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-navy-panel/90 backdrop-blur-lg border-t border-border/50">
      <div className="flex items-center justify-around py-1">
        {NAV_ITEMS.map((item) => {
          const isActive = currentPage === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg transition-all duration-200 min-w-[56px] ${
                isActive
                  ? 'text-cyan'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {item.icon}
              <span className={`text-[9px] font-medium tracking-wide ${isActive ? 'text-cyan' : ''}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="absolute bottom-0 w-8 h-0.5 bg-cyan rounded-full" />
              )}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

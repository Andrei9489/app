import { useState, useCallback } from 'react'
import { useOrchestrator } from '@/hooks/useOrchestrator'
import BootSequence from '@/components/BootSequence'
import StatusBar from '@/components/StatusBar'
import Navigation from '@/components/Navigation'
import Dashboard from '@/pages/Dashboard'
import TerminalPage from '@/pages/TerminalPage'
import EditorPage from '@/pages/EditorPage'
import AgentsPage from '@/pages/AgentsPage'
import MemoryPage from '@/pages/MemoryPage'
import ProjectsPage from '@/pages/ProjectsPage'
import SystemPage from '@/pages/SystemPage'
import type { PageId } from '@/types'

export default function App() {
  const [booted, setBooted] = useState(false)
  const [currentPage, setCurrentPage] = useState<PageId>('dashboard')

  const {
    state,
    processIntent,
    executeCommand,
    generateCode,
    setApiKey,
    resetSystem,
    hasApiKey,
    apiKey,
  } = useOrchestrator()

  const handleBootComplete = useCallback(() => {
    setBooted(true)
  }, [])

  const handleNavigate = useCallback((page: PageId) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  if (!booted) {
    return <BootSequence onComplete={handleBootComplete} />
  }

  return (
    <div className="min-h-screen bg-navy-base text-foreground">
      <StatusBar status={state.systemStatus} />

      <main className="min-h-[calc(100vh-80px)]">
        {currentPage === 'dashboard' && (
          <Dashboard state={state} onProcessIntent={processIntent} />
        )}
        {currentPage === 'terminal' && (
          <TerminalPage state={state} onExecuteCommand={executeCommand} />
        )}
        {currentPage === 'editor' && (
          <EditorPage state={state} onGenerateCode={generateCode} />
        )}
        {currentPage === 'agents' && (
          <AgentsPage state={state} />
        )}
        {currentPage === 'memory' && (
          <MemoryPage />
        )}
        {currentPage === 'projects' && (
          <ProjectsPage state={state} onGenerateCode={generateCode} />
        )}
        {currentPage === 'system' && (
          <SystemPage
            state={state}
            onSetApiKey={setApiKey}
            onResetSystem={resetSystem}
            hasApiKey={hasApiKey}
            apiKey={apiKey}
          />
        )}
      </main>

      <Navigation currentPage={currentPage} onNavigate={handleNavigate} />
    </div>
  )
}

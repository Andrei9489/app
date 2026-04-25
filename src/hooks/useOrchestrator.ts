import { useState, useEffect, useCallback } from 'react'
import { getOrchestrator } from '@/core/orchestrator'
import type { OrchestratorState } from '@/types'

export function useOrchestrator() {
  const orchestrator = getOrchestrator()
  const [state, setState] = useState<OrchestratorState>(orchestrator.getState())

  useEffect(() => {
    const unsubscribe = orchestrator.subscribe(() => {
      setState(orchestrator.getState())
    })
    return unsubscribe
  }, [orchestrator])

  const processIntent = useCallback((input: string) => {
    return orchestrator.processIntent(input)
  }, [orchestrator])

  const executeCommand = useCallback((command: string) => {
    return orchestrator.executeCommand(command)
  }, [orchestrator])

  const generateCode = useCallback((filePath: string, description: string, projectId?: string) => {
    return orchestrator.generateCode(filePath, description, projectId)
  }, [orchestrator])

  const setApiKey = useCallback((key: string) => {
    return orchestrator.setApiKey(key)
  }, [orchestrator])

  const clearConversation = useCallback(() => {
    orchestrator.clearConversation()
  }, [orchestrator])

  const resetSystem = useCallback(() => {
    orchestrator.resetSystem()
  }, [orchestrator])

  return {
    state,
    processIntent,
    executeCommand,
    generateCode,
    setApiKey,
    clearConversation,
    resetSystem,
    hasApiKey: orchestrator.hasApiKey(),
    apiKey: orchestrator.getApiKey(),
  }
}

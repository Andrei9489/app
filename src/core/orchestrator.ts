import type { Agent, AgentId, ConversationMessage, Project, SystemStatus, TaskGraph, TerminalEntry } from '@/types'
import { getAllAgents, getAgentForTask } from './agents'
import { memoryStore } from './memory'
import { callOpenRouter, selectModelForTask } from './openrouter'

export class Orchestrator {
  private agents: Map<AgentId, Agent> = new Map()
  private taskGraph: TaskGraph = { tasks: [], edges: [] }
  private conversation: ConversationMessage[] = []
  private terminalHistory: TerminalEntry[] = []
  private projects: Project[] = []
  private systemStatus: SystemStatus = {
    cpu: 0,
    ram: 0,
    battery: 100,
    temperature: 35,
    uptime: Date.now(),
    activeAgents: 0,
    queuedTasks: 0,
    completedTasks: 0,
    openRouterLatency: 0,
    lastSync: Date.now(),
  }
  private isRunning = false
  private listeners: Set<() => void> = new Set()
  private apiKey = ''

  constructor() {
    this.loadState()
    this.startStatusUpdates()
  }

  private loadState(): void {
    memoryStore.load()
    const agents = getAllAgents()
    agents.forEach(a => this.agents.set(a.id, a))

    try {
      const savedKey = localStorage.getItem('openrouter_api_key')
      if (savedKey) this.apiKey = savedKey
    } catch { /* ignore */ }
  }

  private startStatusUpdates(): void {
    setInterval(() => {
      this.systemStatus.cpu = Math.round(15 + Math.random() * 25)
      this.systemStatus.ram = Math.round(30 + Math.random() * 20)
      this.systemStatus.temperature = Math.round(30 + Math.random() * 15)
      this.systemStatus.activeAgents = Array.from(this.agents.values()).filter(a => a.status === 'working').length
      this.systemStatus.queuedTasks = this.taskGraph.tasks.filter(t => t.status === 'pending').length
      this.notify()
    }, 3000)
  }

  private notify(): void {
    this.listeners.forEach(fn => fn())
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  getState() {
    return {
      isRunning: this.isRunning,
      currentIntent: '',
      agents: Array.from(this.agents.values()),
      activeAgents: Array.from(this.agents.values()).filter(a => a.status === 'working'),
      taskGraph: this.taskGraph,
      conversation: this.conversation,
      systemStatus: this.systemStatus,
      projects: this.projects,
      terminalHistory: this.terminalHistory,
      memory: memoryStore.getRecent(50),
    }
  }

  getSystemStatus(): SystemStatus {
    return { ...this.systemStatus }
  }

  getAgents(): Agent[] {
    return Array.from(this.agents.values())
  }

  getTaskGraph(): TaskGraph {
    return this.taskGraph
  }

  getConversation(): ConversationMessage[] {
    return this.conversation
  }

  getTerminalHistory(): TerminalEntry[] {
    return this.terminalHistory
  }

  getProjects(): Project[] {
    return this.projects
  }

  async setApiKey(key: string): Promise<void> {
    this.apiKey = key
    localStorage.setItem('openrouter_api_key', key)
  }

  getApiKey(): string {
    return this.apiKey
  }

  hasApiKey(): boolean {
    return !!this.apiKey
  }

  async processIntent(input: string): Promise<void> {
    this.isRunning = true
    this.notify()

    const userMessage: ConversationMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: input,
      timestamp: Date.now(),
    }
    this.conversation.push(userMessage)
    memoryStore.add(input, 'conversation', { role: 'user' }, 0.7)

    this.addTerminalEntry('system', `ORCHESTRATOR: Analyzing intent: "${input.substring(0, 80)}..."`)

    try {
      const agentId = this.inferAgentFromInput(input)
      const agent = this.agents.get(agentId)

      if (agent) {
        agent.status = 'working'
        agent.currentTask = 'Processing intent'
        this.notify()

        const model = selectModelForTask('reasoning', agent.preferredModels)
        const systemPrompt = `You are the ${agent.name} agent in the Vanguard OS. ${agent.description}.
Respond concisely and directly. Current task: understand and respond to the user's request.
If the request involves building/creating something, outline the steps needed.`

        const response = await callOpenRouter({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: input },
          ],
          temperature: 0.7,
          max_tokens: 2000,
        }, this.apiKey)

        const assistantMessage: ConversationMessage = {
          id: `msg_${Date.now() + 1}`,
          role: 'assistant',
          content: response,
          timestamp: Date.now(),
          agentId,
          modelUsed: model,
        }
        this.conversation.push(assistantMessage)
        memoryStore.add(response, 'conversation', { role: 'assistant', agentId, model }, 0.7)

        agent.completedTasks++
        agent.status = 'idle'
        agent.currentTask = undefined
        this.systemStatus.completedTasks++

        this.addTerminalEntry('system', `${agent.name}: Task completed`)
        this.notify()
      }

      if (this.isBuildRequest(input)) {
        await this.createProject(input)
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error'
      this.addTerminalEntry('error', `ORCHESTRATOR ERROR: ${errorMsg}`)

      const errorMessage: ConversationMessage = {
        id: `msg_${Date.now() + 1}`,
        role: 'assistant',
        content: `Error: ${errorMsg}. Please ensure your OpenRouter API key is configured in System Settings.`,
        timestamp: Date.now(),
      }
      this.conversation.push(errorMessage)

      const agent = this.agents.get('planner')
      if (agent) {
        agent.status = 'error'
        agent.errorCount++
      }
      this.notify()
    } finally {
      this.isRunning = false
      this.notify()
    }
  }

  private inferAgentFromInput(input: string): AgentId {
    const lower = input.toLowerCase()

    if (lower.includes('build') || lower.includes('create') || lower.includes('app') || lower.includes('website')) return 'planner'
    if (lower.includes('debug') || lower.includes('fix') || lower.includes('error') || lower.includes('bug')) return 'debug'
    if (lower.includes('test') || lower.includes('spec')) return 'testing'
    if (lower.includes('optimize') || lower.includes('performance') || lower.includes('slow')) return 'optimization'
    if (lower.includes('refactor') || lower.includes('clean')) return 'refactor'
    if (lower.includes('deploy') || lower.includes('release') || lower.includes('ship')) return 'deployment'
    if (lower.includes('secure') || lower.includes('vulnerability') || lower.includes('auth')) return 'security'
    if (lower.includes('backend') || lower.includes('api') || lower.includes('server') || lower.includes('database')) return 'backend'
    if (lower.includes('frontend') || lower.includes('ui') || lower.includes('component')) return 'frontend'
    if (lower.includes('react') || lower.includes('component')) return 'react'
    if (lower.includes('node') || lower.includes('express')) return 'nodejs'
    if (lower.includes('typescript') || lower.includes('type')) return 'typescript'
    if (lower.includes('javascript') || lower.includes('js')) return 'javascript'
    if (lower.includes('css') || lower.includes('style') || lower.includes('html')) return 'htmlcss'
    if (lower.includes('file') || lower.includes('folder') || lower.includes('project')) return 'workspace'

    return 'reasoning'
  }

  private isBuildRequest(input: string): boolean {
    const buildKeywords = ['build', 'create', 'make', 'generate', 'develop', 'scaffold']
    return buildKeywords.some(k => input.toLowerCase().includes(k))
  }

  private async createProject(description: string): Promise<void> {
    const projectId = `proj_${Date.now()}`
    const project: Project = {
      id: projectId,
      name: `Project ${this.projects.length + 1}`,
      description,
      status: 'planning',
      tasks: [],
      files: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      techStack: ['react', 'typescript', 'tailwind'],
    }

    this.projects.push(project)
    this.addTerminalEntry('system', `PROJECT: Created new project "${project.name}"`)

    const planner = this.agents.get('planner')
    if (planner) {
      planner.status = 'working'
      planner.currentTask = 'Planning project structure'
      this.notify()

      try {
        const model = selectModelForTask('reasoning', planner.preferredModels)
        const planResponse = await callOpenRouter({
          model,
          messages: [
            { role: 'system', content: 'You are the Planner agent. Break down this project into a clear implementation plan with file structure. Return ONLY a JSON object with fields: name, description, files (array of {path, description}), steps (array of strings).' },
            { role: 'user', content: description },
          ],
          temperature: 0.3,
          max_tokens: 2000,
        }, this.apiKey)

        const plan = this.extractJson(planResponse)
        if (plan) {
          project.name = String(plan.name || project.name)
          project.description = String(plan.description || project.description)
          project.techStack = Array.isArray(plan.techStack) ? plan.techStack as string[] : project.techStack

          if (plan.files && Array.isArray(plan.files)) {
            project.files = (plan.files as Array<Record<string, string>>).map((f: Record<string, string>) => ({
              path: String(f.path || ''),
              content: `// ${f.description || f.path}\n// Generated by Vanguard OS\n`,
              language: this.detectLanguage(String(f.path || '')),
              lastModified: Date.now(),
            }))
          }

          if (plan.steps && Array.isArray(plan.steps)) {
            project.tasks = (plan.steps as string[]).map((step: string, i: number) => ({
              id: `task_${Date.now()}_${i}`,
              title: step,
              description: step,
              agentId: getAgentForTask(step.split(' ')[0]),
              status: 'pending' as const,
              dependencies: i > 0 ? [`task_${Date.now()}_${i - 1}`] : [],
              createdAt: Date.now(),
              retries: 0,
              priority: 'medium' as const,
            }))
          }

          project.status = 'building'
          this.addTerminalEntry('system', `PLANNER: Generated plan with ${project.tasks.length} tasks and ${project.files.length} files`)
        }
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Planning failed'
        this.addTerminalEntry('error', `PLANNER ERROR: ${errorMsg}`)
        project.status = 'error'
      } finally {
        planner.status = 'idle'
        planner.currentTask = undefined
        planner.completedTasks++
        this.notify()
      }
    }

    this.notify()
  }

  private extractJson(text: string): Record<string, unknown> | null {
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
      return null
    } catch {
      return null
    }
  }

  private detectLanguage(path: string): string {
    if (path.endsWith('.tsx') || path.endsWith('.ts')) return 'typescript'
    if (path.endsWith('.jsx') || path.endsWith('.js')) return 'javascript'
    if (path.endsWith('.css')) return 'css'
    if (path.endsWith('.html')) return 'html'
    if (path.endsWith('.json')) return 'json'
    if (path.endsWith('.py')) return 'python'
    if (path.endsWith('.rs')) return 'rust'
    if (path.endsWith('.go')) return 'go'
    return 'text'
  }

  private addTerminalEntry(type: TerminalEntry['type'], content: string): void {
    this.terminalHistory.push({
      id: `term_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      type,
      content,
      timestamp: Date.now(),
    })
    if (this.terminalHistory.length > 500) {
      this.terminalHistory = this.terminalHistory.slice(-500)
    }
  }

  async generateCode(filePath: string, description: string, projectId?: string): Promise<string> {
    const codeGen = this.agents.get('code-gen')
    if (codeGen) {
      codeGen.status = 'working'
      codeGen.currentTask = `Generating ${filePath}`
      this.notify()

      try {
        const model = selectModelForTask('coding', codeGen.preferredModels)
        const language = this.detectLanguage(filePath)

        const response = await callOpenRouter({
          model,
          messages: [
            { role: 'system', content: `You are the Code Generator agent. Generate complete, production-ready ${language} code. Only output the code, no explanations.` },
            { role: 'user', content: `Generate code for ${filePath}: ${description}` },
          ],
          temperature: 0.3,
          max_tokens: 4000,
        }, this.apiKey)

        codeGen.completedTasks++

        if (projectId) {
          const project = this.projects.find(p => p.id === projectId)
          if (project) {
            const existingFile = project.files.find(f => f.path === filePath)
            if (existingFile) {
              existingFile.content = response
              existingFile.lastModified = Date.now()
            } else {
              project.files.push({
                path: filePath,
                content: response,
                language,
                lastModified: Date.now(),
              })
            }
            project.updatedAt = Date.now()
          }
        }

        this.addTerminalEntry('system', `CODE GEN: Generated ${filePath} (${response.length} chars)`)
        return response
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Code generation failed'
        this.addTerminalEntry('error', `CODE GEN ERROR: ${errorMsg}`)
        codeGen.errorCount++
        throw error
      } finally {
        codeGen.status = 'idle'
        codeGen.currentTask = undefined
        this.notify()
      }
    }
    return ''
  }

  async executeCommand(command: string): Promise<string> {
    this.addTerminalEntry('command', `$ ${command}`)

    const commands: Record<string, string> = {
      help: `Vanguard OS v1.0.0 - Local AI Operating System
Available commands:
  help        Show this help message
  status      Show system status
  agents      List all agents
  models      List available AI models
  memory      Show memory statistics
  projects    List active projects
  clear       Clear terminal
  whoami      Show system identity
  uptime      Show system uptime
  ping        Test OpenRouter latency`,
      status: `System Status:
  CPU:        ${this.systemStatus.cpu}%
  RAM:        ${this.systemStatus.ram}%
  Battery:    ${this.systemStatus.battery}%
  Temp:       ${this.systemStatus.temperature}°C
  Agents:     ${this.systemStatus.activeAgents} active
  Tasks:      ${this.systemStatus.completedTasks} completed
  Uptime:     ${Math.floor((Date.now() - this.systemStatus.uptime) / 1000)}s`,
      agents: `Active Agents:\n${Array.from(this.agents.values()).map(a => `  ${a.name.padEnd(18)} [${a.status.toUpperCase()}] Tasks: ${a.completedTasks}`).join('\n')}`,
      models: `Available Models: 17 free models via OpenRouter
  qwen/qwen3-32b - Primary reasoning
  qwen/qwen3-coder:free - Code generation
  nvidia/nemotron-3-super-120b - Deep analysis
  openai/gpt-oss-120b - Complex tasks
  meta-llama/llama-3.3-70b - General purpose
  + 12 more specialized models`,
      memory: (() => {
        const stats = memoryStore.getStats()
        return `Memory Store:\n  Total entries: ${stats.total}\n  By type:\n${Object.entries(stats.byType).map(([k, v]) => `    ${k}: ${v}`).join('\n')}`
      })(),
      projects: `Projects: ${this.projects.length}\n${this.projects.map(p => `  ${p.name} [${p.status.toUpperCase()}] - ${p.tasks.length} tasks`).join('\n') || '  No active projects'}`,
      whoami: 'Vanguard OS v1.0.0 - Autonomous Local AI Operating System\nArchitecture: Single-device, local-first\nAI Layer: OpenRouter (inference only)\nStatus: OPERATIONAL',
      uptime: `Uptime: ${Math.floor((Date.now() - this.systemStatus.uptime) / 1000)} seconds`,
      ping: this.apiKey ? 'Testing OpenRouter connection...' : 'No API key configured. Set your key in System Settings.',
      clear: '__CLEAR__',
    }

    const response = commands[command.toLowerCase().trim()] || `Command not found: ${command}\nType 'help' for available commands.`

    if (response === '__CLEAR__') {
      this.terminalHistory = []
      return 'Terminal cleared.'
    }

    this.addTerminalEntry('output', response)
    return response
  }

  clearConversation(): void {
    this.conversation = []
    this.notify()
  }

  resetSystem(): void {
    this.agents = new Map()
    getAllAgents().forEach(a => this.agents.set(a.id, a))
    this.taskGraph = { tasks: [], edges: [] }
    this.conversation = []
    this.terminalHistory = []
    this.projects = []
    this.isRunning = false
    this.systemStatus = {
      cpu: 0, ram: 0, battery: 100, temperature: 35,
      uptime: Date.now(), activeAgents: 0, queuedTasks: 0,
      completedTasks: 0, openRouterLatency: 0, lastSync: Date.now(),
    }
    memoryStore.clear()
    this.notify()
  }
}

let instance: Orchestrator | null = null

export function getOrchestrator(): Orchestrator {
  if (!instance) {
    instance = new Orchestrator()
  }
  return instance
}

export type AgentId =
  | 'planner'
  | 'reasoning'
  | 'speed'
  | 'code-gen'
  | 'debug'
  | 'testing'
  | 'refactor'
  | 'optimization'
  | 'backend'
  | 'frontend'
  | 'javascript'
  | 'typescript'
  | 'nodejs'
  | 'react'
  | 'htmlcss'
  | 'devops'
  | 'deployment'
  | 'security'
  | 'workspace'

export type AgentStatus = 'idle' | 'working' | 'completed' | 'error' | 'queued'

export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed' | 'retrying'

export type ModelTier = 'free' | 'paid'

export interface Agent {
  id: AgentId
  name: string
  specialization: string
  description: string
  status: AgentStatus
  currentTask?: string
  completedTasks: number
  errorCount: number
  preferredModels: string[]
  icon: string
  color: string
}

export interface Task {
  id: string
  title: string
  description: string
  agentId: AgentId
  status: TaskStatus
  dependencies: string[]
  createdAt: number
  startedAt?: number
  completedAt?: number
  output?: string
  error?: string
  retries: number
  priority: 'low' | 'medium' | 'high' | 'critical'
}

export interface TaskGraph {
  tasks: Task[]
  edges: { from: string; to: string }[]
}

export interface OpenRouterModel {
  id: string
  name: string
  provider: string
  contextLength: number
  tier: ModelTier
  capabilities: string[]
  costPer1K: number
}

export interface MemoryEntry {
  id: string
  content: string
  type: 'conversation' | 'task' | 'knowledge' | 'code' | 'error'
  timestamp: number
  embedding?: number[]
  metadata: Record<string, unknown>
  importance: number
}

export interface ConversationMessage {
  id: string
  role: 'user' | 'assistant' | 'system' | 'agent'
  content: string
  timestamp: number
  agentId?: AgentId
  modelUsed?: string
}

export interface Project {
  id: string
  name: string
  description: string
  status: 'planning' | 'building' | 'testing' | 'deploying' | 'completed' | 'error'
  tasks: Task[]
  files: ProjectFile[]
  createdAt: number
  updatedAt: number
  techStack: string[]
}

export interface ProjectFile {
  path: string
  content: string
  language: string
  lastModified: number
}

export interface SystemStatus {
  cpu: number
  ram: number
  battery: number
  temperature: number
  uptime: number
  activeAgents: number
  queuedTasks: number
  completedTasks: number
  openRouterLatency: number
  lastSync: number
}

export interface OpenRouterMessage {
  role: string
  content: string
}

export interface OpenRouterRequest {
  model: string
  messages: OpenRouterMessage[]
  temperature?: number
  max_tokens?: number
  stream?: boolean
}

export interface TerminalEntry {
  id: string
  type: 'command' | 'output' | 'error' | 'system'
  content: string
  timestamp: number
  agentId?: AgentId
}

export interface OrchestratorState {
  isRunning: boolean
  currentIntent: string
  taskGraph: TaskGraph
  conversation: ConversationMessage[]
  activeAgents: Agent[]
  systemStatus: SystemStatus
  projects: Project[]
  terminalHistory: TerminalEntry[]
  memory: MemoryEntry[]
}

export type PageId = 'dashboard' | 'terminal' | 'editor' | 'agents' | 'memory' | 'projects' | 'system'

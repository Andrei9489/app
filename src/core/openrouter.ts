import type { OpenRouterModel, OpenRouterRequest } from '@/types'

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1'

export const AVAILABLE_MODELS: OpenRouterModel[] = [
  { id: 'qwen/qwen3-32b', name: 'Qwen3 32B', provider: 'Qwen', contextLength: 131072, tier: 'free', capabilities: ['reasoning', 'coding', 'analysis'], costPer1K: 0 },
  { id: 'qwen/qwen3-coder:free', name: 'Qwen3 Coder', provider: 'Qwen', contextLength: 131072, tier: 'free', capabilities: ['coding', 'debugging', 'refactoring'], costPer1K: 0 },
  { id: 'nvidia/nemotron-3-super-120b-a12b:free', name: 'Nemotron Super 120B', provider: 'NVIDIA', contextLength: 131072, tier: 'free', capabilities: ['reasoning', 'coding', 'analysis', 'security'], costPer1K: 0 },
  { id: 'openai/gpt-oss-120b:free', name: 'GPT-OSS 120B', provider: 'OpenAI', contextLength: 128000, tier: 'free', capabilities: ['reasoning', 'coding', 'analysis'], costPer1K: 0 },
  { id: 'openai/gpt-oss-20b:free', name: 'GPT-OSS 20B', provider: 'OpenAI', contextLength: 128000, tier: 'free', capabilities: ['coding', 'quick-tasks'], costPer1K: 0 },
  { id: 'google/gemma-4-26b-a4b-it:free', name: 'Gemma 4 26B', provider: 'Google', contextLength: 8192, tier: 'free', capabilities: ['coding', 'refactoring'], costPer1K: 0 },
  { id: 'google/gemma-3n-e4b-it:free', name: 'Gemma 3n E4B', provider: 'Google', contextLength: 8192, tier: 'free', capabilities: ['coding', 'quick-tasks'], costPer1K: 0 },
  { id: 'meta-llama/llama-3.3-70b-instruct:free', name: 'Llama 3.3 70B', provider: 'Meta', contextLength: 131072, tier: 'free', capabilities: ['coding', 'analysis', 'general'], costPer1K: 0 },
  { id: 'meta-llama/llama-3.2-3b-instruct:free', name: 'Llama 3.2 3B', provider: 'Meta', contextLength: 131072, tier: 'free', capabilities: ['quick-tasks', 'speed'], costPer1K: 0 },
  { id: 'liquid/lfm-2.5-1.2b-instruct:free', name: 'LFM 1.2B', provider: 'Liquid', contextLength: 32768, tier: 'free', capabilities: ['speed', 'quick-tasks'], costPer1K: 0 },
  { id: 'liquid/lfm-2.5-1.2b-thinking:free', name: 'LFM 1.2B Thinking', provider: 'Liquid', contextLength: 32768, tier: 'free', capabilities: ['reasoning', 'speed'], costPer1K: 0 },
  { id: 'google/gemma-3-4b-it:free', name: 'Gemma 3 4B', provider: 'Google', contextLength: 8192, tier: 'free', capabilities: ['speed', 'quick-tasks'], costPer1K: 0 },
  { id: 'google/gemma-3-12b-it:free', name: 'Gemma 3 12B', provider: 'Google', contextLength: 8192, tier: 'free', capabilities: ['coding', 'general'], costPer1K: 0 },
  { id: 'google/gemma-3-27b-it:free', name: 'Gemma 3 27B', provider: 'Google', contextLength: 8192, tier: 'free', capabilities: ['coding', 'analysis'], costPer1K: 0 },
  { id: 'qwen/qwen3-next-80b-a3b-instruct:free', name: 'Qwen3 Next 80B', provider: 'Qwen', contextLength: 131072, tier: 'free', capabilities: ['reasoning', 'coding', 'analysis'], costPer1K: 0 },
  { id: 'z-ai/glm-4.5-air:free', name: 'GLM 4.5 Air', provider: 'Z.ai', contextLength: 8192, tier: 'free', capabilities: ['general', 'coding'], costPer1K: 0 },
  { id: 'glm-4.5-flash', name: 'GLM 4.5 Flash', provider: 'Z.ai', contextLength: 8192, tier: 'free', capabilities: ['speed', 'general'], costPer1K: 0 },
]

export function selectModelForTask(capability: string, preferredModels?: string[]): string {
  if (preferredModels && preferredModels.length > 0) {
    const available = preferredModels.filter(id => AVAILABLE_MODELS.some(m => m.id === id))
    if (available.length > 0) return available[0]
  }

  const matches = AVAILABLE_MODELS.filter(m => m.capabilities.includes(capability))
  if (matches.length > 0) {
    matches.sort((a, b) => b.contextLength - a.contextLength)
    return matches[0].id
  }

  return 'qwen/qwen3-32b'
}

export function getFallbackModel(modelId: string): string {
  const fallbacks: Record<string, string> = {
    'qwen/qwen3-32b': 'meta-llama/llama-3.3-70b-instruct:free',
    'qwen/qwen3-coder:free': 'google/gemma-3n-e4b-it:free',
    'nvidia/nemotron-3-super-120b-a12b:free': 'qwen/qwen3-32b',
    'openai/gpt-oss-120b:free': 'nvidia/nemotron-3-super-120b-a12b:free',
    'openai/gpt-oss-20b:free': 'qwen/qwen3-coder:free',
  }
  return fallbacks[modelId] || 'qwen/qwen3-32b'
}

export async function callOpenRouter(
  request: OpenRouterRequest,
  apiKey?: string
): Promise<string> {
  const key = apiKey || localStorage.getItem('openrouter_api_key') || ''
  
  if (!key) {
    throw new Error('OpenRouter API key not configured. Add your key in System Settings.')
  }

  const response = await fetch(`${OPENROUTER_API_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${key}`,
      'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : '',
      'X-Title': 'Vanguard OS',
    },
    body: JSON.stringify({
      ...request,
      stream: false,
    }),
  })

  if (!response.ok) {
    const error = await response.text()
    if (response.status === 429) {
      throw new Error('Rate limit exceeded. Retrying with fallback model...')
    }
    if (response.status === 401) {
      throw new Error('Invalid API key. Please check your OpenRouter API key in System Settings.')
    }
    throw new Error(`OpenRouter error (${response.status}): ${error}`)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content || ''
}

export async function checkApiKey(apiKey: string): Promise<boolean> {
  try {
    const response = await fetch(`${OPENROUTER_API_URL}/auth/key`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    })
    return response.ok
  } catch {
    return false
  }
}

export async function testLatency(apiKey: string): Promise<number> {
  const start = Date.now()
  try {
    await fetch(`${OPENROUTER_API_URL}/models`, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    })
    return Date.now() - start
  } catch {
    return -1
  }
}

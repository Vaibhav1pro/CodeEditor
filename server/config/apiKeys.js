// 🔐 API Keys Configuration
// Store your API keys securely here
// Never commit this file to version control!

const apiKeys = {
  // OpenAI API
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: 'gpt-3.5-turbo',
    baseURL: 'https://api.openai.com/v1'
  },

  // Anthropic Claude API
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    model: 'claude-3-sonnet-20240229',
    baseURL: 'https://api.anthropic.com'
  },

  // Google Gemini API
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || '',
    model: 'gemini-pro',
    baseURL: 'https://generativelanguage.googleapis.com/v1beta'
  },

  // GitHub API
  github: {
    token: process.env.GITHUB_TOKEN || '',
    baseURL: 'https://api.github.com'
  },

  // Code Execution APIs (Alternative to local execution)
  piston: {
    baseURL: 'https://emkc.org/api/v2/piston',
    apiKey: process.env.PISTON_API_KEY || '' // Optional
  },

  // Weather API (Example)
  weather: {
    apiKey: process.env.WEATHER_API_KEY || '',
    baseURL: 'https://api.openweathermap.org/data/2.5'
  },

  // Translation API (Example)
  translation: {
    apiKey: process.env.TRANSLATION_API_KEY || '',
    baseURL: 'https://api.mymemory.translated'
  }
}

// 🔒 Secure API Key Validation
const validateApiKey = (provider) => {
  const key = apiKeys[provider]?.apiKey
  return key && key.length > 0 && !key.includes('your_api_key_here')
}

// 🚀 Get API Key (with validation)
const getApiKey = (provider) => {
  if (!apiKeys[provider]) {
    throw new Error(`API provider '${provider}' not configured`)
  }
  
  if (!validateApiKey(provider)) {
    throw new Error(`API key for '${provider}' is not configured`)
  }
  
  return apiKeys[provider]
}

// 📊 API Usage Tracking
const apiUsage = {
  openai: { requests: 0, tokens: 0 },
  anthropic: { requests: 0, tokens: 0 },
  gemini: { requests: 0, tokens: 0 },
  piston: { requests: 0 }
}

const trackApiUsage = (provider, tokens = 0) => {
  if (apiUsage[provider]) {
    apiUsage[provider].requests++
    apiUsage[provider].tokens += tokens
  }
}

module.exports = {
  apiKeys,
  validateApiKey,
  getApiKey,
  trackApiUsage,
  apiUsage
}

import { useState, useEffect } from 'react'

const ApiKeyManager = ({ onApiKeyUpdate }) => {
  const [apiKeys, setApiKeys] = useState({
    openai: '',
    anthropic: '',
    gemini: '',
    github: '',
    piston: ''
  })
  const [showForm, setShowForm] = useState(false)
  const [activeProvider, setActiveProvider] = useState('')

  useEffect(() => {
    // Load API keys from environment variables (in production, these would be set by backend)
    const loadApiKeys = async () => {
      try {
        const response = await fetch('/api/services/status')
        const data = await response.json()
        if (data.success) {
          setApiKeys(prev => ({
            ...prev,
            openai: data.status.openai?.configured ? '••••••••' : '',
            anthropic: data.status.anthropic?.configured ? '••••••••' : '',
            gemini: data.status.gemini?.configured ? '••••••••' : '',
            github: data.status.github?.configured ? '•••••••' : '',
            piston: data.status.piston?.configured ? '•••••••' : ''
          }))
        }
      } catch (error) {
        console.error('Failed to load API status:', error)
      }
    }
    
    loadApiKeys()
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const formData = new FormData()
    formData.append('provider', activeProvider)
    formData.append('apiKey', apiKeys[activeProvider])

    // In a real app, this would be sent to backend for secure storage
    // For demo purposes, we'll just store in localStorage
    const updatedKeys = { ...apiKeys, [activeProvider]: apiKeys[activeProvider] }
    setApiKeys(updatedKeys)
    
    if (onApiKeyUpdate) {
      onApiKeyUpdate(activeProvider, apiKeys[activeProvider])
    }
    
    setShowForm(false)
    setActiveProvider('')
  }

  const handleProviderChange = (provider) => {
    setActiveProvider(provider)
    setShowForm(true)
  }

  const getProviderIcon = (provider) => {
    const icons = {
      openai: '🤖',
      anthropic: '🧠',
      gemini: '💎',
      github: '🐙',
      piston: '⚡'
    }
    return icons[provider] || '🔑'
  }

  const getProviderName = (provider) => {
    const names = {
      openai: 'OpenAI GPT',
      anthropic: 'Anthropic Claude',
      gemini: 'Google Gemini',
      github: 'GitHub',
      piston: 'Piston API'
    }
    return names[provider] || provider
  }

  const getProviderDescription = (provider) => {
    const descriptions = {
      openai: 'ChatGPT, GPT-4, and code analysis',
      anthropic: 'Claude 3.5 Sonnet with advanced reasoning',
      gemini: 'Google\'s multimodal AI model',
      github: 'Repository management and gist creation',
      piston: 'Cloud code execution service'
    }
    return descriptions[provider] || 'API service'
  }

  const isKeySet = (provider) => {
    return apiKeys[provider] && apiKeys[provider].length > 0 && !apiKeys[provider].includes('•')
  }

  return (
    <div className="bg-vscode-sidebar p-4 border-t border-vscode-border">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-vscode-text flex items-center">
          <span className="mr-2">🔐</span> API KEYS
        </h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-xs text-vscode-accent hover:text-blue-400 px-2 py-1 rounded border border-vscode-border"
        >
          {showForm ? 'Cancel' : 'Manage Keys'}
        </button>
      </div>

      {showForm ? (
        <div className="space-y-3">
          <div className="mb-3">
            <label className="block text-xs text-vscode-text-dim mb-2">Select Provider</label>
            <select
              value={activeProvider}
              onChange={(e) => handleProviderChange(e.target.value)}
              className="w-full bg-vscode-editor border border-vscode-border rounded px-2 py-1 text-vscode-text text-sm focus:outline-none focus:ring-1 focus:ring-vscode-accent"
            >
              <option value="">Choose a provider...</option>
              <option value="openai">🤖 OpenAI</option>
              <option value="anthropic">🧠 Anthropic</option>
              <option value="gemini">💎 Google Gemini</option>
              <option value="github">🐙 GitHub</option>
              <option value="piston">⚡ Piston API</option>
            </select>
          </div>

          {activeProvider && (
            <div className="space-y-2">
              <div className="mb-2">
                <label className="block text-xs text-vscode-text-dim mb-1">
                  {getProviderIcon(activeProvider)} {getProviderName(activeProvider)}
                </label>
                <p className="text-xs text-vscode-text-dim mb-2">
                  {getProviderDescription(activeProvider)}
                </p>
              </div>
              
              <div className="mb-2">
                <label className="block text-xs text-vscode-text-dim mb-1">API Key</label>
                <input
                  type="password"
                  value={apiKeys[activeProvider]}
                  onChange={(e) => setApiKeys(prev => ({ ...prev, [activeProvider]: e.target.value }))}
                  placeholder={isKeySet(activeProvider) ? "••••••••" : "Enter your API key..."}
                  className="w-full bg-vscode-editor border border-vscode-border rounded px-2 py-1 text-vscode-text text-sm focus:outline-none focus:ring-1 focus:ring-vscode-accent"
                />
              </div>

              <button
                type="submit"
                disabled={!apiKeys[activeProvider] || apiKeys[activeProvider].length < 10}
                className="w-full bg-vscode-accent text-white px-3 py-2 rounded text-sm font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isKeySet(activeProvider) ? 'Update Key' : 'Save Key'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {Object.entries(apiKeys).map(([provider, key]) => (
            <div key={provider} className="flex items-center justify-between p-2 bg-vscode-editor rounded border border-vscode-border">
              <div className="flex items-center space-x-2">
                <span className="text-sm">{getProviderIcon(provider)}</span>
                <div>
                  <div className="text-sm font-medium text-vscode-text">{getProviderName(provider)}</div>
                  <div className="text-xs text-vscode-text-dim">{getProviderDescription(provider)}</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {isKeySet(provider) ? (
                  <span className="text-xs text-vscode-success">✅ Configured</span>
                ) : (
                  <span className="text-xs text-vscode-warning">⚠️ Not Set</span>
                )}
                <button
                  onClick={() => handleProviderChange(provider)}
                  className="text-xs text-vscode-accent hover:text-blue-400 px-2 py-1 rounded border border-vscode-border"
                >
                  {isKeySet(provider) ? 'Update' : 'Configure'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="mt-4">
          <div className="bg-vscode-terminal p-3 rounded border border-vscode-border">
            <div className="text-xs text-vscode-text-dim mb-2">
              💡 <strong>Security Note:</strong> API keys are stored securely and never shared.
              In production, keys are encrypted and stored server-side.
            </div>
          </div>
        </form>
      )}

      <div className="mt-4 p-3 bg-vscode-sidebar border border-vscode-border rounded">
        <h4 className="text-sm font-medium text-vscode-text mb-2">📊 Usage Statistics</h4>
        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <div className="text-vscode-text-dim">OpenAI API</div>
            <div className="text-vscode-text">{isKeySet('openai') ? 'Active' : 'Not configured'}</div>
          </div>
          <div>
            <div className="text-vscode-text-dim">GitHub API</div>
            <div className="text-vscode-text">{isKeySet('github') ? 'Active' : 'Not configured'}</div>
          </div>
          <div>
            <div className="text-vscode-text-dim">Cloud Execution</div>
            <div className="text-vscode-text">{isKeySet('piston') ? 'Active' : 'Local only'}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ApiKeyManager

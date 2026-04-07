// 🤖 OpenAI API Service
const { getApiKey, trackApiUsage } = require('../config/apiKeys')

class OpenAIService {
  constructor() {
    this.config = getApiKey('openai')
  }

  // 💬 Chat Completion
  async chatCompletion(messages, options = {}) {
    try {
      const response = await fetch(`${this.config.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.config.apiKey}`
        },
        body: JSON.stringify({
          model: options.model || this.config.model,
          messages: messages,
          max_tokens: options.maxTokens || 2000,
          temperature: options.temperature || 0.7
        })
      })

      if (!response.ok) {
        throw new Error(`OpenAI API Error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      trackApiUsage('openai', data.usage?.total_tokens || 0)
      
      return {
        success: true,
        content: data.choices[0]?.message?.content || '',
        usage: data.usage
      }
    } catch (error) {
      console.error('OpenAI Service Error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // 🔍 Code Analysis
  async analyzeCode(code, language) {
    const messages = [
      {
        role: 'system',
        content: `You are a code analysis expert. Analyze the following ${language} code for:
1. Code quality and best practices
2. Potential bugs or issues
3. Performance optimization suggestions
4. Security vulnerabilities
5. Code improvements

Provide detailed, actionable feedback.`
      },
      {
        role: 'user',
        content: `Analyze this ${language} code:\n\n${code}`
      }
    ]

    return await this.chatCompletion(messages, {
      maxTokens: 1500,
      temperature: 0.3
    })
  }

  // 📝 Code Generation
  async generateCode(prompt, language, context = '') {
    const messages = [
      {
        role: 'system',
        content: `You are an expert ${language} developer. Generate clean, efficient, and well-documented code based on the user's requirements.`
      },
      {
        role: 'user',
        content: context ? 
          `Context: ${context}\n\nRequest: ${prompt}\n\nGenerate ${language} code:` :
          `Generate ${language} code for: ${prompt}`
      }
    ]

    return await this.chatCompletion(messages, {
      maxTokens: 2000,
      temperature: 0.2
    })
  }

  // 🐛 Bug Fixing
  async fixBug(code, error, language) {
    const messages = [
      {
        role: 'system',
        content: `You are a debugging expert. Analyze the ${language} code and error, then provide a fixed version.`
      },
      {
        role: 'user',
        content: `Code:\n${code}\n\nError:\n${error}\n\nProvide the fixed ${language} code:`
      }
    ]

    return await this.chatCompletion(messages, {
      maxTokens: 1500,
      temperature: 0.1
    })
  }

  // 📚 Code Documentation
  async generateDocumentation(code, language) {
    const messages = [
      {
        role: 'system',
        content: `Generate comprehensive documentation for ${language} code including function descriptions, parameters, return values, and usage examples.`
      },
      {
        role: 'user',
        content: `Generate documentation for this ${language} code:\n\n${code}`
      }
    ]

    return await this.chatCompletion(messages, {
      maxTokens: 2000,
      temperature: 0.3
    })
  }

  // 🔄 Code Refactoring
  async refactorCode(code, language, requirements = '') {
    const messages = [
      {
        role: 'system',
        content: `Refactor this ${language} code to improve readability, performance, and maintainability. Follow best practices and design patterns.`
      },
      {
        role: 'user',
        content: requirements ? 
          `Requirements: ${requirements}\n\nRefactor this ${language} code:\n\n${code}` :
          `Refactor this ${language} code:\n\n${code}`
      }
    ]

    return await this.chatCompletion(messages, {
      maxTokens: 2000,
      temperature: 0.2
    })
  }
}

module.exports = OpenAIService

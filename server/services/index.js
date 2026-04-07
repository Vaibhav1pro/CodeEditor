// 🔌 API Services Index
const OpenAIService = require('./openaiService')
const GitHubService = require('./githubService')
const PistonService = require('./pistonService')

// 🚀 Initialize Services
const openaiService = new OpenAIService()
const githubService = new GitHubService()
const pistonService = new PistonService()

// 📊 Service Manager
class ServiceManager {
  constructor() {
    this.services = {
      openai: openaiService,
      github: githubService,
      piston: pistonService
    }
  }

  // 🤖 AI Code Analysis
  async analyzeCode(code, language, provider = 'openai') {
    if (provider === 'openai' && this.services.openai) {
      return await this.services.openai.analyzeCode(code, language)
    }
    throw new Error(`AI provider '${provider}' not supported`)
  }

  // 📝 AI Code Generation
  async generateCode(prompt, language, provider = 'openai', context = '') {
    if (provider === 'openai' && this.services.openai) {
      return await this.services.openai.generateCode(prompt, language, context)
    }
    throw new Error(`AI provider '${provider}' not supported`)
  }

  // 🐛 AI Bug Fixing
  async fixBug(code, error, language, provider = 'openai') {
    if (provider === 'openai' && this.services.openai) {
      return await this.services.openai.fixBug(code, error, language)
    }
    throw new Error(`AI provider '${provider}' not supported`)
  }

  // 📚 AI Documentation Generation
  async generateDocumentation(code, language, provider = 'openai') {
    if (provider === 'openai' && this.services.openai) {
      return await this.services.openai.generateDocumentation(code, language)
    }
    throw new Error(`AI provider '${provider}' not supported`)
  }

  // 🔄 AI Code Refactoring
  async refactorCode(code, language, provider = 'openai', requirements = '') {
    if (provider === 'openai' && this.services.openai) {
      return await this.services.openai.refactorCode(code, language, requirements)
    }
    throw new Error(`AI provider '${provider}' not supported`)
  }

  // ⚡ Cloud Code Execution (Alternative to local)
  async executeCodeCloud(code, language, files = [], provider = 'piston') {
    if (provider === 'piston' && this.services.piston) {
      return await this.services.piston.executeCode(code, language, files)
    }
    throw new Error(`Execution provider '${provider}' not supported`)
  }

  // 📤 GitHub Operations
  async createGitHubRepository(repoData) {
    return await this.services.github.createRepository(repoData)
  }

  async syncToGitHub(files, repoInfo) {
    return await this.services.github.syncCodeToRepository(files, repoInfo)
  }

  async shareAsGist(files, description) {
    return await this.services.github.shareCodeAsGist(files, description)
  }

  async getGitHubRepo(owner, repo) {
    return await this.services.github.getRepository(owner, repo)
  }

  async getGitHubProfile() {
    return await this.services.github.getUserProfile()
  }

  // 📊 Get Service Status
  async getServiceStatus() {
    const status = {}
    
    // Check OpenAI
    try {
      const { apiKeys } = require('../config/apiKeys')
      status.openai = {
        configured: apiKeys.validateApiKey('openai'),
        available: true
      }
    } catch (error) {
      status.openai = {
        configured: false,
        available: false,
        error: error.message
      }
    }

    // Check GitHub
    try {
      const { apiKeys } = require('../config/apiKeys')
      status.github = {
        configured: apiKeys.validateApiKey('github'),
        available: true
      }
    } catch (error) {
      status.github = {
        configured: false,
        available: false,
        error: error.message
      }
    }

    // Check Piston
    try {
      const { apiKeys } = require('../config/apiKeys')
      status.piston = {
        configured: apiKeys.validateApiKey('piston'),
        available: true
      }
    } catch (error) {
      status.piston = {
        configured: false,
        available: false,
        error: error.message
      }
    }

    return status
  }

  // 📈 Get API Usage Stats
  getApiUsageStats() {
    const { apiUsage } = require('../config/apiKeys')
    return apiUsage
  }
}

module.exports = new ServiceManager()

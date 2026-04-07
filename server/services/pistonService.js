// ⚡ Piston API Service (Alternative Code Execution)
const { getApiKey, trackApiUsage } = require('../config/apiKeys')

class PistonService {
  constructor() {
    this.config = getApiKey('piston')
    this.baseURL = 'https://emkc.org/api/v2/piston'
  }

  // 🔧 Execute Code
  async executeCode(code, language, files = []) {
    try {
      const requestBody = {
        language: this.getLanguageCode(language),
        version: this.getLanguageVersion(language),
        files: files.length > 0 ? files : [{ name: this.getFileName(language), content: code }],
        compile: { timeout: 10000, cpu_limit: 1 },
        run: { timeout: 10000, cpu_limit: 1, memory_limit: 1024 }
      }

      const response = await fetch(`${this.baseURL}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.config.apiKey && { 'Authorization': `Bearer ${this.config.apiKey}` })
        },
        body: JSON.stringify(requestBody)
      })

      if (!response.ok) {
        throw new Error(`Piston API Error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      trackApiUsage('piston')
      
      return {
        success: true,
        output: data.run.output,
        stdout: data.run.stdout,
        stderr: data.run.stderr,
        code: data.run.code,
        compile: data.compile,
        language: data.language
      }
    } catch (error) {
      console.error('Piston Service Error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // 📋 Get Supported Languages
  async getSupportedLanguages() {
    try {
      const response = await fetch(`${this.baseURL}/runtimes`, {
        headers: {
          'Content-Type': 'application/json',
          ...(this.config.apiKey && { 'Authorization': `Bearer ${this.config.apiKey}` })
        }
      })

      if (!response.ok) {
        throw new Error(`Piston API Error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      trackApiUsage('piston')
      
      return {
        success: true,
        languages: data
      }
    } catch (error) {
      console.error('Piston Service Error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // 🔍 Get Language Code
  getLanguageCode(language) {
    const languageMap = {
      'javascript': 'javascript',
      'js': 'javascript',
      'python': 'python',
      'py': 'python',
      'java': 'java',
      'cpp': 'c++',
      'c++': 'c++',
      'gcc': 'c++'
    }
    return languageMap[language.toLowerCase()] || 'javascript'
  }

  // 🏷️ Get Language Version
  getLanguageVersion(language) {
    const versionMap = {
      'javascript': '18.15.0',
      'js': '18.15.0',
      'python': '3.10.0',
      'py': '3.10.0',
      'java': '17.0.0',
      'cpp': '11.2.0',
      'c++': '11.2.0'
    }
    return versionMap[language.toLowerCase()] || '*'
  }

  // 📄 Get Default Filename
  getFileName(language) {
    const fileMap = {
      'javascript': 'main.js',
      'js': 'main.js',
      'python': 'main.py',
      'py': 'main.py',
      'java': 'Main.java',
      'cpp': 'main.cpp',
      'c++': 'main.cpp'
    }
    return fileMap[language.toLowerCase()] || 'main.js'
  }

  // 📊 Get Execution Stats
  async getExecutionStats() {
    try {
      const response = await fetch(`${this.baseURL}/stats`, {
        headers: {
          'Content-Type': 'application/json',
          ...(this.config.apiKey && { 'Authorization': `Bearer ${this.config.apiKey}` })
        }
      })

      if (!response.ok) {
        throw new Error(`Piston API Error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      
      return {
        success: true,
        stats: data
      }
    } catch (error) {
      console.error('Piston Service Error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }
}

module.exports = PistonService

// 🐙 GitHub API Service
const { getApiKey, trackApiUsage } = require('../config/apiKeys')

class GitHubService {
  constructor() {
    this.config = getApiKey('github')
  }

  // 📤 Create Repository
  async createRepository(repoData) {
    try {
      const response = await fetch(`${this.config.baseURL}/user/repos`, {
        method: 'POST',
        headers: {
          'Authorization': `token ${this.config.token}`,
          'Content-Type': 'application/json',
          'User-Agent': 'Collaborative-Code-Editor'
        },
        body: JSON.stringify({
          name: repoData.name,
          description: repoData.description,
          private: repoData.private || false,
          auto_init: true
        })
      })

      if (!response.ok) {
        throw new Error(`GitHub API Error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      trackApiUsage('github')
      
      return {
        success: true,
        repository: data,
        url: data.html_url
      }
    } catch (error) {
      console.error('GitHub Service Error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // 📤 Push File to Repository
  async createOrUpdateFile(owner, repo, path, content, message = 'Update file') {
    try {
      const response = await fetch(`${this.config.baseURL}/repos/${owner}/${repo}/contents/${path}`, {
        method: 'PUT',
        headers: {
          'Authorization': `token ${this.config.token}`,
          'Content-Type': 'application/json',
          'User-Agent': 'Collaborative-Code-Editor'
        },
        body: JSON.stringify({
          message: message,
          content: Buffer.from(content).toString('base64'),
          branch: 'main'
        })
      })

      if (!response.ok) {
        throw new Error(`GitHub API Error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      trackApiUsage('github')
      
      return {
        success: true,
        file: data,
        url: data.html_url
      }
    } catch (error) {
      console.error('GitHub Service Error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // 📥 Create Gist
  async createGist(files, description = 'Code snippet', public = false) {
    try {
      const files = {}
      files.forEach(file => {
        files[file.name] = {
          content: file.content
        }
      })

      const response = await fetch(`${this.config.baseURL}/gists`, {
        method: 'POST',
        headers: {
          'Authorization': `token ${this.config.token}`,
          'Content-Type': 'application/json',
          'User-Agent': 'Collaborative-Code-Editor'
        },
        body: JSON.stringify({
          description,
          public,
          files
        })
      })

      if (!response.ok) {
        throw new Error(`GitHub API Error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      trackApiUsage('github')
      
      return {
        success: true,
        gist: data,
        url: data.html_url
      }
    } catch (error) {
      console.error('GitHub Service Error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // 📤 Sync Code to GitHub
  async syncCodeToRepository(files, repoInfo) {
    const results = []
    
    for (const file of files) {
      const result = await this.createOrUpdateFile(
        repoInfo.owner,
        repoInfo.name,
        file.name,
        file.content,
        `Update ${file.name} from collaborative editor`
      )
      results.push(result)
    }

    return {
      success: results.every(r => r.success),
      results,
      totalFiles: files.length,
      successfulFiles: results.filter(r => r.success).length
    }
  }

  // 📥 Share Code as Gist
  async shareCodeAsGist(files, description) {
    return await this.createGist(files, description, true)
  }

  // 📊 Get Repository Info
  async getRepository(owner, repo) {
    try {
      const response = await fetch(`${this.config.baseURL}/repos/${owner}/${repo}`, {
        headers: {
          'Authorization': `token ${this.config.token}`,
          'User-Agent': 'Collaborative-Code-Editor'
        }
      })

      if (!response.ok) {
        throw new Error(`GitHub API Error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      trackApiUsage('github')
      
      return {
        success: true,
        repository: data
      }
    } catch (error) {
      console.error('GitHub Service Error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  // 👥 Get User Profile
  async getUserProfile() {
    try {
      const response = await fetch(`${this.config.baseURL}/user`, {
        headers: {
          'Authorization': `token ${this.config.token}`,
          'User-Agent': 'Collaborative-Code-Editor'
        }
      })

      if (!response.ok) {
        throw new Error(`GitHub API Error: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      trackApiUsage('github')
      
      return {
        success: true,
        user: data
      }
    } catch (error) {
      console.error('GitHub Service Error:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }
}

module.exports = GitHubService

import { useState, useEffect, useRef } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import CodeEditor from '../components/Editor'
import InteractiveTerminal from '../components/InteractiveTerminal'
import Chat from '../components/Chat'
import UserList from '../components/UserList'
import FileExplorer from '../components/FileExplorer'
import socket from '../socket/socket'

const EditorPage = () => {
  const { roomId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [username, setUsername] = useState(location.state?.username || '')
  const [files, setFiles] = useState([{ name: 'Main.java', content: '// Welcome to Collaborative Editor!\n// Start coding together...' }])
  const [selectedFileIndex, setSelectedFileIndex] = useState(0)
  const [language, setLanguage] = useState('java')
  const [users, setUsers] = useState([])
  const [messages, setMessages] = useState([])
  const [terminalOutput, setTerminalOutput] = useState([])
  const [isRunning, setIsRunning] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [isConnected, setIsConnected] = useState(false)
  const codeChangeTimeout = useRef(null)

  const currentFile = files[selectedFileIndex]
  const currentCode = currentFile?.content || ''
  const currentFileName = currentFile?.name || ''

  // Update files when language changes - preserve existing content
  useEffect(() => {
    if (files.length === 1 && files[0].content.includes('Welcome to Collaborative Editor')) {
      // Only update default files, don't overwrite user code
      const defaultFiles = {
        javascript: [{ name: 'main.js', content: '// Welcome to Collaborative Editor!\n// Start coding together...' }],
        python: [{ name: 'main.py', content: '# Welcome to Collaborative Editor\n# Start coding together...' }],
        cpp: [{ name: 'main.cpp', content: '// Welcome to Collaborative Editor!\n// Start coding together...' }],
        java: [{ name: 'Main.java', content: '// Welcome to Collaborative Editor!\n// Start coding together...' }]
      }
      
      setFiles(defaultFiles[language] || defaultFiles.javascript)
      setSelectedFileIndex(0)
    }
  }, [language])

  useEffect(() => {
    if (!username) {
      navigate('/')
      return
    }

    // Connect to socket
    socket.connect()
    setIsConnected(true)

    // Join room
    socket.emit('join-room', { username, roomId })

    // Socket event listeners
    const handleRoomState = (roomState) => {
      if (roomState.files) {
        setFiles(roomState.files)
      } else if (roomState.code) {
        // Backward compatibility
        setFiles([{ name: currentFileName, content: roomState.code }])
      }
      setLanguage(roomState.language || language)
      setUsers(roomState.users || [])
      setMessages(roomState.messages || [])
    }

    const handleUserJoined = (user) => {
      setUsers(prev => [...prev, user])
      setNotifications(prev => [...prev, { ...user, type: 'join', timestamp: new Date().toISOString() }])
      addTerminalOutput(`${user.username} joined the room`, 'info')
    }

    const handleUserLeft = (user) => {
      setUsers(prev => prev.filter(u => u.id !== user.id))
      setNotifications(prev => [...prev, { ...user, type: 'leave', timestamp: new Date().toISOString() }])
      addTerminalOutput(`${user.username} left the room`, 'info')
    }

    const handleCodeChange = ({ files: newFiles, language: newLanguage, userId }) => {
      if (userId !== socket.id) {
        setFiles(newFiles)
        setLanguage(newLanguage)
      }
    }

    const handleChatMessage = (message) => {
      setMessages(prev => [...prev, message])
    }

    const handleCodeExecutionResult = (result) => {
      setIsRunning(false)
      
      if (result.success) {
        if (result.output) {
          addTerminalOutput(result.output, 'output')
        }
        if (result.stderr) {
          addTerminalOutput(result.stderr, 'error')
        }
        addTerminalOutput(`Execution completed in ${result.executionTime || 0}s`, 'success')
      } else {
        addTerminalOutput(`Error: ${result.error}`, 'error')
      }
    }

    const handleDisconnect = () => {
      setIsConnected(false)
      addTerminalOutput('Disconnected from server', 'error')
    }

    const handleConnect = () => {
      setIsConnected(true)
      addTerminalOutput('Connected to server', 'success')
    }

    const handleTerminalOutput = (output) => {
      if (output.type === 'clear') {
        setTerminalOutput([])
      } else {
        addTerminalOutput(output.content, output.type)
      }
    }

    const handleTerminalCommand = (data) => {
      addTerminalOutput(`${data.username}: ${data.command}`, 'info')
    }

    socket.on('room-state', handleRoomState)
    socket.on('user-joined', handleUserJoined)
    socket.on('user-left', handleUserLeft)
    socket.on('code-change', handleCodeChange)
    socket.on('chat-message', handleChatMessage)
    socket.on('code-execution-result', handleCodeExecutionResult)
    socket.on('disconnect', handleDisconnect)
    socket.on('connect', handleConnect)
    socket.on('terminal-output', handleTerminalOutput)
    socket.on('terminal-command', handleTerminalCommand)

    return () => {
      socket.off('room-state', handleRoomState)
      socket.off('user-joined', handleUserJoined)
      socket.off('user-left', handleUserLeft)
      socket.off('code-change', handleCodeChange)
      socket.off('chat-message', handleChatMessage)
      socket.off('code-execution-result', handleCodeExecutionResult)
      socket.off('disconnect', handleDisconnect)
      socket.off('connect', handleConnect)
      socket.off('terminal-output', handleTerminalOutput)
      socket.off('terminal-command', handleTerminalCommand)
      socket.disconnect()
    }
  }, [username, roomId, navigate])

  const addTerminalOutput = (content, type = 'output') => {
    setTerminalOutput(prev => [...prev, { content, type, timestamp: new Date().toISOString() }])
  }

  const handleFileCodeChange = (newCode) => {
    const updatedFiles = [...files]
    updatedFiles[selectedFileIndex] = { ...currentFile, content: newCode }
    setFiles(updatedFiles)
    
    // Debounce socket emissions
    if (codeChangeTimeout.current) {
      clearTimeout(codeChangeTimeout.current)
    }
    
    codeChangeTimeout.current = setTimeout(() => {
      socket.emit('code-change', { files: updatedFiles, language })
    }, 500)
  }

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage)
    socket.emit('code-change', { files, language: newLanguage })
  }

  const handleRunCode = () => {
    setIsRunning(true)
    addTerminalOutput(`Running ${currentFileName}...`, 'info')
    
    // Detect language from file extension for accurate execution
    const fileExt = currentFileName.split('.').pop().toLowerCase()
    const detectedLanguage = {
      'js': 'javascript',
      'jsx': 'javascript',
      'py': 'python',
      'cpp': 'cpp',
      'java': 'java'
    }[fileExt] || language
    
    console.log('🚀 Frontend Execution:', {
      fileName: currentFileName,
      fileExt,
      detectedLanguage,
      filesCount: files.length
    })
    
    addTerminalOutput('$ ' + detectedLanguage, 'input')
    
    // Send all files with current file info for multi-file execution
    socket.emit('run-code', { 
      code: currentCode, 
      language: detectedLanguage, 
      files,
      selectedFileName: currentFileName 
    })
  }

  const handleAddFile = (fileName, content) => {
    const newFiles = [...files, { name: fileName, content }]
    setFiles(newFiles)
    setSelectedFileIndex(newFiles.length - 1)
    socket.emit('code-change', { files: newFiles, language })
  }

  const handleRemoveFile = (index) => {
    if (files.length > 1) {
      const newFiles = files.filter((_, i) => i !== index)
      setFiles(newFiles)
      if (selectedFileIndex >= newFiles.length) {
        setSelectedFileIndex(newFiles.length - 1)
      }
      socket.emit('code-change', { files: newFiles, language })
    }
  }

  const handleSelectFile = (index) => {
    setSelectedFileIndex(index)
  }

  const handleRenameFile = (index, newName) => {
    const updatedFiles = [...files]
    updatedFiles[index] = { ...updatedFiles[index], name: newName }
    setFiles(updatedFiles)
    socket.emit('code-change', { files: updatedFiles, language })
  }

  const handleSendMessage = (message) => {
    socket.emit('chat-message', message)
  }

  const handleTerminalCommand = (command) => {
    // Add command to terminal output
    addTerminalOutput(command, 'command')
    socket.emit('terminal-command', { command })
  }

  const handleInstallPackage = (packageName) => {
    socket.emit('install-package', { packageName })
  }

  const getFileIcon = (fileName) => {
    if (fileName.endsWith('.js')) return '🟨'
    if (fileName.endsWith('.jsx')) return '⚛️'
    if (fileName.endsWith('.py')) return '🐍'
    if (fileName.endsWith('.cpp')) return '⚙️'
    if (fileName.endsWith('.java')) return '☕'
    if (fileName.endsWith('.html')) return '🌐'
    if (fileName.endsWith('.css')) return '🎨'
    if (fileName.endsWith('.json')) return '📋'
    if (fileName.endsWith('.md')) return '📝'
    return '📄'
  }

  const languages = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'python', label: 'Python' },
    { value: 'cpp', label: 'C++' },
    { value: 'java', label: 'Java' }
  ]

  return (
    <div className="h-screen flex flex-col bg-vscode-bg">
      {/* Top Navbar */}
      <div className="bg-vscode-sidebar border-b border-vscode-border px-4 py-2 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-lg font-semibold text-vscode-text">
            🚀 Collab Editor
          </h1>
          <div className="flex items-center space-x-2 text-sm">
            <span className="text-vscode-text-dim">Room:</span>
            <span className="text-vscode-accent font-mono bg-vscode-editor px-2 py-1 rounded">
              {roomId}
            </span>
          </div>
          {currentFileName && (
            <div className="flex items-center space-x-2 text-sm">
              <span className="text-vscode-text-dim">File:</span>
              <span className="text-vscode-text font-mono bg-vscode-editor px-2 py-1 rounded flex items-center">
                {getFileIcon(currentFileName)}
                <span className="ml-1">{currentFileName}</span>
              </span>
            </div>
          )}
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span className="text-xs text-vscode-text-dim">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="bg-vscode-editor border border-vscode-border text-vscode-text px-3 py-1 rounded text-sm focus:outline-none focus:ring-2 focus:ring-vscode-accent"
          >
            {languages.map(lang => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
          
          <button
            onClick={handleRunCode}
            disabled={isRunning}
            className="bg-vscode-accent text-white px-4 py-1 rounded text-sm font-medium hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed btn-hover"
          >
            {isRunning ? 'Running...' : '▶ Run Code'}
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* File Explorer */}
        <div className="w-72">
          <FileExplorer
            language={language}
            files={files}
            onAddFile={handleAddFile}
            onRemoveFile={handleRemoveFile}
            onSelectFile={handleSelectFile}
            selectedFile={selectedFileIndex}
            onRenameFile={handleRenameFile}
          />
        </div>

        {/* Code Editor */}
        <div className="flex-1 flex flex-col">
          <div className="flex-1">
            <CodeEditor
              code={currentCode}
              language={language}
              onChange={handleFileCodeChange}
            />
          </div>
          
          {/* Bottom Panel - Interactive Terminal */}
          <div className="h-48">
            <InteractiveTerminal 
              output={terminalOutput} 
              isRunning={isRunning}
              onCommand={handleTerminalCommand}
              onInstallPackage={handleInstallPackage}
            />
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-80 flex flex-col">
          {/* Users List */}
          <div className="h-64">
            <UserList users={users} notifications={notifications} />
          </div>
          
          {/* Chat */}
          <div className="flex-1">
            <Chat 
              messages={messages} 
              onSendMessage={handleSendMessage}
              username={username}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default EditorPage

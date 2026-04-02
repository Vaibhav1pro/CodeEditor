import { useState, useEffect, useRef } from 'react'

const InteractiveTerminal = ({ output, isRunning, onCommand, onInstallPackage }) => {
  const [currentCommand, setCurrentCommand] = useState('')
  const [commandHistory, setCommandHistory] = useState([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [showInstallPrompt, setShowInstallPrompt] = useState(false)
  const [packageToInstall, setPackageToInstall] = useState('')
  const terminalRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }
  }, [output, currentCommand])

  useEffect(() => {
    // Focus input when terminal is clicked
    const handleClick = () => {
      inputRef.current?.focus()
    }
    
    const terminal = terminalRef.current
    if (terminal) {
      terminal.addEventListener('click', handleClick)
      return () => terminal.removeEventListener('click', handleClick)
    }
  }, [])

  const handleCommandSubmit = (e) => {
    e.preventDefault()
    if (currentCommand.trim()) {
      // Add to history
      const newHistory = [...commandHistory, currentCommand]
      setCommandHistory(newHistory)
      setHistoryIndex(-1)
      
      // Check if it's a package installation command
      const packageMatch = currentCommand.match(/(npm install|pip install|apt install|yum install)\s+(.+)/i)
      if (packageMatch) {
        const [, command, packageName] = packageMatch
        console.log('🔍 Package detected:', packageName)
        setPackageToInstall(packageName.trim())
        setShowInstallPrompt(true)
      } else {
        // Send command to backend
        console.log('🖥️ Sending command:', currentCommand)
        onCommand(currentCommand)
      }
      
      setCurrentCommand('')
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (historyIndex < commandHistory.length - 1) {
        const newIndex = historyIndex + 1
        setHistoryIndex(newIndex)
        setCurrentCommand(commandHistory[commandHistory.length - 1 - newIndex])
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1
        setHistoryIndex(newIndex)
        setCurrentCommand(commandHistory[commandHistory.length - 1 - newIndex])
      } else if (historyIndex === 0) {
        setHistoryIndex(-1)
        setCurrentCommand('')
      }
    } else if (e.key === 'Tab') {
      e.preventDefault()
      // Simple tab completion for common commands
      const commands = [
        'help', 'clear', 'ls', 'dir', 'cd', 'pwd', 'mkdir', 'touch', 'cat',
        'npm install', 'pip install', 'pip list', 'npm list',
        'python', 'node', 'java', 'javac', 'g++',
        'python --version', 'node --version', 'java -version', 'g++ --version',
        'setup-python', 'setup-node', 'setup-java', 'check-env',
        'whoami', 'date', 'uname', 'env'
      ]
      const match = commands.find(cmd => cmd.startsWith(currentCommand))
      if (match) {
        setCurrentCommand(match)
      }
    }
  }

  const handleInstallConfirm = (confirm) => {
    console.log('📦 Install confirmation:', confirm, 'for package:', packageToInstall)
    if (confirm) {
      console.log('🚀 Triggering installation for:', packageToInstall)
      onInstallPackage(packageToInstall)
      // Add installation command to output
      onCommand(`pip install ${packageToInstall}`)
    }
    setShowInstallPrompt(false)
    setPackageToInstall('')
  }

  const getCommandColor = (cmd) => {
    if (cmd.includes('npm')) return 'text-red-400'
    if (cmd.includes('pip')) return 'text-blue-400'
    if (cmd.includes('python')) return 'text-green-400'
    if (cmd.includes('node')) return 'text-yellow-400'
    if (cmd.includes('java')) return 'text-orange-400'
    return 'text-vscode-text'
  }

  return (
    <div className="h-full bg-vscode-terminal border-t border-vscode-border flex flex-col">
      {/* Terminal Header */}
      <div className="flex items-center px-4 py-2 border-b border-vscode-border">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-red-500"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
          <div className="w-3 h-3 rounded-full bg-green-500"></div>
        </div>
        <span className="ml-4 text-sm text-vscode-text-dim">Terminal</span>
        {isRunning && (
          <span className="ml-auto text-sm text-vscode-warning animate-pulse">
            Running...
          </span>
        )}
      </div>
      
      {/* Terminal Content */}
      <div 
        ref={terminalRef}
        className="flex-1 p-4 font-mono text-sm overflow-auto"
        onClick={() => inputRef.current?.focus()}
      >
        {/* Output */}
        <div className="space-y-1">
          {output.map((item, index) => (
            <div key={index} className="fade-in">
              {item.type === 'input' && (
                <div className="text-vscode-accent">
                  $ {item.content}
                </div>
              )}
              {item.type === 'output' && (
                <div className="text-vscode-text whitespace-pre-wrap">
                  {item.content}
                </div>
              )}
              {item.type === 'error' && (
                <div className="text-vscode-error whitespace-pre-wrap">
                  {item.content}
                </div>
              )}
              {item.type === 'success' && (
                <div className="text-vscode-success whitespace-pre-wrap">
                  {item.content}
                </div>
              )}
              {item.type === 'info' && (
                <div className="text-vscode-text-dim whitespace-pre-wrap">
                  {item.content}
                </div>
              )}
              {item.type === 'command' && (
                <div className={getCommandColor(item.content)}>
                  $ {item.content}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Installation Prompt */}
        {showInstallPrompt && (
          <div className="mt-4 p-3 bg-vscode-sidebar border border-vscode-border rounded">
            <div className="text-vscode-text mb-2">
              📦 Install package: <span className="text-vscode-accent">{packageToInstall}</span>
            </div>
            <div className="text-vscode-text-dim text-sm mb-3">
              This will install the package in the current environment. Continue?
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handleInstallConfirm(true)}
                className="px-3 py-1 bg-vscode-accent text-white rounded text-xs hover:bg-blue-600"
              >
                Install
              </button>
              <button
                onClick={() => handleInstallConfirm(false)}
                className="px-3 py-1 bg-vscode-text-dim text-white rounded text-xs hover:bg-gray-600"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Command Input */}
        <div className="flex items-center mt-2">
          <span className="text-vscode-accent mr-2">$</span>
          <input
            ref={inputRef}
            type="text"
            value={currentCommand}
            onChange={(e) => setCurrentCommand(e.target.value)}
            onKeyDown={handleKeyDown}
            onSubmit={handleCommandSubmit}
            disabled={isRunning || showInstallPrompt}
            placeholder={showInstallPrompt ? "Waiting for installation confirmation..." : "Type command... (Tab for autocomplete)"}
            className="flex-1 bg-transparent outline-none text-vscode-text placeholder-vscode-text-dim"
            autoComplete="off"
            spellCheck="false"
          />
        </div>

        {/* Help Text */}
        {output.length === 0 && !currentCommand && (
          <div className="text-vscode-text-dim mt-2 text-xs">
            💡 Type 'help' for available commands • Use ↑↓ for history • Tab for autocomplete
          </div>
        )}
      </div>
    </div>
  )
}

export default InteractiveTerminal

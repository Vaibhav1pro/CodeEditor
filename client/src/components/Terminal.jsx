import { useEffect, useRef } from 'react'

const Terminal = ({ output, isRunning }) => {
  const terminalRef = useRef(null)

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight
    }
  }, [output])

  return (
    <div className="h-full bg-vscode-terminal border-t border-vscode-border flex flex-col">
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
      
      <div 
        ref={terminalRef}
        className="flex-1 p-4 font-mono text-sm overflow-auto"
      >
        {output.length === 0 ? (
          <div className="text-vscode-text-dim">
            $ Ready to run code...
          </div>
        ) : (
          <div className="space-y-2">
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
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Terminal

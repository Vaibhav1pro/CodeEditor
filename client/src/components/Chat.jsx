import { useState, useRef, useEffect } from 'react'

const Chat = ({ messages, onSendMessage, username }) => {
  const [message, setMessage] = useState('')
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (message.trim()) {
      onSendMessage(message.trim())
      setMessage('')
    }
  }

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  return (
    <div className="h-full bg-vscode-sidebar flex flex-col border-l border-vscode-border">
      <div className="px-4 py-3 border-b border-vscode-border">
        <h3 className="text-sm font-medium text-vscode-text">Chat</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="text-center text-vscode-text-dim text-sm">
            No messages yet. Start a conversation!
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="fade-in">
              <div className="flex items-start space-x-2">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-vscode-accent rounded-full flex items-center justify-center text-white text-xs font-medium">
                    {msg.username.charAt(0).toUpperCase()}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-vscode-text">
                      {msg.username}
                    </span>
                    {msg.username === username && (
                      <span className="text-xs text-vscode-text-dim">(You)</span>
                    )}
                    <span className="text-xs text-vscode-text-dim">
                      {formatTime(msg.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm text-vscode-text mt-1 break-words">
                    {msg.message}
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <form onSubmit={handleSubmit} className="p-4 border-t border-vscode-border">
        <div className="flex space-x-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 px-3 py-2 bg-vscode-editor border border-vscode-border rounded-md text-vscode-text text-sm focus:outline-none focus:ring-2 focus:ring-vscode-accent focus:border-transparent"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-vscode-accent text-white rounded-md hover:bg-blue-600 transition-colors text-sm font-medium"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  )
}

export default Chat

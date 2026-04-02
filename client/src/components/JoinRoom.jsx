import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const JoinRoom = () => {
  const [username, setUsername] = useState('')
  const [roomId, setRoomId] = useState('')
  const navigate = useNavigate()

  const handleJoinRoom = (e) => {
    e.preventDefault()
    if (username.trim() && roomId.trim()) {
      navigate(`/editor/${roomId.trim()}`, { state: { username: username.trim() } })
    }
  }

  const generateRoomId = () => {
    const id = Math.random().toString(36).substring(2, 8).toUpperCase()
    setRoomId(id)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-vscode-bg to-vscode-sidebar">
      <div className="bg-vscode-sidebar p-8 rounded-lg shadow-2xl border border-vscode-border w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-vscode-text mb-2">
            🚀 Collab Editor
          </h1>
          <p className="text-vscode-text-dim">
            Real-time collaborative coding
          </p>
        </div>

        <form onSubmit={handleJoinRoom} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-vscode-text mb-2">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 bg-vscode-editor border border-vscode-border rounded-md text-vscode-text focus:outline-none focus:ring-2 focus:ring-vscode-accent focus:border-transparent"
              placeholder="Enter your username"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-vscode-text mb-2">
              Room ID
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                className="flex-1 px-4 py-2 bg-vscode-editor border border-vscode-border rounded-md text-vscode-text focus:outline-none focus:ring-2 focus:ring-vscode-accent focus:border-transparent"
                placeholder="Enter or generate room ID"
                required
              />
              <button
                type="button"
                onClick={generateRoomId}
                className="px-4 py-2 bg-vscode-accent text-white rounded-md hover:bg-blue-600 transition-colors"
              >
                Generate
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-vscode-accent text-white rounded-md hover:bg-blue-600 transition-colors font-medium btn-hover"
          >
            Join Room
          </button>
        </form>

        <div className="mt-6 text-center text-vscode-text-dim text-sm">
          <p>Enter a room ID or generate one to start collaborating!</p>
        </div>
      </div>
    </div>
  )
}

export default JoinRoom

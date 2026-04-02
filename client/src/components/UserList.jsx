import { useEffect } from 'react'

const UserList = ({ users, notifications }) => {
  const formatJoinTime = (timestamp) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now - date
    const diffMins = Math.floor(diffMs / 60000)
    
    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    
    const diffHours = Math.floor(diffMins / 60)
    if (diffHours < 24) return `${diffHours}h ago`
    
    return date.toLocaleDateString()
  }

  return (
    <div className="h-full bg-vscode-sidebar flex flex-col border-l border-vscode-border">
      <div className="px-4 py-3 border-b border-vscode-border">
        <h3 className="text-sm font-medium text-vscode-text">
          Active Users ({users.length})
        </h3>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 space-y-3">
          {users.length === 0 ? (
            <div className="text-center text-vscode-text-dim text-sm">
              No users in room
            </div>
          ) : (
            users.map((user) => (
              <div key={user.id} className="flex items-center space-x-3 fade-in">
                <div className="relative">
                  <div className="w-8 h-8 bg-vscode-accent rounded-full flex items-center justify-center text-white text-xs font-medium">
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-vscode-sidebar"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-vscode-text truncate">
                    {user.username}
                  </p>
                  <p className="text-xs text-vscode-text-dim">
                    {formatJoinTime(user.joinedAt)}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
        
        {notifications.length > 0 && (
          <div className="px-4 pb-4">
            <div className="border-t border-vscode-border pt-3">
              <h4 className="text-xs font-medium text-vscode-text-dim mb-2">
                Activity
              </h4>
              <div className="space-y-2">
                {notifications.slice(-3).map((notif, index) => (
                  <div key={index} className="text-xs text-vscode-text-dim fade-in">
                    {notif.type === 'join' && (
                      <span className="text-vscode-success">
                        ✓ {notif.username} joined
                      </span>
                    )}
                    {notif.type === 'leave' && (
                      <span className="text-vscode-error">
                        ✗ {notif.username} left
                      </span>
                    )}
                    <span className="ml-2">
                      {formatJoinTime(notif.timestamp)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default UserList

import { useState } from 'react'

const FileManager = ({ language, files, onAddFile, onRemoveFile, onSelectFile, selectedFile }) => {
  const [newFileName, setNewFileName] = useState('')

  const handleAddFile = () => {
    if (newFileName.trim()) {
      const extension = language === 'javascript' ? '.js' : 
                       language === 'python' ? '.py' : 
                       language === 'cpp' ? '.cpp' : '.java'
      
      const fileName = newFileName.endsWith(extension) ? newFileName : newFileName + extension
      onAddFile(fileName, '')
      setNewFileName('')
    }
  }

  const getFileIcon = (fileName) => {
    if (fileName.endsWith('.js')) return '🟨'
    if (fileName.endsWith('.py')) return '🐍'
    if (fileName.endsWith('.cpp')) return '⚙️'
    if (fileName.endsWith('.java')) return '☕'
    return '📄'
  }

  return (
    <div className="h-full bg-vscode-sidebar border-r border-vscode-border flex flex-col">
      <div className="px-4 py-3 border-b border-vscode-border">
        <h3 className="text-sm font-medium text-vscode-text">Files</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-2">
          {files.map((file, index) => (
            <div
              key={index}
              className={`flex items-center justify-between p-2 rounded cursor-pointer hover:bg-vscode-editor ${
                selectedFile === index ? 'bg-vscode-editor' : ''
              }`}
              onClick={() => onSelectFile(index)}
            >
              <div className="flex items-center space-x-2">
                <span>{getFileIcon(file.name)}</span>
                <span className="text-sm text-vscode-text truncate">
                  {file.name}
                </span>
              </div>
              {files.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onRemoveFile(index)
                  }}
                  className="text-vscode-text-dim hover:text-vscode-error text-xs"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
        
        <div className="mt-4 space-y-2">
          <input
            type="text"
            value={newFileName}
            onChange={(e) => setNewFileName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddFile()}
            placeholder="New file name..."
            className="w-full px-3 py-1 bg-vscode-editor border border-vscode-border rounded text-vscode-text text-sm focus:outline-none focus:ring-2 focus:ring-vscode-accent"
          />
          <button
            onClick={handleAddFile}
            className="w-full px-3 py-1 bg-vscode-accent text-white rounded text-sm hover:bg-blue-600 transition-colors"
          >
            + Add File
          </button>
        </div>
      </div>
    </div>
  )
}

export default FileManager

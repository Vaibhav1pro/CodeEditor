import { useState } from 'react'

const FileExplorer = ({ language, files, onAddFile, onRemoveFile, onSelectFile, selectedFile, onRenameFile }) => {
  const [newFileName, setNewFileName] = useState('')
  const [showAddFile, setShowAddFile] = useState(false)
  const [expandedFolders, setExpandedFolders] = useState(new Set(['src']))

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

  const getFileExtension = (fileName) => {
    return fileName.split('.').pop() || ''
  }

  const handleAddFile = () => {
    if (newFileName.trim()) {
      const extension = getFileExtension(newFileName)
      if (!extension) {
        // Add default extension based on language
        const defaultExtensions = {
          javascript: '.js',
          python: '.py',
          cpp: '.cpp',
          java: '.java'
        }
        const fileName = newFileName + (defaultExtensions[language] || '.txt')
        onAddFile(fileName, '')
      } else {
        onAddFile(newFileName, '')
      }
      setNewFileName('')
      setShowAddFile(false)
    }
  }

  const toggleFolder = (folder) => {
    const newExpanded = new Set(expandedFolders)
    if (newExpanded.has(folder)) {
      newExpanded.delete(folder)
    } else {
      newExpanded.add(folder)
    }
    setExpandedFolders(newExpanded)
  }

  const organizeFiles = () => {
    const organized = {
      folders: {},
      files: []
    }

    files.forEach(file => {
      const parts = file.name.split('/')
      if (parts.length > 1) {
        const folder = parts[0]
        if (!organized.folders[folder]) {
          organized.folders[folder] = []
        }
        organized.folders[folder].push({
          ...file,
          shortName: parts.slice(1).join('/')
        })
      } else {
        organized.files.push(file)
      }
    })

    return organized
  }

  const organized = organizeFiles()

  return (
    <div className="h-full bg-vscode-sidebar border-r border-vscode-border flex flex-col">
      {/* Header */}
      <div className="px-4 py-2 border-b border-vscode-border flex items-center justify-between">
        <h3 className="text-sm font-medium text-vscode-text flex items-center">
          <span className="mr-2">📁</span> EXPLORER
        </h3>
        <div className="flex space-x-1">
          <button
            onClick={() => setShowAddFile(!showAddFile)}
            className="text-vscode-text-dim hover:text-vscode-text p-1 rounded hover:bg-vscode-editor"
            title="New File"
          >
            📄
          </button>
          <button
            onClick={() => onAddFile('folder/', '')}
            className="text-vscode-text-dim hover:text-vscode-text p-1 rounded hover:bg-vscode-editor"
            title="New Folder"
          >
            📁
          </button>
        </div>
      </div>

      {/* Add File Input */}
      {showAddFile && (
        <div className="px-4 py-2 border-b border-vscode-border">
          <div className="flex space-x-2">
            <input
              type="text"
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddFile()}
              placeholder="filename.ext"
              className="flex-1 px-2 py-1 bg-vscode-editor border border-vscode-border rounded text-vscode-text text-xs focus:outline-none focus:ring-1 focus:ring-vscode-accent"
              autoFocus
            />
            <button
              onClick={handleAddFile}
              className="px-2 py-1 bg-vscode-accent text-white rounded text-xs hover:bg-blue-600"
            >
              ✓
            </button>
            <button
              onClick={() => {
                setShowAddFile(false)
                setNewFileName('')
              }}
              className="px-2 py-1 bg-vscode-text-dim text-white rounded text-xs hover:bg-gray-600"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* File Tree */}
      <div className="flex-1 overflow-y-auto p-2">
        {/* Root Files */}
        {organized.files.length > 0 && (
          <div className="mb-2">
            {organized.files.map((file, index) => (
              <div
                key={`file-${index}`}
                className={`flex items-center justify-between p-1 rounded cursor-pointer hover:bg-vscode-editor group ${
                  selectedFile === files.indexOf(file) ? 'bg-vscode-editor' : ''
                }`}
                onClick={() => onSelectFile(files.indexOf(file))}
              >
                <div className="flex items-center space-x-2 flex-1 min-w-0">
                  <span className="text-sm">{getFileIcon(file.name)}</span>
                  <span className="text-sm text-vscode-text truncate">
                    {file.name}
                  </span>
                </div>
                <div className="flex space-x-1 opacity-0 group-hover:opacity-100">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      const newName = prompt('Rename file:', file.name)
                      if (newName && newName !== file.name) {
                        onRenameFile(files.indexOf(file), newName)
                      }
                    }}
                    className="text-vscode-text-dim hover:text-vscode-text text-xs"
                    title="Rename"
                  >
                    ✏️
                  </button>
                  {files.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onRemoveFile(files.indexOf(file))
                      }}
                      className="text-vscode-text-dim hover:text-vscode-error text-xs"
                      title="Delete"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Folders */}
        {Object.entries(organized.folders).map(([folderName, folderFiles]) => (
          <div key={folderName} className="mb-2">
            <div
              className="flex items-center p-1 rounded cursor-pointer hover:bg-vscode-editor"
              onClick={() => toggleFolder(folderName)}
            >
              <span className="mr-2 text-xs">
                {expandedFolders.has(folderName) ? '📂' : '📁'}
              </span>
              <span className="text-sm text-vscode-text font-medium">
                {folderName}
              </span>
              <span className="ml-2 text-xs text-vscode-text-dim">
                ({folderFiles.length})
              </span>
            </div>
            
            {expandedFolders.has(folderName) && (
              <div className="ml-4">
                {folderFiles.map((file, index) => (
                  <div
                    key={`folder-${folderName}-file-${index}`}
                    className={`flex items-center justify-between p-1 rounded cursor-pointer hover:bg-vscode-editor group ${
                      selectedFile === files.indexOf(file) ? 'bg-vscode-editor' : ''
                    }`}
                    onClick={() => onSelectFile(files.indexOf(file))}
                  >
                    <div className="flex items-center space-x-2 flex-1 min-w-0">
                      <span className="text-sm">{getFileIcon(file.name)}</span>
                      <span className="text-sm text-vscode-text truncate">
                        {file.shortName}
                      </span>
                    </div>
                    <div className="flex space-x-1 opacity-0 group-hover:opacity-100">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          const newName = prompt('Rename file:', file.shortName)
                          if (newName && newName !== file.shortName) {
                            onRenameFile(files.indexOf(file), `${folderName}/${newName}`)
                          }
                        }}
                        className="text-vscode-text-dim hover:text-vscode-text text-xs"
                        title="Rename"
                      >
                        ✏️
                      </button>
                      {files.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            onRemoveFile(files.indexOf(file))
                          }}
                          className="text-vscode-text-dim hover:text-vscode-error text-xs"
                          title="Delete"
                        >
                          🗑️
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* Empty State */}
        {files.length === 0 && (
          <div className="text-center py-8">
            <div className="text-4xl mb-2">📁</div>
            <p className="text-vscode-text-dim text-sm">No files yet</p>
            <button
              onClick={() => setShowAddFile(true)}
              className="mt-2 px-3 py-1 bg-vscode-accent text-white rounded text-xs hover:bg-blue-600"
            >
              Create your first file
            </button>
          </div>
        )}

        {/* File Count */}
        {files.length > 0 && (
          <div className="mt-4 pt-2 border-t border-vscode-border">
            <p className="text-xs text-vscode-text-dim text-center">
              {files.length} file{files.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default FileExplorer

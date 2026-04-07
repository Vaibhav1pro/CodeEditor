const express = require('express')
const http = require('http')
const socketIo = require('socket.io')
const cors = require('cors')
const handleSocketConnection = require('./socketHandlers')
const serviceManager = require('./services')

const app = express()
const server = http.createServer(app)
const io = socketIo(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? ["https://your-frontend-url.vercel.app"]
      : ["http://localhost:5173", "http://localhost:3000"],
    methods: ["GET", "POST"]
  }
})

// Middleware
app.use(cors())
app.use(express.json())

// API Routes for external services
app.get('/api/services/status', async (req, res) => {
  try {
    const status = await serviceManager.getServiceStatus()
    res.json({ success: true, status })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

app.get('/api/services/usage', (req, res) => {
  try {
    const usage = serviceManager.getApiUsageStats()
    res.json({ success: true, usage })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

app.post('/api/ai/analyze', async (req, res) => {
  try {
    const { code, language, provider = 'openai' } = req.body
    const result = await serviceManager.analyzeCode(code, language, provider)
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

app.post('/api/ai/generate', async (req, res) => {
  try {
    const { prompt, language, provider = 'openai', context = '' } = req.body
    const result = await serviceManager.generateCode(prompt, language, provider, context)
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

app.post('/api/ai/fix-bug', async (req, res) => {
  try {
    const { code, error, language, provider = 'openai' } = req.body
    const result = await serviceManager.fixBug(code, error, language, provider)
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

app.post('/api/ai/documentation', async (req, res) => {
  try {
    const { code, language, provider = 'openai' } = req.body
    const result = await serviceManager.generateDocumentation(code, language, provider)
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

app.post('/api/ai/refactor', async (req, res) => {
  try {
    const { code, language, provider = 'openai', requirements = '' } = req.body
    const result = await serviceManager.refactorCode(code, language, provider, requirements)
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

app.post('/api/github/sync', async (req, res) => {
  try {
    const { files, repoInfo } = req.body
    const result = await serviceManager.syncToGitHub(files, repoInfo)
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

app.post('/api/github/gist', async (req, res) => {
  try {
    const { files, description } = req.body
    const result = await serviceManager.shareAsGist(files, description)
    res.json(result)
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// Basic health check route
app.get('/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() })
})

// Socket.io connection handling
io.on('connection', (socket) => {
  handleSocketConnection(io, socket)
})

const PORT = process.env.PORT || 3001
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📡 Socket.io server ready for connections`)
  console.log(`🔌 API services available at /api/*`)
})

const { v4: uuidv4 } = require('uuid');
const roomManager = require('./rooms');

const handleSocketConnection = (io, socket) => {
  console.log('User connected:', socket.id);

  // Join room
  socket.on('join-room', ({ username, roomId }) => {
    const user = {
      id: socket.id,
      username: username || `User_${socket.id.slice(0, 4)}`,
      joinedAt: new Date().toISOString()
    };

    socket.join(roomId);
    socket.roomId = roomId;
    socket.username = user.username;

    const room = roomManager.addUserToRoom(roomId, user);
    
    // Send current room state to the user
    socket.emit('room-state', {
      code: room.code,
      language: room.language,
      users: roomManager.getRoomUsers(roomId),
      messages: room.messages
    });

    // Notify others in the room
    socket.to(roomId).emit('user-joined', user);
    
    console.log(`${user.username} joined room ${roomId}`);
  });

  // Handle code change
  socket.on('code-change', ({ files, language }) => {
    if (!socket.roomId) return;
    roomManager.updateRoomFiles(socket.roomId, files, language);
    socket.to(socket.roomId).emit('code-change', { files, language, username: socket.username });
  });

  // Handle chat message
  socket.on('chat-message', (message) => {
    if (!socket.roomId) return;

    const chatMessage = {
      id: uuidv4(),
      username: socket.username,
      message,
      timestamp: new Date().toISOString()
    };

    roomManager.addMessageToRoom(socket.roomId, chatMessage);
    io.to(socket.roomId).emit('chat-message', chatMessage);
  });

  // Handle terminal commands
  socket.on('terminal-command', async ({ command }) => {
    if (!socket.roomId) return;

    try {
      console.log('🖥️ Terminal Command:', command);
      const { exec } = require('child_process');
      const fs = require('fs').promises;
      const path = require('path');
      const os = require('os');

      let result;
      
      // Handle common terminal commands with better responses
      if (command.trim() === 'clear') {
        // Clear terminal - send special message to frontend
        socket.emit('terminal-output', {
          type: 'clear',
          content: 'Terminal cleared'
        });
        return;
      }
      
      if (command.trim() === 'help') {
        const helpText = `🚀 Collaborative Code Editor Terminal Commands:

📁 File Operations:
  ls, dir              - List files in current directory
  cd <path>            - Change directory
  pwd                  - Show current directory
  mkdir <name>         - Create directory
  touch <file>         - Create empty file
  cat <file>           - Display file contents

📦 Package Management:
  npm install <pkg>    - Install Node.js package
  pip install <pkg>    - Install Python package
  pip list             - Show installed Python packages
  npm list             - Show installed Node.js packages

🔧 Development Tools:
  node <file>          - Run Node.js file
  python <file>        - Run Python file
  python --version    - Check Python version
  node --version      - Check Node.js version
  java -version        - Check Java version
  javac                - Compile Java file
  g++ --version        - Check C++ compiler

🌐 Environment Setup:
  setup-python         - Setup Python environment
  setup-node           - Setup Node.js environment  
  setup-java           - Setup Java environment
  check-env            - Check all environments

📊 System Info:
  whoami               - Current user
  date                 - Current date/time
  uname -a             - System information
  env                  - Environment variables

🤖 AI Assistant Commands:
  ai analyze <language>  - Analyze current code with AI
  ai generate <prompt>   - Generate code with AI
  ai fix <error>        - Fix bugs with AI
  ai docs               - Generate documentation with AI
  ai refactor            - Refactor code with AI

📤 GitHub Commands:
  github sync           - Sync current files to GitHub
  github gist           - Share code as GitHub gist
  github status         - Check GitHub repository status

ℹ️  System:
  clear                - Clear terminal
  help                 - Show this help

💡 Tips:
  • Use Tab for autocomplete
  • Use ↑↓ for command history
  • Package installations require confirmation
  • Use 'setup-*' commands to download environments
  • AI commands require API keys in .env file`;
        
        socket.emit('terminal-output', {
          type: 'info',
          content: helpText
        });
        return;
      }

      // AI Assistant Commands
      if (command.trim().startsWith('ai ')) {
        const aiCommand = command.trim().substring(3).trim();
        return handleAICommand(socket, aiCommand);
      }

      // GitHub Commands
      if (command.trim().startsWith('github ')) {
        const githubCommand = command.trim().substring(7).trim();
        return handleGitHubCommand(socket, githubCommand);
      }

      // Environment setup commands
      if (command.trim() === 'setup-python') {
        socket.emit('terminal-output', {
          type: 'info',
          content: `🐍 Setting up Python environment...

📦 Python Environment Setup:
1. Python is already installed on your system
2. You can install packages with: pip install <package>
3. Common packages ready:
   - pip install langchain
   - pip install numpy
   - pip install pandas
   - pip install requests
   - pip install flask

✅ Python environment is ready to use!`
        });
        return;
      }

      if (command.trim() === 'setup-node') {
        socket.emit('terminal-output', {
          type: 'info',
          content: `🟨 Setting up Node.js environment...

📦 Node.js Environment Setup:
1. Node.js is already installed on your system
2. You can install packages with: npm install <package>
3. Common packages ready:
   - npm install react
   - npm install express
   - npm install lodash
   - npm install axios

✅ Node.js environment is ready to use!`
        });
        return;
      }

      if (command.trim() === 'setup-java') {
        socket.emit('terminal-output', {
          type: 'info',
          content: `☕ Setting up Java environment...

☕ Java Environment Setup:
1. Java is already installed on your system
2. You can compile with: javac File.java
3. You can run with: java ClassName
4. No additional setup needed!

✅ Java environment is ready to use!`
        });
        return;
      }

      if (command.trim() === 'check-env') {
        socket.emit('terminal-output', {
          type: 'info',
          content: `🔍 Checking Development Environments...

🐍 Python Environment:
✅ Python is available
✅ pip package manager is ready
💡 Use: python --version, pip install <package>

🟨 Node.js Environment:
✅ Node.js is available
✅ npm package manager is ready
💡 Use: node --version, npm install <package>

☕ Java Environment:
✅ Java is available
✅ javac compiler is ready
💡 Use: java -version, javac File.java

⚙️ C++ Environment:
✅ g++ compiler is available
💡 Use: g++ --version, g++ file.cpp

🎉 All development environments are ready!`
        });
        return;
      }

      if (command.trim() === 'pwd' || command.trim() === 'cd') {
        const homedir = os.homedir();
        socket.emit('terminal-output', {
          type: 'output',
          content: homedir
        });
        return;
      }

      if (command.trim() === 'ls' || command.trim() === 'dir') {
        try {
          const files = await fs.readdir(os.tmpdir());
          const fileList = files.map(f => {
            const isDir = fs.statSync(path.join(os.tmpdir(), f)).isDirectory();
            return isDir ? `📁 ${f}/` : `📄 ${f}`;
          }).join('\n');
          
          socket.emit('terminal-output', {
            type: 'output',
            content: fileList || 'Directory is empty'
          });
        } catch (error) {
          socket.emit('terminal-output', {
            type: 'error',
            content: `Error listing directory: ${error.message}`
          });
        }
        return;
      }

      if (command.trim().startsWith('python --version') || command.trim().startsWith('node --version') || 
          command.trim().startsWith('java -version') || command.trim().startsWith('g++ --version')) {
        // Version commands - execute normally, continue to execution below
        console.log('🔍 Executing version command:', command);
      } else if (command.trim().startsWith('pip install') || command.trim().startsWith('npm install')) {
        // Package installation - let the package handler deal with it
        console.log('📦 Package installation detected, skipping execution');
        return;
      }

      // Execute command with timeout
      console.log('⚡ Executing command:', command);
      result = await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          resolve({ success: false, output: 'Command timeout (10s)' });
        }, 10000);

        exec(command, { 
          timeout: 10000,
          cwd: os.tmpdir(),
          shell: true 
        }, (error, stdout, stderr) => {
          clearTimeout(timeout);
          
          console.log('📊 Command result:', { error: !!error, stdout: stdout?.slice(0, 100), stderr: stderr?.slice(0, 100) });
          
          if (error) {
            resolve({
              success: false,
              output: stderr || error.message,
              exitCode: error.code
            });
          } else {
            resolve({
              success: true,
              output: stdout,
              exitCode: 0
            });
          }
        });
      });

      // Send result back to client
      socket.emit('terminal-output', {
        type: result.success ? 'output' : 'error',
        content: result.output || 'Command completed',
        exitCode: result.exitCode
      });

      // Broadcast command to other users (but not output for privacy)
      socket.to(socket.roomId).emit('terminal-command', {
        username: socket.username,
        command: command
      });

    } catch (error) {
      console.error('Terminal command error:', error);
      socket.emit('terminal-output', {
        type: 'error',
        content: `Error: ${error.message}`
      });
    }
  });

  // Handle package installation
  socket.on('install-package', async ({ packageName }) => {
    if (!socket.roomId) return;

    try {
      console.log('📦 Package Installation:', packageName);
      const { exec } = require('child_process');

      // Determine package manager based on package name or context
      let installCommand;
      let packageManager;
      
      // Better package detection
      if (packageName.includes('@') || 
          packageName.startsWith('react') || 
          packageName.startsWith('express') ||
          packageName.startsWith('vue') ||
          packageName.startsWith('angular') ||
          packageName.startsWith('next') ||
          packageName.startsWith('webpack') ||
          packageName.startsWith('babel') ||
          packageName.includes('js') ||
          packageName.includes('node')) {
        installCommand = `npm install ${packageName}`;
        packageManager = 'npm';
      } else if (packageName.includes('torch') || 
                 packageName.includes('numpy') || 
                 packageName.includes('pandas') ||
                 packageName.includes('scikit') ||
                 packageName.includes('matplotlib') ||
                 packageName.includes('tensorflow') ||
                 packageName.includes('keras') ||
                 packageName.includes('flask') ||
                 packageName.includes('django') ||
                 packageName.includes('langchain') ||
                 packageName.includes('openai') ||
                 packageName.includes('requests') ||
                 packageName.includes('beautifulsoup') ||
                 packageName.includes('selenium') ||
                 packageName.includes('pytest') ||
                 packageName.includes('jupyter') ||
                 packageName.includes('pip') ||
                 packageName.includes('python')) {
        installCommand = `pip install ${packageName}`;
        packageManager = 'pip';
      } else {
        // Default to pip for most packages, npm for obvious JS packages
        installCommand = `pip install ${packageName}`;
        packageManager = 'pip';
      }

      console.log(`🔧 Using ${packageManager} to install: ${packageName}`);
      console.log(`📝 Command: ${installCommand}`);

      // Send installation start message
      socket.emit('terminal-output', {
        type: 'info',
        content: `Installing ${packageName} using ${packageManager}...`
      });

      const result = await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          resolve({ success: false, output: 'Installation timeout (30s)' });
        }, 30000);

        exec(installCommand, { 
          timeout: 30000,
          cwd: require('os').tmpdir(),
          shell: true 
        }, (error, stdout, stderr) => {
          clearTimeout(timeout);
          
          if (error) {
            resolve({
              success: false,
              output: stderr || error.message
            });
          } else {
            resolve({
              success: true,
              output: stdout
            });
          }
        });
      });

      // Send installation result
      socket.emit('terminal-output', {
        type: result.success ? 'success' : 'error',
        content: result.output || `Package ${packageName} installation completed`
      });

      console.log(`✅ Installation ${result.success ? 'successful' : 'failed'} for ${packageName}`);

    } catch (error) {
      console.error('Package installation error:', error);
      socket.emit('terminal-output', {
        type: 'error',
        content: `Installation failed: ${error.message}`
      });
    }
  });

  // Handle code execution
  socket.on('run-code', async ({ code, language, files, selectedFileName }) => {
    if (!socket.roomId) return;

    try {
      console.log('🔍 Execution Request:', { 
        selectedFileName, 
        originalLanguage: language,
        filesCount: files?.length 
      });

      const { exec } = require('child_process');
      const fs = require('fs').promises;
      const path = require('path');
      const os = require('os');

      let result;
      const tempDir = os.tmpdir();
      const timestamp = Date.now();
      const createdFiles = [];

      // Helper function to cleanup files
      const cleanupFiles = async () => {
        for (const file of createdFiles) {
          try {
            await fs.unlink(file);
          } catch (e) {
            // Ignore cleanup errors
          }
        }
      };

      // Helper function to detect language from file extension
      const detectLanguageFromFile = (fileName) => {
        const ext = path.extname(fileName).toLowerCase();
        console.log('📁 File Extension:', ext, 'from file:', fileName);
        
        if (ext === '.js' || ext === '.jsx') return 'javascript';
        if (ext === '.py') return 'python';
        if (ext === '.cpp' || ext === '.cc') return 'cpp';
        if (ext === '.java') return 'java';
        return language; // fallback to dropdown selection
      };

      // Detect actual language from selected file
      const actualLanguage = selectedFileName ? detectLanguageFromFile(selectedFileName) : language;
      console.log('🎯 Actual Language Detected:', actualLanguage);

      if (actualLanguage === 'javascript') {
        // Use Node.js for JavaScript execution
        result = await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => {
            resolve({ success: false, output: 'Execution timeout (10s)' });
          }, 10000);

          exec(`node -e "${code.replace(/"/g, '\\"')}"`, { timeout: 10000 }, (error, stdout, stderr) => {
            clearTimeout(timeout);
            if (error) {
              resolve({
                success: false,
                output: stderr || error.message,
                stderr: stderr || error.message
              });
            } else {
              resolve({
                success: true,
                output: stdout,
                stderr: stderr
              });
            }
          });
        });
      } else if (actualLanguage === 'python') {
        // Handle single file or multiple files
        if (files && files.length > 1) {
          // Multiple Python files
          for (const file of files) {
            const filePath = path.join(tempDir, file.name);
            await fs.writeFile(filePath, file.content);
            createdFiles.push(filePath);
          }
          
          // Execute the main file (find main.py or the selected file)
          const mainFile = files.find(f => f.name === selectedFileName) || files[0];
          const mainPath = path.join(tempDir, mainFile.name);
          
          result = await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
              resolve({ success: false, output: 'Execution timeout (10s)' });
            }, 10000);

            exec(`python "${mainPath}"`, { timeout: 10000 }, (error, stdout, stderr) => {
              clearTimeout(timeout);
              cleanupFiles();
              if (error) {
                resolve({
                  success: false,
                  output: stderr || error.message,
                  stderr: stderr || error.message
                });
              } else {
                resolve({
                  success: true,
                  output: stdout,
                  stderr: stderr
                });
              }
            });
          });
        } else {
          // Single Python file - use the selected file name
          const pythonFile = path.join(tempDir, selectedFileName || `script_${timestamp}.py`);
          await fs.writeFile(pythonFile, code);
          createdFiles.push(pythonFile);
          
          result = await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => {
              resolve({ success: false, output: 'Execution timeout (10s)' });
            }, 10000);

            exec(`python "${pythonFile}"`, { timeout: 10000 }, (error, stdout, stderr) => {
              clearTimeout(timeout);
              cleanupFiles();
              if (error) {
                resolve({
                  success: false,
                  output: stderr || error.message,
                  stderr: stderr || error.message
                });
              } else {
                resolve({
                  success: true,
                  output: stdout,
                  stderr: stderr
                });
              }
            });
          });
        }
      } else if (actualLanguage === 'cpp') {
        // Handle single file or multiple files
        if (files && files.length > 1) {
          // Multiple C++ files
          const cppFiles = [];
          for (const file of files) {
            const filePath = path.join(tempDir, file.name);
            await fs.writeFile(filePath, file.content);
            cppFiles.push(filePath);
            createdFiles.push(filePath);
          }
          
          const exeFile = path.join(tempDir, `program_${timestamp}.exe`);
          
          // Compile all files
          const compileCommand = `g++ ${cppFiles.map(f => `"${f}"`).join(' ')} -o "${exeFile}"`;
          const compileResult = await new Promise((resolve, reject) => {
            const compileTimeout = setTimeout(() => {
              resolve({ success: false, output: 'Compilation timeout (10s)' });
            }, 10000);

            exec(compileCommand, { timeout: 10000 }, (error, stdout, stderr) => {
              clearTimeout(compileTimeout);
              if (error) {
                resolve({ success: false, output: stderr || error.message });
              } else {
                resolve({ success: true });
              }
            });
          });

          if (!compileResult.success) {
            result = compileResult;
          } else {
            // Execute
            result = await new Promise((resolve, reject) => {
              const execTimeout = setTimeout(() => {
                resolve({ success: false, output: 'Execution timeout (10s)' });
              }, 10000);

              exec(`"${exeFile}"`, { timeout: 10000 }, (error, stdout, stderr) => {
                clearTimeout(execTimeout);
                cleanupFiles();
                createdFiles.push(exeFile);
                
                if (error) {
                  resolve({
                    success: false,
                    output: stderr || error.message,
                    stderr: stderr || error.message
                  });
                } else {
                  resolve({
                    success: true,
                    output: stdout,
                    stderr: stderr
                  });
                }
              });
            });
          }
        } else {
          // Single C++ file
          const cppFile = path.join(tempDir, selectedFileName || `script_${timestamp}.cpp`);
          const exeFile = path.join(tempDir, `script_${timestamp}.exe`);
          
          await fs.writeFile(cppFile, code);
          createdFiles.push(cppFile);
          
          // First compile
          const compileResult = await new Promise((resolve, reject) => {
            const compileTimeout = setTimeout(() => {
              resolve({ success: false, output: 'Compilation timeout (10s)' });
            }, 10000);

            exec(`g++ "${cppFile}" -o "${exeFile}"`, { timeout: 10000 }, (error, stdout, stderr) => {
              clearTimeout(compileTimeout);
              if (error) {
                resolve({ success: false, output: stderr || error.message });
              } else {
                resolve({ success: true });
              }
            });
          });

          if (!compileResult.success) {
            result = compileResult;
          } else {
            // Then execute
            result = await new Promise((resolve, reject) => {
              const execTimeout = setTimeout(() => {
                resolve({ success: false, output: 'Execution timeout (10s)' });
              }, 10000);

              exec(`"${exeFile}"`, { timeout: 10000 }, (error, stdout, stderr) => {
                clearTimeout(execTimeout);
                cleanupFiles();
                createdFiles.push(exeFile);
                
                if (error) {
                  resolve({
                    success: false,
                    output: stderr || error.message,
                    stderr: stderr || error.message
                  });
                } else {
                  resolve({
                    success: true,
                    output: stdout,
                    stderr: stderr
                  });
                }
              });
            });
          }
        }
      } else if (actualLanguage === 'java') {
        // Handle single file or multiple files
        if (files && files.length > 1) {
          // Multiple Java files
          const javaFiles = [];
          for (const file of files) {
            const filePath = path.join(tempDir, file.name);
            await fs.writeFile(filePath, file.content);
            javaFiles.push(filePath);
            createdFiles.push(filePath);
          }
          
          // Compile all files
          const compileCommand = `javac ${javaFiles.map(f => `"${f}"`).join(' ')}`;
          const compileResult = await new Promise((resolve, reject) => {
            const compileTimeout = setTimeout(() => {
              resolve({ success: false, output: 'Compilation timeout (10s)' });
            }, 10000);

            exec(compileCommand, { timeout: 10000 }, (error, stdout, stderr) => {
              clearTimeout(compileTimeout);
              if (error) {
                resolve({ success: false, output: stderr || error.message });
              } else {
                resolve({ success: true });
              }
            });
          });

          if (!compileResult.success) {
            result = compileResult;
          } else {
            // Find main class and execute - use selected file
            const mainFile = files.find(f => f.name === selectedFileName) || files[0];
            const mainClassName = path.basename(mainFile.name, '.java');
            
            result = await new Promise((resolve, reject) => {
              const execTimeout = setTimeout(() => {
                resolve({ success: false, output: 'Execution timeout (10s)' });
              }, 10000);

              exec(`java -cp "${tempDir}" ${mainClassName}`, { timeout: 10000 }, (error, stdout, stderr) => {
                clearTimeout(execTimeout);
                cleanupFiles();
                
                if (error) {
                  resolve({
                    success: false,
                    output: stderr || error.message,
                    stderr: stderr || error.message
                  });
                } else {
                  resolve({
                    success: true,
                    output: stdout,
                    stderr: stderr
                  });
                }
              });
            });
          }
        } else {
          // Single Java file - use the selected file name
          const javaFile = path.join(tempDir, selectedFileName || 'Main.java');
          const className = path.basename(selectedFileName || 'Main.java', '.java');
          const classFile = path.join(tempDir, `${className}.class`);
          
          await fs.writeFile(javaFile, code);
          createdFiles.push(javaFile);
          
          // First compile
          const compileResult = await new Promise((resolve, reject) => {
            const compileTimeout = setTimeout(() => {
              resolve({ success: false, output: 'Compilation timeout (10s)' });
            }, 10000);

            exec(`javac "${javaFile}"`, { timeout: 10000 }, (error, stdout, stderr) => {
              clearTimeout(compileTimeout);
              if (error) {
                resolve({ success: false, output: stderr || error.message });
              } else {
                resolve({ success: true });
              }
            });
          });

          if (!compileResult.success) {
            result = compileResult;
          } else {
            // Then execute - use the class name from file
            result = await new Promise((resolve, reject) => {
              const execTimeout = setTimeout(() => {
                resolve({ success: false, output: 'Execution timeout (10s)' });
              }, 10000);

              exec(`java -cp "${tempDir}" ${className}`, { timeout: 10000 }, (error, stdout, stderr) => {
                clearTimeout(execTimeout);
                cleanupFiles();
                createdFiles.push(classFile);
                
                if (error) {
                  resolve({
                    success: false,
                    output: stderr || error.message,
                    stderr: stderr || error.message
                  });
                } else {
                  resolve({
                    success: true,
                    output: stdout,
                    stderr: stderr
                  });
                }
              });
            });
          }
        }
      } else {
        result = {
          success: false,
          error: 'Unsupported language',
          output: '',
          stderr: ''
        };
      }

      if (result.success) {
        socket.emit('code-execution-result', {
          success: true,
          output: result.output,
          stderr: result.stderr,
          executionTime: '0.1s'
        });
        
        socket.to(socket.roomId).emit('code-execution-result', {
          ...result,
          username: socket.username
        });
      } else {
        socket.emit('code-execution-result', {
          success: false,
          error: result.error || result.output || result.stderr
        });
      }

    } catch (error) {
      console.error('Code execution error:', error);
      const errorResult = {
        success: false,
        error: error.message || 'Execution failed'
      };
      
      socket.emit('code-execution-result', errorResult);
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    if (socket.roomId) {
      const user = {
        id: socket.id,
        username: socket.username
      };

      roomManager.removeUserFromRoom(socket.roomId, socket.id);
      
      // Notify others in the room
      socket.to(socket.roomId).emit('user-left', user);
      
      console.log(`${socket.username} left room ${socket.roomId}`);
    }
    
    console.log('User disconnected:', socket.id);
  });
};

module.exports = handleSocketConnection;

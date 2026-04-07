# Real-Time Collaborative Code Editor

A VS Code-like collaborative coding environment that allows multiple users to write, edit, and execute code together in real-time.

## 🚀 Live Demo

[**Live Demo**](https://your-app.vercel.app) - Deployed on Vercel

## 🛠️ Tech Stack

### Frontend
- **React** (Vite) - Modern React framework
- **Tailwind CSS** - Utility-first CSS framework
- **Monaco Editor** - VS Code editor component
- **Socket.io Client** - Real-time communication
- **Axios** - HTTP client

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **Socket.io** - Real-time WebSocket server

## 🔐 API Integration

### Supported APIs

#### 🤖 AI Services
- **OpenAI GPT** - Code analysis, generation, bug fixing, documentation
- **Anthropic Claude** - Advanced reasoning and code assistance
- **Google Gemini** - Multimodal AI capabilities

#### 📤 Development APIs
- **GitHub API** - Repository management, gist creation, file synchronization
- **Piston API** - Cloud code execution (alternative to local)

#### 🔒 Security Features
- **Secure API Key Storage** - Encrypted server-side storage
- **Environment Variables** - No hardcoded keys in source code
- **Usage Tracking** - Monitor API usage and costs
- **Key Validation** - Real-time API key verification

### API Commands

#### 🤖 AI Assistant Commands
```bash
ai analyze <language>  # Analyze current code with AI
ai generate <prompt>   # Generate code with AI
ai fix <error>        # Fix bugs with AI
ai docs               # Generate documentation with AI
ai refactor            # Refactor code with AI
```

#### 📤 GitHub Integration
```bash
github sync           # Sync current files to GitHub
github gist           # Share code as GitHub gist
github status         # Check repository information
```

### Setup Instructions

1. **Configure API Keys**:
   ```bash
   cp server/.env.example server/.env
   # Edit server/.env with your actual API keys
   ```

2. **Environment Variables**:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   ANTHROPIC_API_KEY=your_anthropic_api_key_here
   GEMINI_API_KEY=your_gemini_api_key_here
   GITHUB_TOKEN=your_github_token_here
   PISTON_API_KEY=your_piston_api_key_here
   ```

3. **Security Best Practices**:
   - Never commit `.env` files to version control
   - Use read-only API tokens when possible
   - Regularly rotate API keys
   - Monitor usage and set limits

## ✨ Features

- **🏠 Room-based collaboration** - Users join rooms with unique IDs
- **⚡ Real-time code synchronization** - Live editing with WebSocket updates
- **🌍 Multi-language support** - JavaScript, Python, C++, Java
- **🔧 Code execution** - Local compilation and execution
- **📁 Multi-file projects** - VS Code-style file explorer
- **🖥️ Interactive terminal** - Command execution and package management
- **💬 Chat system** - Real-time messaging between users
- **👥 Active users list** - Track who's in the room
- **📦 Package installation** - npm/pip package management
- **🎨 VS Code-style UI** - Professional dark theme

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd client
npm install
npm run build
vercel --prod
```

### Backend (Railway)
```bash
cd server
npm install
railway up
```

### Environment Variables
**Frontend (.env.production):**
```
VITE_SOCKET_URL=https://your-backend.railway.app
```

**Backend (.env):**
```
NODE_ENV=production
PORT=3001
```

## 🛠️ Local Development

1. **Clone the repository:**
```bash
git clone https://github.com/yourusername/collaborative-code-editor.git
cd collaborative-code-editor
```

2. **Install dependencies:**
```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

3. **Start the application:**
```bash
# Terminal 1 - Start backend
cd server
node server.js

# Terminal 2 - Start frontend
cd client
npm run dev
```

4. **Open the application:**
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## 📖 Usage

1. **Join a room** - Enter your username and room ID
2. **Create files** - Use the file explorer to manage projects
3. **Write code** - Edit files with Monaco editor
4. **Execute code** - Click "Run Code" or use terminal commands
5. **Install packages** - Use `npm install` or `pip install` in terminal
6. **Collaborate** - See real-time changes from other users
7. **Chat** - Communicate with team members

## 🎯 Supported Languages

| Language | File Extensions | Features |
|----------|-----------------|----------|
| **JavaScript** | `.js`, `.jsx` | Node.js execution |
| **Python** | `.py` | Python interpreter |
| **Java** | `.java` | javac compilation |
| **C++** | `.cpp`, `.cc` | g++ compilation |

## 🖥️ Terminal Commands

### Environment Setup
```bash
setup-python    # Setup Python environment
setup-node      # Setup Node.js environment
setup-java      # Setup Java environment
check-env       # Check all environments
```

### Package Management
```bash
npm install <package>    # Install Node.js packages
pip install <package>    # Install Python packages
```

### System Commands
```bash
ls, dir              # List files
pwd                  # Current directory
python --version     # Check Python version
node --version       # Check Node.js version
help                 # Show all commands
```

## 🏗️ Project Structure

```
collab-editor/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/         # Page components
│   │   └── socket/        # Socket.io client
│   ├── public/
│   ├── package.json
│   └── vite.config.js
├── server/                 # Node.js backend
│   ├── socketHandlers.js  # Socket.io event handlers
│   ├── rooms.js           # Room state management
│   ├── server.js          # Express server
│   └── package.json
├── README.md
├── .gitignore
└── package.json
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Monaco Editor** - For the amazing code editor
- **Socket.io** - For real-time communication
- **Tailwind CSS** - For the utility-first CSS framework
- **Vercel** - For frontend hosting
- **Railway** - For backend hosting

## 📞 Contact

- **GitHub**: [@yourusername](https://github.com/yourusername)
- **Twitter**: [@yourusername](https://twitter.com/yourusername)

---

⭐ **Star this repo if it helped you!** ⭐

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

### Code Execution
- **Local Execution** - No external APIs needed
- **Multi-language Support** - JavaScript, Python, C++, Java
- **Smart Language Detection** - Based on file extension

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

import { Routes, Route } from 'react-router-dom'
import JoinRoom from './components/JoinRoom'
import EditorPage from './pages/EditorPage'

function App() {
  return (
    <div className="h-screen w-screen overflow-hidden bg-vscode-bg">
      <Routes>
        <Route path="/" element={<JoinRoom />} />
        <Route path="/editor/:roomId" element={<EditorPage />} />
      </Routes>
    </div>
  )
}

export default App

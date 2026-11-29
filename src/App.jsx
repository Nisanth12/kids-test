import { useCallback, useRef, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Editor from './pages/Editor'
import AiImport from './pages/AiImport'
import Play from './pages/Play'
import Icon from './components/Icon'

export default function App() {
  const [toast, setToast] = useState('')
  const timerRef = useRef(null)

  const showToast = useCallback((msg) => {
    setToast(msg)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setToast(''), 2800)
  }, [])

  return (
    <div className="portal-shell">
      {toast && (
        <div className="toast-banner" role="status">
          <span style={{ color: '#34d399', display: 'inline-flex' }}>
            <Icon name="check-circle" size={16} />
          </span>
          <span>{toast}</span>
        </div>
      )}

      <div className="app-frame">
        <Routes>
          <Route path="/" element={<Home onToast={showToast} />} />
          <Route path="/create/image" element={<Editor mode="image" onToast={showToast} />} />
          <Route path="/create/manual" element={<Editor mode="manual" onToast={showToast} />} />
          <Route path="/create/ai" element={<AiImport onToast={showToast} />} />
          <Route path="/edit/:id" element={<Editor onToast={showToast} />} />
          <Route path="/t/:id" element={<Play />} />
          <Route path="/play" element={<Play />} />
        </Routes>
      </div>
    </div>
  )
}
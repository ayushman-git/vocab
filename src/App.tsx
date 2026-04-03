import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { AppProvider, useApp } from './store/AppContext'
import { HomePage } from './pages/HomePage'
import { WordsPage } from './pages/WordsPage'
import { StudyPage } from './pages/StudyPage'
import { useTheme } from './hooks/useTheme'

function Nav() {
  const { state } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const { theme, toggle } = useTheme()

  const at = (path: string) => location.pathname === path

  return (
    <nav className="app-nav">
      <div className="nav-brand" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
        Lexi<span>con</span>
      </div>
      <div className="nav-links">
        <button
          className={`nav-link ${at('/') ? 'nav-link-active' : ''}`}
          onClick={() => navigate('/')}
        >
          Overview
        </button>
        <button
          className={`nav-link ${at('/library') ? 'nav-link-active' : ''}`}
          onClick={() => navigate('/library')}
        >
          Library
        </button>
        {state.activeSession && (
          <button
            className={`nav-link nav-link-live ${at('/study') ? 'nav-link-active' : ''}`}
            onClick={() => navigate('/study')}
          >
            <span className="nav-live-dot" />
            Session
          </button>
        )}
        <button
          className="nav-theme-btn"
          onClick={toggle}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? '☀' : '☾'}
        </button>
      </div>
    </nav>
  )
}

function AppContent() {
  return (
    <div className="app">
      <Nav />
      <main className="app-main">
        <Routes>
          <Route path="/"        element={<HomePage />} />
          <Route path="/library" element={<WordsPage />} />
          <Route path="/study"   element={<StudyPage />} />
          <Route path="*"        element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}

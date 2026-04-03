import { AppProvider, useApp } from './store/AppContext'
import { HomePage } from './pages/HomePage'
import { WordsPage } from './pages/WordsPage'
import { StudyPage } from './pages/StudyPage'
import { useTheme } from './hooks/useTheme'

function Nav() {
  const { state, dispatch } = useApp()
  const { currentView } = state
  const nav = (view: typeof currentView) => dispatch({ type: 'NAVIGATE', view })
  const { theme, toggle } = useTheme()

  return (
    <nav className="app-nav">
      <div className="nav-brand">
        Lexi<span>con</span>
      </div>
      <div className="nav-links">
        <button
          className={`nav-link ${currentView === 'home' ? 'nav-link-active' : ''}`}
          onClick={() => nav('home')}
        >
          Overview
        </button>
        <button
          className={`nav-link ${currentView === 'words' ? 'nav-link-active' : ''}`}
          onClick={() => nav('words')}
        >
          Library
        </button>
        {state.activeSession && (
          <button
            className={`nav-link nav-link-live ${currentView === 'study' ? 'nav-link-active' : ''}`}
            onClick={() => nav('study')}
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
  const { state } = useApp()
  return (
    <div className="app">
      <Nav />
      <main className="app-main">
        {state.currentView === 'home'  && <HomePage />}
        {state.currentView === 'words' && <WordsPage />}
        {state.currentView === 'study' && <StudyPage />}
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

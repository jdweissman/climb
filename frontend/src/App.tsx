import { Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Prospects from './pages/Prospects'
import Campaigns from './pages/Campaigns'
import Settings from './pages/Settings'

function App() {
  return (
    <div className="app">
      <nav className="sidebar">
        <div className="logo">
          <h1>🧗 Climb</h1>
        </div>
        <ul className="nav-links">
          <li><a href="/">Dashboard</a></li>
          <li><a href="/prospects">Prospects</a></li>
          <li><a href="/campaigns">Campaigns</a></li>
          <li><a href="/settings">Settings</a></li>
        </ul>
      </nav>
      <main className="content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/prospects" element={<Prospects />} />
          <Route path="/campaigns" element={<Campaigns />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  )
}

export default App

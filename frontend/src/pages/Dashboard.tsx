import { useState, useEffect } from 'react'

function Dashboard() {
  const [stats, setStats] = useState({
    sent: 0,
    opened: 0,
    replied: 0,
    meetingsBooked: 0
  })

  useEffect(() => {
    // TODO: Fetch real stats from API
    // fetch('/api/outreach/stats').then(r => r.json()).then(d => setStats(d.stats))
  }, [])

  return (
    <div>
      <h1>Dashboard</h1>
      <p className="text-muted">Welcome to Climb. Here's your outbound overview.</p>
      
      <div className="stats-grid" style={{ marginTop: '2rem' }}>
        <div className="stat-card">
          <h3>Emails Sent</h3>
          <div className="value">{stats.sent}</div>
        </div>
        <div className="stat-card">
          <h3>Opened</h3>
          <div className="value">{stats.opened}</div>
        </div>
        <div className="stat-card">
          <h3>Replied</h3>
          <div className="value">{stats.replied}</div>
        </div>
        <div className="stat-card">
          <h3>Meetings Booked</h3>
          <div className="value">{stats.meetingsBooked}</div>
        </div>
      </div>

      <div className="card">
        <h2>Quick Start</h2>
        <p style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>
          New to Climb? Here's how to get started:
        </p>
        <ol style={{ marginLeft: '1.5rem', lineHeight: '2' }}>
          <li>Import your prospects from CSV or LinkedIn</li>
          <li>Create your first campaign with email templates</li>
          <li>Launch and let AI handle personalization</li>
          <li>Track responses and book meetings</li>
        </ol>
      </div>

      <div className="card">
        <h2>Recent Activity</h2>
        <div className="empty-state">
          <h3>No activity yet</h3>
          <p>Start your first campaign to see activity here</p>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

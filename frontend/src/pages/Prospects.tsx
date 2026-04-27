import { useState, useEffect } from 'react'

interface Prospect {
  id: string
  name: string
  email: string
  company?: string
  title?: string
  tags?: string[]
}

function Prospects() {
  const [prospects, setProspects] = useState<Prospect[]>([])
  const [loading, setLoading] = useState(true)
  const [showImport, setShowImport] = useState(false)

  useEffect(() => {
    fetchProspects()
  }, [])

  async function fetchProspects() {
    try {
      const res = await fetch('/api/prospects', {
        headers: { 'x-tenant-id': 'demo-tenant' } // TODO: Real auth
      })
      const data = await res.json()
      setProspects(data.prospects || [])
    } catch (error) {
      console.error('Failed to fetch prospects:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Prospects</h1>
        <div>
          <button className="btn btn-secondary" onClick={() => setShowImport(!showImport)}>
            Import CSV
          </button>
          <button className="btn btn-primary" style={{ marginLeft: '0.5rem' }}>
            Add Prospect
          </button>
        </div>
      </div>

      {showImport && (
        <div className="card">
          <h2>Import Prospects</h2>
          <p style={{ marginBottom: '1rem', color: 'var(--text-muted)' }}>
            Upload a CSV with columns: name, email, company, title
          </p>
          <input type="file" accept=".csv" />
          <button className="btn btn-primary">Upload</button>
        </div>
      )}

      <div className="card">
        {loading ? (
          <p>Loading prospects...</p>
        ) : prospects.length === 0 ? (
          <div className="empty-state">
            <h3>No prospects yet</h3>
            <p>Import a CSV or add prospects manually to get started</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Company</th>
                <th>Title</th>
                <th>Tags</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {prospects.map(prospect => (
                <tr key={prospect.id}>
                  <td>{prospect.name}</td>
                  <td>{prospect.email}</td>
                  <td>{prospect.company || '-'}</td>
                  <td>{prospect.title || '-'}</td>
                  <td>
                    {prospect.tags?.map(tag => (
                      <span key={tag} className="badge badge-draft" style={{ marginRight: '0.25rem' }}>
                        {tag}
                      </span>
                    ))}
                  </td>
                  <td>
                    <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default Prospects

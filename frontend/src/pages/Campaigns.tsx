import { useState, useEffect } from 'react'

interface Campaign {
  id: string
  name: string
  status: 'draft' | 'active' | 'paused' | 'completed'
  created_at: string
}

function Campaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)

  useEffect(() => {
    fetchCampaigns()
  }, [])

  async function fetchCampaigns() {
    try {
      const res = await fetch('/api/campaigns', {
        headers: { 'x-tenant-id': 'demo-tenant' }
      })
      const data = await res.json()
      setCampaigns(data.campaigns || [])
    } catch (error) {
      console.error('Failed to fetch campaigns:', error)
    } finally {
      setLoading(false)
    }
  }

  async function launchCampaign(id: string) {
    try {
      await fetch(`/api/campaigns/${id}/launch`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-tenant-id': 'demo-tenant'
        }
      })
      fetchCampaigns()
    } catch (error) {
      console.error('Failed to launch campaign:', error)
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Campaigns</h1>
        <button className="btn btn-primary" onClick={() => setShowCreate(!showCreate)}>
          New Campaign
        </button>
      </div>

      {showCreate && (
        <div className="card">
          <h2>Create Campaign</h2>
          <div style={{ marginTop: '1rem' }}>
            <input type="text" placeholder="Campaign name" />
            <textarea placeholder="Email template..." rows={6} />
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-primary">Create Campaign</button>
              <button className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="card">
        {loading ? (
          <p>Loading campaigns...</p>
        ) : campaigns.length === 0 ? (
          <div className="empty-state">
            <h3>No campaigns yet</h3>
            <p>Create your first campaign to start outbound</p>
            <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => setShowCreate(true)}>
              Create Campaign
            </button>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map(campaign => (
                <tr key={campaign.id}>
                  <td>{campaign.name}</td>
                  <td>
                    <span className={`badge badge-${campaign.status}`}>
                      {campaign.status}
                    </span>
                  </td>
                  <td>{new Date(campaign.created_at).toLocaleDateString()}</td>
                  <td>
                    {campaign.status === 'draft' && (
                      <button 
                        className="btn btn-primary" 
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                        onClick={() => launchCampaign(campaign.id)}
                      >
                        Launch
                      </button>
                    )}
                    {campaign.status === 'active' && (
                      <button className="btn btn-secondary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>
                        Pause
                      </button>
                    )}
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

export default Campaigns

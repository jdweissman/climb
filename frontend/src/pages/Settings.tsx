function Settings() {
  return (
    <div>
      <h1>Settings</h1>
      
      <div className="card" style={{ marginTop: '2rem' }}>
        <h2>Account</h2>
        <div style={{ marginTop: '1rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem' }}>Company Name</label>
          <input type="text" placeholder="Your company" />
          
          <label style={{ display: 'block', marginBottom: '0.5rem' }}>Email</label>
          <input type="email" placeholder="you@company.com" />
          
          <button className="btn btn-primary">Save Changes</button>
        </div>
      </div>

      <div className="card">
        <h2>Email Provider</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Connect your email provider to send outbound campaigns
        </p>
        <select>
          <option>Select provider...</option>
          <option>SendGrid</option>
          <option>Resend</option>
          <option>SMTP</option>
        </select>
        <input type="text" placeholder="API Key or SMTP Host" />
        <button className="btn btn-primary">Connect</button>
      </div>

      <div className="card">
        <h2>AI Settings</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Configure AI personalization settings
        </p>
        <label style={{ display: 'block', marginBottom: '0.5rem' }}>OpenAI API Key</label>
        <input type="password" placeholder="sk-..." />
        <button className="btn btn-primary">Save API Key</button>
      </div>

      <div className="card">
        <h2>Danger Zone</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
          Irreversible actions
        </p>
        <button className="btn btn-secondary" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
          Delete All Data
        </button>
      </div>
    </div>
  )
}

export default Settings

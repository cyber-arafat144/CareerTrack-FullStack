import { useState, useEffect } from 'react';
import './App.css';

// আপনার Render ব্যাকএন্ডের মূল লিংকটি এখানে বসান (শেষে /api ছাড়া)
const BASE_URL = 'https://careertrack-backend-1djy.onrender.com';

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('ct_user')));
  const [isRegister, setIsRegister] = useState(false);
  const [authForm, setAuthForm] = useState({ fullName: '', username: '', password: '' });
  const [authError, setAuthError] = useState('');

  const [applications, setApplications] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    companyName: '',
    companyLocation: '',
    companyWebsite: '',
    position: '',
    jobType: 'INTERNSHIP',
    status: 'APPLIED',
    appliedDate: new Date().toISOString().split('T')[0],
    deadline: '',
    interviewDateTime: '',
    notes: ''
  });

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [appRes, compRes] = await Promise.all([
        fetch(`${BASE_URL}/api/applications/user/${user.id}`),
        fetch(`${BASE_URL}/api/applications/companies`)
      ]);
      if (appRes.ok) setApplications(await appRes.json());
      if (compRes.ok) setCompanies(await compRes.json());
    } catch (err) {
      console.error('Error fetching data:', err);
    }
    setLoading(false);
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
    try {
      const res = await fetch(`${BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm)
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.message || 'Authentication failed');
        return;
      }
      localStorage.setItem('ct_user', JSON.stringify(data));
      setUser(data);
    } catch {
      setAuthError('Server waking up or unreachable. Try again in 30 seconds.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('ct_user');
    setUser(null);
    setApplications([]);
  };

  const handleCreateApp = async (e) => {
    e.preventDefault();
    if (!formData.companyName || !formData.position) return;
    try {
      const res = await fetch(`${BASE_URL}/api/applications/user/${user.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setFormData({
          companyName: '', companyLocation: '', companyWebsite: '',
          position: '', jobType: 'INTERNSHIP', status: 'APPLIED',
          appliedDate: new Date().toISOString().split('T')[0],
          deadline: '', interviewDateTime: '', notes: ''
        });
        fetchData();
      }
    } catch (err) {
      console.error('Save failed:', err);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    let interviewDateTime = null;
    if (newStatus === 'INTERVIEW') {
      const dt = prompt('Enter Interview Date & Time (YYYY-MM-DDTHH:MM), e.g., 2026-12-15T10:30:');
      if (dt) interviewDateTime = dt;
    }
    await fetch(`${BASE_URL}/api/applications/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus, interviewDateTime })
    });
    fetchData();
  };

  const handleDelete = async (id) => {
    await fetch(`${BASE_URL}/api/applications/${id}`, { method: 'DELETE' });
    fetchData();
  };

  // Modern Dark Login / Register Screen
  if (!user) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
        <div className="card-glass" style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}>
          <div className="header-user" style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
            <h1>CareerTrack</h1>
          </div>
          <p style={{ margin: '0 0 1.5rem', color: '#94a3b8', fontSize: '0.9rem', textAlign: 'center' }}>
            {isRegister ? 'Create an account to track your applications' : 'Sign in to access your personal tracker'}
          </p>
          {authError && (
            <div className="badge-expired" style={{ display: 'block', padding: '0.7rem', marginBottom: '1rem', textAlign: 'center' }}>
              {authError}
            </div>
          )}
          <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {isRegister && (
              <input className="input-style" type="text" placeholder="Full Name" required value={authForm.fullName}
                onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })} />
            )}
            <input className="input-style" type="text" placeholder="Username / ID" required value={authForm.username}
              onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })} />
            <input className="input-style" type="password" placeholder="Password" required value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} />
            <button type="submit" className="btn-primary">
              {isRegister ? 'Register' : 'Login'}
            </button>
          </form>
          <p style={{ marginTop: '1.2rem', textAlign: 'center', fontSize: '0.85rem', color: '#94a3b8' }}>
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button onClick={() => setIsRegister(!isRegister)} style={{ background: 'none', border: 'none', color: '#60a5fa', fontWeight: 'bold', cursor: 'pointer' }}>
              {isRegister ? 'Login' : 'Register'}
            </button>
          </p>
        </div>
      </div>
    );
  }

  // Analytics & Filtering
  const totalCount = applications.length;
  const appliedCount = applications.filter(a => a.status === 'APPLIED').length;
  const interviewCount = applications.filter(a => a.status === 'INTERVIEW').length;
  const offerCount = applications.filter(a => a.status === 'OFFER').length;
  const upcomingInterviews = applications.filter(a => a.status === 'INTERVIEW' && a.interviewDateTime);

  const filteredApps = applications.filter(app => {
    const matchesSearch = app.company?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          app.position.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="app-container">
      {/* Header */}
      <div className="app-header">
        <div className="header-user">
          <h1>CareerTrack</h1>
          <p style={{ margin: '0.35rem 0 0', color: '#94a3b8', fontSize: '0.9rem' }}>
            Welcome, <strong style={{ color: '#fff' }}>{user.fullName}</strong> (@{user.username})
          </p>
        </div>
        <button onClick={handleLogout} className="btn-danger" style={{ padding: '0.6rem 1.2rem', fontWeight: 'bold' }}>
          Logout
        </button>
      </div>

      {/* Dashboard Analytics */}
      <div className="analytics-grid">
        <div className="analytics-card card-total">
          <div className="card-label">TOTAL APPLICATIONS</div>
          <div className="card-value">{totalCount}</div>
        </div>
        <div className="analytics-card card-applied">
          <div className="card-label">APPLIED</div>
          <div className="card-value">{appliedCount}</div>
        </div>
        <div className="analytics-card card-interviews">
          <div className="card-label">INTERVIEWS</div>
          <div className="card-value">{interviewCount}</div>
        </div>
        <div className="analytics-card card-offers">
          <div className="card-label">OFFERS</div>
          <div className="card-value">{offerCount}</div>
        </div>
      </div>

      {/* Upcoming Interview Schedule Banner */}
      {upcomingInterviews.length > 0 && (
        <div className="card-glass" style={{ borderLeft: '4px solid #f59e0b', background: 'rgba(245, 158, 11, 0.08)' }}>
          <strong style={{ color: '#fbbf24' }}>Upcoming Interview Schedule:</strong>
          <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.2rem', color: '#fde68a' }}>
            {upcomingInterviews.map(item => (
              <li key={item.id}>
                <strong>{item.company?.name}</strong> ({item.position}) — {new Date(item.interviewDateTime).toLocaleString()}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Add New Application Form */}
      <div className="card-glass">
        <h3 style={{ marginTop: 0, marginBottom: '1.2rem' }}>+ Add New Job / Internship Application</h3>
        <form onSubmit={handleCreateApp} className="form-grid">
          <input className="input-style" type="text" placeholder="Company Name *" required value={formData.companyName}
            onChange={(e) => setFormData({ ...formData, companyName: e.target.value })} />
          <input className="input-style" type="text" placeholder="Location (e.g. Dhaka / Remote)" value={formData.companyLocation}
            onChange={(e) => setFormData({ ...formData, companyLocation: e.target.value })} />
          <input className="input-style" type="text" placeholder="Position / Role *" required value={formData.position}
            onChange={(e) => setFormData({ ...formData, position: e.target.value })} />
          <select className="input-style" value={formData.jobType} onChange={(e) => setFormData({ ...formData, jobType: e.target.value })}>
            <option value="INTERNSHIP">Internship</option>
            <option value="FULL_TIME">Full-Time</option>
            <option value="PART_TIME">Part-Time</option>
            <option value="REMOTE">Remote</option>
          </select>
          <select className="input-style" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
            <option value="APPLIED">Applied</option>
            <option value="INTERVIEW">Interview</option>
            <option value="OFFER">Offer</option>
            <option value="REJECTED">Rejected</option>
          </select>
          <div>
            <small style={{ color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Applied Date</small>
            <input className="input-style" style={{ width: '100%', boxSizing: 'border-box' }} type="date" value={formData.appliedDate}
              onChange={(e) => setFormData({ ...formData, appliedDate: e.target.value })} />
          </div>
          <div>
            <small style={{ color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Deadline (Reminder)</small>
            <input className="input-style" style={{ width: '100%', boxSizing: 'border-box' }} type="date" value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })} />
          </div>
          {formData.status === 'INTERVIEW' && (
            <div>
              <small style={{ color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Interview Date & Time</small>
              <input className="input-style" style={{ width: '100%', boxSizing: 'border-box' }} type="datetime-local" value={formData.interviewDateTime}
                onChange={(e) => setFormData({ ...formData, interviewDateTime: e.target.value })} />
            </div>
          )}
          <input className="input-style" type="text" placeholder="Notes (Meeting link, referral...)" value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
          <button type="submit" className="btn-primary">
            Save Application
          </button>
        </form>
      </div>

      {/* Applications Table */}
      <div className="card-glass">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.2rem', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>My Applications</h3>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <input className="input-style" type="text" placeholder="Search company or role..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)} style={{ padding: '0.5rem 0.8rem' }} />
            <select className="input-style" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} style={{ padding: '0.5rem 0.8rem' }}>
              <option value="ALL">All Statuses</option>
              <option value="APPLIED">Applied</option>
              <option value="INTERVIEW">Interview</option>
              <option value="OFFER">Offer</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        {loading ? <p style={{ color: '#94a3b8' }}>Loading applications...</p> : (
          <div className="table-container">
            <table className="table-style">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Position</th>
                  <th>Type</th>
                  <th>Deadline & Reminder</th>
                  <th>Interview</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.map(app => (
                  <tr key={app.id}>
                    <td>
                      <strong>{app.company?.name}</strong>
                      {app.company?.location && <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{app.company.location}</div>}
                    </td>
                    <td>{app.position}</td>
                    <td style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>{app.jobType}</td>
                    <td>
                      {app.deadline || '-'}
                      {app.deadlineAlert === 'URGENT' && <span className="badge-urgent" style={{ marginLeft: '8px' }}>Due Soon!</span>}
                      {app.deadlineAlert === 'EXPIRED' && <span className="badge-expired" style={{ marginLeft: '8px' }}>Expired</span>}
                    </td>
                    <td style={{ fontSize: '0.85rem', color: '#cbd5e1' }}>
                      {app.interviewDateTime ? new Date(app.interviewDateTime).toLocaleString() : '-'}
                    </td>
                    <td>
                      <span className="badge-status">{app.status}</span>
                    </td>
                    <td style={{ display: 'flex', gap: '0.5rem' }}>
                      <select className="input-style" value={app.status} onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        style={{ padding: '0.35rem 0.5rem', fontSize: '0.8rem' }}>
                        <option value="APPLIED">Applied</option>
                        <option value="INTERVIEW">Interview</option>
                        <option value="OFFER">Offer</option>
                        <option value="REJECTED">Rejected</option>
                      </select>
                      <button onClick={() => handleDelete(app.id)} className="btn-danger">
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Company Management Directory */}
{(() => {
  const myCompanies = Array.from(
    new Map(applications.filter(a => a.company).map(a => [a.company.id, a.company])).values()
  );
  return (
    <div className="card-glass">
      <h3 style={{ marginTop: 0 }}>Managed Companies Directory ({myCompanies.length})</h3>
      {myCompanies.length === 0 ? (
        <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.9rem' }}>No companies added yet.</p>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          {myCompanies.map(c => (
            <div key={c.id} style={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.08)', padding: '0.6rem 1rem', borderRadius: '10px' }}>
              <strong>{c.name}</strong> {c.location && <span style={{ color: '#94a3b8', fontSize: '0.85rem' }}>• {c.location}</span>}
            </div>
          ))}
        </div>
      )}
      </div>
      );
    })()}
    </div>
  );
}

export default App;
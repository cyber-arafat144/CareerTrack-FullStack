import { useState, useEffect } from 'react';
import './App.css';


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

  // Login / Register Screen
  if (!user) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9', fontFamily: 'sans-serif' }}>
        <div style={{ background: '#fff', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', width: '100%', maxWidth: '400px' }}>
          <h2 style={{ margin: '0 0 0.5rem', color: '#0f172a', textAlign: 'center' }}>CareerTrack</h2>
          <p style={{ margin: '0 0 1.5rem', color: '#64748b', fontSize: '0.9rem', textAlign: 'center' }}>
            {isRegister ? 'Create an account to track your applications' : 'Sign in to access your personal tracker'}
          </p>
          {authError && <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '0.6rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' }}>{authError}</div>}
          <form onSubmit={handleAuthSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {isRegister && (
              <input type="text" placeholder="Full Name" required value={authForm.fullName}
                onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })}
                style={{ padding: '0.7rem', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
            )}
            <input type="text" placeholder="Username / ID" required value={authForm.username}
              onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
              style={{ padding: '0.7rem', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
            <input type="password" placeholder="Password" required value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              style={{ padding: '0.7rem', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
            <button type="submit" style={{ padding: '0.75rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
              {isRegister ? 'Register' : 'Login'}
            </button>
          </form>
          <p style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.85rem', color: '#475569' }}>
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button onClick={() => setIsRegister(!isRegister)} style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 'bold', cursor: 'pointer' }}>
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
    <div style={{ maxWidth: '1150px', margin: '0 auto', padding: '1.5rem', fontFamily: 'sans-serif', color: '#1e293b' }}>
      {/* Header */}
      <div style={{ background: '#0f172a', color: '#fff', padding: '1.5rem 2rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.6rem' }}>CareerTrack</h1>
          <p style={{ margin: '0.3rem 0 0', color: '#94a3b8', fontSize: '0.9rem' }}>Welcome, <strong>{user.fullName}</strong> (@{user.username})</p>
        </div>
        <button onClick={handleLogout} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
          Logout
        </button>
      </div>

      {/* Dashboard Analytics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'TOTAL APPLICATIONS', val: totalCount, color: '#3b82f6' },
          { label: 'APPLIED', val: appliedCount, color: '#6366f1' },
          { label: 'INTERVIEWS', val: interviewCount, color: '#f59e0b' },
          { label: 'OFFERS', val: offerCount, color: '#10b981' }
        ].map((card, i) => (
          <div key={i} style={{ background: '#fff', padding: '1.2rem', borderRadius: '10px', borderLeft: `5px solid ${card.color}`, boxShadow: '0 2px 8px rgba(0,0,0,0.05)', textAlign: 'center' }}>
            <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#64748b' }}>{card.label}</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 'bold', marginTop: '0.3rem' }}>{card.val}</div>
          </div>
        ))}
      </div>

      {/* Upcoming Interview Schedule Banner */}
      {upcomingInterviews.length > 0 && (
        <div style={{ background: '#fef3c7', border: '1px solid #f59e0b', padding: '1rem 1.5rem', borderRadius: '10px', marginBottom: '1.5rem' }}>
          <strong style={{ color: '#92400e' }}>Upcoming Interview Schedule:</strong>
          <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.2rem', color: '#78350f' }}>
            {upcomingInterviews.map(item => (
              <li key={item.id}>
                <strong>{item.company?.name}</strong> ({item.position}) — {new Date(item.interviewDateTime).toLocaleString()}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Add New Application + Company Details */}
      <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', marginBottom: '1.5rem' }}>
        <h3 style={{ marginTop: 0 }}>+ Add New Job / Internship Application</h3>
        <form onSubmit={handleCreateApp} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
          <input type="text" placeholder="Company Name *" required value={formData.companyName}
            onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          <input type="text" placeholder="Company Location (e.g. Dhaka / Remote)" value={formData.companyLocation}
            onChange={(e) => setFormData({ ...formData, companyLocation: e.target.value })}
            style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          <input type="text" placeholder="Position / Role *" required value={formData.position}
            onChange={(e) => setFormData({ ...formData, position: e.target.value })}
            style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          <select value={formData.jobType} onChange={(e) => setFormData({ ...formData, jobType: e.target.value })}
            style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
            <option value="INTERNSHIP">Internship</option>
            <option value="FULL_TIME">Full-Time</option>
            <option value="PART_TIME">Part-Time</option>
            <option value="REMOTE">Remote</option>
          </select>
          <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
            <option value="APPLIED">Applied</option>
            <option value="INTERVIEW">Interview</option>
            <option value="OFFER">Offer</option>
            <option value="REJECTED">Rejected</option>
          </select>
          <div>
            <small style={{ color: '#64748b', display: 'block' }}>Applied Date</small>
            <input type="date" value={formData.appliedDate}
              onChange={(e) => setFormData({ ...formData, appliedDate: e.target.value })}
              style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          </div>
          <div>
            <small style={{ color: '#64748b', display: 'block' }}>Deadline (Reminder)</small>
            <input type="date" value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          </div>
          {formData.status === 'INTERVIEW' && (
            <div>
              <small style={{ color: '#64748b', display: 'block' }}>Interview Date & Time</small>
              <input type="datetime-local" value={formData.interviewDateTime}
                onChange={(e) => setFormData({ ...formData, interviewDateTime: e.target.value })}
                style={{ width: '100%', padding: '0.55rem', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
            </div>
          )}
          <input type="text" placeholder="Notes (Meeting link, referral...)" value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            style={{ padding: '0.6rem', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
          <button type="submit" style={{ background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px', padding: '0.7rem', fontWeight: 'bold', cursor: 'pointer' }}>
            Save Application
          </button>
        </form>
      </div>

      {/* Applications Table with Deadline Alerts */}
      <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0 }}>My Applications</h3>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input type="text" placeholder="Search company or role..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              style={{ padding: '0.5rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
              <option value="ALL">All Statuses</option>
              <option value="APPLIED">Applied</option>
              <option value="INTERVIEW">Interview</option>
              <option value="OFFER">Offer</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>
        </div>

        {loading ? <p>Loading...</p> : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                  <th style={{ padding: '0.75rem' }}>Company</th>
                  <th style={{ padding: '0.75rem' }}>Position</th>
                  <th style={{ padding: '0.75rem' }}>Type</th>
                  <th style={{ padding: '0.75rem' }}>Deadline & Reminder</th>
                  <th style={{ padding: '0.75rem' }}>Interview</th>
                  <th style={{ padding: '0.75rem' }}>Status</th>
                  <th style={{ padding: '0.75rem' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.map(app => (
                  <tr key={app.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '0.75rem' }}>
                      <strong>{app.company?.name}</strong>
                      {app.company?.location && <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{app.company.location}</div>}
                    </td>
                    <td style={{ padding: '0.75rem' }}>{app.position}</td>
                    <td style={{ padding: '0.75rem' }}>{app.jobType}</td>
                    <td style={{ padding: '0.75rem' }}>
                      {app.deadline || '-'}
                      {app.deadlineAlert === 'URGENT' && <span style={{ marginLeft: '6px', background: '#fef3c7', color: '#b45309', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>Due Soon!</span>}
                      {app.deadlineAlert === 'EXPIRED' && <span style={{ marginLeft: '6px', background: '#fee2e2', color: '#b91c1c', padding: '2px 6px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>Expired</span>}
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.85rem' }}>
                      {app.interviewDateTime ? new Date(app.interviewDateTime).toLocaleString() : '-'}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{ padding: '3px 8px', borderRadius: '12px', fontSize: '0.75rem', fontWeight: 'bold', background: '#e0f2fe', color: '#0369a1' }}>
                        {app.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', display: 'flex', gap: '0.4rem' }}>
                      <select value={app.status} onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        style={{ padding: '0.3rem', borderRadius: '4px', border: '1px solid #cbd5e1' }}>
                        <option value="APPLIED">Applied</option>
                        <option value="INTERVIEW">Interview</option>
                        <option value="OFFER">Offer</option>
                        <option value="REJECTED">Rejected</option>
                      </select>
                      <button onClick={() => handleDelete(app.id)} style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: '4px', padding: '0.3rem 0.6rem', cursor: 'pointer' }}>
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
      <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        <h3 style={{ marginTop: 0 }}>Managed Companies Directory ({companies.length})</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          {companies.map(c => (
            <div key={c.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '0.6rem 1rem', borderRadius: '8px' }}>
              <strong>{c.name}</strong> {c.location && <span style={{ color: '#64748b', fontSize: '0.85rem' }}>• {c.location}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;
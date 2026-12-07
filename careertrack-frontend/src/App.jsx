import { useEffect, useState } from 'react';
import './App.css';

const API_URL = 'https://careertrack-backend-1djy.onrender.com/api/applications';

function App() {
  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');

  const [formData, setFormData] = useState({
    companyName: '',
    position: '',
    jobType: 'Internship',
    status: 'Applied',
    appliedDate: '',
    deadline: '',
    notes: ''
  });

  // ব্যাকএন্ড থেকে সব ডেটা লোড করা (GET)
  const fetchApplications = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setApplications(data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // ইনপুট ফিল্ড পরিবর্তন হ্যান্ডেল করা
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // নতুন Application সাবমিট করা (POST)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.companyName || !formData.position) return;

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setFormData({
          companyName: '',
          position: '',
          jobType: 'Internship',
          status: 'Applied',
          appliedDate: '',
          deadline: '',
          notes: ''
        });
        fetchApplications();
      }
    } catch (error) {
      console.error('Error adding application:', error);
    }
  };

  // সরাসরি টেবিল থেকে Status আপডেট করা (PUT)
  const handleStatusChange = async (app, newStatus) => {
    try {
      await fetch(`${API_URL}/${app.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...app, status: newStatus })
      });
      fetchApplications();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  // ডিলিট করা (DELETE)
  const handleDelete = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      fetchApplications();
    } catch (error) {
      console.error('Error deleting application:', error);
    }
  };

  // Search এবং Filter প্রয়োগ করা
  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.position?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || app.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // ড্যাশবোর্ড স্ট্যাটাস কাউন্ট
  const totalCount = applications.length;
  const appliedCount = applications.filter((a) => a.status === 'Applied').length;
  const interviewCount = applications.filter((a) => a.status === 'Interview').length;
  const offerCount = applications.filter((a) => a.status === 'Offer').length;

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <div>
          <h1>CareerTrack</h1>
          <p>Job & Internship Application Tracker (Java OOP & Spring Boot Project)</p>
        </div>
      </div>

      {/* Dashboard Summary Cards */}
      <div className="stats-grid">
        <div className="stat-card total">
          <h3>Total Applications</h3>
          <p>{totalCount}</p>
        </div>
        <div className="stat-card applied">
          <h3>Applied</h3>
          <p>{appliedCount}</p>
        </div>
        <div className="stat-card interview">
          <h3>Interviews</h3>
          <p>{interviewCount}</p>
        </div>
        <div className="stat-card offer">
          <h3>Offers</h3>
          <p>{offerCount}</p>
        </div>
      </div>

      {/* Add New Application Form */}
      <div className="card">
        <h2>+ Add New Application</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Company Name *</label>
              <input
                type="text"
                name="companyName"
                placeholder="e.g. Google, Robi, Brain Station"
                value={formData.companyName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Position / Role *</label>
              <input
                type="text"
                name="position"
                placeholder="e.g. Software Engineer Intern"
                value={formData.position}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Job Type</label>
              <select name="jobType" value={formData.jobType} onChange={handleChange}>
                <option value="Internship">Internship</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
              </select>
            </div>

            <div className="form-group">
              <label>Status</label>
              <select name="status" value={formData.status} onChange={handleChange}>
                <option value="Applied">Applied</option>
                <option value="Interview">Interview</option>
                <option value="Offer">Offer</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div className="form-group">
              <label>Applied Date</label>
              <input
                type="date"
                name="appliedDate"
                value={formData.appliedDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Deadline</label>
              <input
                type="date"
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Notes</label>
              <input
                type="text"
                name="notes"
                placeholder="Referral, interview link, etc."
                value={formData.notes}
                onChange={handleChange}
              />
            </div>
          </div>
          <button type="submit" className="btn-primary">Save Application</button>
        </form>
      </div>

      {/* Application List & Filters */}
      <div className="card">
        <h2>My Applications</h2>
        <div className="toolbar">
          <input
            type="text"
            placeholder="Search by company or position..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option value="Applied">Applied</option>
            <option value="Interview">Interview</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Company</th>
                <th>Position</th>
                <th>Type</th>
                <th>Applied Date</th>
                <th>Deadline</th>
                <th>Status</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApps.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: '#64748b' }}>
                    No applications found. Add one above!
                  </td>
                </tr>
              ) : (
                filteredApps.map((app) => (
                  <tr key={app.id}>
                    <td><strong>{app.companyName}</strong></td>
                    <td>{app.position}</td>
                    <td>{app.jobType}</td>
                    <td>{app.appliedDate || '-'}</td>
                    <td>{app.deadline || '-'}</td>
                    <td>
                      <span className={`badge ${app.status}`}>{app.status}</span>
                    </td>
                    <td>{app.notes || '-'}</td>
                    <td>
                      <select
                        className="status-select"
                        value={app.status}
                        onChange={(e) => handleStatusChange(app, e.target.value)}
                      >
                        <option value="Applied">Applied</option>
                        <option value="Interview">Interview</option>
                        <option value="Offer">Offer</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                      <button className="btn-delete" onClick={() => handleDelete(app.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default App;
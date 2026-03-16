import { useState, useEffect } from 'react';
import { vpnAPI } from '../../services/api';
import type { VPNRequest } from '../../types';
import CreateRequest from './CreateRequest';
import '../../styles/dashboard.css';
import '../../styles/user-dashboard.css';

interface UserDashboardProps {
  onLogout: () => void;
}

export default function UserDashboard({ onLogout }: UserDashboardProps) {
  const [requests, setRequests] = useState<VPNRequest[]>([]);
  const [view, setView] = useState<'create' | 'my-requests'>('create');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const name = localStorage.getItem('name');

  const loadRequests = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await vpnAPI.getMyRequests();
      setRequests(data);
    } catch (err: any) {
      console.error('Failed to load requests:', err);
      setError('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const approvedCount = requests.filter(r => r.status === 'approved').length;
  const rejectedCount = requests.filter(r => r.status === 'rejected').length;

  return (
    <div className="dashboard">
      <nav className="navbar">
        <h1>VPN Access System</h1>
        <div className="nav-buttons">
          <span className="user-name">
            👤 {name}
          </span>
          <button 
            onClick={() => setView('create')}
            className={`nav-btn ${view === 'create' ? 'active' : ''}`}
          >
            ➕ New Request
          </button>
          <button 
            onClick={() => { setView('my-requests'); loadRequests(); }}
            className={`nav-btn ${view === 'my-requests' ? 'active' : ''}`}
          >
            📋 My Requests
          </button>
          <button onClick={onLogout} className="logout-btn">
            🚪 Logout
          </button>
        </div>
      </nav>

      <div className="dashboard-content container">
        {view === 'create' ? (
          <>
            <CreateRequest onRequestCreated={() => {
              loadRequests();
              setView('my-requests');
            }} />
            
            <div className="card overview-card">
              <h3>📊 Quick Overview</h3>
              <div className="overview-grid">
                <div className="overview-stat stat-pending">
                  <div className="overview-number">{pendingCount}</div>
                  <div className="overview-label">Pending</div>
                </div>
                <div className="overview-stat stat-approved">
                  <div className="overview-number">{approvedCount}</div>
                  <div className="overview-label">Approved</div>
                </div>
                <div className="overview-stat stat-rejected">
                  <div className="overview-number">{rejectedCount}</div>
                  <div className="overview-label">Rejected</div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="card">
            <div className="card-header">
              <h2>📋 My VPN Requests</h2>
              <button onClick={loadRequests} className="refresh-btn">
                🔄 Refresh
              </button>
            </div>
            
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            {loading ? (
              <div className="loading-state">
                <div className="loading-icon">⏳</div>
                Loading your requests...
              </div>
            ) : requests.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📭</div>
                <h3>No requests yet</h3>
                <p>Create your first VPN access request to get started</p>
                <button 
                  onClick={() => setView('create')}
                  className="create-first-btn"
                >
                  ➕ Create First Request
                </button>
              </div>
            ) : (
              <div className="requests-list">
                {requests.map((req, index) => (
                  <div key={req.id} className={`request-item ${req.status}`}>
                    <div className="request-header">
                      <strong className="request-number">
                        Request #{requests.length - index}
                      </strong>
                      <span className={`status-badge ${req.status}`}>
                        {req.status.toUpperCase()}
                      </span>
                    </div>
                    
                    <div className="request-details">
                      <p><strong>📝 Reason:</strong> {req.reason}</p>
                      <p><strong>💬 Your Note:</strong> <span className="user-note-highlight">{req.user_notes}</span></p>
                      <p><strong>📅 Submitted:</strong> {new Date(req.created_at).toLocaleString()}</p>
                      
                      {req.admin_comment && (
                        <div className={`admin-comment ${req.status === 'rejected' ? 'rejected' : 'approved'}`}>
                          <strong>💬 Admin Comment:</strong> {req.admin_comment}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
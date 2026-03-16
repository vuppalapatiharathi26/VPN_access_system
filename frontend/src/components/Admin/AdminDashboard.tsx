import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import type { User, VPNRequest } from '../../types';
import UsersList from './UsersList';
import PendingRequests from './PendingRequests';
import ReviewedRequests from './ReviewedRequests';
import '../../styles/admin.css';
import '../../styles/dashboard.css';
import '../../styles/admin-dashboard.css';

interface AdminDashboardProps {
  onLogout: () => void; //function calls when the admin click logout
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [requests, setRequests] = useState<VPNRequest[]>([]);
  const [view, setView] = useState<'users' | 'pending' | 'reviewed'>('pending');
  const [loading, setLoading] = useState(false);
  const name = localStorage.getItem('name');

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersRes, requestsRes] = await Promise.all([   // run the api in parallel for faster work
        adminAPI.getUsers(),
        adminAPI.getRequests(),
      ]);
      setUsers(usersRes.data);
      setRequests(requestsRes.data);
    } catch (err) {
      console.error('Failed to load data:', err);
      alert('Failed to load data. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const reviewedRequests = requests.filter(r => r.status !== 'pending');

  return (
    <div className="admin-dashboard">
      <nav className="navbar">
        <h1>VPN System - Admin</h1>
        <div className="nav-buttons">
          <span className="admin-name">👨‍💼 {name}</span>
          <button onClick={() => setView('users')} className={`nav-btn ${view === 'users' ? 'active' : ''}`}>
            👥 Users
          </button>
          <button onClick={() => setView('pending')} className={`nav-btn ${view === 'pending' ? 'active' : ''}`}>
            ⏳ Pending
          </button>
          <button onClick={() => setView('reviewed')} className={`nav-btn ${view === 'reviewed' ? 'active' : ''}`}>
            ✓ Reviewed
          </button>
          <button onClick={onLogout} className="logout-btn">🚪 Logout</button>
        </div>
      </nav>

      {loading ? (
        <div className="card">
          <div className="loading-state">
            <div className="loading-icon">⏳</div>
            Loading data...
          </div>
        </div>
      ) : (
        <>
          {view === 'users' && <UsersList users={users} requests={requests} onRefresh={loadData} />}
          {view === 'pending' && <PendingRequests requests={pendingRequests} onUpdate={loadData} />}
          {view === 'reviewed' && <ReviewedRequests requests={reviewedRequests} onRefresh={loadData} />}
        </>
      )}
    </div>
  );
}
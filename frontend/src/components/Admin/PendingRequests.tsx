import { useState } from 'react';
import { adminAPI } from '../../services/api';
import type { VPNRequest } from '../../types';
import '../../styles/pending-requests.css';

interface PendingRequestsProps {
  requests: VPNRequest[];
  onUpdate: () => void;
}

export default function PendingRequests({ requests, onUpdate }: PendingRequestsProps) {
  const [comments, setComments] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 3;
  const totalPages = Math.ceil(requests.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentRequests = requests.slice(startIndex, startIndex + itemsPerPage);

  const updateComment = (id: string, value: string) =>
    setComments(prev => ({ ...prev, [id]: value }));

  const handleUpdate = async (email: string, id: string, status: string) => {
    if (status === 'rejected' && !comments[id]) {
      return alert('Please provide a reason for rejection');
    }

    setProcessing(id);
    try {
      await adminAPI.updateRequest(email, id, status, comments[id] || undefined);
      alert(`Request ${status} successfully!`);
      updateComment(id, '');
      onUpdate();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to update request');
    } finally {
      setProcessing(null);
    }
  };

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    if (currentPage <= 3) return [1, 2, 3, 4, '...', totalPages];
    if (currentPage >= totalPages - 2)
      return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];

    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  };

  if (!requests.length) {
    return (
      <div className="card pending-card">
        <h2>⏳ Pending Requests</h2>
        <div className="empty-state-pending">
          <div className="empty-icon">📭</div>
          <h3>No Pending Requests</h3>
          <p>All caught up! There are no requests waiting for review.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card pending-card">
      <div className="card-header">
        <h2>⏳ Pending Requests ({requests.length})</h2>
        <button onClick={onUpdate} className="refresh-btn">🔄 Refresh</button>
      </div>

      <div className="table-container">
        <table className="pending-table">
          <thead>
            <tr>
              <th>#</th><th>User Email</th><th>Reason</th>
              <th>User Note/Priority</th><th>Submitted</th>
              <th>Admin Comment</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentRequests.map((req, i) => (
              <tr key={req.id}>
                <td>{startIndex + i + 1}</td>
                <td>{req.email}</td>
                <td title={req.reason}>{req.reason}</td>
                <td title={req.user_notes}>
                  <span className="priority-badge">{req.user_notes}</span>
                </td>
                <td>{new Date(req.created_at).toLocaleDateString()}</td>
                <td>
                  <input
                    className="comment-input"
                    placeholder="Required for rejection"
                    value={comments[req.id] || ''}
                    onChange={(e) => updateComment(req.id, e.target.value)}
                  />
                </td>
                <td>
                  <button
                    className="approve-btn"
                    disabled={processing === req.id}
                    onClick={() => handleUpdate(req.email, req.id, 'approved')}
                  >
                    {processing === req.id ? '⏳' : '✓'} Approve
                  </button>
                  <button
                    className="reject-btn"
                    disabled={processing === req.id}
                    onClick={() => handleUpdate(req.email, req.id, 'rejected')}
                  >
                    {processing === req.id ? '⏳' : '✗'} Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
            ← Previous
          </button>

          {getPageNumbers().map((p, i) =>
            typeof p === 'number' ? (
              <button key={i} onClick={() => setCurrentPage(p)} className={p === currentPage ? 'active' : ''}>
                {p}
              </button>
            ) : (
              <span key={i}>...</span>
            )
          )}

          <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

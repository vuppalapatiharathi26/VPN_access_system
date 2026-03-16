import { useState } from 'react';
import type { VPNRequest } from '../../types';
import '../../styles/reviewed-requests.css';

interface ReviewedRequestsProps {
  requests: VPNRequest[];
  onRefresh: () => void;
}

type FilterType = 'all' | 'approved' | 'rejected';

export default function ReviewedRequests({ requests, onRefresh }: ReviewedRequestsProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState<FilterType>('all');

  const itemsPerPage = 4;

  // Filter requests
  const filteredRequests =
    filterStatus === 'all'
      ? requests
      : requests.filter(r => r.status === filterStatus);

  // Pagination
  const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentRequests = filteredRequests.slice(startIndex, startIndex + itemsPerPage);

  const handleFilterChange = (status: FilterType) => {
    setFilterStatus(status);
    setCurrentPage(1);
  };

  const getCount = (status: FilterType) =>
    status === 'all'
      ? requests.length
      : requests.filter(r => r.status === status).length;

  const getPageNumbers = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    if (currentPage <= 3) {
      return [1, 2, 3, 4, '...', totalPages];
    }

    if (currentPage >= totalPages - 2) {
      return [1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    }

    return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages];
  };

  if (!requests.length) {
    return (
      <div className="card reviewed-card">
        <h2>✓ Reviewed Requests (0)</h2>
        <div className="empty-state-reviewed">
          <div className="empty-icon">📋</div>
          <h3>No Reviewed Requests</h3>
          <p>No requests have been reviewed yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card reviewed-card">
      <div className="card-header">
        <h2>✓ Reviewed Requests ({requests.length})</h2>
        <button onClick={onRefresh} className="refresh-btn">🔄 Refresh</button>
      </div>

      {/* Filter Buttons */}
      <div className="filter-section">
        {(['all', 'approved', 'rejected'] as FilterType[]).map(status => (
          <button
            key={status}
            className={`filter-btn ${status !== 'all' ? status : ''} ${
              filterStatus === status ? 'active' : ''
            }`}
            onClick={() => handleFilterChange(status)}
          >
            {status === 'all'
              ? `All (${getCount('all')})`
              : `${status === 'approved' ? '✓ Approved' : '✗ Rejected'} (${getCount(status)})`}
          </button>
        ))}
      </div>

      <div className="table-container">
        <table className="reviewed-table">
          <thead>
            <tr>
              <th>#</th>
              <th>User Email</th>
              <th>Reason</th>
              <th>User Note</th>
              <th>Status</th>
              <th>Admin Comment</th>
              <th>Reviewed By</th>
              <th>Reviewed Date</th>
            </tr>
          </thead>
          <tbody>
            {currentRequests.map((req, index) => (
              <tr key={req.id} className={`status-${req.status}`}>
                <td>{startIndex + index + 1}</td>
                <td>{req.email}</td>
                <td title={req.reason}>{req.reason}</td>
                <td title={req.user_notes}>
                  <span className="priority-badge-small">{req.user_notes}</span>
                </td>
                <td>
                  <span className={`status-badge ${req.status}`}>
                    {req.status === 'approved' ? '✓ Approved' : '✗ Rejected'}
                  </span>
                </td>
                <td>{req.admin_comment || '-'}</td>
                <td>{req.reviewed_by || '-'}</td>
                <td>
                  {req.updated_at
                    ? new Date(req.updated_at).toLocaleDateString()
                    : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="pagination-btn"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(p => p - 1)}
          >
            ← Previous
          </button>

          <div className="pagination-numbers">
            {getPageNumbers().map((p, i) =>
              typeof p === 'number' ? (
                <button
                  key={i}
                  className={`pagination-number ${p === currentPage ? 'active' : ''}`}
                  onClick={() => setCurrentPage(p)}
                >
                  {p}
                </button>
              ) : (
                <span key={i} className="pagination-ellipsis">...</span>
              )
            )}
          </div>

          <button
            className="pagination-btn"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(p => p + 1)}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}

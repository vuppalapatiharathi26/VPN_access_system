import { useState } from 'react';
import { vpnAPI } from '../../services/api';

interface CreateRequestProps {
  onRequestCreated: () => void;
}

export default function CreateRequest({ onRequestCreated }: CreateRequestProps) {
  const [reason, setReason] = useState('');
  const [userNote, setUserNote] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (reason.length < 10)
      return setError('Reason must be at least 10 characters');

    if (userNote.length < 5)
      return setError('Note must be at least 5 characters');

    const cleanReason = reason.trim()
    if(!cleanReason){
      setError("please proivde a valid reason(it can't be empty)");
      return;
    }
    try {
      await vpnAPI.create(reason, userNote);
      setReason('');
      setUserNote('');
      alert('Request submitted successfully!');
      onRequestCreated();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create request');
    }
  };

  return (
  <div className="card">
    <h2>➕ Create VPN Access Request</h2>

    {error && <div className="error-message">{error}</div>}

    <form onSubmit={handleSubmit} className="create-form">
      <label htmlFor="reason">
         Reason for VPN Access *
      </label>
      <textarea
        id="reason"
        placeholder=" Need VPN access for ..."
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        required
        minLength={10}
        maxLength={500}
      />

      <label htmlFor="userNote">
         Additional Note / Priority *
      </label>
      <input
        id="userNote"
        type="text"
        placeholder=" Urgent - Client meeting tomorrow"
        value={userNote}
        onChange={(e) => setUserNote(e.target.value)}
        required
        minLength={5}
        maxLength={200}
      />

      <button type="submit" className="submit-btn">
        📤 Submit Request
      </button>
    </form>
  </div>
);
}
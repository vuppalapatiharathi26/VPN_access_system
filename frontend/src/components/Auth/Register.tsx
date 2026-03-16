import { useState } from 'react';
import { authAPI } from '../../services/api';
import '../../styles/auth.css';
import '../../styles/common.css';

interface RegisterProps {
  onSwitchToLogin: () => void;
}

export default function Register({ onSwitchToLogin }: RegisterProps) {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();  // Prevents the browser from refreshing the page
    setError('');
    
    try {
      await authAPI.register(email, fullName, password); // Calls the backend
      setSuccess(true);  // Switches the UI to the success message
      setTimeout(() => onSwitchToLogin(), 2000);  // Waits 2 seconds, then redirects
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed');
    }
  };

  if (success) {
    return (
      <div className="auth-container">
        <div className="auth-box">
          <h2>Success!</h2>
          <p style={{ textAlign: 'center', color: '#28a745' }}>
            Registration successful!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Register</h2>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">Register</button>
        </form>
        <div className="auth-switch">
          Already have an account?{' '}
          <button onClick={onSwitchToLogin}>Login</button>
        </div>
      </div>
    </div>
  );
}
import { useState, useEffect } from 'react';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import UserDashboard from './components/User/UserDashboard';
import AdminDashboard from './components/Admin/AdminDashboard';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false); //track if the token is valid.
  const [authView, setAuthView] = useState<'login' | 'register'>('login'); //toggle swtich between the login and register screen
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const role = localStorage.getItem('role');
    
    if (token && role) {
      setIsAuthenticated(true);
      setUserRole(role);
    }
  }, []);

  const handleLogin = () => {
    const role = localStorage.getItem('role');
    setUserRole(role);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.clear();
    setIsAuthenticated(false);
    setUserRole(null);
    setAuthView('login');
  };

  // Not authenticated - show login/register
  if (!isAuthenticated) {
    return authView === 'login' ? (
      <Login onLogin={handleLogin} onSwitchToRegister={() => setAuthView('register')} />
    ) : (
      <Register onSwitchToLogin={() => setAuthView('login')} />
    );
  }

  // Authenticated - check role and show appropriate dashboard
  if (userRole === 'admin') {
    return <AdminDashboard onLogout={handleLogout} />;
  } else {
    return <UserDashboard onLogout={handleLogout} />;
  }
}

export default App;
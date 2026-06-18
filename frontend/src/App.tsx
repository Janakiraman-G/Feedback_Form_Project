import React, { useState, useEffect } from 'react';
import './styles/theme.css';
import Navbar from './components/Navbar';
import PatientForm from './components/PatientForm';
import Login from './components/Login';
import Dashboard from './components/Dashboard';

export default function App() {
  // Authentication states
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('admin_token'));

  // Custom State Router
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const path = window.location.pathname;
    if (path === '/dashboard' || path === '/login') {
      return path;
    }
    return '/feedback';
  });

  // Listen to popstate (back/forward browser buttons)
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === '/dashboard' || path === '/login') {
        setCurrentPath(path);
      } else {
        setCurrentPath('/feedback');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Custom router helper
  const navigateTo = (path: string) => {
    window.history.pushState(null, '', path);
    setCurrentPath(path);
  };

  const handleLoginSuccess = (jwt: string, name: string) => {
    localStorage.setItem('admin_token', jwt);
    localStorage.setItem('admin_name', name);
    setToken(jwt);
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_name');
    setToken(null);
    navigateTo('/login');
  };

  const renderContent = () => {
    switch (currentPath) {
      case '/dashboard':
        return token ? (
          <Dashboard token={token} onLogout={handleLogout} />
        ) : (
          <Login onLoginSuccess={handleLoginSuccess} navigateTo={navigateTo} />
        );
      case '/login':
        return token ? (
          <Dashboard token={token} onLogout={handleLogout} />
        ) : (
          <Login onLoginSuccess={handleLoginSuccess} navigateTo={navigateTo} />
        );
      case '/feedback':
      default:
        return <PatientForm />;
    }
  };

  return (
    <div>
      <Navbar
        currentPath={currentPath}
        navigateTo={navigateTo}
        isAuthenticated={!!token}
      />
      <div style={contentLayout}>
        {renderContent()}
      </div>
      <footer style={footerStyle}>
        <p>&copy; {new Date().getFullYear()} KauFeedback System. Licensed under MIT.</p>
      </footer>
    </div>
  );
}

const contentLayout: React.CSSProperties = {
  minHeight: 'calc(100vh - 8.5rem)', // Adjusts for navbar & footer height
  display: 'flex',
  flexDirection: 'column',
};

const footerStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '1.5rem 0',
  color: 'var(--text-muted)',
  fontSize: '0.8rem',
  borderTop: '1px solid var(--border-color)',
  background: 'rgba(10, 15, 29, 0.5)',
};

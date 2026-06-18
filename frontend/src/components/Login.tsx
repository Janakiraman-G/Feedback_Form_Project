import React, { useState } from 'react';
import { API_BASE_URL } from '../config';
import { Lock, Mail, Loader2, ArrowLeft } from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (token: string, userName: string) => void;
  navigateTo: (path: string) => void;
}

export default function Login({ onLoginSuccess, navigateTo }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed. Please try again.');
      }

      onLoginSuccess(data.token, data.user.name);
      navigateTo('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle} className="animate-fade-in">
      <div style={cardStyle} className="glass-card">
        <div style={headerStyle}>
          <div style={iconContainerStyle}>
            <Lock size={28} color="#6366f1" />
          </div>
          <h2>Admin Access</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Sign in to view real-time patient feedback analytics
          </p>
        </div>

        {error && <div style={errorStyle}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={inputContainerStyle}>
              <Mail size={18} style={inputIconStyle} />
              <input
                type="email"
                className="form-input"
                placeholder="admin@kaufeedback.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={inputContainerStyle}>
              <Lock size={18} style={inputIconStyle} />
              <input
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', marginTop: '1rem', height: '2.8rem' }}
          >
            {loading ? <Loader2 className="spinner" size={20} /> : 'Sign In'}
          </button>
        </form>

        <button
          onClick={() => navigateTo('/feedback')}
          style={backBtnStyle}
        >
          <ArrowLeft size={16} /> Back to Feedback Form
        </button>
      </div>
    </div>
  );
}

// Styling components
const containerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '80vh',
  padding: '1.5rem',
};

const cardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: '420px',
};

const headerStyle: React.CSSProperties = {
  textAlign: 'center',
  marginBottom: '2rem',
};

const iconContainerStyle: React.CSSProperties = {
  width: '56px',
  height: '56px',
  borderRadius: '50%',
  background: 'rgba(99, 102, 241, 0.1)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  margin: '0 auto 1rem auto',
  border: '1px solid rgba(99, 102, 241, 0.2)',
};

const inputContainerStyle: React.CSSProperties = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
};

const inputIconStyle: React.CSSProperties = {
  position: 'absolute',
  left: '0.85rem',
  color: 'var(--text-muted)',
};

const errorStyle: React.CSSProperties = {
  background: 'rgba(239, 68, 68, 0.1)',
  border: '1px solid rgba(239, 68, 68, 0.3)',
  color: '#f87171',
  padding: '0.75rem 1rem',
  borderRadius: '8px',
  fontSize: '0.9rem',
  marginBottom: '1.5rem',
  textAlign: 'center',
};

const backBtnStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  fontSize: '0.85rem',
  margin: '1.5rem auto 0 auto',
  transition: 'color 0.2s',
  outline: 'none',
};

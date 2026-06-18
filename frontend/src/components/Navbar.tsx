import React from 'react';
import { Hospital, BarChart3, MessageSquare, ShieldAlert } from 'lucide-react';

interface NavbarProps {
  currentPath: string;
  navigateTo: (path: string) => void;
  isAuthenticated: boolean;
}

export default function Navbar({ currentPath, navigateTo, isAuthenticated }: NavbarProps) {
  const getActiveStyle = (path: string) => {
    const isActive = currentPath === path;
    return {
      color: isActive ? '#f8fafc' : 'var(--text-secondary)',
      background: isActive ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
      borderBottom: isActive ? '2px solid var(--accent-color)' : '2px solid transparent',
      borderRadius: '4px 4px 0 0',
    };
  };

  return (
    <nav style={navStyle}>
      <div style={logoContainerStyle} onClick={() => navigateTo('/feedback')}>
        <Hospital size={24} color="#6366f1" />
        <span style={logoTextStyle}>KauFeedback</span>
      </div>

      <div style={linksStyle}>
        <button
          onClick={() => navigateTo('/feedback')}
          style={{ ...linkItemStyle, ...getActiveStyle('/feedback') }}
        >
          <MessageSquare size={16} /> Patient Form
        </button>

        <button
          onClick={() => navigateTo(isAuthenticated ? '/dashboard' : '/login')}
          style={{ ...linkItemStyle, ...getActiveStyle('/dashboard') }}
        >
          <BarChart3 size={16} /> Admin Panel
        </button>

        {!isAuthenticated && currentPath === '/login' && (
          <button
            onClick={() => navigateTo('/login')}
            style={{ ...linkItemStyle, ...getActiveStyle('/login') }}
          >
            <ShieldAlert size={16} /> Login
          </button>
        )}
      </div>
    </nav>
  );
}

// Styling definitions
const navStyle: React.CSSProperties = {
  background: 'rgba(19, 26, 48, 0.8)',
  backdropFilter: 'blur(12px)',
  WebkitBackdropFilter: 'blur(12px)',
  borderBottom: '1px solid var(--border-color)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '0 2rem',
  height: '4rem',
  position: 'sticky',
  top: 0,
  zIndex: 1000,
};

const logoContainerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  cursor: 'pointer',
};

const logoTextStyle: React.CSSProperties = {
  fontFamily: 'var(--font-display)',
  fontSize: '1.25rem',
  fontWeight: '700',
  letterSpacing: '-0.02em',
  background: 'linear-gradient(90deg, #6366f1, #a855f7)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
};

const linksStyle: React.CSSProperties = {
  display: 'flex',
  height: '100%',
  gap: '0.5rem',
};

const linkItemStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.5rem',
  fontFamily: 'var(--font-display)',
  fontSize: '0.95rem',
  fontWeight: '500',
  padding: '0 1.25rem',
  transition: 'all 0.2s',
  outline: 'none',
  height: '100%',
};

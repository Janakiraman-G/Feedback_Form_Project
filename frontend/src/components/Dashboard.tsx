import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';
import QRGenerator from './QRGenerator';
import { 
  Users, Star, BarChart3, Clock, Plus, LogOut, RefreshCw, 
  MapPin, Loader2, Search 
} from 'lucide-react';

interface DashboardProps {
  token: string;
  onLogout: () => void;
}

interface FeedbackEntry {
  id: string;
  patientName: string | null;
  age: number;
  visitType: string;
  rating: number;
  comments: string | null;
  createdAt: string;
  location: { name: string };
  department: { name: string };
  service: { name: string };
}

interface DepartmentStat {
  id: string;
  name: string;
  count: number;
  avgRating: number;
}

interface DashboardStats {
  todayCount: number;
  totalCount: number;
  overallAverage: number;
  departmentStats: DepartmentStat[];
  latestFeedbacks: FeedbackEntry[];
  weeklyTrend: { date: string; count: number }[];
}

export default function Dashboard({ token, onLogout }: DashboardProps) {
  // Data State
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [entries, setEntries] = useState<FeedbackEntry[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalEntriesCount, setTotalEntriesCount] = useState(0);

  // Filter State
  const [search, setSearch] = useState('');
  const [filterRating, setFilterRating] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterLoc, setFilterLoc] = useState('');

  // Master lists for dropdowns (loaded from stats / masters)
  const [locations, setLocations] = useState<{ id: string; name: string }[]>([]);
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);

  // Admin Actions Form State
  const [newDeptName, setNewDeptName] = useState('');
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceDeptId, setNewServiceDeptId] = useState('');

  // UI States
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submittingDept, setSubmittingDept] = useState(false);
  const [submittingService, setSubmittingService] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  // Fetch all dashboard metrics
  const fetchDashboardData = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) setRefreshing(true);
    try {
      // 1. Fetch public stats
      const statsRes = await fetch(`${API_BASE_URL}/dashboard`);
      if (!statsRes.ok) throw new Error('Failed to fetch dashboard stats.');
      const statsData = await statsRes.json();
      setStats(statsData);

      // Save masters list for generator and admin forms
      setDepartments(statsData.departmentStats.map((d: any) => ({ id: d.id, name: d.name })));
    } catch (err: any) {
      showMsg(err.message || 'Error loading dashboard metrics', 'error');
    } finally {
      if (showRefreshIndicator) setRefreshing(false);
    }
  };

  // Fetch admin-specific list of entries (paginated, filtered, search)
  const fetchEntries = async () => {
    try {
      const queryParams = new URLSearchParams({
        page: currentPage.toString(),
        limit: '6',
        search,
        rating: filterRating,
        departmentId: filterDept,
        locationId: filterLoc,
      });

      const res = await fetch(`${API_BASE_URL}/admin/entries?${queryParams.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        if (res.status === 401) {
          onLogout(); // Token expired
          return;
        }
        throw new Error('Failed to fetch feedback logs.');
      }

      const data = await res.json();
      setEntries(data.entries);
      setTotalPages(data.pagination.totalPages);
      setTotalEntriesCount(data.pagination.total);
    } catch (err: any) {
      showMsg(err.message || 'Error loading feedback list', 'error');
    }
  };

  // Load masters separately for location data
  const fetchMasters = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/masters`);
      if (!res.ok) throw new Error('Failed to fetch locations');
      const data = await res.json();
      setLocations(data.locations);
    } catch (err) {
      console.error(err);
    }
  };

  // Initial load
  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      await Promise.all([fetchDashboardData(), fetchMasters()]);
      setLoading(false);
    };
    loadAll();
  }, []);

  // Fetch entries whenever page, search, or filters change
  useEffect(() => {
    if (!loading) {
      fetchEntries();
    }
  }, [currentPage, search, filterRating, filterDept, filterLoc, loading]);

  // Auto-refresh stats every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchDashboardData(true);
      fetchEntries();
    }, 30000);

    return () => clearInterval(interval);
  }, [currentPage, search, filterRating, filterDept, filterLoc, token]);

  const showMsg = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 4000);
  };

  // Create Department Handler
  const handleAddDept = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeptName.trim()) return;
    setSubmittingDept(true);

    try {
      const res = await fetch(`${API_BASE_URL}/admin/departments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newDeptName.trim() }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create department.');

      showMsg('Department added successfully!', 'success');
      setNewDeptName('');
      fetchDashboardData();
    } catch (err: any) {
      showMsg(err.message, 'error');
    } finally {
      setSubmittingDept(false);
    }
  };

  // Create Service Handler
  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName.trim() || !newServiceDeptId) return;
    setSubmittingService(true);

    try {
      const res = await fetch(`${API_BASE_URL}/admin/services`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newServiceName.trim(),
          departmentId: newServiceDeptId,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add doctor/service.');

      showMsg('Service/Doctor added successfully!', 'success');
      setNewServiceName('');
      fetchDashboardData();
    } catch (err: any) {
      showMsg(err.message, 'error');
    } finally {
      setSubmittingService(false);
    }
  };

  if (loading) {
    return (
      <div style={loadingContainerStyle}>
        <Loader2 className="spinner" size={40} color="#6366f1" />
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading analytics board...</p>
      </div>
    );
  }

  return (
    <div style={dashboardContainerStyle} className="animate-fade-in">
      {/* Top Header */}
      <div style={headerStyle}>
        <div>
          <h1 style={{ fontSize: '2rem' }}>Hospital Management Dashboard</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.2rem' }}>
            Real-time feed <span style={pulseIndicatorStyle} /> {refreshing ? 'Refreshing...' : 'Auto-updates every 30s'}
          </p>
        </div>
        <div style={headerActionsStyle}>
          <button onClick={() => fetchDashboardData(true)} className="btn btn-secondary" style={{ padding: '0.6rem 1rem' }}>
            <RefreshCw size={16} className={refreshing ? 'spinner' : ''} /> Refresh
          </button>
          <button onClick={onLogout} className="btn btn-secondary" style={{ padding: '0.6rem 1rem', borderColor: 'rgba(239, 68, 68, 0.2)', color: '#f87171' }}>
            <LogOut size={16} /> Log Out
          </button>
        </div>
      </div>

      {/* Toast Alert Message */}
      {message.text && (
        <div style={messageStyle(message.type)}>
          {message.text}
        </div>
      )}

      {/* Metrics Grid */}
      <div style={metricsGridStyle}>
        <div className="glass-card" style={metricCardStyle}>
          <div style={metricHeaderStyle}>
            <span style={{ color: 'var(--text-secondary)' }}>Today's Submissions</span>
            <Clock size={20} color="var(--accent-color)" />
          </div>
          <div style={metricValueStyle}>{stats?.todayCount || 0}</div>
          <div style={metricSubtextStyle}>New patient inputs today</div>
        </div>

        <div className="glass-card" style={metricCardStyle}>
          <div style={metricHeaderStyle}>
            <span style={{ color: 'var(--text-secondary)' }}>Average Rating</span>
            <Star size={20} fill="#f59e0b" color="#f59e0b" />
          </div>
          <div style={metricValueStyle}>
            {stats?.overallAverage ? stats.overallAverage.toFixed(1) : '0.0'}
            <span style={{ fontSize: '1.2rem', color: 'var(--text-muted)', fontWeight: '400' }}> / 5.0</span>
          </div>
          <div style={ratingIndicatorStyle(stats?.overallAverage || 0)}>
            {stats?.overallAverage && stats.overallAverage >= 4.0 ? 'High satisfaction rate' : 'Needs attention'}
          </div>
        </div>

        <div className="glass-card" style={metricCardStyle}>
          <div style={metricHeaderStyle}>
            <span style={{ color: 'var(--text-secondary)' }}>Total Feedbacks</span>
            <Users size={20} color="#10b981" />
          </div>
          <div style={metricValueStyle}>{stats?.totalCount || 0}</div>
          <div style={metricSubtextStyle}>All-time registered entries</div>
        </div>
      </div>

      {/* Middle Section: Department Ratings & Add Master Data */}
      <div style={twoColStyle}>
        {/* Department Ratings Meter */}
        <div className="glass-card" style={{ flex: 2, minWidth: '320px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <BarChart3 size={20} color="var(--accent-color)" /> Department Satisfaction Levels
          </h3>
          <div style={deptMetersContainerStyle}>
            {stats?.departmentStats.map((dept) => {
              const ratingPercentage = (dept.avgRating / 5) * 100;
              return (
                <div key={dept.id} style={deptMeterRowStyle}>
                  <div style={deptMeterInfoStyle}>
                    <span style={{ fontWeight: '500' }}>{dept.name}</span>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      {dept.count} reviews • <strong>{dept.avgRating.toFixed(1)} ★</strong>
                    </span>
                  </div>
                  <div style={meterBackgroundStyle}>
                    <div style={meterProgressStyle(ratingPercentage, dept.avgRating)} />
                  </div>
                </div>
              );
            })}
            {(!stats?.departmentStats || stats.departmentStats.length === 0) && (
              <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No department statistics available.</p>
            )}
          </div>
        </div>

        {/* Admin Master Data Operations */}
        <div className="glass-card" style={{ flex: 1, minWidth: '280px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <Plus size={20} color="var(--success-color)" /> Manage Hospital Directory
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', lineHeight: '1.4' }}>
              Add new clinics, wards, or staff members to update feedback options instantly.
            </p>
          </div>

          {/* Add Department Form */}
          <form onSubmit={handleAddDept} style={adminFormStyle}>
            <h4 style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>New Department</h4>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Neurology"
                value={newDeptName}
                onChange={(e) => setNewDeptName(e.target.value)}
                required
                style={{ height: '2.3rem', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
              />
              <button type="submit" className="btn btn-primary" style={{ padding: '0 1rem', height: '2.3rem' }} disabled={submittingDept}>
                {submittingDept ? <Loader2 className="spinner" size={16} /> : 'Add'}
              </button>
            </div>
          </form>

          {/* Add Service Form */}
          <form onSubmit={handleAddService} style={adminFormStyle}>
            <h4 style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>New Service / Doctor</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <select
                className="form-select"
                value={newServiceDeptId}
                onChange={(e) => setNewServiceDeptId(e.target.value)}
                required
                style={{ height: '2.3rem', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
              >
                <option value="">-- Assign Department --</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Dr. Ray (Neurologist)"
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                  required
                  style={{ height: '2.3rem', padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '0 1rem', height: '2.3rem' }} disabled={submittingService}>
                  {submittingService ? <Loader2 className="spinner" size={16} /> : 'Add'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* QR Code Generator sign board widget */}
      <QRGenerator locations={locations} departments={departments} />

      {/* Feedback Logs Table with Filtering */}
      <div className="glass-card" style={{ marginTop: '2rem' }}>
        <div style={logsHeaderStyle}>
          <h3>Patient Comments & Logs ({totalEntriesCount})</h3>
          
          {/* Filters Area */}
          <div style={filterPanelStyle}>
            <div style={searchContainerStyle}>
              <Search size={14} style={searchIconStyle} />
              <input
                type="text"
                placeholder="Search text/comments..."
                className="form-input"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                style={filterInputStyle}
              />
            </div>
            
            <select
              className="form-select"
              value={filterRating}
              onChange={(e) => {
                setFilterRating(e.target.value);
                setCurrentPage(1);
              }}
              style={filterSelectStyle}
            >
              <option value="">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>

            <select
              className="form-select"
              value={filterDept}
              onChange={(e) => {
                setFilterDept(e.target.value);
                setCurrentPage(1);
              }}
              style={filterSelectStyle}
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>

            <select
              className="form-select"
              value={filterLoc}
              onChange={(e) => {
                setFilterLoc(e.target.value);
                setCurrentPage(1);
              }}
              style={filterSelectStyle}
            >
              <option value="">All Locations</option>
              {locations.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Entries Table */}
        <div style={tableWrapperStyle}>
          <table style={tableStyle}>
            <thead>
              <tr style={tableHeaderRowStyle}>
                <th>Patient</th>
                <th>Age / Visit</th>
                <th>Rating</th>
                <th>Department & Service</th>
                <th>Location</th>
                <th>Comments</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} style={tableRowStyle}>
                  <td>
                    <span style={{ fontWeight: '500' }}>{entry.patientName || 'Anonymous'}</span>
                  </td>
                  <td>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                      {entry.age} yrs • <span style={visitBadgeStyle(entry.visitType)}>{entry.visitType}</span>
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                      <span style={{ fontWeight: '600', color: '#f59e0b' }}>{entry.rating}</span>
                      <Star size={14} fill="#f59e0b" color="#f59e0b" />
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span>{entry.department.name}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{entry.service.name}</span>
                    </div>
                  </td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <MapPin size={12} /> {entry.location.name}
                    </span>
                  </td>
                  <td style={{ maxWidth: '250px' }}>
                    <p style={commentParagraphStyle} title={entry.comments || ''}>
                      {entry.comments || <em style={{ color: 'var(--text-muted)' }}>No comment left</em>}
                    </p>
                  </td>
                  <td>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      {new Date(entry.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </td>
                </tr>
              ))}
              {entries.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
                    No feedback entries match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        {totalPages > 1 && (
          <div style={paginationStyle}>
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
            >
              Previous
            </button>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="btn btn-secondary"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// Styling definitions
const loadingContainerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '70vh',
};

const dashboardContainerStyle: React.CSSProperties = {
  padding: '2rem 1.5rem',
  maxWidth: '1200px',
  margin: '0 auto',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '1rem',
  marginBottom: '2rem',
};

const headerActionsStyle: React.CSSProperties = {
  display: 'flex',
  gap: '0.75rem',
};

const pulseIndicatorStyle: React.CSSProperties = {
  display: 'inline-block',
  width: '8px',
  height: '8px',
  borderRadius: '50%',
  background: '#10b981',
  boxShadow: '0 0 8px #10b981',
  animation: 'pulse 2s infinite',
};

const metricsGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
  gap: '1.5rem',
  marginBottom: '2rem',
};

const metricCardStyle: React.CSSProperties = {
  padding: '1.5rem',
};

const metricHeaderStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  fontSize: '0.9rem',
  fontWeight: '500',
};

const metricValueStyle: React.CSSProperties = {
  fontSize: '2.5rem',
  fontWeight: '700',
  margin: '0.75rem 0 0.25rem 0',
  fontFamily: 'var(--font-display)',
};

const metricSubtextStyle: React.CSSProperties = {
  color: 'var(--text-secondary)',
  fontSize: '0.85rem',
};

const ratingIndicatorStyle = (rating: number): React.CSSProperties => {
  const isHigh = rating >= 4.0;
  return {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: isHigh ? 'var(--success-color)' : 'var(--warning-color)',
  };
};

const twoColStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '1.5rem',
};

const deptMetersContainerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1.25rem',
};

const deptMeterRowStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.4rem',
};

const deptMeterInfoStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const meterBackgroundStyle: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.05)',
  height: '10px',
  borderRadius: '5px',
  overflow: 'hidden',
};

const meterProgressStyle = (percentage: number, rating: number): React.CSSProperties => {
  // Compute color based on satisfaction
  let bg = 'var(--grad-primary)';
  if (rating >= 4.2) bg = 'linear-gradient(90deg, #10b981, #34d399)';
  else if (rating < 3.2) bg = 'linear-gradient(90deg, #ef4444, #f97316)';

  return {
    width: `${percentage}%`,
    height: '100%',
    background: bg,
    borderRadius: '5px',
    transition: 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
  };
};

const adminFormStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
  background: 'rgba(0,0,0,0.15)',
  padding: '1rem',
  borderRadius: '8px',
  border: '1px solid rgba(255,255,255,0.03)',
};

const logsHeaderStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: '1rem',
  marginBottom: '1.5rem',
};

const filterPanelStyle: React.CSSProperties = {
  display: 'flex',
  gap: '0.75rem',
  flexWrap: 'wrap',
};

const searchContainerStyle: React.CSSProperties = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
};

const searchIconStyle: React.CSSProperties = {
  position: 'absolute',
  left: '0.75rem',
  color: 'var(--text-muted)',
};

const filterInputStyle: React.CSSProperties = {
  height: '2.2rem',
  padding: '0 0.75rem 0 2rem',
  fontSize: '0.85rem',
  width: '180px',
};

const filterSelectStyle: React.CSSProperties = {
  height: '2.2rem',
  padding: '0 1.5rem 0 0.75rem',
  fontSize: '0.85rem',
  width: '140px',
};

const tableWrapperStyle: React.CSSProperties = {
  overflowX: 'auto',
  borderRadius: '8px',
  border: '1px solid var(--border-color)',
};

const tableStyle: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  textAlign: 'left',
  fontSize: '0.9rem',
};

const tableHeaderRowStyle: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.02)',
  borderBottom: '1px solid var(--border-color)',
  color: 'var(--text-secondary)',
  height: '2.8rem',
  fontSize: '0.85rem',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  padding: '0 1rem',
};

const tableRowStyle: React.CSSProperties = {
  borderBottom: '1px solid rgba(255, 255, 255, 0.03)',
  height: '3.5rem',
  transition: 'background-color 0.2s',
};

const commentParagraphStyle: React.CSSProperties = {
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  fontSize: '0.85rem',
  color: 'var(--text-secondary)',
};

const visitBadgeStyle = (type: string): React.CSSProperties => {
  const isOP = type === 'OP';
  return {
    fontSize: '0.75rem',
    fontWeight: '600',
    color: isOP ? '#38bdf8' : '#c084fc',
    background: isOP ? 'rgba(56, 189, 248, 0.1)' : 'rgba(192, 132, 252, 0.1)',
    padding: '0.1rem 0.4rem',
    borderRadius: '4px',
  };
};

const paginationStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginTop: '1.5rem',
};

const messageStyle = (type: string): React.CSSProperties => {
  const isSuccess = type === 'success';
  return {
    background: isSuccess ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
    border: `1px solid ${isSuccess ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
    color: isSuccess ? '#6ee7b7' : '#f87171',
    padding: '0.75rem 1.25rem',
    borderRadius: '8px',
    fontSize: '0.9rem',
    marginBottom: '1.5rem',
    textAlign: 'center',
  };
};

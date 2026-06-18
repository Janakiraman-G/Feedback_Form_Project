import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../config';
import { Star, CheckCircle, Loader2, Hospital, User, Calendar, MessageSquare, Send } from 'lucide-react';

interface LocationItem {
  id: string;
  name: string;
}

interface ServiceItem {
  id: string;
  name: string;
  departmentId: string;
}

interface DepartmentItem {
  id: string;
  name: string;
  services: ServiceItem[];
}

export default function PatientForm() {
  // Master lists
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  
  // Selection/Input State
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [patientName, setPatientName] = useState('');
  const [age, setAge] = useState('');
  const [visitType, setVisitType] = useState<'OP' | 'IP' | ''>('');
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comments, setComments] = useState('');

  // Lock status (from URL parameters)
  const [isLocationLocked, setIsLocationLocked] = useState(false);
  const [isDepartmentLocked, setIsDepartmentLocked] = useState(false);

  // App States
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  // Fetch Master Data
  useEffect(() => {
    async function loadMasters() {
      try {
        const res = await fetch(`${API_BASE_URL}/masters`);
        if (!res.ok) throw new Error('Failed to fetch hospital master data.');
        const data = await res.json();
        setLocations(data.locations);
        setDepartments(data.departments);
        
        // Process URL Query Parameters after master data is loaded
        parseUrlParams(data.locations, data.departments);
      } catch (err: any) {
        setError(err.message || 'Unable to connect to the server.');
      } finally {
        setLoading(false);
      }
    }
    loadMasters();
  }, []);

  const parseUrlParams = (locs: LocationItem[], depts: DepartmentItem[]) => {
    const params = new URLSearchParams(window.location.search);
    const urlLoc = params.get('location');
    const urlDept = params.get('department');

    if (urlLoc) {
      // Find matching location (by ID or fuzzy by name)
      const foundLoc = locs.find(
        (l) =>
          l.id.toLowerCase() === urlLoc.toLowerCase() ||
          l.name.toLowerCase().includes(urlLoc.toLowerCase())
      );
      if (foundLoc) {
        setSelectedLocation(foundLoc.id);
        setIsLocationLocked(true);
      }
    }

    if (urlDept) {
      // Find matching department (by ID or fuzzy by name)
      const foundDept = depts.find(
        (d) =>
          d.id.toLowerCase() === urlDept.toLowerCase() ||
          d.name.toLowerCase().includes(urlDept.toLowerCase())
      );
      if (foundDept) {
        setSelectedDepartment(foundDept.id);
        setIsDepartmentLocked(true);
      }
    }
  };

  // Filtered services based on chosen department
  const currentDept = departments.find((d) => d.id === selectedDepartment);
  const services = currentDept ? currentDept.services : [];

  // Submit Feedback Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Additional validations
    if (!selectedLocation) return setError('Please select your location.');
    if (!selectedDepartment) return setError('Please select the department.');
    if (!selectedService) return setError('Please select the service/doctor.');
    if (!visitType) return setError('Please select your visit type (OP or IP).');
    if (rating === 0) return setError('Please provide a rating (1-5 stars).');

    const parsedAge = parseInt(age, 10);
    if (isNaN(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      return setError('Please enter a valid age (1-120).');
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          patientName: patientName.trim() || null,
          age: parsedAge,
          visitType,
          rating,
          comments: comments.trim() || null,
          locationId: selectedLocation,
          departmentId: selectedDepartment,
          serviceId: selectedService,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit feedback.');
      }

      setSubmitted(true);
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please check your internet connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    // Reset inputs, preserving URL locks if wanted
    setPatientName('');
    setAge('');
    setVisitType('');
    setRating(0);
    setComments('');
    setSelectedService('');
    
    if (!isLocationLocked) setSelectedLocation('');
    if (!isDepartmentLocked) setSelectedDepartment('');
    
    setSubmitted(false);
    setError('');
  };

  if (loading) {
    return (
      <div style={loadingContainerStyle}>
        <Loader2 className="spinner" size={40} color="#6366f1" />
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading hospital portal...</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div style={containerStyle} className="animate-scale-in">
        <div style={cardStyle} className="glass-card">
          <div style={successHeaderStyle}>
            <div style={successIconContainerStyle}>
              <CheckCircle size={48} color="#10b981" />
            </div>
            <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Thank You!</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: '1.5' }}>
              Your valuable feedback has been registered. It helps us improve our patient care and hospital services.
            </p>
          </div>
          
          <button
            onClick={handleReset}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '2rem' }}
          >
            Submit Another Response
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle} className="animate-fade-in">
      <div style={cardStyle} className="glass-card">
        <div style={formHeaderStyle}>
          <Hospital size={36} color="#6366f1" />
          <h1 style={{ fontSize: '1.8rem', marginTop: '0.5rem' }}>Patient Feedback Portal</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            We value your honest opinion to make healthcare experience better.
          </p>
        </div>

        {error && <div style={errorStyle}>{error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Hospital Location */}
          <div className="form-group">
            <label className="form-label">Hospital Location</label>
            <select
              className="form-select"
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              disabled={isLocationLocked}
              required
            >
              <option value="">-- Select Location --</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
            {isLocationLocked && (
              <span style={lockLabelStyle}>Locked from scan point</span>
            )}
          </div>

          {/* Department */}
          <div className="form-group">
            <label className="form-label">Department Visited</label>
            <select
              className="form-select"
              value={selectedDepartment}
              onChange={(e) => {
                setSelectedDepartment(e.target.value);
                setSelectedService(''); // reset service
              }}
              disabled={isDepartmentLocked}
              required
            >
              <option value="">-- Select Department --</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
            {isDepartmentLocked && (
              <span style={lockLabelStyle}>Locked from scan point</span>
            )}
          </div>

          {/* Service/Doctor */}
          <div className="form-group">
            <label className="form-label">Service / Doctor Consulted</label>
            <select
              className="form-select"
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
              disabled={!selectedDepartment}
              required
            >
              <option value="">-- Select Doctor/Service --</option>
              {services.map((srv) => (
                <option key={srv.id} value={srv.id}>
                  {srv.name}
                </option>
              ))}
            </select>
          </div>

          {/* Patient Details Row */}
          <div style={rowStyle}>
            {/* Name */}
            <div className="form-group" style={{ flex: 2 }}>
              <label className="form-label">Patient Name (Optional)</label>
              <div style={inputContainerStyle}>
                <User size={16} style={inputIconStyle} />
                <input
                  type="text"
                  className="form-input"
                  placeholder="John Doe"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  style={{ paddingLeft: '2.3rem' }}
                />
              </div>
            </div>

            {/* Age */}
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Age</label>
              <div style={inputContainerStyle}>
                <Calendar size={16} style={inputIconStyle} />
                <input
                  type="number"
                  className="form-input"
                  placeholder="30"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  min="1"
                  max="120"
                  required
                  style={{ paddingLeft: '2.3rem' }}
                />
              </div>
            </div>
          </div>

          {/* Visit Type */}
          <div className="form-group">
            <label className="form-label">Visit Type</label>
            <div style={radioContainerStyle}>
              <label style={radioOptionStyle}>
                <input
                  type="radio"
                  name="visitType"
                  value="OP"
                  checked={visitType === 'OP'}
                  onChange={() => setVisitType('OP')}
                  required
                />
                <span>Outpatient (OP)</span>
              </label>

              <label style={radioOptionStyle}>
                <input
                  type="radio"
                  name="visitType"
                  value="IP"
                  checked={visitType === 'IP'}
                  onChange={() => setVisitType('IP')}
                />
                <span>Inpatient (IP)</span>
              </label>
            </div>
          </div>

          {/* Rating */}
          <div className="form-group" style={{ alignItems: 'center', margin: '2rem 0' }}>
            <label className="form-label" style={{ fontSize: '1.05rem', marginBottom: '0.5rem' }}>
              How would you rate our services?
            </label>
            <div style={ratingStarsStyle}>
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = star <= (hoverRating || rating);
                return (
                  <button
                    key={star}
                    type="button"
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '0.25rem',
                      outline: 'none',
                      transition: 'transform 0.1s ease',
                    }}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="star-btn"
                  >
                    <Star
                      size={36}
                      fill={filled ? '#f59e0b' : 'none'}
                      color={filled ? '#f59e0b' : 'var(--text-muted)'}
                      style={{
                        transition: 'fill 0.2s, color 0.2s',
                        filter: filled ? 'drop-shadow(0 0 6px rgba(245, 158, 11, 0.4))' : 'none',
                      }}
                    />
                  </button>
                );
              })}
            </div>
            {rating > 0 && (
              <span style={ratingBadgeStyle(rating)}>
                {['Poor', 'Fair', 'Good', 'Very Good', 'Excellent'][rating - 1]}
              </span>
            )}
          </div>

          {/* Comments */}
          <div className="form-group">
            <label className="form-label">Additional Comments / Suggestions</label>
            <div style={{ position: 'relative' }}>
              <MessageSquare size={16} style={{ position: 'absolute', left: '0.85rem', top: '0.85rem', color: 'var(--text-muted)' }} />
              <textarea
                className="form-textarea"
                rows={4}
                placeholder="Share your experience here..."
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                style={{ paddingLeft: '2.3rem', resize: 'vertical' }}
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
            style={{ width: '100%', marginTop: '1rem', height: '2.8rem' }}
          >
            {submitting ? (
              <Loader2 className="spinner" size={20} />
            ) : (
              <>
                Submit Feedback <Send size={16} />
              </>
            )}
          </button>
        </form>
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

const containerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '2rem 1rem',
};

const cardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: '520px',
};

const formHeaderStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  marginBottom: '2rem',
};

const successHeaderStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '2rem 0 1rem 0',
};

const successIconContainerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  margin: '0 auto 1.5rem auto',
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

const lockLabelStyle: React.CSSProperties = {
  fontSize: '0.75rem',
  color: 'var(--success-color)',
  marginTop: '0.2rem',
  alignSelf: 'flex-start',
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '1rem',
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

const radioContainerStyle: React.CSSProperties = {
  display: 'flex',
  gap: '2rem',
  marginTop: '0.25rem',
};

const radioOptionStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  cursor: 'pointer',
};

const ratingStarsStyle: React.CSSProperties = {
  display: 'flex',
  gap: '0.5rem',
};

const ratingBadgeStyle = (val: number): React.CSSProperties => {
  const colors = ['#ef4444', '#f97316', '#f59e0b', '#3b82f6', '#10b981'];
  return {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: colors[val - 1],
    marginTop: '0.5rem',
    background: `${colors[val - 1]}1a`,
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
  };
};

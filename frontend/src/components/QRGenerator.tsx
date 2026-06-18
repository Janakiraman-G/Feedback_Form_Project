import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { QrCode, Download, Printer, Copy, Check } from 'lucide-react';

interface LocationItem {
  id: string;
  name: string;
}

interface DepartmentItem {
  id: string;
  name: string;
}

interface QRGeneratorProps {
  locations: LocationItem[];
  departments: DepartmentItem[];
}

export default function QRGenerator({ locations, departments }: QRGeneratorProps) {
  const [locationName, setLocationName] = useState('');
  const [departmentName, setDepartmentName] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Generate URL whenever location or department is changed
  useEffect(() => {
    const origin = window.location.origin;
    
    // Construct query parameters using names/ids
    const params = new URLSearchParams();
    if (locationName) params.set('location', locationName);
    if (departmentName) params.set('department', departmentName);
    
    const url = `${origin}/feedback?${params.toString()}`;
    setQrUrl(url);
  }, [locationName, departmentName]);

  // Render QR Code onto canvas
  useEffect(() => {
    if (canvasRef.current && qrUrl) {
      QRCode.toCanvas(
        canvasRef.current,
        qrUrl,
        {
          width: 200,
          margin: 1.5,
          color: {
            dark: '#0f172a',  // Dark blue-slate for readability by camera
            light: '#ffffff',
          },
        },
        (error) => {
          if (error) console.error('Error generating QR code:', error);
        }
      );
    }
  }, [qrUrl]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(qrUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const pngUrl = canvasRef.current
      .toDataURL('image/png')
      .replace('image/png', 'image/octet-stream');
    const downloadLink = document.createElement('a');
    
    const locStr = locationName ? `-${locationName.replace(/\s+/g, '_')}` : '';
    const deptStr = departmentName ? `-${departmentName.replace(/\s+/g, '_')}` : '';
    
    downloadLink.download = `kaufeedback-qr${locStr}${deptStr}.png`;
    downloadLink.href = pngUrl;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow || !canvasRef.current) return;

    const qrImageSrc = canvasRef.current.toDataURL('image/png');
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Print QR Code - KauFeedback</title>
          <style>
            body {
              font-family: 'Helvetica Neue', Arial, sans-serif;
              text-align: center;
              padding: 2rem;
              color: #333;
            }
            .container {
              border: 3px double #ccc;
              padding: 3rem;
              display: inline-block;
              border-radius: 12px;
              margin-top: 10%;
            }
            .logo {
              font-size: 24px;
              font-weight: bold;
              margin-bottom: 0.5rem;
              color: #4f46e5;
            }
            img {
              width: 250px;
              height: 250px;
              margin: 1.5rem 0;
            }
            .info {
              font-size: 18px;
              margin-bottom: 1.5rem;
              font-weight: 500;
            }
            .instructions {
              font-size: 14px;
              color: #666;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="logo">KauFeedback System</div>
            <div>Patient Feedback Service</div>
            <img src="${qrImageSrc}" />
            <div class="info">
              ${locationName ? `Location: <strong>${locationName}</strong><br/>` : ''}
              ${departmentName ? `Department: <strong>${departmentName}</strong>` : ''}
            </div>
            <div class="instructions">Scan this QR Code using your phone camera to submit feedback instantly.</div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div style={containerStyle} className="glass-card">
      <div style={formSideStyle}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
          <QrCode size={20} color="var(--accent-color)" /> Generate Signage QR Code
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.5rem', lineHeight: '1.5' }}>
          Generate customized QR codes for specific hospital locations or departments. Patients scanning these QR codes will see pre-selected fields on their form.
        </p>

        {/* Location Selector */}
        <div className="form-group">
          <label className="form-label">Pre-select Location</label>
          <select
            className="form-select"
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
          >
            <option value="">-- All Locations / Any --</option>
            {locations.map((loc) => (
              <option key={loc.id} value={loc.name}>
                {loc.name}
              </option>
            ))}
          </select>
        </div>

        {/* Department Selector */}
        <div className="form-group">
          <label className="form-label">Pre-select Department</label>
          <select
            className="form-select"
            value={departmentName}
            onChange={(e) => setDepartmentName(e.target.value)}
          >
            <option value="">-- All Departments / Any --</option>
            {departments.map((dept) => (
              <option key={dept.id} value={dept.name}>
                {dept.name}
              </option>
            ))}
          </select>
        </div>

        {/* Direct Link Row */}
        <div style={urlRowStyle}>
          <input
            type="text"
            className="form-input"
            readOnly
            value={qrUrl}
            style={{ fontSize: '0.8rem', background: 'rgba(0, 0, 0, 0.25)', flex: 1 }}
          />
          <button
            onClick={handleCopyLink}
            className="btn btn-secondary"
            style={{ padding: '0.75rem', height: '2.5rem' }}
            title="Copy URL"
          >
            {copied ? <Check size={16} color="var(--success-color)" /> : <Copy size={16} />}
          </button>
        </div>
      </div>

      <div style={previewSideStyle}>
        <div style={qrBoxStyle}>
          <canvas ref={canvasRef} style={{ borderRadius: '8px' }} />
        </div>
        <div style={actionsRowStyle}>
          <button onClick={handleDownload} className="btn btn-secondary" style={{ flex: 1 }}>
            <Download size={16} /> Download
          </button>
          <button onClick={handlePrint} className="btn btn-primary" style={{ flex: 1 }}>
            <Printer size={16} /> Print Flyer
          </button>
        </div>
      </div>
    </div>
  );
}

// Styles
const containerStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: '2rem',
  padding: '1.5rem',
  background: 'rgba(15, 23, 42, 0.4)',
  marginTop: '2rem',
};

const formSideStyle: React.CSSProperties = {
  flex: '1 1 300px',
  display: 'flex',
  flexDirection: 'column',
};

const previewSideStyle: React.CSSProperties = {
  flex: '0 1 250px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  margin: '0 auto',
};

const urlRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '0.5rem',
  alignItems: 'center',
  marginTop: '0.5rem',
};

const qrBoxStyle: React.CSSProperties = {
  background: '#ffffff',
  padding: '1rem',
  borderRadius: '12px',
  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.3)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  marginBottom: '1rem',
};

const actionsRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: '0.5rem',
  width: '100%',
};

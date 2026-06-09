import React from 'react';
import { AlertTriangle, RefreshCcw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // You can also log the error to an error reporting service
    console.error("Uncaught error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return (
        <div style={{ 
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          minHeight: '100vh', padding: 20, background: 'var(--bg-primary)', color: 'var(--text-primary)'
        }}>
          <div className="card" style={{ maxWidth: 600, width: '100%', textAlign: 'center', borderColor: 'var(--risk-red)' }}>
            <AlertTriangle size={64} color="var(--risk-red)" style={{ margin: '0 auto 16px' }} />
            <h2 style={{ marginBottom: 12 }}>เกิดข้อผิดพลาดในการแสดงผล</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
              ระบบพบข้อผิดพลาดที่ไม่คาดคิด กรุณาลองรีเฟรชหน้าเว็บอีกครั้ง
            </p>
            
            {this.state.error && (
              <div style={{ background: 'var(--surface)', padding: 16, borderRadius: 8, textAlign: 'left', overflow: 'auto', marginBottom: 24, fontSize: 12, color: 'var(--text-muted)' }}>
                <code>{this.state.error.toString()}</code>
                <br />
                <code style={{ whiteSpace: 'pre-wrap' }}>{this.state.errorInfo?.componentStack}</code>
              </div>
            )}
            
            <button 
              className="btn btn-primary" 
              style={{ margin: '0 auto' }}
              onClick={() => window.location.reload()}
            >
              <RefreshCcw size={16} /> โหลดหน้าเว็บใหม่
            </button>
          </div>
        </div>
      );
    }

    return this.props.children; 
  }
}

export default ErrorBoundary;

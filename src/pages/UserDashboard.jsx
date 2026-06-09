import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '../components/shared/PageLayout';
import { usePermits } from '../context/PermitContext';
import { useAuth } from '../context/AuthContext';
import { Upload, Map, FileText } from 'lucide-react';
import { AREAS } from '../data/areas';
import { ACTIVITY_TYPES, RISK_DESCRIPTIONS } from '../data/simopsMatrix';

export default function UserDashboard() {
  const { permits, sessions, loading } = usePermits();
  const { userProfile } = useAuth();

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const parseToTime = (dateStr) => {
    if (!dateStr) return 0;
    const parts = dateStr.split(/[-/]/);
    if (parts.length === 3) {
      if (parts[2].length === 4) {
        const y = parseInt(parts[2]) > 2500 ? parseInt(parts[2]) - 543 : parseInt(parts[2]);
        return new Date(y, parseInt(parts[1]) - 1, parseInt(parts[0])).getTime();
      } else if (parts[0].length === 4) {
        const y = parseInt(parts[0]) > 2500 ? parseInt(parts[0]) - 543 : parseInt(parts[0]);
        return new Date(y, parseInt(parts[1]) - 1, parseInt(parts[2])).getTime();
      }
    }
    const d = new Date(dateStr).getTime();
    return isNaN(d) ? 0 : d;
  };

  const filteredPermits = useMemo(() => {
    return permits.filter(p => {
      if (typeFilter && p.typeCode !== typeFilter) return false;
      
      const pTime = parseToTime(p.date);
      if (pTime > 0) {
        if (startDate && pTime < new Date(startDate).getTime()) return false;
        if (endDate) {
          const endObj = new Date(endDate);
          endObj.setHours(23, 59, 59, 999);
          if (pTime > endObj.getTime()) return false;
        }
      }
      return true;
    });
  }, [permits, startDate, endDate, typeFilter]);

  const stats = useMemo(() => {
    const total = filteredPermits.length;
    const pending = filteredPermits.filter(p => p.status === 'รออนุมัติ' || p.status === 'pending').length;
    const approved = filteredPermits.filter(p => p.status === 'อนุมัติ' || p.status === 'approved').length;
    const rejected = filteredPermits.filter(p => p.status === 'ปฏิเสธ' || p.status === 'rejected').length;
    const highRisk = filteredPermits.filter(p => p.riskLevel === 'red' || p.riskLevel === 'orange').length;
    return { total, pending, approved, rejected, highRisk };
  }, [filteredPermits]);

  const recentPermits = filteredPermits.slice(0, 8);

  return (
    <PageLayout title="แดชบอร์ด" subtitle="ภาพรวมใบอนุญาตทำงานของคุณ">
      <div className="page-header">
        <h2>สวัสดี, {userProfile?.displayName || 'ผู้ใช้'} 👋</h2>
        <p>ภาพรวมการจัดการใบอนุญาตทำงาน (Work Permit)</p>
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ marginBottom: 24, padding: '16px 20px', display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <label className="form-label" style={{ marginBottom: 4 }}>ประเภทงาน</label>
          <select className="form-select" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
            <option value="">ทั้งหมด</option>
            {ACTIVITY_TYPES.map(act => (
              <option key={act.code} value={act.code}>[{act.code}] {act.name}</option>
            ))}
          </select>
        </div>
        <div style={{ flex: 1, minWidth: 150 }}>
          <label className="form-label" style={{ marginBottom: 4 }}>ตั้งแต่วันที่</label>
          <input type="date" className="form-input" value={startDate} onChange={e => setStartDate(e.target.value)} />
        </div>
        <div style={{ flex: 1, minWidth: 150 }}>
          <label className="form-label" style={{ marginBottom: 4 }}>ถึงวันที่</label>
          <input type="date" className="form-input" value={endDate} onChange={e => setEndDate(e.target.value)} />
        </div>
        <div>
          <button className="btn btn-secondary" onClick={() => { setStartDate(''); setEndDate(''); setTypeFilter(''); }}>ล้างค่า</button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card primary-accent">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">ใบอนุญาตทั้งหมด</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '3px solid var(--text-muted)' }}>
          <div className="stat-value" style={{ color: 'var(--accent)' }}>{stats.pending}</div>
          <div className="stat-label">รออนุมัติ</div>
        </div>
        <div className="stat-card green-accent">
          <div className="stat-value" style={{ color: 'var(--risk-green)' }}>{stats.approved}</div>
          <div className="stat-label">อนุมัติแล้ว</div>
        </div>
        <div className="stat-card red-accent">
          <div className="stat-value" style={{ color: 'var(--risk-red)' }}>{stats.highRisk}</div>
          <div className="stat-label">ความเสี่ยงสูง</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
        <Link to="/supervisor/upload" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ cursor: 'pointer', transition: 'all 0.2s', border: '1px solid var(--border)' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.background = 'rgba(245,158,11,0.05)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-card)'; }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Upload size={22} color="var(--accent)" />
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>อัพโหลด Work Permit</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>นำเข้าไฟล์ ReportSearchWorkpermit</div>
              </div>
            </div>
          </div>
        </Link>

        <Link to="/supervisor/map" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.background = 'rgba(59,130,246,0.05)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-card)'; }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Map size={22} color="#3b82f6" />
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>แผนที่พื้นที่</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>ระบุพิกัดงานบน Plot Plan</div>
              </div>
            </div>
          </div>
        </Link>

        <Link to="/supervisor/simops-matrix" style={{ textDecoration: 'none' }}>
          <div className="card" style={{ cursor: 'pointer', transition: 'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#8b5cf6'; e.currentTarget.style.background = 'rgba(139,92,246,0.05)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--bg-card)'; }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(139,92,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FileText size={22} color="#8b5cf6" />
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>ตาราง SIMOPs</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>ดูเมทริกซ์ความเสี่ยง</div>
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* Recent Permits */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">ใบอนุญาตล่าสุด</span>
          <Link to="/supervisor/upload" className="btn btn-primary btn-sm"><Upload size={14} /> อัพโหลดใหม่</Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>กำลังโหลด...</div>
        ) : recentPermits.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
            <Upload size={40} style={{ marginBottom: 12, opacity: 0.3 }} />
            <p>ยังไม่มีใบอนุญาต</p>
            <p style={{ fontSize: 13 }}>เริ่มต้นโดยการอัพโหลดไฟล์ ReportSearchWorkpermit</p>
            <Link to="/supervisor/upload" className="btn btn-primary" style={{ marginTop: 16 }}>อัพโหลดไฟล์</Link>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>เลขใบอนุญาต</th>
                  <th>ชื่องาน</th>
                  <th>พื้นที่</th>
                  <th>ประเภทงาน</th>
                  <th>ผู้ควบคุมงาน</th>
                  <th>ความเสี่ยง</th>
                  <th>สถานะ</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {recentPermits.map(permit => (
                  <tr key={permit.docId || permit.id}>
                    <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--accent)' }}>{permit.no}</td>
                    <td style={{ maxWidth: 200 }}>
                      <div className="truncate" title={permit.title}>{permit.title || '-'}</div>
                    </td>
                    <td>
                      <span style={{ fontSize: 12, background: 'var(--surface)', padding: '2px 8px', borderRadius: 4 }}>
                        {permit.rawArea || permit.areaId || '-'}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontWeight: 600, color: 'var(--accent)', fontSize: 13 }}>
                        [{permit.typeCode || '-'}]
                      </span>
                    </td>
                    <td style={{ fontSize: 12 }}>
                      {permit.supervisor || '-'}
                    </td>
                    <td>
                      {permit.riskLevel ? (
                        <span className={`risk-badge ${permit.riskLevel}`}>
                          {RISK_DESCRIPTIONS[permit.riskLevel]?.label || permit.riskLevel}
                        </span>
                      ) : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>ยังไม่ประเมิน</span>}
                    </td>
                    <td>
                      <span className={`status-badge ${permit.status === 'อนุมัติ' || permit.status === 'approved' ? 'approved' : permit.status === 'ปฏิเสธ' || permit.status === 'rejected' ? 'rejected' : 'pending'}`}>
                        {permit.status || 'รออนุมัติ'}
                      </span>
                    </td>
                    <td>
                      <Link to={`/supervisor/permit/${permit.docId}`} className="btn btn-ghost btn-sm">ดู</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageLayout>
  );
}

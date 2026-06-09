import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import PageLayout from '../components/shared/PageLayout';
import { usePermits } from '../context/PermitContext';
import { ACTIVITY_TYPES, RISK_DESCRIPTIONS } from '../data/simopsMatrix';
import { AREAS } from '../data/areas';
import { AlertTriangle, Users, Map, FileText, Settings, BarChart3 } from 'lucide-react';
import { jsPDF } from 'jspdf';

export default function AdminDashboard() {
  const { permits, sessions, rerunAssessment } = usePermits();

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
    const red = filteredPermits.filter(p => p.riskLevel === 'red').length;
    const orange = filteredPermits.filter(p => p.riskLevel === 'orange').length;
    const green = filteredPermits.filter(p => p.riskLevel === 'green').length;
    const pending = filteredPermits.filter(p => p.status === 'รออนุมัติ' || p.status === 'pending').length;
    const approved = filteredPermits.filter(p => p.status === 'อนุมัติ' || p.status === 'approved').length;
    const noPinCount = filteredPermits.filter(p => p.pinX === null || p.pinX === undefined).length;
    const noMeasures = filteredPermits.filter(p => (p.riskLevel === 'red' || p.riskLevel === 'orange') && (!p.safetyMeasures || p.safetyMeasures.length < 2)).length;
    return { total, red, orange, green, pending, approved, noPinCount, noMeasures };
  }, [filteredPermits]);

  // Group by area
  const byArea = useMemo(() => {
    const m = {};
    for (const p of filteredPermits) {
      const key = p.areaId || p.rawArea || 'unknown';
      if (!m[key]) m[key] = { total: 0, red: 0, orange: 0 };
      m[key].total++;
      if (p.riskLevel === 'red') m[key].red++;
      if (p.riskLevel === 'orange') m[key].orange++;
    }
    return m;
  }, [filteredPermits]);

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFont('helvetica');
    doc.setFontSize(16);
    doc.text('SIMOPs Work Permit Report', 20, 20);
    doc.setFontSize(11);
    doc.text(`Generated: ${new Date().toLocaleDateString('th-TH')}`, 20, 30);
    doc.text(`Total Permits: ${stats.total}`, 20, 42);
    doc.text(`High Risk (Red): ${stats.red}`, 20, 50);
    doc.text(`Medium-High Risk (Orange): ${stats.orange}`, 20, 58);
    doc.text(`Pending Approval: ${stats.pending}`, 20, 66);
    
    let y = 82;
    doc.setFontSize(12);
    doc.text('Recent Permits:', 20, y); y += 10;
    doc.setFontSize(9);
    for (const p of filteredPermits.slice(0, 20)) {
      doc.text(`${p.no} | ${p.typeCode} | ${p.rawArea || '-'} | ${p.riskLevel || '-'} | ${p.status || '-'}`, 20, y);
      y += 7;
      if (y > 270) { doc.addPage(); y = 20; }
    }
    doc.save('simops-report.pdf');
  };

  return (
    <PageLayout title="Admin Dashboard" subtitle="ภาพรวมระบบ SIMOPs Work Permit">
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

      {/* Top Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
        <div className="stat-card primary-accent">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">ใบอนุญาตทั้งหมด</div>
        </div>
        <div className="stat-card red-accent">
          <div className="stat-value" style={{ color: 'var(--risk-red)' }}>{stats.red}</div>
          <div className="stat-label">🔴 ความเสี่ยงสูงมาก</div>
        </div>
        <div className="stat-card orange-accent">
          <div className="stat-value" style={{ color: 'var(--risk-orange)' }}>{stats.orange}</div>
          <div className="stat-label">🟠 ความเสี่ยงสูง</div>
        </div>
        <div className="stat-card green-accent">
          <div className="stat-value" style={{ color: 'var(--risk-green)' }}>{stats.green}</div>
          <div className="stat-label">🟢 ความเสี่ยงต่ำ</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--accent)' }}>{stats.pending}</div>
          <div className="stat-label">⏳ รออนุมัติ</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--risk-red)' }}>{stats.noMeasures}</div>
          <div className="stat-label">⚠ ขาดมาตรการ</div>
        </div>
      </div>

      {/* Warnings */}
      {stats.noMeasures > 0 && (
        <div className="alert error" style={{ marginBottom: 20 }}>
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 600 }}>มีงานเสี่ยงสูงที่ยังไม่มีมาตรการป้องกัน {stats.noMeasures} รายการ</div>
            <div style={{ fontSize: 13, marginTop: 2 }}>กรุณาตรวจสอบและกรอกมาตรการป้องกันก่อนอนุมัติ</div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
        {/* Permits Table */}
        <div>
          <div className="card">
            <div className="card-header">
              <span className="card-title">ใบอนุญาตทั้งหมด ({filteredPermits.length})</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" onClick={handleExportPDF}>
                  <FileText size={14} /> Export PDF
                </button>
              </div>
            </div>

            {filteredPermits.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 48, color: 'var(--text-muted)' }}>
                <BarChart3 size={40} style={{ opacity: 0.3, marginBottom: 12 }} />
                <p>ยังไม่มีข้อมูลใบอนุญาต</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>เลขใบอนุญาต</th>
                      <th>พื้นที่</th>
                      <th>ประเภท</th>
                      <th>ความเสี่ยง</th>
                      <th>มาตรการ</th>
                      <th>สถานะ</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPermits.map(permit => {
                      const needsMeasures = permit.riskLevel === 'red' || permit.riskLevel === 'orange';
                      const hasMeasures = permit.safetyMeasures?.length >= 2;
                      return (
                        <tr key={permit.docId}>
                          <td style={{ fontSize: 11, color: 'var(--accent)', fontFamily: 'monospace' }}>{permit.no}</td>
                          <td style={{ fontSize: 12 }}>{permit.rawArea || '-'}</td>
                          <td><span style={{ fontWeight: 700, color: 'var(--accent)' }}>[{permit.typeCode || '-'}]</span></td>
                          <td>
                            {permit.riskLevel
                              ? <span className={`risk-badge ${permit.riskLevel}`}>{RISK_DESCRIPTIONS[permit.riskLevel]?.label}</span>
                              : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>-</span>}
                          </td>
                          <td>
                            {needsMeasures ? (
                              hasMeasures
                                ? <span style={{ color: 'var(--risk-green)', fontSize: 12 }}>✓ {permit.safetyMeasures.length}</span>
                                : <span style={{ color: 'var(--risk-red)', fontSize: 12 }}>⚠ {permit.safetyMeasures?.length || 0}</span>
                            ) : <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>-</span>}
                          </td>
                          <td>
                            <span className={`status-badge ${permit.status === 'อนุมัติ' ? 'approved' : permit.status === 'ปฏิเสธ' ? 'rejected' : 'pending'}`}>
                              {permit.status || 'รออนุมัติ'}
                            </span>
                          </td>
                          <td>
                            <Link to={`/admin/permit/${permit.docId}`} className="btn btn-ghost btn-sm">จัดการ</Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Quick Links */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>เมนูด่วน</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { to: '/admin/map', icon: <Map size={16} />, label: 'แผนที่ภาพรวม', color: '#3b82f6' },
                { to: '/admin/users', icon: <Users size={16} />, label: 'จัดการผู้ใช้', color: '#8b5cf6' },
                { to: '/admin/matrix', icon: <Settings size={16} />, label: 'ตั้งค่า Matrix', color: '#f59e0b' },
                { to: '/admin/simops-matrix', icon: <BarChart3 size={16} />, label: 'ดู SIMOPs Matrix', color: '#10b981' },
              ].map(item => (
                <Link key={item.to} to={item.to} style={{ textDecoration: 'none' }}>
                  <div className="card" style={{ padding: '10px 14px', cursor: 'pointer', transition: 'all 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = item.color}
                    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ color: item.color }}>{item.icon}</span>
                      <span style={{ fontSize: 14, fontWeight: 500 }}>{item.label}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* By Area */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 12 }}>งานแยกตามพื้นที่</div>
            {Object.entries(byArea).slice(0, 8).map(([area, data]) => (
              <div key={area} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: 13 }}>{area}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <span style={{ fontSize: 12, background: 'var(--surface)', padding: '1px 8px', borderRadius: 999 }}>{data.total}</span>
                  {data.red > 0 && <span className="risk-badge red" style={{ fontSize: 10 }}>{data.red}</span>}
                  {data.orange > 0 && <span className="risk-badge orange" style={{ fontSize: 10 }}>{data.orange}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

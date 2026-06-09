import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageLayout from '../components/shared/PageLayout';
import { usePermits } from '../context/PermitContext';
import { ACTIVITY_TYPES, RISK_DESCRIPTIONS } from '../data/simopsMatrix';
import { AREAS, getAreaById } from '../data/areas';
import {
  Upload, MapPin, AlertTriangle,
  Calendar, Filter, ChevronRight, Trash2, MessageSquare,
  RefreshCw, Building2, Search } from 'lucide-react';
import NotificationBanner from '../components/shared/NotificationBanner';

const STATUS_CONFIG = {
  'รออนุมัติ': { cls: 'pending', label: 'รออนุมัติ' },
  'อนุมัติ': { cls: 'approved', label: 'อนุมัติแล้ว' },
  'ปฏิเสธ': { cls: 'rejected', label: 'ปฏิเสธ' },
  'ตีกลับ': { cls: 'rejected', label: 'ตีกลับ — ต้องแก้ไข' } };

export default function SupervisorDashboard() {
  const { permits, sessions, deleteSession, notifications, dismissNotification, dismissAllNotifications } = usePermits();
  const navigate = useNavigate();

  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [areaFilter, setAreaFilter] = useState('');
  const [supervisorSearch, setSupervisorSearch] = useState('');
  const [expandedSession, setExpandedSession] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  // Stats
  const stats = useMemo(() => ({
    total: permits.length,
    pending: permits.filter(p => p.status === 'รออนุมัติ').length,
    approved: permits.filter(p => p.status === 'อนุมัติ').length,
    returned: permits.filter(p => p.status === 'ตีกลับ' && !p.revisionRead).length,
    sessions: sessions.length }), [permits, sessions]);

  const returnedPermits = useMemo(() =>
    permits.filter(p => p.status === 'ตีกลับ'),
    [permits]
  );

  const filteredSessions = useMemo(() => {
    return sessions.filter(s => {
      // Filter by supervisor name search
      if (supervisorSearch) {
        const name = (s.supervisorName || s.name || '').toLowerCase();
        if (!name.includes(supervisorSearch.toLowerCase())) return false;
      }
      let ps = permits.filter(p => p.sessionId === s.docId);
      if (statusFilter) ps = ps.filter(p => p.status === statusFilter);
      if (areaFilter) ps = ps.filter(p => p.areaId === areaFilter);
      if (dateFilter) {
        ps = ps.filter(p => {
          if (!p.date) return false;
          let pDate = p.date;
          if (p.date.includes('/')) {
            const parts = p.date.split('/');
            if (parts.length === 3) pDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
          } else if (p.date.includes('T')) {
            pDate = p.date.split('T')[0];
          }
          return pDate === dateFilter;
        });
      }
      return ps.length > 0;
    }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [sessions, permits, dateFilter, statusFilter, areaFilter, supervisorSearch]);

  const getSessionPermits = (sessionId) => {
    let ps = permits.filter(p => p.sessionId === sessionId);
    if (statusFilter) ps = ps.filter(p => p.status === statusFilter);
    if (areaFilter) ps = ps.filter(p => p.areaId === areaFilter);
    if (dateFilter) {
      ps = ps.filter(p => {
        if (!p.date) return false;
        let pDate = p.date;
        if (p.date.includes('/')) {
          const parts = p.date.split('/');
          if (parts.length === 3) pDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
        } else if (p.date.includes('T')) {
          pDate = p.date.split('T')[0];
        }
        return pDate === dateFilter;
      });
    }
    return ps;
  };

  const handleDeleteSession = (sessionId) => {
    deleteSession(sessionId);
    setConfirmDelete(null);
  };

  return (
    <PageLayout title="แดชบอร์ด ผู้ควบคุมงาน" subtitle="ภาพรวมงานที่อัปโหลด และสถานะการอนุมัติ">

      {/* Stats Row */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', marginBottom: 24 }}>
        <div className="stat-card primary-accent">
          <div className="stat-value">{stats.sessions}</div>
          <div className="stat-label">Session ทั้งหมด</div>
        </div>
        <div className="stat-card primary-accent">
          <div className="stat-value">{stats.total}</div>
          <div className="stat-label">ใบอนุญาตทั้งหมด</div>
        </div>
        <div className="stat-card" style={{ borderLeft: '3px solid var(--accent)' }}>
          <div className="stat-value" style={{ color: 'var(--accent-dark)' }}>{stats.pending}</div>
          <div className="stat-label">รออนุมัติ</div>
        </div>
        <div className="stat-card green-accent">
          <div className="stat-value" style={{ color: 'var(--risk-green)' }}>{stats.approved}</div>
          <div className="stat-label">อนุมัติแล้ว</div>
        </div>
        <div className="stat-card red-accent" style={{ cursor: stats.returned > 0 ? 'pointer' : 'default' }}>
          <div className="stat-value" style={{ color: 'var(--risk-red)' }}>{stats.returned}</div>
          <div className="stat-label">ตีกลับ (ยังไม่แก้)</div>
        </div>
      </div>

      {/* Returned Permits Alert */}
      {returnedPermits.length > 0 && (
        <div className="alert warning" style={{ marginBottom: 20 }}>
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700 }}>
              มีใบอนุญาตที่ถูกตีกลับ {returnedPermits.length} รายการ — กรุณาแก้ไขมาตรการและส่งใหม่
            </div>
            <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {returnedPermits.slice(0, 5).map(p => (
                <Link to={`/supervisor/permit/${p.docId}`} key={p.docId} style={{
                  background: 'rgba(245,124,0,0.12)', border: '1px solid var(--risk-orange-border)',
                  borderRadius: 6, padding: '6px 10px', fontSize: 13, textDecoration: 'none', color: 'var(--text-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  transition: 'background 0.2s'
                }}>
                  <div>
                    <span style={{ fontWeight: 700, marginRight: 8, color: 'var(--risk-orange)' }}>{p.no}</span>
                    <span>{p.title || 'ไม่มีชื่องาน'}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    ผู้ควบคุมงาน: {p.supervisor || '-'}
                  </div>
                </Link>
              ))}
              {returnedPermits.length > 5 && (
                <span style={{ fontSize: 12, color: 'var(--risk-orange)' }}>+{returnedPermits.length - 5} รายการอื่นๆ (ดูในรายการด้านล่าง)</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <Link to="/supervisor/upload" className="btn btn-primary">
          <Upload size={16} /> อัปโหลด Work Permit ใหม่
        </Link>
        <Link to="/supervisor/quick-check" className="btn btn-secondary" style={{ borderColor: 'var(--accent)', color: 'var(--accent-dark)' }}>
          <Search size={16} /> ตรวจสอบด่วน (Quick Check)
        </Link>
        <Link to="/supervisor/pin-workflow" className="btn btn-secondary">
          <MapPin size={16} /> ระบุพิกัดงาน
        </Link>
        <Link to="/supervisor/map" className="btn btn-secondary">
          <Building2 size={16} /> ดูแผนที่พื้นที่
        </Link>
        <div style={{ position: 'relative', marginLeft: 'auto' }}>
          <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
          <input
            type="text"
            className="form-input"
            placeholder="ค้นหาชื่อผู้ควบคุมงาน..."
            value={supervisorSearch}
            onChange={e => setSupervisorSearch(e.target.value)}
            style={{ paddingLeft: 32, paddingRight: supervisorSearch ? 32 : 12, width: 220, fontSize: 13 }}
          />
          {supervisorSearch && (
            <button
              onClick={() => setSupervisorSearch('')}
              style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 16, lineHeight: 1, padding: 0 }}
              title="ล้างการค้นหา"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Notification Banner */}
      {notifications.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <NotificationBanner
            notifications={notifications}
            onDismiss={dismissNotification}
            onDismissAll={dismissAllNotifications}
          />
        </div>
      )}

      {/* Session History */}
      <div className="card">
        <div className="card-header" style={{ marginBottom: 16 }}>
          <span className="card-title">📋 ประวัติการอัปโหลด ({filteredSessions.length} Session)</span>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Filter size={14} color="var(--text-muted)" />
            <input
              type="date"
              className="form-input"
              style={{ width: 160, padding: '4px 8px', fontSize: 13 }}
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
            />
            <select
              className="form-select"
              style={{ width: 140, padding: '4px 8px', fontSize: 13 }}
              value={areaFilter}
              onChange={e => setAreaFilter(e.target.value)}
            >
              <option value="">ทุกพื้นที่</option>
              {AREAS.map(a => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
            <select
              className="form-select"
              style={{ width: 130, padding: '4px 8px', fontSize: 13 }}
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="">ทุกสถานะ</option>
              <option value="รออนุมัติ">รออนุมัติ</option>
              <option value="อนุมัติ">อนุมัติแล้ว</option>
              <option value="ตีกลับ">ตีกลับ</option>
              <option value="ปฏิเสธ">ปฏิเสธ</option>
            </select>
            {(dateFilter || statusFilter || areaFilter) && (
              <button className="btn btn-ghost btn-sm" onClick={() => { setDateFilter(''); setStatusFilter(''); setAreaFilter(''); }}>
                ล้าง
              </button>
            )}
          </div>
        </div>

        {filteredSessions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
            <Upload size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
            <p style={{ marginBottom: 16 }}>ยังไม่มี Session การอัปโหลด</p>
            <Link to="/supervisor/upload" className="btn btn-primary">เริ่มอัปโหลดไฟล์</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {filteredSessions.map(session => {
              const sessionPermits = getSessionPermits(session.docId);
              const total = sessionPermits.length;
              const approved = sessionPermits.filter(p => p.status === 'อนุมัติ').length;
              const returned = sessionPermits.filter(p => p.status === 'ตีกลับ').length;
              const pending = sessionPermits.filter(p => p.status === 'รออนุมัติ').length;
              const isExpanded = expandedSession === session.docId;

              return (
                <div key={session.docId} style={{
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden' }}>
                  {/* Session Header */}
                  <div
                    style={{
                      padding: '14px 20px',
                      display: 'flex', alignItems: 'center', gap: 12,
                      background: isExpanded ? 'var(--surface)' : 'var(--bg-card)',
                      cursor: 'pointer',
                      borderBottom: isExpanded ? '1px solid var(--border)' : 'none' }}
                    onClick={() => setExpandedSession(isExpanded ? null : session.docId)}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>
                        {session.supervisorName || session.name || 'ไม่มีชื่อ'}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Calendar size={12} /> {session.date}
                        </span>
                        <span style={{ color: 'var(--border)' }}>|</span>
                        <span>สร้างเมื่อ {new Date(session.createdAt).toLocaleString('th-TH')}</span>
                      </div>
                    </div>
                    {/* Session Stats */}
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <span style={{ fontSize: 12, background: 'var(--surface)', padding: '2px 10px', borderRadius: 999 }}>
                        {total} งาน
                      </span>
                      {approved > 0 && (
                        <span style={{ fontSize: 12, background: 'var(--risk-green-bg)', color: 'var(--risk-green)', padding: '2px 10px', borderRadius: 999, fontWeight: 600 }}>
                          ✓ {approved}
                        </span>
                      )}
                      {returned > 0 && (
                        <span style={{ fontSize: 12, background: 'var(--risk-orange-bg)', color: 'var(--risk-orange)', padding: '2px 10px', borderRadius: 999, fontWeight: 600 }}>
                          ↩ {returned}
                        </span>
                      )}
                      {pending > 0 && (
                        <span style={{ fontSize: 12, background: 'rgba(0,174,239,0.1)', color: 'var(--accent-dark)', padding: '2px 10px', borderRadius: 999, fontWeight: 600 }}>
                          ⏳ {pending}
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--risk-red)' }}
                        onClick={e => { e.stopPropagation(); setConfirmDelete(session.docId); }}
                        title="ลบ Session"
                      >
                        <Trash2 size={14} />
                      </button>
                      <ChevronRight size={18} color="var(--text-muted)"
                        style={{ transform: isExpanded ? 'rotate(90deg)' : 'none', transition: '0.2s' }} />
                    </div>
                  </div>

                  {/* Session Permits Table */}
                  {isExpanded && (
                    <div style={{ padding: '0 0 8px' }}>
                      {sessionPermits.length === 0 ? (
                        <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                          ไม่มีงานในตัวกรองที่เลือก
                        </div>
                      ) : (
                        <div style={{ overflowX: 'auto' }}>
                          <table className="data-table" style={{ marginBottom: 0 }}>
                            <thead>
                              <tr>
                                <th>#</th>
                                <th>เลขใบอนุญาต</th>
                                <th>ชื่องาน</th>
                                <th>ประเภท</th>
                                <th>พื้นที่</th>
                                <th>ความเสี่ยง SIMOPs</th>
                                <th>มาตรการ</th>
                                <th>สถานะ</th>
                                <th>หมายเหตุจากเจ้าของพื้นที่</th>
                                <th></th>
                              </tr>
                            </thead>
                            <tbody>
                              {sessionPermits.map((p, i) => {
                                const act = ACTIVITY_TYPES.find(a => a.code === p.typeCode);
                                const needsMeasures = p.riskLevel === 'red' || p.riskLevel === 'orange';
                                const hasMeasures = (p.safetyMeasures || []).length >= 2;
                                const latestFeedback = p.ownerFeedback?.slice(-1)[0];
                                const statusCfg = STATUS_CONFIG[p.status] || STATUS_CONFIG['รออนุมัติ'];
                                return (
                                  <tr key={p.docId || p.id}
                                    style={{ background: p.status === 'ตีกลับ' ? 'rgba(245,124,0,0.04)' : undefined }}>
                                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{i + 1}</td>
                                    <td style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--primary)', whiteSpace: 'nowrap' }}>{p.no}</td>
                                    <td style={{ maxWidth: 200 }}>
                                      <div style={{ fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 200 }}>
                                        {p.title || '-'}
                                      </div>
                                    </td>
                                    <td>
                                      {p.typeCode ? (
                                        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary)' }}>[{p.typeCode}]</span>
                                      ) : '-'}
                                    </td>
                                    <td style={{ fontSize: 12 }}>{p.rawArea || getAreaById(p.areaId)?.name || '-'}</td>
                                    <td>
                                      {p.riskLevel ? (
                                        <span className={`risk-badge ${p.riskLevel}`} style={{ fontSize: 11 }}>
                                          {RISK_DESCRIPTIONS[p.riskLevel]?.label}
                                        </span>
                                      ) : (
                                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>ยังไม่ระบุพิกัด</span>
                                      )}
                                    </td>
                                    <td>
                                      {needsMeasures ? (
                                        <span style={{
                                          fontSize: 11, fontWeight: 600,
                                          color: hasMeasures ? 'var(--risk-green)' : 'var(--risk-red)' }}>
                                          {hasMeasures ? `✓ ${(p.safetyMeasures || []).length} มาตรการ` : `⚠ ยังไม่ครบ (${(p.safetyMeasures || []).length})`}
                                        </span>
                                      ) : (
                                        <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>-</span>
                                      )}
                                    </td>
                                    <td>
                                      <span className={`status-badge ${statusCfg.cls}`} style={{ fontSize: 11, whiteSpace: 'nowrap' }}>
                                        {statusCfg.label}
                                      </span>
                                    </td>
                                    <td style={{ maxWidth: 200 }}>
                                      {latestFeedback?.comment ? (
                                        <div style={{ fontSize: 11, color: p.status === 'ตีกลับ' ? 'var(--risk-orange)' : 'var(--text-muted)', maxWidth: 200, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                          <MessageSquare size={11} style={{ display: 'inline', marginRight: 4 }} />
                                          {latestFeedback.comment}
                                        </div>
                                      ) : '-'}
                                    </td>
                                    <td>
                                      {(needsMeasures && !hasMeasures) || p.status === 'ตีกลับ' ? (
                                        <Link
                                          to={p.pinX != null ? `/supervisor/pin-detail/${p.docId || p.id}` : `/supervisor/pin-workflow`}
                                          className="btn btn-danger btn-sm"
                                          style={{ fontSize: 11, whiteSpace: 'nowrap' }}
                                        >
                                          <RefreshCw size={11} /> แก้ไข
                                        </Link>
                                      ) : (
                                        <Link
                                          to={p.pinX != null ? `/supervisor/pin-detail/${p.docId || p.id}` : `/supervisor/pin-workflow`}
                                          className="btn btn-ghost btn-sm"
                                          style={{ fontSize: 11 }}
                                        >
                                          ดู
                                        </Link>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="card slide-up" style={{ width: 400, padding: 32 }}>
            <div style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>ยืนยันการลบ</div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
              ต้องการลบ Session นี้และใบอนุญาตทั้งหมดที่อยู่ใน Session หรือไม่? ไม่สามารถกู้คืนได้
            </p>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>ยกเลิก</button>
              <button className="btn btn-danger" onClick={() => handleDeleteSession(confirmDelete)}>
                <Trash2 size={14} /> ลบ Session
              </button>
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  );
}

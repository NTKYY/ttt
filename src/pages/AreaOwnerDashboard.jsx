import React, { useState, useMemo } from 'react';
import PageLayout from '../components/shared/PageLayout';
import { usePermits } from '../context/PermitContext';
import { useAuth } from '../context/AuthContext';
import { getAreaById } from '../data/areas';
import { ACTIVITY_TYPES, RISK_DESCRIPTIONS } from '../data/simopsMatrix';
import {
  CheckCircle, XCircle, AlertTriangle, Filter, MessageSquare,
  RefreshCw, MapPin } from 'lucide-react';
import NotificationBanner from '../components/shared/NotificationBanner';
import WorkingAreaMap from '../components/shared/WorkingAreaMap';
import TimeDropdown from '../components/shared/TimeDropdown';


const PIN_COLORS = { red: '#D32F2F', orange: '#F57C00', green: '#2E7D32', white: '#90A4AE' };
const getBadgeColor = (code) => {
  if (!code) return '#90A4AE';
  return `hsl(${(code.charCodeAt(0) * 137.508) % 360}, 65%, 45%)`;
};

const DEPARTMENTS = [
  'ผยก.', 'ปภ.ผยก.', 'บรก.', 'บร.บรก.', 'อท.บรก.', 'กช.บรก.', 'พย.บรก.', 'พน.บรก.',
  'รส.บรก.', 'วบก.', 'วก.วบก.', 'บง.วบก.', 'บค.วบก.', 'บฟ.วบก.', 'ตร.วบก.', 'ผบ.วบก.',
  'ซญ.วบก.', 'วป.วบก.', 'ทผก.', 'วผ.ทผก.', 'กผ.ทผก.', 'คพ.ทผก.', 'ทน.ทผก.', 'บป.ทผก.',
  'ยรก.', 'ปผ.ยรก.', 'ปอ.ยรก.', 'ยยก.', 'ปต.ยยก.', 'ปล.ยยก.', 'สยก.', 'บผ.สยก.', 'ปก.สยก.', 'คธ.สยก.'
];

// Generate 30-minute time slots using . instead of :
const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const h = Math.floor(i / 2).toString().padStart(2, '0');
  const m = i % 2 === 0 ? '00' : '30';
  return `${h}.${m}`;
});

function PermitDetailModal({ permit, onClose, onApprove, onReject, onReturn, saving }) {
  const [comment, setComment] = useState('');
  const [returnMsg, setReturnMsg] = useState('');
  const [tab, setTab] = useState('detail');
  const activity = ACTIVITY_TYPES.find(a => a.code === permit.typeCode);
  const riskDesc = permit.riskLevel ? RISK_DESCRIPTIONS[permit.riskLevel] : null;

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }} onClick={onClose}>
      <div className="card slide-up" style={{ width: 720, maxWidth: '95vw', maxHeight: '90vh', display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}
        onClick={e => e.stopPropagation()}>

        {/* Modal Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 17 }}>{permit.no}</div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>{permit.title}</div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {permit.riskLevel && permit.riskLevel !== 'white' && (
              <span className={`risk-badge ${permit.riskLevel}`}>{riskDesc?.label}</span>
            )}
            <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', background: 'var(--bg-card)' }}>
          {[
            ['detail', '📋 รายละเอียด'], 
            ['measures', `🛡 มาตรการ (${Array.isArray(permit.safetyMeasures) ? permit.safetyMeasures.length : (permit.safetyMeasures ? 1 : 0)})`], 
            ['feedback', `💬 ประวัติ (${(permit.ownerFeedback||[]).length})`]
          ].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{
              padding: '10px 20px', fontSize: 13, fontWeight: tab === key ? 700 : 400,
              background: 'none', border: 'none', cursor: 'pointer',
              borderBottom: tab === key ? '2px solid var(--primary)' : '2px solid transparent',
              color: tab === key ? 'var(--primary)' : 'var(--text-secondary)' }}>{label}</button>
          ))}
        </div>

        {/* Tab Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
          {tab === 'detail' && (
            <div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[
                  ['เลขใบอนุญาต', permit.no],
                  ['ชื่องาน', permit.title || '-'],
                  ['ประเภทงาน', permit.typeCode ? `[${permit.typeCode}] ${activity?.name || ''}` : '-'],
                  ['พื้นที่', permit.rawArea || getAreaById(permit.areaId)?.name || '-'],
                  ['ผู้ขออนุญาต', permit.owner || '-'],
                  ['วันที่', permit.date || '-'],
                  ['สถานะ', permit.status || 'รออนุมัติ'],
                  ['ตำแหน่ง', permit.zonePolygon && permit.zonePolygon.length > 0 ? `เขตกางเขต (${permit.zonePolygon.length} จุด)` : permit.pinPoints && permit.pinPoints.length > 0 ? `พิกัด: ${permit.pinPoints[0].lat.toFixed(5)}, ${permit.pinPoints[0].lng.toFixed(5)}` : permit.pinX != null ? `พิกัด: ${permit.pinY?.toFixed(5)}, ${permit.pinX?.toFixed(5)}` : 'ยังไม่ระบุ'],
                ].map(([label, value]) => (
                  <div key={label} style={{ padding: '8px 12px', background: 'var(--surface)', borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 600 }}>{label}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>{value}</div>
                  </div>
                ))}
              </div>
              {permit.riskLevel && permit.riskLevel !== 'white' && (
                <div className={`alert ${permit.riskLevel === 'red' ? 'error' : 'warning'}`} style={{ marginTop: 16 }}>
                  <AlertTriangle size={16} />
                  <div>
                    <div style={{ fontWeight: 700 }}>{riskDesc?.label}</div>
                    <div style={{ fontSize: 13 }}>{riskDesc?.description}</div>
                    {(permit.riskConflicts || []).length > 0 && (
                      <div style={{ fontSize: 12, marginTop: 4 }}>
                        ขัดแย้งกับ: {permit.riskConflicts.map(c => `[${c.code}] ${c.name}`).join(', ')}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'measures' && (
            <div>
              {!permit.safetyMeasures || (Array.isArray(permit.safetyMeasures) && permit.safetyMeasures.length === 0) ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                  <AlertTriangle size={40} style={{ opacity: 0.3, marginBottom: 12 }} />
                  <p>ผู้ควบคุมงานยังไม่ได้กรอกมาตรการป้องกัน</p>
                </div>
              ) : (
                (Array.isArray(permit.safetyMeasures) ? permit.safetyMeasures : [{ id: '1', text: permit.safetyMeasures }]).map((m, i) => (
                  <div key={m.id || i} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--surface)' }}>
                    <CheckCircle size={16} color="var(--risk-green)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, whiteSpace: 'pre-wrap' }}>{m.text || m}</div>
                      {m.addedAt && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>{new Date(m.addedAt).toLocaleString('th-TH')}</div>}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'feedback' && (
            <div>
              {(permit.ownerFeedback || []).length === 0 ? (
                <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                  <MessageSquare size={40} style={{ opacity: 0.3, marginBottom: 12 }} />
                  <p>ยังไม่มีประวัติการตอบกลับ</p>
                </div>
              ) : (
                (permit.ownerFeedback || []).map(fb => (
                  <div key={fb.id} style={{ padding: '12px', background: 'var(--surface)', borderRadius: 8, marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span className={`status-badge ${fb.status === 'อนุมัติ' ? 'approved' : fb.status === 'ตีกลับ' ? 'rejected' : 'pending'}`}>
                        {fb.status}
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{new Date(fb.createdAt).toLocaleString('th-TH')}</span>
                    </div>
                    {fb.comment && <div style={{ fontSize: 13 }}>{fb.comment}</div>}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Action Footer */}
        {(permit.status === 'รออนุมัติ' || permit.status === 'ตีกลับ') && (
          <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
            <textarea
              className="form-textarea"
              placeholder="หมายเหตุ / เหตุผลการตีกลับ (ถ้ามี)..."
              value={comment}
              onChange={e => setComment(e.target.value)}
              rows={2}
              style={{ marginBottom: 10, fontSize: 13 }}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}
                disabled={saving} onClick={() => onApprove(permit.docId, comment)}>
                <CheckCircle size={15} /> อนุมัติ
              </button>
              <button className="btn btn-secondary" style={{ flex: 1, justifyContent: 'center', color: 'var(--risk-orange)', borderColor: 'var(--risk-orange-border)', whiteSpace: 'nowrap' }}
                disabled={saving || !comment.trim()}
                onClick={() => onReturn(permit.docId, comment)}
                title="ต้องระบุเหตุผลก่อนกดตีกลับ">
                <RefreshCw size={15} style={{ flexShrink: 0 }} /> ตีกลับ
              </button>
              <button className="btn btn-danger" style={{ flex: 1, justifyContent: 'center' }}
                disabled={saving} onClick={() => onReject(permit.docId, comment)}>
                <XCircle size={15} /> ปฏิเสธ
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AreaOwnerDashboard() {
  const { permits, sessions, updatePermitStatus, notifications, dismissNotification, dismissAllNotifications } = usePermits();
  const { selectedArea } = useAuth();
  const area = getAreaById(selectedArea);

  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [dateFilter, setDateFilter] = useState(() => {
    const tmr = new Date();
    tmr.setDate(tmr.getDate() + 1);
    return tmr.toISOString().split('T')[0];
  });
  const [timeFilter, setTimeFilter] = useState('');

  const [deptFilter, setDeptFilter] = useState('');
  
  const [selectedPermit, setSelectedPermit] = useState(null);
  const [saving, setSaving] = useState(false);
  const [sortBy, setSortBy] = useState('date');
  const [sortAsc, setSortAsc] = useState(false);

  const [viewMode, setViewMode] = useState('table'); // 'table' or 'map'
  const [zoom, setZoom] = useState(1);
  const [showBlank, setShowBlank] = useState(false);

  const currentArea = getAreaById(selectedArea);

  const areaPermits = useMemo(() => {
    if (!currentArea) return [];
    return permits.filter(p => p.areaId === currentArea.id || p.rawArea?.toLowerCase() === currentArea.name.toLowerCase());
  }, [permits, currentArea]);

  const filteredPermits = useMemo(() => {
    let ps = areaPermits.filter(p => {
      if (statusFilter && p.status !== statusFilter) return false;
      if (typeFilter && p.typeCode !== typeFilter) return false;
      if (deptFilter && !((p.no || '').includes(deptFilter) || (p.title || '').includes(deptFilter))) return false;
      
      // Use permit's actual work date
      const targetDate = p.date;

      if (dateFilter && targetDate) {
        let pDate = targetDate;
        if (targetDate.includes('/')) {
          const parts = targetDate.split('/');
          if (parts.length === 3) pDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
        } else if (targetDate.includes('T')) {
          pDate = targetDate.split('T')[0];
        }
        if (pDate !== dateFilter) return false;
      } else if (dateFilter && !targetDate) {
        return false;
      }

      if (timeFilter && p.time !== timeFilter) return false;
      return true;
    });
    // For Map View, only show pinned permits if needed, but usually we filter by criteria first
    ps = [...ps].sort((a, b) => {
      let va = sortBy === 'date' ? (a.date || '') : sortBy === 'risk' ? (a.riskLevel || '') : (a.status || '');
      let vb = sortBy === 'date' ? (b.date || '') : sortBy === 'risk' ? (b.riskLevel || '') : (b.status || '');
      return sortAsc ? va.localeCompare(vb) : vb.localeCompare(va);
    });
    return ps;
  }, [areaPermits, sessions, statusFilter, typeFilter, deptFilter, dateFilter, timeFilter, sortBy, sortAsc]);

  const stats = useMemo(() => ({
    total: areaPermits.length,
    pending: areaPermits.filter(p => p.status === 'รออนุมัติ').length,
    approved: areaPermits.filter(p => p.status === 'อนุมัติ').length,
    returned: areaPermits.filter(p => p.status === 'ตีกลับ').length,
    noMeasures: areaPermits.filter(p => (p.riskLevel === 'red' || p.riskLevel === 'orange') && (p.safetyMeasures || []).length < 2).length }), [areaPermits]);

  const resubmittedPermits = useMemo(() => {
    return areaPermits.filter(p => p.status === 'รออนุมัติ' && p.ownerFeedback && p.ownerFeedback.length > 0);
  }, [areaPermits]);

  const handleAction = async (docId, status, comment) => {
    setSaving(true);
    await updatePermitStatus(docId, status, comment);
    setSaving(false);
    setSelectedPermit(prev => prev?.docId === docId ? { ...prev, status, adminComment: comment } : prev);
  };

  const toggleSort = (col) => {
    if (sortBy === col) setSortAsc(a => !a);
    else { setSortBy(col); setSortAsc(false); }
  };

  if (!currentArea) {
    return (
      <PageLayout title="พื้นที่ของคุณ" subtitle="">
        <div className="card" style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
          <AlertTriangle size={48} style={{ opacity: 0.3, marginBottom: 16 }} />
          <p>ไม่พบพื้นที่ที่เลือก</p>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout title={`พื้นที่ ${currentArea.name}`} subtitle={currentArea.nameEn}>
      {/* Top Header with View Toggle */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button 
            className={`btn ${viewMode === 'table' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setViewMode('table')}
          >
            <Filter size={16} /> ตารางงาน
          </button>
          <button 
            className={`btn ${viewMode === 'map' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setViewMode('map')}
          >
            <MapPin size={16} /> แผนผังพื้นที่
          </button>
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
          อัปเดตล่าสุด: {new Date().toLocaleTimeString('th-TH')}
        </div>
      </div>

      {/* Filters — TOP */}
      <div className="card" style={{ marginBottom: 16, padding: '12px 20px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <Filter size={16} color="var(--text-muted)" />
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>กรอง:</span>
        <select className="form-select" style={{ width: 130, padding: '4px 8px', fontSize: 13 }} value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
          <option value="">ทุกหน่วยงาน</option>
          {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        <input
          type="date"
          className="form-input"
          style={{ width: 130, padding: '4px 8px', fontSize: 13, cursor: 'pointer' }}
          value={dateFilter}
          onChange={e => {
            setDateFilter(e.target.value);
            if (!e.target.value) setTimeFilter('');
          }}
          onClick={e => e.currentTarget.showPicker()}
          onKeyDown={e => e.preventDefault()}
        />
        {dateFilter && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>เวลา:</span>
            <TimeDropdown value={timeFilter} onChange={setTimeFilter} />
          </div>
        )}
        <select className="form-select" style={{ width: 130, padding: '4px 8px', fontSize: 13 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">ทุกสถานะ</option>
          <option value="รออนุมัติ">รออนุมัติ</option>
          <option value="อนุมัติ">อนุมัติแล้ว</option>
          <option value="ตีกลับ">ตีกลับ</option>
          <option value="ปฏิเสธ">ปฏิเสธ</option>
        </select>
        <select className="form-select" style={{ width: 180, padding: '4px 8px', fontSize: 13 }} value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          <option value="">ทุกประเภทงาน</option>
          {ACTIVITY_TYPES.map(a => <option key={a.code} value={a.code}>[{a.code}] {a.name}</option>)}
        </select>
        {(statusFilter || typeFilter || dateFilter || deptFilter) && (
          <button className="btn btn-ghost btn-sm" onClick={() => { 
            setStatusFilter(''); 
            setTypeFilter(''); 
            setDateFilter(''); 
            setTimeFilter('');
            setDeptFilter('');
          }}>ล้างตัวกรอง</button>
        )}
        <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>
          แสดง {filteredPermits.length} / {areaPermits.length} รายการ
        </span>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', marginBottom: 16 }}>
        <div className="stat-card primary-accent"><div className="stat-value">{stats.total}</div><div className="stat-label">งานทั้งหมด</div></div>
        <div className="stat-card" style={{ borderLeft: '3px solid var(--accent)' }}><div className="stat-value" style={{ color: 'var(--accent-dark)' }}>{stats.pending}</div><div className="stat-label">รออนุมัติ</div></div>
        <div className="stat-card green-accent"><div className="stat-value" style={{ color: 'var(--risk-green)' }}>{stats.approved}</div><div className="stat-label">อนุมัติแล้ว</div></div>
        <div className="stat-card orange-accent"><div className="stat-value" style={{ color: 'var(--risk-orange)' }}>{stats.returned}</div><div className="stat-label">ตีกลับ</div></div>
        <div className="stat-card red-accent"><div className="stat-value" style={{ color: 'var(--risk-red)' }}>{stats.noMeasures}</div><div className="stat-label">ขาดมาตรการ</div></div>
      </div>

      {/* Resubmitted Warning */}
      {resubmittedPermits.length > 0 && (
        <div className="alert warning" style={{ marginBottom: 16 }}>
          <MessageSquare size={16} style={{ flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700 }}>มีการแก้ไขมาตรการและยื่นกลับมาใหม่: {resubmittedPermits.length} รายการ</div>
            <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {resubmittedPermits.slice(0, 5).map(p => (
                <div key={p.docId} onClick={() => setSelectedPermit(p)} style={{
                  background: 'rgba(245,124,0,0.12)', border: '1px solid var(--risk-orange-border)',
                  borderRadius: 6, padding: '6px 10px', fontSize: 13, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  transition: 'background 0.2s'
                }}>
                  <div>
                    <span style={{ fontWeight: 700, marginRight: 8, color: 'var(--risk-orange)' }}>{p.no}</span>
                    <span style={{ color: 'var(--text-primary)' }}>{p.title || 'ไม่มีชื่องาน'}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    คลิกเพื่อตรวจสอบมาตรการ
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Warning */}
      {stats.returned > 0 && (
        <div className="alert warning" style={{ marginBottom: 16 }}>
          <RefreshCw size={16} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 700 }}>ติดตามงานที่ตีกลับ: {stats.returned} รายการ</div>
            <div style={{ fontSize: 13, marginTop: 2 }}>
              {areaPermits.filter(p => p.status === 'ตีกลับ').map(p => (
                <span key={p.docId} style={{ display: 'inline-block', margin: '2px 4px', background: 'rgba(245,124,0,0.12)', border: '1px solid var(--risk-orange-border)', borderRadius: 4, padding: '1px 8px', fontSize: 12, fontWeight: 600 }}>
                  {p.no} {p.measuresUpdatedAt && p.measuresUpdatedAt > p.reviewedAt ? '✓ แก้ไขแล้ว' : '⏳ รอแก้ไข'}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
      {stats.noMeasures > 0 && (
        <div className="alert error" style={{ marginBottom: 16 }}>
          <AlertTriangle size={16} style={{ flexShrink: 0 }} />
          <div><div style={{ fontWeight: 700 }}>มี {stats.noMeasures} งานเสี่ยงสูงที่ยังไม่ครบมาตรการ — ตรวจสอบก่อนอนุมัติ</div></div>
        </div>
      )}

      {/* Notification Banner */}
      {notifications && notifications.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <NotificationBanner
            notifications={notifications.filter(n => !area || n.areaName === area.name || !n.areaName)}
            onDismiss={dismissNotification}
            onDismissAll={dismissAllNotifications}
          />
        </div>
      )}

      {/* Map View */}
      {viewMode === 'map' && (
        <div className="card" style={{ marginBottom: 16, padding: 0, overflow: 'hidden', height: '600px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-card)' }}>
            <span className="card-title">🗺️ แผนผังแสดงพิกัดงาน - {currentArea.name}</span>
          </div>
          <div style={{ flex: 1, background: '#F0F4F8', position: 'relative' }}>
            <WorkingAreaMap
              area={currentArea}
              height="100%"
              interactive={true}
              isolatedAreaId={currentArea.id}
              pinnedPermits={filteredPermits.filter(p => p.pinX != null || (p.zonePolygon && p.zonePolygon.length >= 3))}
              selectedPermitId={selectedPermit?.id || selectedPermit?.docId}
              onLocationSelect={(loc) => {
                if (loc.permitId) {
                  const p = filteredPermits.find(x => x.docId === loc.permitId || x.id === loc.permitId);
                  if (p) setSelectedPermit(p);
                } else {
                  setSelectedPermit(null);
                }
              }}
            />
            {/* Inline Floating Permit Panel for Map View */}
            {selectedPermit && (
              <div style={{
                position: 'absolute', top: 16, right: 16, width: 340, zIndex: 1000,
                background: 'white', borderRadius: 12, boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
                display: 'flex', flexDirection: 'column', maxHeight: 'calc(100% - 32px)', overflow: 'hidden',
                border: '1px solid var(--border)', animation: 'slideUp 0.3s ease-out'
              }}>
                <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ paddingRight: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--text-primary)' }}>{selectedPermit.no}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 260 }}>{selectedPermit.title || 'ไม่มีชื่องาน'}</div>
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); setSelectedPermit(null); }} style={{ padding: '4px', margin: '-4px' }}>✕</button>
                </div>
                <div style={{ padding: '16px', overflowY: 'auto', flex: 1 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>ประเภท</div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>{selectedPermit.typeCode ? `[${selectedPermit.typeCode}]` : '-'}</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>สถานะ</div>
                      <div style={{ marginTop: 2 }}>
                        <span className={`status-badge ${selectedPermit.status === 'อนุมัติ' ? 'approved' : selectedPermit.status === 'ตีกลับ' ? 'rejected' : 'pending'}`} style={{ fontSize: 11, padding: '2px 6px' }}>
                          {selectedPermit.status || 'รออนุมัติ'}
                        </span>
                      </div>
                    </div>
                  </div>
                  {selectedPermit.riskLevel && selectedPermit.riskLevel !== 'white' && (
                    <div className={`alert ${selectedPermit.riskLevel === 'red' ? 'error' : 'warning'}`} style={{ marginBottom: 12, padding: '8px 10px' }}>
                      <AlertTriangle size={14} style={{ flexShrink: 0 }} />
                      <div style={{ fontWeight: 700, fontSize: 12 }}>{RISK_DESCRIPTIONS[selectedPermit.riskLevel]?.label}</div>
                    </div>
                  )}
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 12, marginBottom: 6, color: 'var(--text-secondary)' }}>🛡 มาตรการป้องกัน ({(selectedPermit.safetyMeasures||[]).length})</div>
                    {(selectedPermit.safetyMeasures || []).length === 0 ? (
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>- ไม่มีมาตรการ -</div>
                    ) : (
                      (selectedPermit.safetyMeasures || []).map((m, i) => (
                        <div key={i} style={{ display: 'flex', gap: 6, fontSize: 12, marginBottom: 6 }}>
                          <CheckCircle size={14} color="var(--risk-green)" style={{ flexShrink: 0, marginTop: 1 }} />
                          <span style={{ color: 'var(--text-primary)' }}>{m.text || m}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
                {(selectedPermit.status === 'รออนุมัติ' || selectedPermit.status === 'ตีกลับ') && (
                  <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', background: 'var(--bg-card)' }}>
                    <textarea
                      id="map-inline-comment"
                      className="form-textarea"
                      placeholder="เหตุผล (ต้องระบุหากตีกลับ/ปฏิเสธ)"
                      rows={2}
                      style={{ marginBottom: 8, fontSize: 12, padding: '6px 8px' }}
                    />
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center', padding: '6px 4px', fontSize: 12, whiteSpace: 'nowrap' }} disabled={saving} onClick={() => {
                        const c = document.getElementById('map-inline-comment').value;
                        handleAction(selectedPermit.docId, 'อนุมัติ', c);
                      }}>อนุมัติ</button>
                      <button className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center', padding: '6px 4px', fontSize: 12, color: 'var(--risk-orange)', borderColor: 'var(--risk-orange-border)', whiteSpace: 'nowrap' }} disabled={saving} onClick={() => {
                        const c = document.getElementById('map-inline-comment').value;
                        if (!c.trim()) return alert('กรุณาระบุหมายเหตุเมื่อตีกลับ');
                        handleAction(selectedPermit.docId, 'ตีกลับ', c);
                      }}>ตีกลับ</button>
                      <button className="btn btn-danger btn-sm" style={{ flex: 1, justifyContent: 'center', padding: '6px 4px', fontSize: 12, whiteSpace: 'nowrap' }} disabled={saving} onClick={() => {
                        const c = document.getElementById('map-inline-comment').value;
                        if (!c.trim()) return alert('กรุณาระบุหมายเหตุเมื่อปฏิเสธ');
                        handleAction(selectedPermit.docId, 'ปฏิเสธ', c);
                      }}>ปฏิเสธ</button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          <div style={{ padding: '10px 20px', borderTop: '1px solid var(--border)', background: 'var(--surface)', fontSize: 12, display: 'flex', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: PIN_COLORS.red }}></div> เสี่ยงสูงมาก
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: PIN_COLORS.orange }}></div> เสี่ยงสูง
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 12, height: 12, borderRadius: '50%', background: PIN_COLORS.green }}></div> ปกติ
            </div>
          </div>
        </div>
      )}

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="card">
          <div className="card-header" style={{ marginBottom: 0 }}>
            <span className="card-title">📋 รายการงานทั้งหมด</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>เลขใบอนุญาต</th>
                <th>ชื่องาน</th>
                <th>ประเภท</th>
                <th style={{ cursor: 'pointer' }} onClick={() => toggleSort('risk')}>ความเสี่ยง {sortBy === 'risk' ? (sortAsc ? '↑' : '↓') : ''}</th>
                <th>มาตรการ</th>
                <th style={{ cursor: 'pointer' }} onClick={() => toggleSort('status')}>สถานะ {sortBy === 'status' ? (sortAsc ? '↑' : '↓') : ''}</th>
                <th style={{ cursor: 'pointer' }} onClick={() => toggleSort('date')}>วันที่ {sortBy === 'date' ? (sortAsc ? '↑' : '↓') : ''}</th>
                <th>ตีกลับล่าสุด</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredPermits.length === 0 ? (
                <tr><td colSpan={10} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>ไม่มีข้อมูลในตัวกรองที่เลือก</td></tr>
              ) : filteredPermits.map((p, i) => {
                const act = ACTIVITY_TYPES.find(a => a.code === p.typeCode);
                const needsMeasures = p.riskLevel === 'red' || p.riskLevel === 'orange';
                const hasMeasures = (p.safetyMeasures || []).length >= 2;
                const latestFb = (p.ownerFeedback || []).slice(-1)[0];
                const wasRevised = p.measuresUpdatedAt && p.reviewedAt && p.measuresUpdatedAt > p.reviewedAt;
                return (
                  <tr key={p.docId || p.id}
                    style={{ cursor: 'pointer', background: p.status === 'ตีกลับ' ? (wasRevised ? 'rgba(46,125,50,0.03)' : 'rgba(245,124,0,0.04)') : undefined }}
                    onClick={() => setSelectedPermit(p)}
                  >
                    <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{i + 1}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--primary)', whiteSpace: 'nowrap' }}>{p.no}</td>
                    <td style={{ maxWidth: 200 }}>
                      <div style={{ fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 200 }}>{p.title || '-'}</div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {p.typeCode ? <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary)' }}>[{p.typeCode}]</span> : '-'}
                    </td>
                    <td>
                      {p.riskLevel && p.riskLevel !== 'white' ? (
                        <span className={`risk-badge ${p.riskLevel}`} style={{ fontSize: 11 }}>
                          {RISK_DESCRIPTIONS[p.riskLevel]?.label}
                        </span>
                      ) : <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>-</span>}
                    </td>
                    <td>
                      {needsMeasures ? (
                        <span style={{ fontSize: 11, fontWeight: 600, color: hasMeasures ? 'var(--risk-green)' : 'var(--risk-red)' }}>
                          {hasMeasures ? `✓ ${(p.safetyMeasures || []).length}` : `⚠ ${(p.safetyMeasures || []).length}/2`}
                        </span>
                      ) : <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>-</span>}
                    </td>
                    <td>
                      <span className={`status-badge ${p.status === 'อนุมัติ' ? 'approved' : p.status === 'ปฏิเสธ' ? 'rejected' : 'pending'}`} style={{ fontSize: 11, whiteSpace: 'nowrap' }}>
                        {p.status || 'รออนุมัติ'}
                      </span>
                    </td>
                    <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{p.date || '-'}</td>
                    <td style={{ maxWidth: 160 }}>
                      {p.status === 'ตีกลับ' && (
                        <span style={{ fontSize: 11, color: wasRevised ? 'var(--risk-green)' : 'var(--risk-orange)', fontWeight: 600 }}>
                          {wasRevised ? '✓ แก้ไขแล้ว' : '⏳ รอแก้ไข'}
                        </span>
                      )}
                      {latestFb?.comment && (
                        <div style={{ fontSize: 10, color: 'var(--text-muted)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {latestFb.comment}
                        </div>
                      )}
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-sm" style={{ fontSize: 11 }} onClick={e => { e.stopPropagation(); setSelectedPermit(p); }}>
                        ดูรายละเอียด
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </div>
      )}

      {/* Permit Detail Popup */}
      {selectedPermit && viewMode === 'table' && (
        <PermitDetailModal
          permit={selectedPermit}
          saving={saving}
          onClose={() => setSelectedPermit(null)}
          onApprove={(docId, comment) => handleAction(docId, 'อนุมัติ', comment)}
          onReturn={(docId, comment) => handleAction(docId, 'ตีกลับ', comment)}
          onReject={(docId, comment) => handleAction(docId, 'ปฏิเสธ', comment)}
        />
      )}
    </PageLayout>
  );
}

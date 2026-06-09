import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/shared/PageLayout';
import { usePermits } from '../context/PermitContext';
import { AREAS } from '../data/areas';
import { ACTIVITY_TYPES, RISK_DESCRIPTIONS } from '../data/simopsMatrix';
import { MapPin, Filter } from 'lucide-react';
import WorkingAreaMap from '../components/shared/WorkingAreaMap';
import TimeDropdown from '../components/shared/TimeDropdown';


const getTomorrowDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const RISK_COLORS = {
  red: '#D32F2F', orange: '#F57C00', green: '#2E7D32',
  white: '#90A4AE', na: '#9E9E9E',
};

const STATUS_COLORS = {
  'รออนุมัติ': '#0090C9',
  'อนุมัติ': '#2E7D32',
  'ปฏิเสธ': '#D32F2F',
  'ตีกลับ': '#F57C00',
};

export default function SupervisorMapOverview({ adminMode = false }) {
  const { permits } = usePermits();
  const navigate = useNavigate();

  const [dateFilter, setDateFilter] = useState(adminMode ? '' : getTomorrowDate());
  const [timeFilter, setTimeFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [selectedArea, setSelectedArea] = useState(null);
  const [selectedPermitId, setSelectedPermitId] = useState(null);

  const filteredPermits = useMemo(() => {
    return permits.filter(p => {
      if (typeFilter && p.typeCode !== typeFilter) return false;
      if (dateFilter && p.date) {
        let pDate = p.date;
        if (p.date.includes('/')) {
          const parts = p.date.split('/');
          if (parts.length === 3) pDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
        } else if (p.date.includes('T')) {
          pDate = p.date.split('T')[0];
        }
        if (pDate !== dateFilter) return false;
      }
      if (timeFilter) {
        if (!p.startTime || !p.endTime) return false;
        if (timeFilter < p.startTime || timeFilter >= p.endTime) return false;
      }
      return true;
    });
  }, [permits, dateFilter, typeFilter, timeFilter]);

  // Aggregate by area
  const areaStats = useMemo(() => {
    const map = {};
    for (const area of AREAS) {
      const areaPermits = filteredPermits.filter(p => p.areaId === area.id);
      map[area.id] = {
        area,
        total: areaPermits.length,
        pinned: areaPermits.filter(p => p.pinX != null).length,
        red: areaPermits.filter(p => p.riskLevel === 'red').length,
        orange: areaPermits.filter(p => p.riskLevel === 'orange').length,
        green: areaPermits.filter(p => p.riskLevel === 'green').length,
        pending: areaPermits.filter(p => p.status === 'รออนุมัติ').length,
        approved: areaPermits.filter(p => p.status === 'อนุมัติ').length,
        returned: areaPermits.filter(p => p.status === 'ตีกลับ').length,
        permits: areaPermits,
      };
    }
    return map;
  }, [filteredPermits]);

  const selectedPermit = useMemo(() => {
    if (!selectedPermitId) return null;
    return filteredPermits.find(p => p.id === selectedPermitId || p.docId === selectedPermitId) || null;
  }, [selectedPermitId, filteredPermits]);

  const selectedAreaData = selectedArea ? areaStats[selectedArea] : null;

  const totalStats = useMemo(() => ({
    total: filteredPermits.length,
    pinned: filteredPermits.filter(p => p.pinX != null || (p.zonePolygon && p.zonePolygon.length >= 3)).length,
    red: filteredPermits.filter(p => p.riskLevel === 'red').length,
    orange: filteredPermits.filter(p => p.riskLevel === 'orange').length,
    pending: filteredPermits.filter(p => p.status === 'รออนุมัติ').length,
    returned: filteredPermits.filter(p => p.status === 'ตีกลับ').length,
  }), [filteredPermits]);

  return (
    <PageLayout title="แผนที่พื้นที่ภาพรวม" subtitle="สรุปงานในแต่ละพื้นที่พร้อมกรองข้อมูล">
      {/* Filter Bar */}
      <div className="card" style={{ marginBottom: 20, padding: '14px 20px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <Filter size={16} color="var(--text-muted)" />
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>กรองข้อมูล:</span>
        <input
          type="date"
          className="form-input"
          style={{ width: 140, padding: '5px 10px', fontSize: 13, cursor: 'pointer' }}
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
            <TimeDropdown value={timeFilter} onChange={setTimeFilter} placeholderHr="เริ่ม (ชม.)" placeholderMin="เริ่ม (นาที)" />
          </div>
        )}
        <select
          className="form-select"
          style={{ width: 200, padding: '5px 10px', fontSize: 13 }}
          value={typeFilter}
          onChange={e => setTypeFilter(e.target.value)}
        >
          <option value="">ทุกประเภทงาน</option>
          {ACTIVITY_TYPES.map(a => (
            <option key={a.code} value={a.code}>[{a.code}] {a.name}</option>
          ))}
        </select>
        {(dateFilter || typeFilter || timeFilter) && (
          <button className="btn btn-ghost btn-sm" onClick={() => { setDateFilter(''); setTimeFilter(''); setTypeFilter(''); }}>
            ล้างตัวกรอง
          </button>
        )}
        <div style={{ marginLeft: 'auto', fontSize: 13, color: 'var(--text-secondary)' }}>
          แสดง <strong>{filteredPermits.length}</strong> งาน ใน <strong>{Object.values(areaStats).filter(a => a.total > 0).length}</strong> พื้นที่
        </div>
      </div>

      {/* Overall Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)', marginBottom: 20 }}>
        {[
          { label: 'งานทั้งหมด', value: totalStats.total, color: 'var(--primary)' },
          { label: 'ระบุพิกัดแล้ว', value: totalStats.pinned, color: 'var(--accent)' },
          { label: '🔴 เสี่ยงสูงมาก', value: totalStats.red, color: '#D32F2F' },
          { label: '🟠 เสี่ยงสูง', value: totalStats.orange, color: '#F57C00' },
          { label: '⏳ รออนุมัติ', value: totalStats.pending, color: '#0090C9' },
          { label: '↩ ตีกลับ', value: totalStats.returned, color: '#F57C00' },
        ].map(s => (
          <div key={s.label} className="stat-card" style={{ borderLeft: `3px solid ${s.color}` }}>
            <div className="stat-value" style={{ color: s.color, fontSize: 28 }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Main: Area Grid + Detail Panel */}
      <div style={{ display: 'flex', gap: 20 }}>
        {/* Interactive Real Map */}
        <div style={{ flex: 2 }}>
          <div className="card" style={{ padding: 0, overflow: 'hidden', position: 'relative', border: '1px solid var(--border)', background: '#EAEBEF', height: '600px' }}>
            <WorkingAreaMap
              interactive={true}
              pinnedPermits={filteredPermits}
              selectedPermitId={selectedPermitId}
              onLocationSelect={(info) => {
                if (info.permitId) {
                  setSelectedPermitId(prev => prev === info.permitId ? null : info.permitId);
                  if (info.areaId) setSelectedArea(info.areaId);
                } else if (info.areaId) {
                  setSelectedArea(prev => prev === info.areaId ? null : info.areaId);
                  setSelectedPermitId(null);
                }
              }}
            />
          </div>
        </div>

        {/* Right: Detail Panel */}
        <div style={{ width: 380, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {selectedPermit ? (
            <div className="card slide-up" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)' }}>รายละเอียดใบอนุญาต</div>
                  <div style={{ fontWeight: 800, fontSize: 18 }}>{selectedPermit.no}</div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => setSelectedPermitId(null)}>✕</button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', paddingRight: 8 }}>
                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>ชื่องาน</div>
                  <div style={{ fontWeight: 600 }}>{selectedPermit.title || '-'}</div>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>ประเภทงาน</div>
                  <div style={{ fontWeight: 600 }}>
                    {selectedPermit.typeCode && <span style={{ color: 'var(--primary)', marginRight: 4 }}>[{selectedPermit.typeCode}]</span>}
                    {ACTIVITY_TYPES.find(a => a.code === selectedPermit.typeCode)?.name || '-'}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>วันที่</div>
                    <div style={{ fontWeight: 600 }}>{selectedPermit.date || '-'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>เวลา</div>
                    <div style={{ fontWeight: 600 }}>{selectedPermit.startTime || '-'} - {selectedPermit.endTime || '-'}</div>
                  </div>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>พื้นที่</div>
                  <div style={{ fontWeight: 600 }}>{selectedPermit.rawArea || '-'}</div>
                </div>

                <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                  {selectedPermit.riskLevel && selectedPermit.riskLevel !== 'white' && (
                    <span className={`risk-badge ${selectedPermit.riskLevel}`} style={{ padding: '4px 10px' }}>
                      {RISK_DESCRIPTIONS[selectedPermit.riskLevel]?.label}
                    </span>
                  )}
                  <span className={`status-badge ${selectedPermit.status === 'อนุมัติ' ? 'approved' : selectedPermit.status === 'ปฏิเสธ' ? 'rejected' : 'pending'}`} style={{ padding: '4px 10px' }}>
                    {selectedPermit.status || 'รออนุมัติ'}
                  </span>
                </div>
              </div>
            </div>
          ) : selectedAreaData ? (
            <>
              {/* Area Info */}
            <div className="card slide-up">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 18 }}>{selectedAreaData.area.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{selectedAreaData.area.nameEn}</div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => setSelectedArea(null)}>✕</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  { label: 'งานทั้งหมด', value: selectedAreaData.total, color: 'var(--primary)' },
                  { label: 'ระบุพิกัด', value: selectedAreaData.pinned, color: 'var(--accent)' },
                  { label: 'เสี่ยงสูงมาก', value: selectedAreaData.red, color: '#D32F2F' },
                  { label: 'เสี่ยงสูง', value: selectedAreaData.orange, color: '#F57C00' },
                  { label: 'รออนุมัติ', value: selectedAreaData.pending, color: '#0090C9' },
                  { label: 'อนุมัติแล้ว', value: selectedAreaData.approved, color: '#2E7D32' },
                ].map(s => (
                  <div key={s.label} style={{ textAlign: 'center', padding: '10px', background: 'var(--surface)', borderRadius: 8 }}>
                    <div style={{ fontWeight: 700, fontSize: 22, color: s.color }}>{s.value}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.label}</div>
                  </div>
                ))}
              </div>
              <button
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 16, justifyContent: 'center' }}
                onClick={() => navigate(`/map/${selectedArea}`)}
              >
                ดูแผนที่รายละเอียด / จัดการหมุด
              </button>
            </div>

            {/* Permit List */}
            <div className="card" style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', maxHeight: 500 }}>
              <div className="card-title" style={{ marginBottom: 10, fontSize: 14 }}>
                รายการงานใน {selectedAreaData.area.name}
              </div>
              <div style={{ overflowY: 'auto', flex: 1 }}>
                {selectedAreaData.permits.map(p => {
                  const act = ACTIVITY_TYPES.find(a => a.code === p.typeCode);
                  return (
                    <div key={p.docId || p.id} style={{
                      padding: '10px 0', borderBottom: '1px solid var(--surface)',
                      display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                    }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--primary)' }}>{p.no}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {p.title || '-'}
                        </div>
                        {p.typeCode && (
                          <span style={{ fontSize: 11, background: 'rgba(0,91,172,0.08)', color: 'var(--primary)', padding: '1px 6px', borderRadius: 999, marginTop: 4, display: 'inline-block' }}>
                            [{p.typeCode}] {act?.name || ''}
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                        {p.riskLevel && p.riskLevel !== 'white' && (
                          <span className={`risk-badge ${p.riskLevel}`} style={{ fontSize: 10 }}>
                            {RISK_DESCRIPTIONS[p.riskLevel]?.label}
                          </span>
                        )}
                        <span className={`status-badge ${p.status === 'อนุมัติ' ? 'approved' : p.status === 'ปฏิเสธ' ? 'rejected' : 'pending'}`} style={{ fontSize: 10 }}>
                          {p.status || 'รออนุมัติ'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            </>
          ) : (
            <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              <MapPin size={48} style={{ opacity: 0.2, marginBottom: 16 }} />
              <div style={{ fontWeight: 600 }}>คลิกที่พื้นที่หรือหมุดบนแผนที่</div>
              <div style={{ fontSize: 12, marginTop: 4 }}>เพื่อดูรายละเอียดข้อมูล</div>
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
}

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePermits } from '../context/PermitContext';
import { getAreaById } from '../data/areas';
import PageLayout from '../components/shared/PageLayout';
import { ChevronLeft } from 'lucide-react';
import { ACTIVITY_TYPES, RISK_DESCRIPTIONS } from '../data/simopsMatrix';
import WorkingAreaMap from '../components/shared/WorkingAreaMap';
import { pinPointsFromPermit } from '../services/geoUtils';

export default function MapPage({ adminMode = false }) {
  const { areaId } = useParams();
  const navigate = useNavigate();
  const { permits, submitPermitForApproval } = usePermits();

  const [selectedArea, setSelectedArea] = useState(null);
  const [selectedPermit, setSelectedPermit] = useState(null);
  
  // Modals & Forms
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [measures, setMeasures] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (selectedPermit) {
      if (Array.isArray(selectedPermit.safetyMeasures)) {
        setMeasures(selectedPermit.safetyMeasures.map(m => m.text || m).join('\n'));
      } else {
        setMeasures(selectedPermit.safetyMeasures || '');
      }
    }
  }, [selectedPermit]);

  // Refs for logic
  const areaPermitsRef = useRef([]);

  // Load area
  useEffect(() => {
    if (areaId) {
      const area = getAreaById(areaId);
      if (area) setSelectedArea(area);
      else navigate(adminMode ? '/admin' : '/');
    }
  }, [areaId, navigate, adminMode]);

  // Filter permits for this area
  const areaPermits = permits.filter(p => p.areaId === selectedArea?.id);
  
  // Update ref
  useEffect(() => {
    areaPermitsRef.current = areaPermits;
  }, [areaPermits]);

  // Apply filters
  const filteredAreaPermits = areaPermits.filter(p => {
    if (statusFilter && p.status !== statusFilter) return false;
    if (dateFilter) {
      if (!p.date) return false;
      let pDate = p.date;
      if (p.date.includes('/')) {
        const parts = p.date.split('/');
        if (parts.length === 3) pDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
      } else if (p.date.includes('T')) {
        pDate = p.date.split('T')[0];
      }
      return pDate === dateFilter;
    }
    return true;
  });

  const pinnedPermits = filteredAreaPermits.filter(p => {
    const points = pinPointsFromPermit(p);
    return points.length > 0;
  });

  const getBadgeColor = (typeCode) => {
    const act = ACTIVITY_TYPES.find(a => a.code === typeCode);
    return act?.color || 'var(--primary)';
  };

  if (!selectedArea) {
    return (
      <PageLayout title="โหลดข้อมูล..." subtitle="กรุณารอสักครู่">
        <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
          <div className="spinner"></div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={`แผนที่ ${selectedArea.name}`}
      subtitle={selectedArea.nameEn}
    >
      <style>{`
        .custom-leaflet-pin {
          background: transparent !important;
          border: none !important;
        }
      `}</style>
      
      <div style={{ display: 'flex', gap: 20, height: 'calc(100vh - 160px)', overflow: 'hidden' }}>
        {/* Left Panel */}
        <div style={{ width: 280, display: 'flex', flexDirection: 'column', gap: 12, overflow: 'hidden' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => { setSelectedArea(null); setSelectedPermit(null); navigate(adminMode ? '/admin/map' : '/supervisor/map'); }}>
            <ChevronLeft size={14} /> ย้อนกลับไปพื้นที่รวม
          </button>

          {/* Filters */}
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="date" className="form-input" style={{ flex: 1, padding: '4px 8px', fontSize: 12 }} value={dateFilter} onChange={e => setDateFilter(e.target.value)} />
            <select className="form-select" style={{ flex: 1, padding: '4px 8px', fontSize: 12 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="">ทุกสถานะ</option>
              <option value="รออนุมัติ">รออนุมัติ</option>
              <option value="อนุมัติ">อนุมัติแล้ว</option>
              <option value="ตีกลับ">ตีกลับ</option>
              <option value="ปฏิเสธ">ปฏิเสธ</option>
            </select>
          </div>

          {/* Permits List */}
          <div className="card" style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 10, color: 'var(--text-secondary)' }}>
              รายการงานในพื้นที่ ({filteredAreaPermits.length} รายการ)
            </div>
            <div style={{ overflowY: 'auto', flex: 1 }}>
              {filteredAreaPermits.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>
                  ไม่พบรายการงาน
                </div>
              ) : [...filteredAreaPermits].sort((a, b) => {
                if (a.status === 'ตีกลับ' && b.status !== 'ตีกลับ') return -1;
                if (a.status !== 'ตีกลับ' && b.status === 'ตีกลับ') return 1;
                return 0;
              }).map((permit, i) => {
                const isPinned = pinPointsFromPermit(permit).length > 0;
                const isReturned = permit.status === 'ตีกลับ';
                const isSelected = selectedPermit?.id === permit.id || selectedPermit?.docId === permit.docId;
                
                let borderColor = 'var(--border)';
                let bgColor = 'var(--surface)';
                
                if (isSelected) {
                  borderColor = 'var(--accent)';
                  bgColor = '#fdf8eb';
                } else if (isReturned) {
                  borderColor = 'var(--risk-red)';
                  bgColor = '#fff5f5';
                }

                return (
                <div
                  key={permit.id || permit.docId}
                  className="card"
                  style={{
                    cursor: 'pointer', padding: '10px 14px', marginBottom: 6,
                    borderColor,
                    background: bgColor,
                    borderWidth: isReturned && !isSelected ? 2 : 1
                  }}
                  onClick={() => setSelectedPermit(permit)}
                >
                  <div style={{ fontSize: 12, fontWeight: 600, color: isReturned && !isSelected ? 'var(--risk-red)' : getBadgeColor(permit.typeCode) }}>
                    #{i + 1} [{permit.typeCode}] {permit.no} 
                    {!isPinned && <span style={{color: 'red'}}> (ยังไม่ระบุพิกัด)</span>}
                    {isReturned && <span style={{color: 'var(--risk-red)', marginLeft: 4}}>⚠️ ตีกลับ</span>}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }} className="truncate">{permit.title}</div>
                  {permit.riskLevel && (
                    <span className={`risk-badge ${permit.riskLevel}`} style={{ fontSize: 10, marginTop: 4 }}>
                      {RISK_DESCRIPTIONS[permit.riskLevel]?.label}
                    </span>
                  )}
                </div>
              )})}
            </div>
          </div>
        </div>

        {/* Map */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 'auto' }}>{pinnedPermits.length} PIN บนแผนที่</span>
          </div>

          <div style={{ flex: 1, border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', background: '#f1f5f9', position: 'relative', overflow: 'hidden' }}>
            <WorkingAreaMap
              interactive={true}
              pinnedPermits={pinnedPermits}
              selectedPermitId={selectedPermit?.id || selectedPermit?.docId}
              isolatedAreaId={selectedArea.id}
              onLocationSelect={(info) => {
                if (info.permitId) {
                  const p = areaPermits.find(x => (x.id || x.docId) === info.permitId);
                  if (p) setSelectedPermit(p);
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Selected Permit Modal */}
      {selectedPermit && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setSelectedPermit(null)}>
          <div className="card" style={{ width: 450, maxWidth: '90vw', padding: 24, background: 'var(--surface)' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ marginBottom: 16 }}>ข้อมูลงาน</h3>
            <div style={{ fontSize: 14, color: 'var(--accent)', marginBottom: 8, fontWeight: 600 }}>{selectedPermit.no}</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>{selectedPermit.title}</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
              📅 {selectedPermit.date || '-'} | ⏰ {selectedPermit.startTime && selectedPermit.endTime ? `${selectedPermit.startTime} - ${selectedPermit.endTime}` : '-'}
            </div>
            {selectedPermit.status && (
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>
                สถานะ: <strong style={{ color: selectedPermit.status === 'ตีกลับ' ? 'var(--risk-red)' : 'inherit' }}>{selectedPermit.status}</strong>
              </div>
            )}
            
            {/* Show Feedback if returned */}
            {selectedPermit.status === 'ตีกลับ' && (
              <div style={{ marginBottom: 16, padding: 12, background: '#fff5f5', border: '1px solid #fed7d7', borderRadius: 8 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--risk-red)', marginBottom: 4 }}>เหตุผลที่ตีกลับ:</div>
                <div style={{ fontSize: 12, color: '#991b1b' }}>
                  {(() => {
                    const feedback = selectedPermit.ownerFeedback;
                    if (Array.isArray(feedback) && feedback.length > 0) {
                      const latest = [...feedback].reverse().find(f => f.status === 'ตีกลับ');
                      return latest ? latest.comment : (selectedPermit.adminComment || 'ไม่ได้ระบุเหตุผล');
                    }
                    return selectedPermit.adminComment || 'ไม่ได้ระบุเหตุผล';
                  })()}
                </div>
              </div>
            )}

            {selectedPermit.riskLevel && (
              <div style={{ marginBottom: 16 }}>
                <span className={`risk-badge ${selectedPermit.riskLevel}`}>{RISK_DESCRIPTIONS[selectedPermit.riskLevel]?.label}</span>
              </div>
            )}

            {/* Input Measures & Resubmit for returned permits */}
            {selectedPermit.status === 'ตีกลับ' && !adminMode && (
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>มาตรการความปลอดภัยเพิ่มเติม</label>
                <textarea
                  className="form-input"
                  style={{ width: '100%', minHeight: 80, fontSize: 13 }}
                  placeholder="ระบุมาตรการ (ขึ้นบรรทัดใหม่เพื่อแยกข้อ)..."
                  value={measures}
                  onChange={e => setMeasures(e.target.value)}
                />
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
              {selectedPermit.status === 'ตีกลับ' && !adminMode && (
                <button 
                  className="btn btn-primary" 
                  style={{ flex: 1, justifyContent: 'center' }}
                  disabled={isSubmitting || !measures.trim()}
                  onClick={async () => {
                    if (!measures.trim()) return;
                    setIsSubmitting(true);
                    try {
                      const formattedMeasures = measures.trim().split('\n').filter(m => m.trim()).map((m, i) => ({
                        id: Date.now().toString() + i,
                        text: m.trim(),
                        addedAt: new Date().toISOString()
                      }));
                      await submitPermitForApproval(selectedPermit.docId || selectedPermit.id, formattedMeasures);
                      setSelectedPermit(null);
                    } catch (err) {
                      alert('เกิดข้อผิดพลาดในการส่งข้อมูล');
                    }
                    setIsSubmitting(false);
                  }}
                >
                  {isSubmitting ? 'กำลังส่ง...' : 'ส่งกลับไปยังเจ้าของพื้นที่'}
                </button>
              )}
              <button className="btn btn-ghost" style={{ flex: selectedPermit.status === 'ตีกลับ' && !adminMode ? 0 : 1, padding: '8px 24px', justifyContent: 'center' }} onClick={() => setSelectedPermit(null)}>ปิด</button>
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  );
}

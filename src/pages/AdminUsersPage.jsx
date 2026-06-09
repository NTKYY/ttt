import React, { useState, useMemo } from 'react';
import PageLayout from '../components/shared/PageLayout';
import { usePermits } from '../context/PermitContext';
import { AREAS } from '../data/areas';
import { Users, ChevronRight, ArrowLeft, MapPin, FileText, Calendar } from 'lucide-react';
import { ACTIVITY_TYPES, RISK_DESCRIPTIONS } from '../data/simopsMatrix';

export default function AdminUsersPage() {
  const { permits, sessions } = usePermits();
  const [selectedAreaId, setSelectedAreaId] = useState(null);

  const [supNameFilter, setSupNameFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');


  // Group permits by area and then by supervisor
  const areaStats = useMemo(() => {
    const stats = {};
    AREAS.forEach(a => {
      stats[a.id] = { area: a, permits: [], supervisors: new Map() };
    });

    permits.forEach(p => {
      if (p.areaId && stats[p.areaId]) {
        stats[p.areaId].permits.push(p);
        
        // Find supervisor from session
        const session = sessions.find(s => s.docId === p.sessionId);
        const supervisorName = session?.supervisorName || 'ไม่ระบุชื่อ';
        const supervisorEmail = session?.createdBy || '';
        const key = supervisorName + '_' + supervisorEmail;
        
        if (!stats[p.areaId].supervisors.has(key)) {
          stats[p.areaId].supervisors.set(key, {
            name: supervisorName,
            email: supervisorEmail,
            permits: []
          });
        }
        stats[p.areaId].supervisors.get(key).permits.push(p);
      }
    });
    
    // Only show areas that have pinned permits
    return Object.values(stats).filter(s => s.permits.length > 0);
  }, [permits, sessions]);

  const selectedData = selectedAreaId ? areaStats.find(s => s.area.id === selectedAreaId) : null;

  return (
    <PageLayout title="ผู้ควบคุมงานในแต่ละพื้นที่" subtitle="ตรวจสอบรายชื่อผู้ควบคุมงานที่อัพโหลดและระบุพิกัดงานแบ่งตามพื้นที่">
      {!selectedAreaId ? (
        <div className="card slide-up">
          <div className="card-title" style={{ marginBottom: 16 }}>เลือกพื้นที่เพื่อดูรายชื่อผู้ควบคุมงาน</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {areaStats.length === 0 ? (
              <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)', gridColumn: '1 / -1' }}>
                ยังไม่มีข้อมูลการระบุพิกัดในระบบ
              </div>
            ) : (
              areaStats.map(stat => (
                <div 
                  key={stat.area.id} 
                  className="card" 
                  style={{ cursor: 'pointer', border: '1px solid var(--border)', transition: 'all 0.2s', padding: 16 }}
                  onClick={() => setSelectedAreaId(stat.area.id)}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--primary)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 8, background: stat.area.color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                        <MapPin size={20} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 16 }}>{stat.area.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {stat.supervisors.size} ผู้ควบคุมงาน • {stat.permits.length} ใบงาน
                        </div>
                      </div>
                    </div>
                    <ChevronRight size={20} color="var(--text-muted)" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : selectedData ? (
        <div className="slide-up">
          <button 
            className="btn btn-ghost" 
            style={{ marginBottom: 16, padding: '8px 0' }}
            onClick={() => setSelectedAreaId(null)}
          >
            <ArrowLeft size={16} /> กลับไปหน้ารวมพื้นที่
          </button>
          
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: selectedData.area.color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
                <MapPin size={24} />
              </div>
              <div>
                <div style={{ fontSize: 20, fontWeight: 700 }}>{selectedData.area.name}</div>
                <div style={{ color: 'var(--text-muted)' }}>{selectedData.area.nameEn}</div>
              </div>
            </div>

            <div className="card-title" style={{ marginBottom: 16 }}>รายชื่อผู้ควบคุมงาน ({selectedData.supervisors.size})</div>
            
            <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>ผู้ควบคุมงาน:</span>
                <input type="text" className="form-input" style={{ width: '100%', padding: '6px 10px', fontSize: 13 }} placeholder="ค้นหาชื่อ..." value={supNameFilter} onChange={e => setSupNameFilter(e.target.value)} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>วันที่:</span>
                <input type="date" className="form-input" style={{ width: '100%', padding: '6px 10px', fontSize: 13 }} value={dateFilter} onChange={e => setDateFilter(e.target.value)} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1 }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>สถานะ:</span>
                <select className="form-select" style={{ width: '100%', padding: '6px 10px', fontSize: 13 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                  <option value="">ทุกสถานะ</option>
                  <option value="รออนุมัติ">รออนุมัติ</option>
                  <option value="อนุมัติ">อนุมัติแล้ว</option>
                  <option value="ตีกลับ">ตีกลับ</option>
                  <option value="ปฏิเสธ">ปฏิเสธ</option>
                </select>
              </div>
              {(supNameFilter || dateFilter || statusFilter) && (
                <button className="btn btn-ghost btn-sm" onClick={() => { setSupNameFilter(''); setDateFilter(''); setStatusFilter(''); }}>ล้าง</button>
              )}
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {(() => {
                const filteredSupervisors = Array.from(selectedData.supervisors.values()).map(sup => {
                  const fPermits = sup.permits.filter(p => {
                    if (dateFilter) {
                       let pDate = p.date;
                       if (pDate && pDate.includes('/')) {
                          const parts = pDate.split('/');
                          if (parts.length === 3) pDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
                       } else if (pDate && pDate.includes('T')) {
                          pDate = pDate.split('T')[0];
                       }
                       if (pDate !== dateFilter) return false;
                    }
                    if (statusFilter && p.status !== statusFilter && p.status !== undefined) {
                       // If status is undefined, treat as รออนุมัติ
                       if (statusFilter === 'รออนุมัติ' && !p.status) return true;
                       return false;
                    }
                    return true;
                  });
                  return { ...sup, permits: fPermits };
                }).filter(sup => {
                  if (supNameFilter && !sup.name.toLowerCase().includes(supNameFilter.toLowerCase())) return false;
                  if (sup.permits.length === 0) return false;
                  return true;
                });

                if (filteredSupervisors.length === 0) {
                  return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>ไม่พบข้อมูลที่ตรงกับตัวกรอง</div>;
                }

                return filteredSupervisors.map((sup, i) => (
                  <div key={i} style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
                    <div style={{ background: 'var(--surface)', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid var(--border)' }}>
                    <div style={{ width: 32, height: 32, borderRadius: 999, background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                      <Users size={16} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{sup.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sup.email === 'demo_supervisor' ? 'บัญชีทดสอบ (Demo)' : sup.email}</div>
                    </div>
                  </div>
                  <div style={{ padding: 16 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <FileText size={14} color="var(--primary)" /> รายการงานที่รับผิดชอบ ({sup.permits.length})
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
                      {sup.permits.map(p => {
                         const act = ACTIVITY_TYPES.find(a => a.code === p.typeCode);
                         return (
                          <div key={p.id || p.docId} style={{ background: 'var(--bg-secondary)', padding: 12, borderRadius: 6, border: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                              <span style={{ fontWeight: 600, fontSize: 12, color: 'var(--primary)' }}>{p.no}</span>
                              {p.riskLevel && p.riskLevel !== 'white' && (
                                <span className={`risk-badge ${p.riskLevel}`} style={{ fontSize: 10, padding: '2px 6px' }}>
                                  {RISK_DESCRIPTIONS[p.riskLevel]?.label || p.riskLevel}
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {p.title || '-'}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-muted)' }}>
                              <span style={{ maxWidth: 120, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {act ? `[${act.code}] ${act.name}` : p.typeCode}
                              </span>
                              <span style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}><Calendar size={10} /> {p.date}</span>
                            </div>
                          </div>
                         );
                      })}
                    </div>
                  </div>
                </div>
              ));
              })()}
            </div>
          </div>
        </div>
      ) : null}
    </PageLayout>
  );
}

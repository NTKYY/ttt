import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import PageLayout from '../components/shared/PageLayout';
import { usePermits } from '../context/PermitContext';
import { useAuth } from '../context/AuthContext';
import { ACTIVITY_TYPES, RISK_DESCRIPTIONS } from '../data/simopsMatrix';
import { AlertTriangle, CheckCircle, Plus, Trash2, Save, ChevronLeft, Edit2, MapPin, Send } from 'lucide-react';
import WorkingAreaMap from '../components/shared/WorkingAreaMap';

export default function PermitDetailPage({ adminMode = false }) {
  const { permitId } = useParams();
  const { permits, updateSafetyMeasures, updatePermitStatus, updatePermit, submitPermitForApproval } = usePermits();
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const permit = permits.find(p => p.docId === permitId);
  const [measures, setMeasures] = useState(permit?.safetyMeasures || []);
  const [newMeasure, setNewMeasure] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [adminComment, setAdminComment] = useState('');
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [error, setError] = useState('');

  if (!permit) {
    return (
      <PageLayout title="ใบอนุญาต" subtitle="">
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
          <AlertTriangle size={48} style={{ marginBottom: 16, opacity: 0.4 }} />
          <p>ไม่พบใบอนุญาตที่ต้องการ</p>
          <button className="btn btn-secondary" style={{ marginTop: 16 }} onClick={() => navigate(-1)}>กลับ</button>
        </div>
      </PageLayout>
    );
  }

  const risk = permit.riskLevel ? RISK_DESCRIPTIONS[permit.riskLevel] : null;
  const needsMeasures = risk?.requiresMeasures;
  const minMeasures = risk?.minMeasures || 0;
  const activityType = ACTIVITY_TYPES.find(a => a.code === permit.typeCode);

  const addMeasure = () => {
    const trimmed = newMeasure.trim();
    if (!trimmed) return;
    setMeasures(prev => [...prev, { id: Date.now(), text: trimmed, addedAt: new Date().toISOString() }]);
    setNewMeasure('');
  };

  const removeMeasure = (id) => setMeasures(prev => prev.filter(m => m.id !== id));

  const saveMeasures = async () => {
    if (needsMeasures && measures.length < minMeasures) {
      setError(`ต้องกรอกมาตรการป้องกันอย่างน้อย ${minMeasures} มาตรการ`);
      return;
    }
    setError(''); setSaving(true);
    try {
      if (permit.status === 'ตีกลับ') {
        await submitPermitForApproval(permit.docId, measures);
      } else {
        await updateSafetyMeasures(permit.docId, measures);
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      if (permit.status === 'ตีกลับ') {
        navigate(-1);
      }
    } catch (err) {
      setError('เกิดข้อผิดพลาด: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (status) => {
    setSaving(true);
    try {
      await updatePermitStatus(permit.docId, status, adminComment);
    } catch (err) {
      setError('เกิดข้อผิดพลาด: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async () => {
    setSaving(true);
    try {
      await updatePermit(permit.docId, editData);
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <PageLayout title={`ใบอนุญาต: ${permit.no}`} subtitle={permit.title}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        {/* Back */}
        <button className="btn btn-ghost btn-sm" style={{ marginBottom: 20 }} onClick={() => navigate(-1)}>
          <ChevronLeft size={14} /> กลับ
        </button>

        {/* Risk Alert */}
        {needsMeasures && (
          <div className={`alert ${permit.riskLevel === 'red' ? 'error' : 'warning'}`} style={{ marginBottom: 20 }}>
            <AlertTriangle size={18} style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontWeight: 600 }}>
                {permit.riskLevel === 'red' ? '🔴 ความเสี่ยงสูงมาก' : '🟠 ความเสี่ยงสูง'} — {risk?.label}
              </div>
              <div style={{ fontSize: 13, marginTop: 4 }}>{risk?.description}</div>
              <div style={{ fontSize: 13, marginTop: 4, fontWeight: 600 }}>
                ต้องกรอกมาตรการป้องกันอย่างน้อย {minMeasures} มาตรการ
                {measures.length >= minMeasures ? ' ✓' : ` (ยังกรอก ${measures.length}/${minMeasures})`}
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
          {/* Main Info */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Permit Details */}
            <div className="card">
              <div className="card-header">
                <span className="card-title">รายละเอียดใบอนุญาต</span>
                {isAdmin && (
                  <button className="btn btn-ghost btn-sm" onClick={() => { setEditing(!editing); setEditData({ title: permit.title, typeCode: permit.typeCode, rawArea: permit.rawArea, owner: permit.owner }); }}>
                    <Edit2 size={14} /> แก้ไข
                  </button>
                )}
              </div>
              {editing ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">ชื่องาน</label>
                    <input className="form-input" value={editData.title} onChange={e => setEditData(d => ({ ...d, title: e.target.value }))} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">ประเภทงาน</label>
                    <select className="form-select" value={editData.typeCode} onChange={e => setEditData(d => ({ ...d, typeCode: e.target.value }))}>
                      <option value="">-- เลือกประเภท --</option>
                      {ACTIVITY_TYPES.map(a => <option key={a.code} value={a.code}>[{a.code}] {a.name}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                    <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>ยกเลิก</button>
                    <button className="btn btn-primary btn-sm" onClick={handleSaveEdit} disabled={saving}>บันทึก</button>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  {[
                    ['เลขใบอนุญาต', permit.no],
                    ['ชื่องาน', permit.title || '-'],
                    ['ประเภทงาน', permit.typeCode ? `[${permit.typeCode}] ${activityType?.name || ''}` : '-'],
                    ['พื้นที่', permit.rawArea || '-'],
                    ['ผู้ขออนุญาต', permit.owner || '-'],
                    ['วันที่', permit.date || '-'],
                    ['สถานะ', permit.status || '-'],
                    ['ผู้ควบคุมงาน', permit.supervisor || '-'],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3 }}>{label}</div>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{value}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Risk Conflicts */}
            {permit.riskConflicts && permit.riskConflicts.length > 0 && (
              <div className="card">
                <div className="card-title" style={{ marginBottom: 12 }}>⚠ งานที่มีความขัดแย้ง SIMOPs</div>
                {permit.riskConflicts.map(c => (
                  <div key={c.code} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                    <div>
                      <span style={{ fontWeight: 600, color: 'var(--accent)' }}>[{c.code}]</span>
                      <span style={{ marginLeft: 8, fontSize: 13 }}>{c.name}</span>
                    </div>
                    <span className={`risk-badge ${c.level}`}>{RISK_DESCRIPTIONS[c.level]?.label}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Safety Measures / Feedback */}
            <div className="card">
              {permit.status === 'ตีกลับ' && (
                <>
                  <div className="card-header">
                    <span className="card-title" style={{ color: 'var(--risk-red)' }}>⚠️ เหตุผลที่ถูกตีกลับ</span>
                  </div>
                  <div style={{ padding: 12, background: '#fff5f5', border: '1px solid #fed7d7', borderRadius: 8, marginBottom: 20 }}>
                    <div style={{ fontSize: 13, color: '#991b1b' }}>
                      {(() => {
                        const feedback = permit.ownerFeedback;
                        if (Array.isArray(feedback) && feedback.length > 0) {
                          const latest = [...feedback].reverse().find(f => f.status === 'ตีกลับ');
                          return latest ? latest.comment : (permit.adminComment || 'ไม่ได้ระบุเหตุผล');
                        }
                        return permit.adminComment || 'ไม่ได้ระบุเหตุผล';
                      })()}
                    </div>
                  </div>
                </>
              )}

              <div className="card-header">
                <span className="card-title">
                  {permit.status === 'ตีกลับ' ? 'มาตรการป้องกันเพิ่มเติม (เพื่อส่งกลับ)' : 'มาตรการป้องกัน'}
                  {needsMeasures && <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>(ต้องการ {minMeasures}+ มาตรการ)</span>}
                </span>
                {saved && <span style={{ color: 'var(--risk-green)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}><CheckCircle size={14} /> บันทึกแล้ว</span>}
              </div>

              {error && <div className="alert error" style={{ marginBottom: 12 }}><AlertTriangle size={14} /><span>{error}</span></div>}

              <div style={{ marginBottom: 16 }}>
                {measures.map((m, i) => (
                  <div key={m.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 12px', background: 'var(--surface)', borderRadius: 8, marginBottom: 8 }}>
                    <span style={{ background: 'var(--accent)', color: '#0f172a', borderRadius: '50%', width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                    <span style={{ flex: 1, fontSize: 14 }}>{m.text}</span>
                    <button onClick={() => removeMeasure(m.id)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2 }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}

                {measures.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: 13, background: 'var(--surface)', borderRadius: 8 }}>
                    ยังไม่มีมาตรการ {needsMeasures && '— กรุณาเพิ่มอย่างน้อย ' + minMeasures + ' มาตรการ'}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="form-input"
                  value={newMeasure}
                  onChange={e => setNewMeasure(e.target.value)}
                  placeholder={permit.status === 'ตีกลับ' ? 'พิมพ์มาตรการป้องกันเพิ่มเติม...' : 'พิมพ์มาตรการป้องกัน...'}
                  onKeyDown={e => e.key === 'Enter' && addMeasure()}
                />
                <button className="btn btn-secondary" onClick={addMeasure} style={{ flexShrink: 0 }}>
                  <Plus size={16} />
                </button>
              </div>

              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 12 }} onClick={saveMeasures} disabled={saving}>
                {permit.status === 'ตีกลับ' ? (
                  <><Send size={16} /> {saving ? 'กำลังส่ง...' : 'ส่งกลับไปยังเจ้าของพื้นที่'}</>
                ) : (
                  <><Save size={16} /> {saving ? 'กำลังบันทึก...' : 'บันทึกมาตรการ'}</>
                )}
              </button>
            </div>
          </div>

          {/* Right Side */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Risk Level */}
            <div className="card" style={{ textAlign: 'center', borderColor: risk ? (permit.riskLevel === 'red' ? 'var(--risk-red)' : permit.riskLevel === 'orange' ? 'var(--risk-orange)' : 'var(--risk-green)') : 'var(--border)' }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>ระดับความเสี่ยง SIMOPs</div>
              {risk ? (
                <>
                  <div style={{ fontSize: 40, marginBottom: 8 }}>
                    {permit.riskLevel === 'red' ? '🔴' : permit.riskLevel === 'orange' ? '🟠' : permit.riskLevel === 'green' ? '🟢' : '⚪'}
                  </div>
                  <span className={`risk-badge ${permit.riskLevel}`} style={{ fontSize: 14, padding: '6px 16px' }}>
                    {risk.label}
                  </span>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10 }}>{risk.description}</p>
                </>
              ) : (
                <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>ยังไม่ได้ประเมิน</div>
              )}
            </div>

            {/* Map Pin */}
            <div className="card" style={{ padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>📍 ตำแหน่งบนแผนที่</div>
                {(permit.zonePolygon?.length > 0 || permit.pinPoints?.length > 0 || permit.pinX != null) && (
                  <Link to={`/map/${permit.areaId || permit.rawArea}`} className="btn btn-ghost btn-sm" style={{ padding: '4px 8px', fontSize: 11 }}>
                    <MapPin size={12} style={{ marginRight: 4 }} /> ดูแผนที่เต็ม
                  </Link>
                )}
              </div>
              
              {(permit.zonePolygon?.length > 0 || permit.pinPoints?.length > 0 || permit.pinX != null) ? (
                <div style={{ height: 200, borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
                  <WorkingAreaMap 
                    interactive={false} 
                    pinnedPermits={[permit]} 
                    selectedPermitId={permit.docId || permit.id} 
                  />
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '20px 0', background: 'var(--surface)', borderRadius: 8 }}>
                  <MapPin size={24} style={{ opacity: 0.3, marginBottom: 8 }} />
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>ยังไม่ระบุตำแหน่ง</div>
                  <Link to={`/map/${permit.areaId || permit.rawArea}`} className="btn btn-primary btn-sm">
                    <MapPin size={14} /> ระบุตำแหน่ง
                  </Link>
                </div>
              )}
            </div>

            {/* Admin Controls */}
            {isAdmin && (
              <div className="card">
                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 12 }}>🛡️ การดำเนินการ (Admin)</div>
                <div className="form-group">
                  <label className="form-label">หมายเหตุ</label>
                  <textarea className="form-textarea" value={adminComment} onChange={e => setAdminComment(e.target.value)} placeholder="หมายเหตุจากผู้ดูแลระบบ..." rows={3} />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => handleStatusChange('อนุมัติ')} disabled={saving}>
                    <CheckCircle size={14} /> อนุมัติ
                  </button>
                  <button className="btn btn-danger" style={{ flex: 1, justifyContent: 'center' }} onClick={() => handleStatusChange('ปฏิเสธ')} disabled={saving}>
                    ปฏิเสธ
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

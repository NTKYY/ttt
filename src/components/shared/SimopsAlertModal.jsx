import React from 'react';
import { AlertTriangle, Shield, CheckCircle, XCircle, X } from 'lucide-react';
import { RISK_DESCRIPTIONS, ACTIVITY_TYPES } from '../../data/simopsMatrix';

const SEVERITY_ORDER = ['red', 'orange', 'green'];

export default function SimopsAlertModal({ conflicts = [], newPermit, onClose, onAcknowledge }) {
  if (!conflicts || conflicts.length === 0) return null;

  // Group conflicts by severity
  const grouped = {};
  SEVERITY_ORDER.forEach(level => {
    const items = conflicts.filter(c => c.riskLevel === level);
    if (items.length > 0) grouped[level] = items;
  });

  const hasHighRisk = !!grouped.red;
  const hasMediumRisk = !!grouped.orange;

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }} onClick={onClose}>
      <div
        className="card slide-up"
        style={{
          width: 640, maxWidth: '95vw', maxHeight: '85vh',
          display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden',
          border: hasHighRisk ? '2px solid var(--risk-red)' : hasMediumRisk ? '2px solid var(--risk-orange)' : '1px solid var(--border)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          background: hasHighRisk
            ? 'linear-gradient(135deg, rgba(211,47,47,0.08), rgba(211,47,47,0.02))'
            : hasMediumRisk
              ? 'linear-gradient(135deg, rgba(245,124,0,0.08), rgba(245,124,0,0.02))'
              : 'var(--surface)',
          borderBottom: '1px solid var(--border)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div style={{
              width: 40, height: 40, borderRadius: 10,
              background: hasHighRisk ? 'var(--risk-red)' : hasMediumRisk ? 'var(--risk-orange)' : 'var(--risk-green)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <AlertTriangle size={22} color="white" />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 17, color: hasHighRisk ? 'var(--risk-red)' : 'var(--text-primary)' }}>
                ⚠️ แจ้งเตือน SIMOPs — พบงานทับซ้อน!
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                พบ {conflicts.length} งานในพื้นที่เดียวกันที่อาจมีความเสี่ยง
              </div>
            </div>
          </div>
          <button
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, borderRadius: 6, color: 'var(--text-muted)' }}
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        {/* New permit info */}
        {newPermit && (
          <div style={{ padding: '12px 24px', background: 'rgba(0,91,172,0.04)', borderBottom: '1px solid var(--border)' }}>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>งานที่ตรวจสอบ:</div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}>{newPermit.no || 'N/A'}</span>
              <span style={{ fontSize: 13 }}>{newPermit.title || '-'}</span>
              {newPermit.typeCode && (
                <span style={{ fontSize: 11, fontWeight: 700, background: 'var(--surface)', padding: '2px 8px', borderRadius: 4, color: 'var(--primary)' }}>
                  [{newPermit.typeCode}] {ACTIVITY_TYPES.find(a => a.code === newPermit.typeCode)?.name || ''}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Conflicts list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
          {SEVERITY_ORDER.map(level => {
            const items = grouped[level];
            if (!items) return null;
            const riskDesc = RISK_DESCRIPTIONS[level];

            return (
              <div key={level} style={{ marginBottom: 16 }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10,
                  padding: '6px 12px', borderRadius: 6,
                  background: riskDesc?.bgColor || 'var(--surface)',
                  border: `1px solid ${riskDesc?.borderColor || 'var(--border)'}` }}>
                  {level === 'red' && <XCircle size={16} color={riskDesc?.color} />}
                  {level === 'orange' && <AlertTriangle size={16} color={riskDesc?.color} />}
                  {level === 'green' && <CheckCircle size={16} color={riskDesc?.color} />}
                  <span style={{ fontWeight: 700, fontSize: 13, color: riskDesc?.color }}>
                    {riskDesc?.label} — {items.length} งาน
                  </span>
                </div>

                {items.map((conflict, idx) => {
                  const activity = ACTIVITY_TYPES.find(a => a.code === conflict.permit?.typeCode);
                  return (
                    <div key={idx} style={{
                      padding: '12px 16px', marginBottom: 6, borderRadius: 8,
                      border: `1px solid ${riskDesc?.borderColor || 'var(--border)'}`,
                      background: 'var(--bg-card)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)' }}>
                            {conflict.permit?.no || '-'} — {conflict.permit?.title || '-'}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                            ประเภท: [{conflict.permit?.typeCode}] {activity?.name || ''}
                          </div>
                        </div>
                        <span className={`risk-badge ${level}`} style={{ fontSize: 10, flexShrink: 0 }}>
                          {riskDesc?.label}
                        </span>
                      </div>
                      <div style={{
                        marginTop: 8, padding: '6px 10px', borderRadius: 6, fontSize: 12,
                        background: level === 'red' ? 'rgba(211,47,47,0.06)' : level === 'orange' ? 'rgba(245,124,0,0.06)' : 'rgba(46,125,50,0.06)' }}>
                        {level === 'red' && (
                          <span style={{ color: 'var(--risk-red)', fontWeight: 600 }}>
                            ❌ ไม่ควรทำพร้อมกัน — ต้องเลื่อนเวลาหรือมีมาตรการพิเศษ
                          </span>
                        )}
                        {level === 'orange' && (
                          <div>
                            <div style={{ color: 'var(--risk-orange)', fontWeight: 600 }}>
                              ⚠️ ต้องเตรียมมาตรการเพิ่มเติมอย่างน้อย 1 ข้อ
                            </div>
                            <div style={{ color: 'var(--text-secondary)', marginTop: 4 }}>
                              👷 ทีมที่มาเปิดงานทีหลังต้องเป็นฝ่ายเตรียมมาตรการ
                            </div>
                          </div>
                        )}
                        {level === 'green' && (
                          <span style={{ color: 'var(--risk-green)', fontWeight: 600 }}>✅ ทำได้ — ปฏิบัติตามมาตรฐานปกติ</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 24px', borderTop: '1px solid var(--border)',
          background: 'var(--surface)', display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={onClose}>
            ดูรายละเอียดเพิ่ม
          </button>
          <button className="btn btn-primary" onClick={onAcknowledge}>
            <Shield size={16} /> รับทราบและดำเนินการ
          </button>
        </div>
      </div>
    </div>
  );
}

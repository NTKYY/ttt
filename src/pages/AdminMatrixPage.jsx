import React, {} from 'react';
import PageLayout from '../components/shared/PageLayout';
import { ACTIVITY_TYPES, SIMOPS_MATRIX, RISK_DESCRIPTIONS, CODES, getRiskLevel } from '../data/simopsMatrix';
import { Info } from 'lucide-react';

// Admin can view and understand the matrix (editing would require Firestore override)
export default function AdminMatrixPage() {
  return (
    <PageLayout title="ตั้งค่า SIMOPs Matrix" subtitle="ดูและทำความเข้าใจตารางประเมินความเสี่ยง">
      <div className="alert info" style={{ marginBottom: 20 }}>
        <Info size={16} style={{ flexShrink: 0 }} />
        <div>
          <div style={{ fontWeight: 600 }}>ข้อมูล Matrix</div>
          <div style={{ fontSize: 13 }}>ตาราง SIMOPs Matrix ถูก import มาจากไฟล์ Excel (SIMOPS Metrix for Demo platform.xlsx) 
          หากต้องการแก้ไขค่า กรุณาอัพเดทไฟล์ Excel และ deploy ใหม่ หรือติดต่อผู้ดูแลระบบ</div>
        </div>
      </div>

      {/* Color Legend */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-title" style={{ marginBottom: 12 }}>คำอธิบายระดับความเสี่ยง</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12 }}>
          {['red', 'orange', 'green', 'white', 'na'].map(level => {
            const desc = RISK_DESCRIPTIONS[level];
            return (
              <div key={level} style={{
                display: 'flex', gap: 12, padding: '12px', background: 'var(--surface)', borderRadius: 8,
                border: `1px solid ${level === 'red' ? 'var(--risk-red)' : level === 'orange' ? 'var(--risk-orange)' : level === 'green' ? 'var(--risk-green)' : 'var(--border)'}` }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 8, flexShrink: 0,
                  background: desc?.color || '#555' }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{desc?.label}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2, lineHeight: 1.4 }}>{desc?.description}</div>
                  {desc?.requiresMeasures && (
                    <div style={{ fontSize: 11, color: 'var(--risk-orange)', marginTop: 4 }}>
                      ⚠ ต้องมีมาตรการป้องกัน {desc.minMeasures}+ รายการ
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Matrix Preview */}
      <div className="card" style={{ overflow: 'auto' }}>
        <div className="card-title" style={{ marginBottom: 12 }}>ตาราง Matrix (25×25)</div>
        <div style={{ minWidth: 800, overflowX: 'auto' }}>
          <table className="matrix-table">
            <thead>
              <tr>
                <th style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', minWidth: 160, textAlign: 'right', padding: '4px 10px', fontSize: 10 }}>
                  ↓ งานใหม่ / งานที่มีอยู่ →
                </th>
                <th style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', width: 28, fontSize: 10 }}>#</th>
                {ACTIVITY_TYPES.map(act => (
                  <th key={act.code} className="matrix-col-header" title={act.name}>{act.code}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ACTIVITY_TYPES.map(rowAct => (
                <tr key={rowAct.code}>
                  <td className="matrix-row-header" title={rowAct.name}>{rowAct.name}</td>
                  <td style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', textAlign: 'center', fontSize: 10, color: 'var(--text-muted)', padding: '0 4px' }}>{rowAct.id}</td>
                  {ACTIVITY_TYPES.map(colAct => {
                    const level = getRiskLevel(rowAct.code, colAct.code);
                    return (
                      <td key={colAct.code} style={{ border: '1px solid var(--border)', padding: 0 }}>
                        <div
                          className={`matrix-cell ${level}`}
                          style={{ width: 26, height: 26 }}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageLayout>
  );
}

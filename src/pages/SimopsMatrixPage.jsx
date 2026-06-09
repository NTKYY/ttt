import React, { useState } from 'react';
import PageLayout from '../components/shared/PageLayout';
import { ACTIVITY_TYPES, SIMOPS_MATRIX, RISK_DESCRIPTIONS, CODES, getRiskLevel } from '../data/simopsMatrix';
import {} from 'lucide-react';

const CELL_SIZE = 26;

export default function SimopsMatrixPage() {
  const [hoveredCell, setHoveredCell] = useState(null);
  const [selectedRow, setSelectedRow] = useState(null);
  const [selectedCol, setSelectedCol] = useState(null);

  const getCell = (rowCode, colCode) => {
    return getRiskLevel(rowCode, colCode);
  };

  const getCellDisplay = (level) => {
    if (level === 'black') return '—';
    if (level === 'na') return 'N/A';
    if (level === 'red') return '●';
    if (level === 'orange') return '●';
    if (level === 'green') return '●';
    return '';
  };

  return (
    <PageLayout title="ตาราง SIMOPs Matrix" subtitle="ตารางประเมินความเสี่ยงการทำงานพร้อมกัน">
      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 24 }}>
        {['red', 'orange', 'green', 'white', 'na'].map(level => (
          <div key={level} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 20, height: 20, borderRadius: 4,
              background: level === 'red' ? '#EE0000' : level === 'orange' ? '#FFC000' : level === 'green' ? '#00B050' : level === 'white' ? 'rgba(255,255,255,0.1)' : 'rgba(100,100,100,0.3)',
              border: '1px solid rgba(255,255,255,0.1)' }} />
            <span style={{ fontSize: 13 }}>{RISK_DESCRIPTIONS[level]?.label || level}</span>
          </div>
        ))}
      </div>

      <div className="card" style={{ overflow: 'auto', maxWidth: '100%' }}>
        <div style={{ minWidth: 800, overflowX: 'auto' }}>
          <table className="matrix-table">
            <thead>
              <tr>
                <th style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', minWidth: 180, textAlign: 'right', padding: '4px 10px', fontSize: 11, color: 'var(--text-muted)' }}>
                  งานใหม่ ↓ / งานที่มีอยู่ →
                </th>
                <th style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', width: 30, textAlign: 'center', fontSize: 11, color: 'var(--text-muted)' }}>#</th>
                {ACTIVITY_TYPES.map(act => (
                  <th
                    key={act.code}
                    className="matrix-col-header"
                    style={{
                      background: selectedCol === act.code ? 'rgba(245,158,11,0.15)' : 'var(--bg-secondary)',
                      borderColor: selectedCol === act.code ? 'var(--accent)' : 'var(--border)',
                      verticalAlign: 'bottom',
                      padding: '8px 4px'
                    }}
                    title={act.name}
                  >
                    <div style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', textAlign: 'left', height: 120, overflow: 'hidden', textOverflow: 'ellipsis', fontSize: 11, fontWeight: 'normal', color: 'var(--text-secondary)', margin: '0 auto' }}>
                      {act.name}
                    </div>
                    <div style={{ marginTop: 8, fontWeight: 'bold', borderTop: '1px solid var(--border)', paddingTop: 4 }}>{act.code}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ACTIVITY_TYPES.map((rowAct, rowIdx) => (
                <tr key={rowAct.code}>
                  <td
                    className="matrix-row-header"
                    style={{
                      background: selectedRow === rowAct.code ? 'rgba(245,158,11,0.15)' : 'var(--bg-secondary)',
                      cursor: 'pointer' }}
                    onClick={() => setSelectedRow(selectedRow === rowAct.code ? null : rowAct.code)}
                    title={rowAct.name}
                  >
                    {rowAct.name}
                  </td>
                  <td style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', padding: '0 6px' }}>
                    {rowAct.id}
                  </td>
                  {ACTIVITY_TYPES.map((colAct) => {
                    const level = getCell(rowAct.code, colAct.code);
                    const isHighlighted = selectedRow === rowAct.code || selectedCol === colAct.code;
                    return (
                      <td key={colAct.code} style={{ border: '1px solid var(--border)', padding: 0 }}>
                        <div
                          className={`matrix-cell ${level}`}
                          style={{
                            width: CELL_SIZE, height: CELL_SIZE,
                            opacity: (selectedRow || selectedCol) && !isHighlighted ? 0.4 : 1,
                            outline: hoveredCell?.rowCode === rowAct.code && hoveredCell?.colCode === colAct.code ? '2px solid white' : 'none' }}
                          onMouseEnter={() => setHoveredCell({ rowCode: rowAct.code, colCode: colAct.code, level })}
                          onMouseLeave={() => setHoveredCell(null)}
                          onClick={() => { setSelectedRow(rowAct.code); setSelectedCol(colAct.code); }}
                        >
                          {getCellDisplay(level)}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ marginTop: 16, fontSize: 12, color: 'var(--text-muted)' }}>
        💡 คลิกที่ช่องในตารางเพื่อดูรายละเอียด | แถวแนวตั้ง = งานที่กำลังขออนุญาต | แถวแนวนอน = งานที่กำลังดำเนินการอยู่
      </div>
    </PageLayout>
  );
}

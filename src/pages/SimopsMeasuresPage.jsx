import React, { useState } from 'react';
import PageLayout from '../components/shared/PageLayout';
import { Search } from 'lucide-react';
import { SIMOPS_MEASURES } from '../data/simopsMeasures';

export default function SimopsMeasuresPage() {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredMeasures = SIMOPS_MEASURES.filter(measure => {
    const searchLower = searchTerm.toLowerCase();
    return (
      measure.id.toLowerCase().includes(searchLower) ||
      measure.primaryTask.toLowerCase().includes(searchLower) ||
      measure.secondaryTask.toLowerCase().includes(searchLower) ||
      measure.additionalHazards.some(h => h.toLowerCase().includes(searchLower))
    );
  });

  return (
    <PageLayout title="มาตรการความปลอดภัยขั้นต่ำ (SIMOPs Risk Assessment)" subtitle="ตารางที่ 2 มาตรการความปลอดภัยขั้นต่ำและอันตรายที่เพิ่มขึ้น">
      <div className="card">
        {/* Search Bar */}
        <div style={{ marginBottom: 20, position: 'relative' }}>
          <div style={{ position: 'absolute', left: 12, top: 10, color: 'var(--text-muted)' }}>
            <Search size={18} />
          </div>
          <input
            type="text"
            placeholder="ค้นหาด้วยรหัส (เช่น E7), ชื่องาน หรืออันตราย..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px 10px 40px',
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              fontSize: 14
            }}
          />
        </div>

        {/* Data Table */}
        <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: 8 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--bg-secondary)' }}>
                <th style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: 13, color: 'var(--text-secondary)' }}>No.</th>
                <th style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: 13, color: 'var(--text-secondary)' }}>ลักษณะงาน (งานที่ 1)</th>
                <th style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: 13, color: 'var(--text-secondary)' }}>ลักษณะงาน (งานที่ 2)</th>
                <th style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: 13, color: 'var(--text-secondary)' }}>Additional Hazards</th>
                <th style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontWeight: 600, fontSize: 13, color: 'var(--text-secondary)' }}>SIMOPs Risk Assessment (มาตรการ)</th>
              </tr>
            </thead>
            <tbody>
              {filteredMeasures.length > 0 ? (
                filteredMeasures.map((measure, index) => (
                  <tr key={measure.id} style={{ borderBottom: index === filteredMeasures.length - 1 ? 'none' : '1px solid var(--border)', background: 'var(--bg-primary)' }}>
                    <td style={{ padding: '12px 16px', verticalAlign: 'top', fontSize: 14, fontWeight: 'bold' }}>{measure.id}</td>
                    <td style={{ padding: '12px 16px', verticalAlign: 'top', fontSize: 14 }}>{measure.primaryTask}</td>
                    <td style={{ padding: '12px 16px', verticalAlign: 'top', fontSize: 14 }}>{measure.secondaryTask}</td>
                    <td style={{ padding: '12px 16px', verticalAlign: 'top', fontSize: 14 }}>
                      <ul style={{ margin: 0, paddingLeft: 16 }}>
                        {measure.additionalHazards.map((hazard, i) => (
                          <li key={i} style={{ marginBottom: 4 }}>{hazard}</li>
                        ))}
                      </ul>
                    </td>
                    <td style={{ padding: '12px 16px', verticalAlign: 'top', fontSize: 14 }}>
                      <ul style={{ margin: 0, paddingLeft: 16 }}>
                        {measure.riskAssessment.map((assessment, i) => (
                          <li key={i} style={{ marginBottom: 4 }}>{assessment}</li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    ไม่พบข้อมูลที่ค้นหา
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PageLayout>
  );
}

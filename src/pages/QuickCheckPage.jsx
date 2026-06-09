import React, { useState, useMemo } from 'react';
import PageLayout from '../components/shared/PageLayout';
import { usePermits } from '../context/PermitContext';
import { AREAS, getAreaById } from '../data/areas';
import { ACTIVITY_TYPES, RISK_DESCRIPTIONS, assessRisk, getRiskLevel } from '../data/simopsMatrix';
import {
  Search, AlertTriangle, CheckCircle, Calendar,
  Filter, Building2, Shield, Info, XCircle, Zap } from 'lucide-react';

export default function QuickCheckPage() {
  const { permits } = usePermits();

  const [selectedArea, setSelectedArea] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [hasChecked, setHasChecked] = useState(false);

  // Find permits matching the criteria
  const matchingPermits = useMemo(() => {
    if (!hasChecked || !selectedArea) return [];
    return permits.filter(p => {
      if (p.areaId !== selectedArea) return false;
      if (selectedDate && p.date && !p.date.includes(selectedDate)) return false;
      return true;
    });
  }, [permits, selectedArea, selectedDate, hasChecked]);

  // Analyze conflicts
  const analysisResult = useMemo(() => {
    if (!hasChecked || !selectedType || matchingPermits.length === 0) {
      return { conflicts: [], summary: null };
    }

    const conflicts = [];
    for (const permit of matchingPermits) {
      if (!permit.typeCode) continue;
      const level = getRiskLevel(selectedType, permit.typeCode);
      if (level && level !== 'white' && level !== 'na' && level !== 'black') {
        const activity = ACTIVITY_TYPES.find(a => a.code === permit.typeCode);
        conflicts.push({
          permit,
          riskLevel: level,
          activity });
      }
    }

    // Sort by severity
    const priority = { red: 0, orange: 1, green: 2 };
    conflicts.sort((a, b) => (priority[a.riskLevel] || 99) - (priority[b.riskLevel] || 99));

    const redCount = conflicts.filter(c => c.riskLevel === 'red').length;
    const orangeCount = conflicts.filter(c => c.riskLevel === 'orange').length;
    const greenCount = conflicts.filter(c => c.riskLevel === 'green').length;

    let overallLevel = 'safe';
    if (redCount > 0) overallLevel = 'red';
    else if (orangeCount > 0) overallLevel = 'orange';
    else if (greenCount > 0) overallLevel = 'green';

    return {
      conflicts,
      summary: {
        total: matchingPermits.length,
        redCount,
        orangeCount,
        greenCount,
        overallLevel } };
  }, [hasChecked, selectedType, matchingPermits]);

  const handleCheck = () => {
    setHasChecked(true);
  };

  const handleReset = () => {
    setHasChecked(false);
    setSelectedArea('');
    setSelectedType('');
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  const area = getAreaById(selectedArea);
  const selectedActivity = ACTIVITY_TYPES.find(a => a.code === selectedType);

  return (
    <PageLayout
      title="🔍 ตรวจสอบด่วน (Quick Check)"
      subtitle="ตรวจสอบความทับซ้อนของงานก่อนเปิดใบอนุญาต — ไม่ต้องอัปโหลดไฟล์"
    >
      {/* Info Banner */}
      <div className="alert" style={{
        marginBottom: 20,
        background: 'linear-gradient(135deg, rgba(0,91,172,0.06), rgba(0,174,239,0.04))',
        border: '1px solid rgba(0,91,172,0.15)' }}>
        <Info size={18} style={{ flexShrink: 0, color: 'var(--primary)' }} />
        <div>
          <div style={{ fontWeight: 700, color: 'var(--primary)' }}>เครื่องมือวิเคราะห์ SIMOPs</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
            ระบุพื้นที่ ประเภทงาน และวันที่ เพื่อตรวจสอบว่ามีงานอื่นในพื้นที่เดียวกันหรือไม่
            หากพบว่าปลอดภัย สามารถไปเปิดอนุมัติในระบบ Work Permit Online ได้เลย
          </div>
        </div>
      </div>

      {/* Input Form */}
      <div className="card" style={{ marginBottom: 24, border: '1px solid var(--border)' }}>
        <div className="card-title" style={{ marginBottom: 16, fontSize: 15 }}>
          <Filter size={16} style={{ marginRight: 6 }} />
          ระบุข้อมูลงานที่ต้องการตรวจสอบ
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 20 }}>
          {/* Area */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
              <Building2 size={13} /> พื้นที่ *
            </label>
            <select
              className="form-select"
              style={{ width: '100%', padding: '10px 12px', fontSize: 14 }}
              value={selectedArea}
              onChange={e => { setSelectedArea(e.target.value); setHasChecked(false); }}
            >
              <option value="">-- เลือกพื้นที่ --</option>
              {AREAS.map(a => (
                <option key={a.id} value={a.id}>{a.name} ({a.nameEn})</option>
              ))}
            </select>
          </div>

          {/* Activity Type */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
              <Shield size={13} /> ประเภทงาน *
            </label>
            <select
              className="form-select"
              style={{ width: '100%', padding: '10px 12px', fontSize: 14 }}
              value={selectedType}
              onChange={e => { setSelectedType(e.target.value); setHasChecked(false); }}
            >
              <option value="">-- เลือกประเภทงาน --</option>
              {ACTIVITY_TYPES.map(a => (
                <option key={a.code} value={a.code}>[{a.code}] {a.name}</option>
              ))}
            </select>
          </div>

          {/* Date */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 6 }}>
              <Calendar size={13} /> วันที่
            </label>
            <input
              type="date"
              className="form-input"
              style={{ width: '100%', padding: '10px 12px', fontSize: 14 }}
              value={selectedDate}
              onChange={e => { setSelectedDate(e.target.value); setHasChecked(false); }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn btn-primary"
            style={{ padding: '11px 28px', fontSize: 15 }}
            disabled={!selectedArea || !selectedType}
            onClick={handleCheck}
          >
            <Search size={18} /> ตรวจสอบ
          </button>
          {hasChecked && (
            <button className="btn btn-ghost" onClick={handleReset}>
              ล้างข้อมูล
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {hasChecked && (
        <div>
          {/* Summary Stats */}
          {analysisResult.summary && (
            <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 20 }}>
              <div className="stat-card primary-accent">
                <div className="stat-value">{analysisResult.summary.total}</div>
                <div className="stat-label">งานในพื้นที่ทั้งหมด</div>
              </div>
              <div className="stat-card red-accent">
                <div className="stat-value" style={{ color: 'var(--risk-red)' }}>{analysisResult.summary.redCount}</div>
                <div className="stat-label">🔴 ความเสี่ยงสูงมาก</div>
              </div>
              <div className="stat-card orange-accent">
                <div className="stat-value" style={{ color: 'var(--risk-orange)' }}>{analysisResult.summary.orangeCount}</div>
                <div className="stat-label">🟠 ความเสี่ยงสูง</div>
              </div>
              <div className="stat-card green-accent">
                <div className="stat-value" style={{ color: 'var(--risk-green)' }}>{analysisResult.summary.greenCount}</div>
                <div className="stat-label">🟢 ความเสี่ยงต่ำ</div>
              </div>
            </div>
          )}

          {/* Overall Assessment */}
          {analysisResult.summary && (
            <div className={`alert ${
              analysisResult.summary.overallLevel === 'red' ? 'error' :
              analysisResult.summary.overallLevel === 'orange' ? 'warning' : ''
            }`} style={{
              marginBottom: 20,
              ...(analysisResult.summary.overallLevel === 'safe' ? {
                background: 'rgba(46,125,50,0.06)',
                border: '1px solid rgba(46,125,50,0.2)' } : analysisResult.summary.overallLevel === 'green' ? {
                background: 'rgba(46,125,50,0.06)',
                border: '1px solid rgba(46,125,50,0.2)' } : {}) }}>
              {analysisResult.summary.overallLevel === 'red' ? (
                <XCircle size={20} style={{ flexShrink: 0 }} />
              ) : analysisResult.summary.overallLevel === 'orange' ? (
                <AlertTriangle size={20} style={{ flexShrink: 0 }} />
              ) : (
                <CheckCircle size={20} style={{ flexShrink: 0, color: 'var(--risk-green)' }} />
              )}
              <div>
                <div style={{ fontWeight: 800, fontSize: 15 }}>
                  {analysisResult.summary.overallLevel === 'red' && '⚠️ ไม่แนะนำให้ทำพร้อมกัน — พบความเสี่ยงระดับสูงมาก'}
                  {analysisResult.summary.overallLevel === 'orange' && '⚠️ ทำได้ แต่ต้องมีมาตรการเพิ่มเติม'}
                  {analysisResult.summary.overallLevel === 'green' && '✅ ทำได้ตามมาตรฐานปกติ'}
                  {analysisResult.summary.overallLevel === 'safe' && '✅ ไม่พบงานที่ทับซ้อนในพื้นที่และวันที่เลือก'}
                </div>
                <div style={{ fontSize: 13, marginTop: 4, color: 'var(--text-secondary)' }}>
                  ตรวจสอบ [{selectedType}] {selectedActivity?.name} ในพื้นที่ {area?.name} วันที่ {selectedDate}
                </div>
              </div>
            </div>
          )}

          {/* No conflicts */}
          {analysisResult.conflicts.length === 0 && matchingPermits.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: 60 }}>
              <CheckCircle size={56} style={{ color: 'var(--risk-green)', opacity: 0.5, marginBottom: 16 }} />
              <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--risk-green)', marginBottom: 8 }}>
                ✅ ไม่พบงานที่ทับซ้อน
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>
                ไม่มีงานที่กำลังดำเนินการอยู่ในพื้นที่ {area?.name} ในวันที่ {selectedDate}
                <br />สามารถไปเปิดอนุมัติในระบบ Work Permit Online ได้เลย
              </div>
            </div>
          )}

          {/* Conflict Cards */}
          {analysisResult.conflicts.length > 0 && (
            <div className="card">
              <div className="card-title" style={{ marginBottom: 16, fontSize: 15 }}>
                <Zap size={16} style={{ marginRight: 6 }} />
                รายละเอียดงานที่ทับซ้อน ({analysisResult.conflicts.length} รายการ)
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {analysisResult.conflicts.map((conflict, i) => {
                  const riskDesc = RISK_DESCRIPTIONS[conflict.riskLevel];
                  const isPinned = conflict.permit.pinX != null && conflict.permit.pinY != null;

                  return (
                    <div
                      key={conflict.permit.docId || conflict.permit.id || i}
                      style={{
                        padding: '16px 20px', borderRadius: 10,
                        border: `1px solid ${riskDesc?.borderColor || 'var(--border)'}`,
                        background: riskDesc?.bgColor || 'var(--bg-card)' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 700 }}>
                            {conflict.permit.no || '-'}
                          </div>
                          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                            {conflict.permit.title || '-'}
                          </div>
                        </div>
                        <span className={`risk-badge ${conflict.riskLevel}`}>
                          {riskDesc?.label}
                        </span>
                      </div>

                      <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-muted)', marginBottom: 10, flexWrap: 'wrap' }}>
                        <span>
                          <strong style={{ color: 'var(--primary)' }}>[{conflict.permit.typeCode}]</strong> {conflict.activity?.name || ''}
                        </span>
                        {conflict.permit.date && (
                          <span>📅 {conflict.permit.date}</span>
                        )}
                        <span>
                          {isPinned ? '📍 ปักหมุดแล้ว' : '📍 ยังไม่ปักหมุด — ต้องปักหมุดเพื่อดูระยะห่าง'}
                        </span>
                      </div>

                      <div style={{
                        padding: '8px 12px', borderRadius: 6, fontSize: 12,
                        background: conflict.riskLevel === 'red'
                          ? 'rgba(211,47,47,0.08)'
                          : conflict.riskLevel === 'orange'
                            ? 'rgba(245,124,0,0.08)'
                            : 'rgba(46,125,50,0.08)' }}>
                        {conflict.riskLevel === 'red' && (
                          <span style={{ color: 'var(--risk-red)', fontWeight: 600 }}>
                            ❌ ไม่ควรทำพร้อมกัน — ต้องเลื่อนเวลาหรือขอมาตรการพิเศษจากผู้อนุญาต
                          </span>
                        )}
                        {conflict.riskLevel === 'orange' && (
                          <span style={{ color: 'var(--risk-orange)', fontWeight: 600 }}>
                            ⚠️ ทำได้ แต่ต้องมีมาตรการเพิ่มเติมอย่างน้อย 1 ข้อ
                          </span>
                        )}
                        {conflict.riskLevel === 'green' && (
                          <span style={{ color: 'var(--risk-green)', fontWeight: 600 }}>
                            ✅ ทำได้ — ปฏิบัติตามมาตรฐานปกติ
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Non-conflicting permits in area */}
          {matchingPermits.length > 0 && analysisResult.conflicts.length < matchingPermits.length && (
            <div className="card" style={{ marginTop: 16 }}>
              <div className="card-title" style={{ marginBottom: 12, fontSize: 13, color: 'var(--text-secondary)' }}>
                📋 งานอื่นในพื้นที่ที่ไม่มีความเสี่ยง ({matchingPermits.length - analysisResult.conflicts.length} รายการ)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {matchingPermits
                  .filter(p => !analysisResult.conflicts.some(c => (c.permit.docId || c.permit.id) === (p.docId || p.id)))
                  .slice(0, 10)
                  .map(p => (
                    <div key={p.docId || p.id} style={{
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      padding: '8px 12px', borderRadius: 6, background: 'var(--surface)', fontSize: 12 }}>
                      <span>
                        <strong style={{ color: 'var(--primary)', fontFamily: 'monospace' }}>{p.no}</strong>
                        <span style={{ marginLeft: 8, color: 'var(--text-secondary)' }}>{p.title || '-'}</span>
                      </span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        {p.typeCode ? `[${p.typeCode}]` : '-'}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
    </PageLayout>
  );
}

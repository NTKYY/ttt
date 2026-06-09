import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/shared/PageLayout';
import { usePermits } from '../context/PermitContext';
import { parseWorkPermitFile } from '../services/excelParser';
import { ACTIVITY_TYPES } from '../data/simopsMatrix';
import { Upload, FileSpreadsheet, CheckCircle, AlertCircle, X, Map } from 'lucide-react';

const STEPS = ['อัพโหลดไฟล์', 'ตรวจสอบข้อมูล', 'ระบุพิกัด'];

export default function UploadPage() {
  const { setStagingData } = usePermits();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [file, setFile] = useState(null);
  const [parsedPermits, setParsedPermits] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [sessionSupervisor, setSessionSupervisor] = useState('');
  const [selectingActivityFor, setSelectingActivityFor] = useState(null);

  const handleFile = async (f) => {
    if (!f) return;
    const allowed = ['.xls', '.xlsx', '.csv'];
    const ext = '.' + f.name.split('.').pop().toLowerCase();
    if (!allowed.includes(ext)) { setError('รองรับเฉพาะไฟล์ .xls, .xlsx, .csv'); return; }
    if (f.size > 20 * 1024 * 1024) { setError('ไฟล์ต้องมีขนาดไม่เกิน 20MB'); return; }
    setError(''); setLoading(true); setFile(f);
    try {
      const permits = await parseWorkPermitFile(f);
      if (permits.length === 0) throw new Error('ไม่พบข้อมูลในไฟล์ หรือรูปแบบไฟล์ไม่ถูกต้อง');
      setParsedPermits(permits);
      setStep(1);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault(); setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  const handleTypeCodeChange = (permitId, newTypeCode) => {
    setParsedPermits(prev => prev.map(p =>
      p.id === permitId ? { ...p, typeCode: newTypeCode } : p
    ));
  };

  const handleProceedToPinning = () => {
    if (!sessionSupervisor.trim()) { setError('กรุณาระบุชื่อผู้ควบคุมงาน (ผู้อัพโหลด)'); return; }
    // Check if all permits have typeCode
    const missingType = parsedPermits.filter(p => !p.typeCode);
    if (missingType.length > 0) {
      setError(`กรุณาเลือกประเภทใบอนุญาตให้ครบทุกรายการ (ยังขาด ${missingType.length} รายการ)`);
      return;
    }
    setError('');
    
    // Apply session-level supervisor to all permits
    const finalPermits = parsedPermits.map(p => ({
      ...p,
      supervisor: sessionSupervisor
    }));
    
    setStagingData({ permits: finalPermits, sessionName: sessionSupervisor, sessionDate, sessionSupervisor });
    navigate('/supervisor/pin-workflow');
  };

  const getActivityName = (code) => {
    const act = ACTIVITY_TYPES.find(a => a.code === code);
    return act ? `[${code}] ${act.name}` : code || '-';
  };

  const filledCount = parsedPermits.filter(p => p.typeCode).length;
  const allFilled = parsedPermits.length > 0 && filledCount === parsedPermits.length;

  return (
    <PageLayout title="อัพโหลด Work Permit" subtitle="นำเข้าข้อมูลใบอนุญาตจากไฟล์ Excel">
      {/* Step Indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 32 }}>
        {STEPS.map((s, i) => (
          <React.Fragment key={i}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: i < step ? 'var(--risk-green)' : i === step ? 'var(--primary)' : 'var(--surface)',
                color: i <= step ? '#FFFFFF' : 'var(--text-muted)',
                fontSize: 13, fontWeight: 700, transition: 'all 0.3s' }}>
                {i < step ? <CheckCircle size={16} /> : i + 1}
              </div>
              <span style={{ fontSize: 13, fontWeight: i === step ? 600 : 400, color: i <= step ? 'var(--text-primary)' : 'var(--text-muted)' }}>{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{ flex: 1, height: 2, background: i < step ? 'var(--risk-green)' : 'var(--border)', margin: '0 12px', transition: 'all 0.3s', maxWidth: 80 }} />
            )}
          </React.Fragment>
        ))}
      </div>

      {error && (
        <div className="alert error" style={{ marginBottom: 20 }}>
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {/* Step 0: Upload */}
      {step === 0 && (
        <div className="card">
          <div
            className={`dropzone ${dragOver ? 'active' : ''}`}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-input').click()}
          >
            <input id="file-input" type="file" accept=".xls,.xlsx,.csv" style={{ display: 'none' }}
              onChange={e => handleFile(e.target.files[0])} />
            {loading ? (
              <div>
                <div className="spin" style={{ width: 48, height: 48, border: '4px solid var(--border)', borderTopColor: 'var(--primary)', borderRadius: '50%', margin: '0 auto 16px' }} />
                <p style={{ color: 'var(--text-secondary)' }}>กำลังประมวลผลไฟล์...</p>
              </div>
            ) : (
              <>
                <div className="dropzone-icon"><FileSpreadsheet size={52} color="var(--primary)" /></div>
                <h3>ลากไฟล์มาวาง หรือคลิกเพื่อเลือกไฟล์</h3>
                <p>รองรับไฟล์ .xls, .xlsx, .csv (สูงสุด 20MB)</p>
                <p style={{ marginTop: 8, fontSize: 13, color: 'var(--primary)' }}>
                  ไฟล์: ReportSearchWorkpermit.xls / .xlsx
                </p>
              </>
            )}
          </div>

          <div style={{ marginTop: 20, padding: '14px', background: 'var(--surface)', borderRadius: 'var(--radius-md)', fontSize: 13, color: 'var(--text-secondary)' }}>
            <div style={{ fontWeight: 600, marginBottom: 8, color: 'var(--text-primary)' }}>📋 รูปแบบไฟล์ที่รองรับ:</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
              {['เลขใบอนุญาต (no)', 'ชื่องาน (title)', 'พื้นที่ (area)', 'ผู้ขออนุญาต (owner)', 'วันที่ (date)', 'ผู้ควบคุมงาน'].map(f => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ color: 'var(--risk-green)' }}>✓</span> {f}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 1: Preview + TypeCode Selection */}
      {step === 1 && (
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <span className="card-title">ตั้งค่า Session</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">ชื่อผู้ควบคุมงาน (ผู้อัพโหลด) <span className="required">*</span></label>
                <input className="form-input" value={sessionSupervisor} onChange={e => setSessionSupervisor(e.target.value)} placeholder="ระบุชื่อ-สกุล" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <span className="card-title">
                พบใบอนุญาต {parsedPermits.length} รายการ
                {!allFilled && (
                  <span style={{ fontSize: 12, color: 'var(--risk-orange)', marginLeft: 8 }}>
                    (เลือกประเภทแล้ว {filledCount}/{parsedPermits.length})
                  </span>
                )}
                {allFilled && (
                  <span style={{ fontSize: 12, color: 'var(--risk-green)', marginLeft: 8 }}>
                    ✓ เลือกครบแล้ว
                  </span>
                )}
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => { setStep(0); setFile(null); setParsedPermits([]); }}>
                  <X size={14} /> อัพโหลดใหม่
                </button>
                <button className="btn btn-primary btn-sm" onClick={handleProceedToPinning} disabled={loading || !allFilled}>
                  {loading ? 'กำลังประมวลผล...' : <><Map size={14} /> ถัดไป: ระบุพิกัด</>}
                </button>
              </div>
            </div>

            {/* Info */}
            <div className="alert info" style={{ marginBottom: 16 }}>
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>กรุณาเลือก <strong>ประเภทใบอนุญาต</strong> สำหรับแต่ละงาน โดยพิมพ์ชื่อเพื่อค้นหาหรือเลื่อนเลือก</span>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: 40 }}>#</th>
                    <th>เลขใบอนุญาต</th>
                    <th>ชื่องาน</th>
                    <th style={{ width: 280 }}>ประเภทใบอนุญาต <span style={{ color: 'var(--risk-red)' }}>*</span></th>
                    <th>พื้นที่</th>
                    <th>ผู้ขออนุญาต</th>
                    <th>วันที่</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedPermits.map((p, i) => (
                    <tr key={p.id}>
                      <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>{i + 1}</td>
                      <td style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--primary)' }}>{p.no}</td>
                      <td style={{ maxWidth: 220 }}>
                        <div className="truncate" title={p.title}>{p.title || '-'}</div>
                      </td>
                      <td>
                        <button 
                          className="btn btn-outline" 
                          style={{ width: '100%', justifyContent: 'space-between', textAlign: 'left', fontWeight: p.typeCode ? 600 : 400, color: p.typeCode ? 'var(--primary)' : 'var(--text-muted)' }}
                          onClick={() => setSelectingActivityFor(p.id)}
                        >
                          {p.typeCode ? `[${p.typeCode}] ${ACTIVITY_TYPES.find(a => a.code === p.typeCode)?.name}` : 'เลือกประเภทงาน...'}
                        </button>
                      </td>
                      <td>
                        <span style={{ fontSize: 12, background: 'var(--surface)', padding: '2px 8px', borderRadius: 4 }}>
                          {p.rawArea || '-'}
                        </span>
                      </td>
                      <td style={{ fontSize: 12 }}>{p.owner || '-'}</td>
                      <td style={{ fontSize: 12 }}>{p.date || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Activity Selection Modal */}
      {selectingActivityFor && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20
        }}>
          <div className="card slide-up" style={{ width: '100%', maxWidth: 900, maxHeight: '90vh', display: 'flex', flexDirection: 'column', padding: 0 }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 18, fontWeight: 700 }}>เลือกประเภทใบอนุญาต</div>
              <button className="btn btn-ghost btn-sm" onClick={() => setSelectingActivityFor(null)}><X size={20} /></button>
            </div>
            <div style={{ padding: 20, overflowY: 'auto', flex: 1 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 12 }}>
                {ACTIVITY_TYPES.map(act => (
                  <button
                    key={act.code}
                    onClick={() => {
                      handleTypeCodeChange(selectingActivityFor, act.code);
                      setSelectingActivityFor(null);
                    }}
                    style={{
                      display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 16px',
                      background: 'var(--surface)', border: '1px solid var(--border)',
                      borderRadius: 8, cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.background = 'rgba(0,91,172,0.05)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface)'; }}
                  >
                    <div style={{
                      width: 32, height: 32, borderRadius: 8, background: 'var(--primary)', color: 'white',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700, flexShrink: 0
                    }}>
                      {act.code}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2, fontSize: 13 }}>{act.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{act.nameEn}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  );
}

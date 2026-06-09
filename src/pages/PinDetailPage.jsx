import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageLayout from '../components/shared/PageLayout';
import { usePermits } from '../context/PermitContext';
import { getAreaById } from '../data/areas';
import { ACTIVITY_TYPES, RISK_DESCRIPTIONS, assessRisk } from '../data/simopsMatrix';
import {
  ChevronLeft, CheckCircle,
  AlertTriangle, Calendar, Plus, Trash2, Send, MessageSquare,
  MapPin, Square,
} from 'lucide-react';
import WorkingAreaMap from '../components/shared/WorkingAreaMap';
import TimeDropdown from '../components/shared/TimeDropdown';
import { pinPointsFromPermit, checkPermitOverlap } from '../services/geoUtils';

const getBadgeColor = (code) => {
  if (!code) return '#90A4AE';
  const hue = (code.charCodeAt(0) * 137.508) % 360;
  return `hsl(${hue}, 65%, 45%)`;
};


// Utility to calculate geographic distance in meters (Haversine formula)
function getDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // metres
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c;
}

export default function PinDetailPage() {
  const { permitId } = useParams();
  const navigate = useNavigate();
  const { stagingData, setStagingData, permits, submitPermitForApproval, updatePermit } = usePermits();

  const combinedPermits = useMemo(() => {
    const list = [...(permits || [])];
    if (stagingData && stagingData.permits) {
      stagingData.permits.forEach(sp => {
        if (!list.find(p => (p.id && p.id === sp.id) || (p.docId && p.docId === sp.docId))) {
          list.push(sp);
        }
      });
    }
    return list;
  }, [permits, stagingData]);

  const permit = combinedPermits.find(p => p.id === permitId || p.docId === permitId);

  const [currentAreaId, setCurrentAreaId] = useState(permit?.areaId || null);
  const area = getAreaById(currentAreaId);

  // When loading a returned permit, mark revision as read
  useEffect(() => {
    if (permit && permit.status === 'ตีกลับ' && !permit.revisionRead && !stagingData) {
      updatePermit(permit.docId, { revisionRead: true });
    }
  }, [permit, stagingData, updatePermit]);

  const [saving, setSaving] = useState(false);
  // Mark mode: 'pin' or 'rectangle'
  // Mark mode: 'pin' or 'polygon'
  const [markMode, setMarkMode] = useState(() => permit?.zonePolygon ? 'polygon' : 'pin');
  // Multi-pin: use array of pin points
  const [tempPins, setTempPins] = useState(() => {
    const existing = pinPointsFromPermit(permit);
    return existing.length > 0 ? existing : [];
  });
  // Polygon zone: Array of {lat, lng}
  const [zonePolygon, setZonePolygon] = useState(permit?.zonePolygon || null);
  const [workDate, setWorkDate] = useState(permit?.date || '');
  const [startTime, setStartTime] = useState(permit?.startTime || '08.00');
  const [endTime, setEndTime] = useState(permit?.endTime || '20.00');
  // Safety measures list
  const [measures, setMeasures] = useState(permit?.safetyMeasures || []);
  const [newMeasure, setNewMeasure] = useState('');
  const [measureError, setMeasureError] = useState('');

  const otherPinnedInArea = useMemo(() => {
    if (!currentAreaId || !workDate || !startTime || !endTime) return [];
    return combinedPermits.filter(p => {
      // Must not be the same permit
      if (p.id === permitId || p.docId === permitId) return false;
      // Must be in same area
      if (p.areaId !== currentAreaId) return false;
      // Must have pins
      if (p.pinX == null && !p.pinPoints?.length) return false;
      
      // Must be on the same date
      if (p.date !== workDate) return false;
      
      // Must have overlapping times (if p has times)
      // Logic: A overlaps B if (Start A < End B) AND (End A > Start B)
      if (p.startTime && p.endTime) {
        if (startTime >= p.endTime || endTime <= p.startTime) {
          return false; // No overlap
        }
      }
      return true;
    });
  }, [combinedPermits, permitId, currentAreaId, workDate, startTime, endTime]);

  const canPin = !!workDate && !!startTime && !!endTime;

  // Has valid location data (pin or polygon)
  const hasLocation = markMode === 'pin' ? tempPins.length > 0 : !!zonePolygon;

  // Build a "virtual permit" representing current state for overlap checks
  const currentPermitVirtual = useMemo(() => ({
    ...permit,
    pinPoints: markMode === 'pin' ? tempPins : [],
    zonePolygon: markMode === 'polygon' ? zonePolygon : null,
  }), [permit, markMode, tempPins, zonePolygon]);

  // Compute SIMOPs risk on the fly using pin points or polygon zone
  const simopsResult = useMemo(() => {
    if (!permit?.typeCode || !hasLocation) return { level: null, conflicts: [] };
    const RADIUS_METERS = 15;
    
    // Filter permits that overlap with our current location
    const overlappingPermits = otherPinnedInArea.filter(p => {
      return checkPermitOverlap(currentPermitVirtual, p, RADIUS_METERS);
    });

    const existingCodes = overlappingPermits.map(p => p.typeCode).filter(Boolean);
    return assessRisk(permit.typeCode, existingCodes);
  }, [permit, otherPinnedInArea, hasLocation, currentPermitVirtual]);

  const riskLevel = simopsResult.level && simopsResult.level !== 'white' ? simopsResult.level : null;
  const requiresMeasures = riskLevel === 'red' || riskLevel === 'orange';
  const riskDesc = riskLevel ? RISK_DESCRIPTIONS[riskLevel] : null;

  // Build the array of permits to render on the map (show all pins for current permit)
  const mapPermitsToRender = useMemo(() => {
    const list = [...otherPinnedInArea];
    if (tempPins.length > 0 && permit) {
      // Add each pin point as a separate marker for this permit
      tempPins.forEach((pin, idx) => {
        list.push({
          ...permit,
          pinX: pin.lng,
          pinY: pin.lat,
          seqNo: `${idx + 1}`,
          id: `${permit.id || permit.docId}_pin_${idx}`,
        });
      });
    }
    return list;
  }, [otherPinnedInArea, tempPins, permit]);

  if (!permit) {
    return (
      <PageLayout title="ระบุพิกัด" subtitle="">
        <div className="card" style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
          <AlertTriangle size={48} style={{ marginBottom: 16, opacity: 0.4 }} />
          <p>ไม่พบข้อมูลงาน</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate(-1)}>กลับ</button>
        </div>
      </PageLayout>
    );
  }

  const activity = ACTIVITY_TYPES.find(a => a.code === permit.typeCode);

  const handleAddMeasure = () => {
    if (!newMeasure.trim()) return;
    setMeasures(prev => [...prev, { id: Date.now(), text: newMeasure.trim(), addedAt: new Date().toISOString() }]);
    setNewMeasure('');
    setMeasureError('');
  };

  const handleRemoveMeasure = (id) => {
    setMeasures(prev => prev.filter(m => m.id !== id));
  };

  const handleSave = async (andNext = false) => {
    if (!hasLocation) return;
    // Enforce measures if risk requires it
    if (requiresMeasures && measures.length < 1) {
      setMeasureError(`ต้องกรอกมาตรการป้องกันอย่างน้อย 1 มาตรการ (ปัจจุบัน: ${measures.length})`);
      document.getElementById('measures-section')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    setMeasureError('');
    setSaving(true);

    // Compute pinX/pinY for backward compat (center of polygon or first pin)
    let pinX, pinY;
    if (markMode === 'polygon' && zonePolygon && zonePolygon.length > 0) {
      const sum = zonePolygon.reduce((acc, p) => ({ lat: acc.lat + p.lat, lng: acc.lng + p.lng }), { lat: 0, lng: 0 });
      pinX = sum.lng / zonePolygon.length;
      pinY = sum.lat / zonePolygon.length;
    } else if (tempPins.length > 0) {
      pinX = tempPins[0].lng;
      pinY = tempPins[0].lat;
    }

    const updatedPermit = {
      ...permit,
      markMode,
      pinPoints: markMode === 'pin' ? tempPins : [],
      zonePolygon: markMode === 'polygon' ? zonePolygon : null,
      pinX,
      pinY,
      areaId: currentAreaId,
      riskLevel: riskLevel || 'green',
      riskConflicts: simopsResult.conflicts,
      safetyMeasures: measures,
      date: workDate,
      startTime,
      endTime,
      status: 'รออนุมัติ',
    };

    if (stagingData) {
      const newPermits = stagingData.permits.map(p =>
        (p.id === permitId || p.docId === permitId) ? updatedPermit : p
      );
      setStagingData({ ...stagingData, permits: newPermits });
    } else if (submitPermitForApproval) {
      await submitPermitForApproval(permit.docId, measures);
    }

    setSaving(false);
    navigate('/supervisor/pin-workflow');
  };

  const ownerFeedback = permit?.ownerFeedback || [];

  return (
    <PageLayout title="" subtitle="">
      {/* Header */}
      <div className="pin-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h2>📌 {permit.no} — {permit.title || 'ไม่ระบุชื่องาน'}</h2>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginTop: 6, flexWrap: 'wrap' }}>
              <span className="area-name">📍 {area ? `${area.name} (${area.nameEn})` : 'กรุณาเลือกจุดบนพื้นที่โรงงาน'}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>วันที่จะเข้าทำงาน</span>
                <Calendar size={14} color="var(--text-muted)" style={{ marginLeft: 4 }} />
                <input type="date" className="form-input"
                  style={{ width: 130, padding: '3px 8px', fontSize: 12, cursor: 'pointer' }}
                  value={workDate} onChange={e => setWorkDate(e.target.value)} 
                  onClick={e => e.currentTarget.showPicker()}
                  onKeyDown={e => e.preventDefault()}
                />
                <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>เวลา</span>
                <TimeDropdown value={startTime} onChange={setStartTime} placeholderHr="ชม." placeholderMin="นาที" />
                <span style={{ fontSize: 12, color: 'var(--text-muted)', margin: '0 4px' }}>ถึง</span>
                <TimeDropdown value={endTime} onChange={setEndTime} placeholderHr="ชม." placeholderMin="นาที" />
              </div>
              {riskLevel && (
                <span className={`risk-badge ${riskLevel}`}>
                  {riskDesc?.label}
                </span>
              )}
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/supervisor/pin-workflow')}>
            <ChevronLeft size={14} /> กลับรายการ
          </button>
        </div>
      </div>

      {/* SIMOPs Warning Banner */}
      {riskLevel === 'red' && (
        <div className="alert error" style={{ marginBottom: 16 }}>
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 700 }}>⚠ ความเสี่ยงสูงมาก — ต้องกรอกมาตรการป้องกันก่อนบันทึก</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>{riskDesc?.description}</div>
            {simopsResult.conflicts.length > 0 && (
              <div style={{ marginTop: 6, fontSize: 12 }}>
                ขัดแย้งกับ: {simopsResult.conflicts.map(c => `[${c.code}] ${c.name}`).join(', ')}
              </div>
            )}
          </div>
        </div>
      )}
      {riskLevel === 'orange' && (
        <div className="alert warning" style={{ marginBottom: 16 }}>
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 700 }}>ความเสี่ยงสูง — ต้องกรอกมาตรการป้องกันอย่างน้อย 1 มาตรการ</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>{riskDesc?.description}</div>
            {simopsResult.conflicts.length > 0 && (
              <div style={{ marginTop: 6, fontSize: 12 }}>
                ขัดแย้งกับ: {simopsResult.conflicts.map(c => `[${c.code}] ${c.name}`).join(', ')}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Owner Feedback (if returned) */}
      {permit.status === 'ตีกลับ' && ownerFeedback.length > 0 && (
        <div className="alert warning" style={{ marginBottom: 16 }}>
          <MessageSquare size={18} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 700 }}>ใบอนุญาตถูกตีกลับ — กรุณาแก้ไขและส่งใหม่</div>
            {ownerFeedback.map(fb => (
              <div key={fb.id} style={{ marginTop: 8, padding: '8px 12px', background: 'rgba(245,124,0,0.08)', borderRadius: 6, fontSize: 13 }}>
                <div style={{ fontWeight: 600 }}>ความเห็นจากเจ้าของพื้นที่:</div>
                <div style={{ marginTop: 4 }}>{fb.comment}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                  {new Date(fb.createdAt).toLocaleString('th-TH')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Layout */}
      <div style={{ display: 'flex', gap: 20, height: 'calc(100vh - 280px)', overflow: 'hidden' }}>
        {/* Left: Map */}
        <div style={{ flex: 3, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {/* Mode Toggle + Status */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 4, background: 'var(--surface)', borderRadius: 8, padding: 3 }}>
              <button
                className={`btn btn-sm ${markMode === 'pin' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ fontSize: 12, padding: '4px 12px', gap: 4 }}
                onClick={() => { setMarkMode('pin'); setZonePolygon(null); }}
              >
                <MapPin size={14} /> ปักหมุด
              </button>
              <button
                className={`btn btn-sm ${markMode === 'polygon' ? 'btn-primary' : 'btn-ghost'}`}
                style={{ fontSize: 12, padding: '4px 12px', gap: 4 }}
                onClick={() => { setMarkMode('polygon'); setTempPins([]); }}
              >
                <Square size={14} /> กางเขต
              </button>
            </div>
            <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--text-muted)' }}>
              {markMode === 'pin'
                ? (tempPins.length > 0 ? `📍 ${tempPins.length} จุด — กดบันทึกด้านขวามือเพื่อยืนยัน` : 'คลิกบนแผนที่เพื่อวาง PIN (คลิกหลายจุดได้)')
                : (zonePolygon && zonePolygon.length > 0 ? '🟦 กำหนดเขตงานแล้ว — กดบันทึกด้านขวามือ' : 'คลิกบนแผนที่เพื่อกำหนดมุมเขตงาน')
              }
            </span>
          </div>

          <div style={{
            flex: 1,
            border: '2px solid var(--border)', borderRadius: 'var(--radius-lg)',
            background: '#F0F4F8', position: 'relative', overflow: 'hidden'
          }}>
            {!canPin && (
              <div style={{
                position: 'absolute', inset: 0, zIndex: 500, background: 'rgba(255,255,255,0.7)',
                backdropFilter: 'blur(2px)', display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <div className="card" style={{ textAlign: 'center', padding: '20px 30px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
                  <Calendar size={32} style={{ color: 'var(--risk-orange)', margin: '0 auto 12px' }} />
                  <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text-primary)' }}>กรุณาระบุวันที่และเวลา</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                    โปรดระบุวันที่ เวลาเริ่ม และเวลาจบ ด้านบนให้ครบถ้วน<br/>เพื่อแสดงงานอื่นๆ ในช่วงเวลาเดียวกัน
                  </div>
                </div>
              </div>
            )}
            <WorkingAreaMap
              interactive={canPin}
              activityCode={permit.typeCode}
              pinnedPermits={markMode === 'pin' ? mapPermitsToRender : otherPinnedInArea}
              selectedPermitId={permit.id || permit.docId}
              drawMode={markMode}
              existingPolygon={zonePolygon}
              onLocationSelect={(info) => {
                if (!canPin || markMode !== 'pin') return;
                const newPin = { lat: info.lat, lng: info.lng };
                setTempPins(prev => [...prev, newPin]);
                if (info.areaId) {
                  setCurrentAreaId(info.areaId);
                }
              }}
              onPolygonDrawn={(data) => {
                setZonePolygon(data.points);
                if (data.areaId) {
                  setCurrentAreaId(data.areaId);
                }
              }}
            />
            {saving && (
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', background: 'rgba(0,0,0,0.7)', padding: '12px 24px', borderRadius: 8, color: 'white', fontSize: 14, zIndex: 9999 }}>
                กำลังบันทึก...
              </div>
            )}
          </div>
        </div>

        {/* Right: Details + Measures */}
        <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: 12, overflow: 'auto', maxWidth: 420 }}>
          {/* Pin Points List (pin mode) */}
          {markMode === 'pin' && tempPins.length > 0 && (
            <div className="card">
              <div className="card-title" style={{ marginBottom: 8, fontSize: 13 }}>
                📍 จุดที่ปักหมุด ({tempPins.length} จุด)
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {tempPins.map((pin, idx) => (
                  <div key={idx} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '6px 10px', borderRadius: 6, background: 'var(--surface)', fontSize: 12,
                  }}>
                    <span>
                      <strong style={{ color: 'var(--primary)' }}>จุด {idx + 1}</strong>
                      <span style={{ color: 'var(--text-muted)', marginLeft: 8, fontFamily: 'monospace', fontSize: 11 }}>
                        ({pin.lat.toFixed(6)}, {pin.lng.toFixed(6)})
                      </span>
                    </span>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '2px 6px', color: 'var(--risk-red)' }}
                      onClick={() => setTempPins(prev => prev.filter((_, i) => i !== idx))}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
              <button
                className="btn btn-ghost btn-sm"
                style={{ marginTop: 8, fontSize: 11, color: 'var(--risk-red)' }}
                onClick={() => setTempPins([])}
              >
                <Trash2 size={12} /> ล้างทั้งหมด
              </button>
            </div>
          )}

          {/* Rectangle Zone Info (polygon mode) */}
          {markMode === 'polygon' && (
            <div className="card">
              <div className="card-title" style={{ marginBottom: 8, fontSize: 13 }}>
                🟦 เขตพื้นที่งาน
              </div>
              {zonePolygon && zonePolygon.length === 4 ? (
                <div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8 }}>
                    {zonePolygon.map((pt, idx) => (
                      <div key={idx} style={{ padding: '6px 10px', borderRadius: 6, background: 'var(--surface)', fontSize: 12, display: 'flex', justifyContent: 'space-between' }}>
                        <strong style={{ color: 'var(--primary)' }}>จุดที่ {idx + 1}</strong>
                        <span style={{ color: 'var(--text-muted)', fontFamily: 'monospace', fontSize: 11 }}>
                          ({pt.lat.toFixed(6)}, {pt.lng.toFixed(6)})
                        </span>
                      </div>
                    ))}
                  </div>
                  <button
                    className="btn btn-ghost btn-sm"
                    style={{ fontSize: 11, color: 'var(--risk-red)' }}
                    onClick={() => setZonePolygon(null)}
                  >
                    <Trash2 size={12} /> ล้างเขต (วาดใหม่)
                  </button>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-muted)', fontSize: 13 }}>
                  <Square size={24} style={{ opacity: 0.3, marginBottom: 8 }} />
                  <p>คลิกบนแผนที่ 4 จุด<br/>เพื่อกำหนดมุมของเขตพื้นที่งาน</p>
                </div>
              )}
            </div>
          )}

          {/* Job Info */}
          <div className="card">
            <div className="card-title" style={{ marginBottom: 10, fontSize: 14 }}>📋 รายละเอียดงาน</div>
            {[
              ['เลขใบอนุญาต', permit.no],
              ['ชื่องาน', permit.title || '-'],
              ['ประเภทงาน', permit.typeCode ? `[${permit.typeCode}] ${activity?.name || ''}` : '-'],
              ['พื้นที่', area ? `${area.name} (${area.nameEn})` : 'ยังไม่ได้ระบุ'],
              ['ผู้ขออนุญาต', permit.owner || '-'],
              ['วันที่', workDate || permit.date || '-'],
              ['เวลา', (startTime && endTime) ? `${startTime} - ${endTime}` : '-'],
              ['ผู้ควบคุมงาน', permit.supervisor || '-'],
            ].map(([label, value]) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, borderBottom: '1px solid var(--surface)', padding: '5px 0' }}>
                <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{label}</span>
                <span style={{ fontWeight: 600, textAlign: 'right', maxWidth: '60%' }}>{value}</span>
              </div>
            ))}
          </div>

          {/* SIMOPs conflict detail */}
          {otherPinnedInArea.length > 0 && (
            <div className="card" style={{ border: riskLevel === 'red' ? '1px solid var(--risk-red-border)' : riskLevel === 'orange' ? '1px solid var(--risk-orange-border)' : '1px solid var(--border)' }}>
              <div className="card-title" style={{ marginBottom: 8, fontSize: 13 }}>
                ⚠ งานอื่นในพื้นที่ ({otherPinnedInArea.length})
              </div>
              {otherPinnedInArea.map(p => {
                const act = ACTIVITY_TYPES.find(a => a.code === p.typeCode);
                const lvl = assessRisk(permit.typeCode, [p.typeCode]).level;
                return (
                  <div key={p.id || p.docId} style={{ fontSize: 12, padding: '5px 0', borderBottom: '1px solid var(--surface)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span><strong style={{ color: 'var(--primary)' }}>[{p.typeCode}]</strong> {act?.name || ''}</span>
                    {lvl && lvl !== 'white' && (
                      <span className={`risk-badge ${lvl}`} style={{ fontSize: 10 }}>{RISK_DESCRIPTIONS[lvl]?.label}</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Safety Measures — required if risk red/orange */}
          <div className="card" id="measures-section"
            style={{ border: requiresMeasures && measures.length < 1 ? '2px solid var(--risk-red-border)' : '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div className="card-title" style={{ fontSize: 14 }}>
                🛡 มาตรการป้องกันแก้ไข
                {requiresMeasures && (
                  <span style={{ color: 'var(--risk-red)', marginLeft: 4, fontSize: 12 }}>*</span>
                )}
              </div>
              <span style={{ fontSize: 11, color: measures.length >= 1 ? 'var(--risk-green)' : 'var(--text-muted)' }}>
                {measures.length} / {requiresMeasures ? '1+ ที่กำหนด' : 'ไม่บังคับ'}
              </span>
            </div>

            {requiresMeasures && (
              <div style={{ fontSize: 12, color: 'var(--risk-orange)', background: 'var(--risk-orange-bg)', padding: '8px 12px', borderRadius: 6, marginBottom: 10 }}>
                เนื่องจากงานนี้มีความเสี่ยงระดับ <strong>{riskDesc?.label}</strong> กรุณากรอกมาตรการป้องกันอย่างน้อย 1 มาตรการ
              </div>
            )}

            {/* Current Measures */}
            {measures.length > 0 && (
              <div style={{ marginBottom: 10 }}>
                {measures.map((m, idx) => (
                  <div key={m.id || idx} style={{
                    display: 'flex', alignItems: 'flex-start', gap: 8,
                    padding: '8px 0', borderBottom: '1px solid var(--surface)',
                  }}>
                    <CheckCircle size={14} color="var(--risk-green)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span style={{ flex: 1, fontSize: 13 }}>{m.text || m}</span>
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ padding: '2px 6px', color: 'var(--risk-red)' }}
                      onClick={() => handleRemoveMeasure(m.id || idx)}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add Measure */}
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
              <div style={{ flex: 1 }}>
                <textarea
                  className="form-textarea"
                  placeholder="กรอกมาตรการป้องกัน เช่น ติดป้ายเตือนรัศมี 30 เมตร..."
                  value={newMeasure}
                  onChange={e => setNewMeasure(e.target.value)}
                  rows={2}
                  style={{ fontSize: 13, resize: 'none' }}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddMeasure(); } }}
                />
              </div>
              <button className="btn btn-accent btn-sm" style={{ marginBottom: 0 }} onClick={handleAddMeasure} disabled={!newMeasure.trim()}>
                <Plus size={14} /> เพิ่ม
              </button>
            </div>

            {measureError && (
              <div style={{ color: 'var(--risk-red)', fontSize: 12, marginTop: 6, fontWeight: 600 }}>
                ⚠ {measureError}
              </div>
            )}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '11px' }}
              disabled={!hasLocation || !currentAreaId || saving || (requiresMeasures && measures.length < 1)}
              onClick={() => handleSave(true)}
            >
              {saving ? 'กำลังบันทึก...' : <><Send size={16} /> บันทึกและส่งอนุมัติ</>}
            </button>
            {!currentAreaId && hasLocation && (
              <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--risk-orange)' }}>
                ⚠ กรุณาระบุพิกัดในพื้นที่โรงงานที่กำหนด
              </p>
            )}
            {requiresMeasures && measures.length < 1 && (
              <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--risk-red)' }}>
                ⚠ กรอกมาตรการให้ครบ {1 - measures.length} มาตรการก่อนบันทึก
              </p>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}

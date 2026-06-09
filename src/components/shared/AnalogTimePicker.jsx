import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export default function AnalogTimePicker({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState('hour'); // 'hour' | 'minute'
  const [selectedHour, setSelectedHour] = useState(12);
  const [selectedMinute, setSelectedMinute] = useState(0);

  useEffect(() => {
    if (value) {
      const [h, m] = value.split(':').map(Number);
      setSelectedHour(h || 0);
      setSelectedMinute(m || 0);
    }
  }, [value, isOpen]);

  const handleHourSelect = (h) => {
    setSelectedHour(h);
    setMode('minute');
  };

  const handleMinuteSelect = (m) => {
    setSelectedMinute(m);
    const hStr = selectedHour.toString().padStart(2, '0');
    const mStr = m.toString().padStart(2, '0');
    onChange(`${hStr}:${mStr}`);
    setIsOpen(false);
  };

  const handleOk = () => {
    const hStr = selectedHour.toString().padStart(2, '0');
    const mStr = selectedMinute.toString().padStart(2, '0');
    onChange(`${hStr}:${mStr}`);
    setIsOpen(false);
  };

  const hoursOuter = [12, 13, 14, 15, 16, 17, 6, 7, 8, 9, 10, 11];
  const hoursInner = [0, 1, 2, 3, 4, 5, 18, 19, 20, 21, 22, 23];
  const minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  const getPos = (index, total, radius) => {
    const angle = ((index * (360 / total)) - 90) * (Math.PI / 180);
    return {
      left: `calc(50% + ${Math.cos(angle) * radius}px - 16px)`,
      top: `calc(50% + ${Math.sin(angle) * radius}px - 16px)`,
    };
  };

  return (
    <>
      <div 
        onClick={() => { setIsOpen(true); setMode('hour'); }}
        className="form-input" 
        style={{ width: 100, padding: '3px 8px', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, background: 'var(--surface)' }}
      >
        <Clock size={14} color="var(--text-muted)" style={{ flexShrink: 0 }} />
        <span style={{ color: value ? 'var(--text-primary)' : 'var(--text-muted)' }}>
          {value || '--:--'}
        </span>
      </div>
      
      {isOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)' }} onClick={() => setIsOpen(false)} />
          <div className="card slide-up" style={{ width: 280, padding: 0, position: 'relative', zIndex: 1, overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
            <div style={{ background: 'var(--primary)', color: 'white', padding: 20, textAlign: 'center' }}>
              <div style={{ fontSize: 36, fontWeight: 700, display: 'flex', justifyContent: 'center', gap: 4 }}>
                <span onClick={() => setMode('hour')} style={{ opacity: mode === 'hour' ? 1 : 0.6, cursor: 'pointer', transition: 'all 0.2s' }}>
                  {selectedHour.toString().padStart(2, '0')}
                </span>
                <span style={{ opacity: 0.6 }}>:</span>
                <span onClick={() => setMode('minute')} style={{ opacity: mode === 'minute' ? 1 : 0.6, cursor: 'pointer', transition: 'all 0.2s' }}>
                  {selectedMinute.toString().padStart(2, '0')}
                </span>
              </div>
              <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>
                {mode === 'hour' ? 'เลือกชั่วโมง' : 'เลือกนาที'}
              </div>
            </div>
            <div style={{ padding: 24, display: 'flex', justifyContent: 'center' }}>
              <div style={{ width: 220, height: 220, borderRadius: '50%', background: '#F0F4F8', position: 'relative' }}>
                <div style={{ position: 'absolute', left: '50%', top: '50%', width: 6, height: 6, borderRadius: '50%', background: 'var(--primary)', transform: 'translate(-50%, -50%)' }} />
                
                {mode === 'hour' && (
                  <>
                    <div style={{
                      position: 'absolute', left: '50%', top: '50%', width: 2, height: (selectedHour >= 6 && selectedHour <= 17) ? 85 : 55,
                      background: 'var(--primary)', transformOrigin: 'bottom center',
                      transform: `translate(-50%, -100%) rotate(${selectedHour * 30}deg)`,
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                    }} />
                    {hoursOuter.map((h, i) => {
                      const isSelected = selectedHour === h;
                      return (
                        <div key={`out-${h}`} onClick={() => handleHourSelect(h)} style={{
                          position: 'absolute', ...getPos(i, 12, 85), width: 32, height: 32, borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                          background: isSelected ? 'var(--primary)' : 'transparent',
                          color: isSelected ? 'white' : 'var(--text-primary)',
                          fontWeight: isSelected ? 700 : 400,
                          fontSize: 14,
                          transition: 'all 0.2s'
                        }}>
                          {h}
                        </div>
                      );
                    })}
                    {hoursInner.map((h, i) => {
                      const isSelected = selectedHour === h;
                      return (
                        <div key={`in-${h}`} onClick={() => handleHourSelect(h)} style={{
                          position: 'absolute', ...getPos(i, 12, 55), width: 32, height: 32, borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                          background: isSelected ? 'var(--primary)' : 'transparent',
                          color: isSelected ? 'white' : 'var(--text-muted)',
                          fontWeight: isSelected ? 700 : 400,
                          fontSize: 12,
                          transition: 'all 0.2s'
                        }}>
                          {h === 0 ? '00' : h}
                        </div>
                      );
                    })}
                  </>
                )}

                {mode === 'minute' && (
                  <>
                    <div style={{
                      position: 'absolute', left: '50%', top: '50%', width: 2, height: 85,
                      background: 'var(--primary)', transformOrigin: 'bottom center',
                      transform: `translate(-50%, -100%) rotate(${(selectedMinute / 5) * 30}deg)`,
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                    }} />
                    {minutes.map((m, i) => {
                      const isSelected = selectedMinute === m;
                      return (
                        <div key={`min-${m}`} onClick={() => handleMinuteSelect(m)} style={{
                          position: 'absolute', ...getPos(i, 12, 85), width: 32, height: 32, borderRadius: '50%',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                          background: isSelected ? 'var(--primary)' : 'transparent',
                          color: isSelected ? 'white' : 'var(--text-primary)',
                          fontWeight: isSelected ? 700 : 400,
                          fontSize: 14,
                          transition: 'all 0.2s'
                        }}>
                          {m.toString().padStart(2, '0')}
                        </div>
                      );
                    })}
                  </>
                )}
              </div>
            </div>
            <div style={{ padding: '8px 16px 16px', display: 'flex', justifyContent: 'flex-end', gap: 8, borderTop: '1px solid var(--border)' }}>
              <button className="btn btn-ghost btn-sm" onClick={() => setIsOpen(false)}>ยกเลิก</button>
              <button className="btn btn-primary btn-sm" onClick={handleOk}>ตกลง</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

import React from 'react';

const HOURS = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
// generate 00 to 59
const MINUTES = Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, '0'));

export default function TimeDropdown({ value, onChange, placeholderHr = 'ชม.', placeholderMin = 'นาที' }) {
  const hr = value ? value.split('.')[0] : '';
  const min = value ? value.split('.')[1] : '';

  const handleHrChange = (e) => {
    const newHr = e.target.value;
    if (!newHr && !min) {
      onChange('');
    } else {
      onChange(`${newHr}.${min}`);
    }
  };

  const handleMinChange = (e) => {
    const newMin = e.target.value;
    if (!hr && !newMin) {
      onChange('');
    } else {
      onChange(`${hr}.${newMin}`);
    }
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <select 
        className="form-select" 
        style={{ minWidth: 80, padding: '4px 6px', fontSize: 13, textAlign: 'center' }}
        value={hr}
        onChange={handleHrChange}
      >
        <option value="">{placeholderHr}</option>
        {HOURS.map(h => <option key={h} value={h}>{h}</option>)}
      </select>
      <span style={{ fontWeight: 'bold', color: 'var(--text-muted)' }}>:</span>
      <select 
        className="form-select" 
        style={{ minWidth: 80, padding: '4px 6px', fontSize: 13, textAlign: 'center' }}
        value={min}
        onChange={handleMinChange}
      >
        <option value="">{placeholderMin}</option>
        {MINUTES.map(m => <option key={m} value={m}>{m}</option>)}
      </select>
    </div>
  );
}

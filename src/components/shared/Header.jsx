import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { getAreaById } from '../../data/areas';

const ROLE_BADGES = {
  supervisor: { label: '🔧 ผู้ควบคุมงาน', bg: 'rgba(0,91,172,0.1)', color: '#005BAC', border: 'rgba(0,91,172,0.2)' },
  area_owner: { label: '🏭 เจ้าของพื้นที่', bg: 'rgba(0,174,239,0.1)', color: '#0090C9', border: 'rgba(0,174,239,0.2)' },
  admin: { label: '🛡️ ADMIN', bg: 'rgba(0,61,115,0.1)', color: '#003D73', border: 'rgba(0,61,115,0.2)' },
};

export default function Header({ title, subtitle }) {
  const { userProfile, userRole, selectedArea } = useAuth();
  const badge = ROLE_BADGES[userRole] || ROLE_BADGES.supervisor;
  const area = selectedArea ? getAreaById(selectedArea) : null;

  return (
    <header className="app-header">
      <div style={{ flex: 1 }}>
        {title && <h2 style={{ fontSize: 17, fontWeight: 700, lineHeight: 1 }}>{title}</h2>}
        {subtitle && <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{subtitle}</p>}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{
          background: badge.bg,
          color: badge.color,
          fontSize: 11, fontWeight: 600,
          padding: '3px 10px', borderRadius: 999,
          border: `1px solid ${badge.border}`,
        }}>
          {badge.label}
        </span>
        {userRole === 'area_owner' && area && (
          <span style={{
            background: 'var(--surface)',
            color: 'var(--text-secondary)',
            fontSize: 11, fontWeight: 500,
            padding: '3px 10px', borderRadius: 999,
          }}>
            📍 {area.name}
          </span>
        )}
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          {userProfile?.displayName || ''}
        </span>
      </div>
    </header>
  );
}

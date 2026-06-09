import React, { useState } from 'react';
import { Bell, X, ChevronDown, ChevronUp } from 'lucide-react';

const TYPE_STYLES = {
  red: { dot: '#D32F2F', bg: 'rgba(211,47,47,0.06)', border: '1px solid rgba(211,47,47,0.2)' },
  orange: { dot: '#F57C00', bg: 'rgba(245,124,0,0.06)', border: '1px solid rgba(245,124,0,0.2)' },
  green: { dot: '#2E7D32', bg: 'rgba(46,125,50,0.06)', border: '1px solid rgba(46,125,50,0.2)' },
};

export default function NotificationBanner({ notifications = [], onDismiss, onDismissAll }) {
  const [expanded, setExpanded] = useState(true);

  if (notifications.length === 0) return null;

  return (
    <div className="card" style={{
      border: '1px solid rgba(0,174,239,0.3)',
      background: 'linear-gradient(135deg, rgba(0,174,239,0.04), rgba(0,91,172,0.04))',
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          cursor: 'pointer', padding: '12px 16px',
        }}
        onClick={() => setExpanded(e => !e)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--accent), var(--primary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Bell size={16} color="white" />
          </div>
          <div>
            <span style={{ fontWeight: 700, fontSize: 14 }}>
              🔔 {notifications.length} แจ้งเตือนใหม่
            </span>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1 }}>
              SIMOPs conflict alerts
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {notifications.length > 1 && (
            <button
              className="btn btn-ghost btn-sm"
              style={{ fontSize: 11, padding: '4px 10px' }}
              onClick={(e) => { e.stopPropagation(); onDismissAll?.(); }}
            >
              ปิดทั้งหมด
            </button>
          )}
          {expanded ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
        </div>
      </div>

      {/* Notification List */}
      {expanded && (
        <div style={{ padding: '0 16px 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {notifications.slice(0, 10).map(notif => {
            const style = TYPE_STYLES[notif.type] || TYPE_STYLES.orange;
            return (
              <div
                key={notif.id}
                style={{
                  display: 'flex', alignItems: 'flex-start', gap: 10,
                  padding: '10px 14px', borderRadius: 8,
                  background: style.bg, border: style.border,
                  transition: 'all 0.2s',
                }}
              >
                <div style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: style.dot, flexShrink: 0, marginTop: 5,
                }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.4 }}>
                    {notif.message}
                  </div>
                  <div style={{ display: 'flex', gap: 12, marginTop: 4, flexWrap: 'wrap' }}>
                    {notif.permitNo && (
                      <span style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 600 }}>
                        📋 {notif.permitNo}
                      </span>
                    )}
                    {notif.areaName && (
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        📍 {notif.areaName}
                      </span>
                    )}
                    <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                      {new Date(notif.createdAt).toLocaleString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
                <button
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    padding: 4, borderRadius: 4, flexShrink: 0,
                    color: 'var(--text-muted)', opacity: 0.6,
                  }}
                  onClick={(e) => { e.stopPropagation(); onDismiss?.(notif.id); }}
                  title="ปิดการแจ้งเตือนนี้"
                >
                  <X size={14} />
                </button>
              </div>
            );
          })}
          {notifications.length > 10 && (
            <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', padding: 6 }}>
              +{notifications.length - 10} รายการเพิ่มเติม
            </div>
          )}
        </div>
      )}
    </div>
  );
}

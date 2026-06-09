import React, {} from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/shared/PageLayout';
import WorkingAreaMap from '../components/shared/WorkingAreaMap';
import { usePermits } from '../context/PermitContext';
import { getAreaById } from '../data/areas';
import { ACTIVITY_TYPES } from '../data/simopsMatrix';
import { CheckCircle, MapPin, ChevronRight, ArrowLeft } from 'lucide-react';

export default function PinWorkflowPage() {
  const { stagingData, setStagingData, saveImportedPermits } = usePermits();
  const navigate = useNavigate();

  if (!stagingData || !stagingData.permits || stagingData.permits.length === 0) {
    return (
      <PageLayout title="ระบุพิกัดงาน" subtitle="เลือกงานเพื่อระบุตำแหน่งบนแผนที่">
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <MapPin size={48} color="var(--text-muted)" style={{ marginBottom: 16, opacity: 0.4 }} />
          <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>ไม่มีข้อมูลงาน กรุณาอัปโหลดไฟล์ก่อน</p>
          <button className="btn btn-primary" onClick={() => navigate('/supervisor/upload')}>
            ไปอัปโหลดไฟล์
          </button>
        </div>
      </PageLayout>
    );
  }

  const permits = stagingData.permits;
  const pinnedPermits = permits.filter(p => p.pinX !== null && p.pinX !== undefined);
  const unpinnedPermits = permits.filter(p => p.pinX === null || p.pinX === undefined);

  const filteredPermits = permits;

  const handleSelectPermit = (permit) => {
    navigate(`/supervisor/pin-detail/${permit.id || permit.docId}`);
  };

  const handleSaveAll = async () => {
    if (!stagingData) return;
    
    try {
      await saveImportedPermits(stagingData.permits, stagingData.sessionName, stagingData.sessionDate, stagingData.sessionSupervisor);
      navigate('/supervisor/dashboard');
    } catch (err) {
      console.error('Error saving permits:', err);
      alert('เกิดข้อผิดพลาดในการบันทึกข้อมูล');
    }
  };

  const progress = permits.length > 0 ? (pinnedPermits.length / permits.length) * 100 : 0;

  return (
    <PageLayout title="ระบุพิกัดงาน" subtitle="เลือกงานเพื่อระบุตำแหน่งการทำงานบนแผนที่">
      {/* Progress */}
      <div className="card" style={{ marginBottom: 20, padding: '16px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div>
            <span style={{ fontWeight: 700, fontSize: 16 }}>ความคืบหน้า</span>
            <span style={{ marginLeft: 12, fontSize: 14, color: 'var(--text-secondary)' }}>
              {pinnedPermits.length}/{permits.length} งาน
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/supervisor/upload')}>
              <ArrowLeft size={14} /> กลับ
            </button>
            {pinnedPermits.length === permits.length && (
              <button className="btn btn-primary btn-sm" onClick={handleSaveAll}>
                <CheckCircle size={14} /> บันทึกทั้งหมด
              </button>
            )}
          </div>
        </div>
        <div style={{ height: 6, background: 'var(--surface)', borderRadius: 999, overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${progress}%`,
            background: progress === 100
              ? 'linear-gradient(90deg, var(--risk-green), #43A047)'
              : 'linear-gradient(90deg, var(--primary), var(--accent))',
            borderRadius: 999,
            transition: 'width 0.5s ease' }} />
        </div>
      </div>



      {/* Job List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filteredPermits.map((permit, i) => {
          const isPinned = permit.pinX !== null && permit.pinX !== undefined;
          const activity = ACTIVITY_TYPES.find(a => a.code === permit.typeCode);
          const area = permit.areaId ? getAreaById(permit.areaId) : null;

          return (
            <div
              key={permit.id}
              className={`job-list-item ${isPinned ? 'done' : ''}`}
              onClick={() => {
                if (isPinned) {
                  navigate(`/supervisor/pin-detail/${permit.id || permit.docId}`);
                } else {
                  handleSelectPermit(permit);
                }
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{
                      width: 24, height: 24, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700,
                      background: isPinned ? 'var(--risk-green)' : 'var(--surface)',
                      color: isPinned ? '#FFFFFF' : 'var(--text-muted)' }}>
                      {isPinned ? <CheckCircle size={14} /> : i + 1}
                    </span>
                    <span className="job-no">{permit.no}</span>
                  </div>
                  <div className="job-title" style={{ marginLeft: 32 }}>{permit.title || '-'}</div>
                  <div style={{ marginLeft: 32, marginTop: 4, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {permit.typeCode && (
                      <span style={{
                        fontSize: 11, fontWeight: 600, padding: '1px 8px', borderRadius: 999,
                        background: 'rgba(0,91,172,0.08)', color: 'var(--primary)' }}>
                        [{permit.typeCode}] {activity?.name || ''}
                      </span>
                    )}
                    {area && (
                      <span style={{
                        fontSize: 11, padding: '1px 8px', borderRadius: 999,
                        background: 'var(--surface)', color: 'var(--text-secondary)' }}>
                        📍 {area.name}
                      </span>
                    )}
                    {permit.date && (
                      <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        📅 {permit.date}
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  {isPinned ? (
                    <span style={{ fontSize: 11, color: 'var(--risk-green)', fontWeight: 600 }}>✓ ระบุแล้ว</span>
                  ) : (
                    <ChevronRight size={18} color="var(--text-muted)" />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </PageLayout>
  );
}

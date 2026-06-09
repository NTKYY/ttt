import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AREAS } from '../data/areas';
import WorkingAreaMap from '../components/shared/WorkingAreaMap';
import { HardHat, Building2, ShieldCheck, ChevronRight, MapPin } from 'lucide-react';

export default function RoleSelectionPage() {
  const { selectRole, setOwnerArea } = useAuth();
  const navigate = useNavigate();
  const [showAreaSelect, setShowAreaSelect] = useState(false);
  const [mapSelectedZone, setMapSelectedZone] = useState(null);
  
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminPwd, setAdminPwd] = useState('');
  const [pwdError, setPwdError] = useState(false);

  const [showAreaOwnerLogin, setShowAreaOwnerLogin] = useState(false);
  const [areaOwnerPwd, setAreaOwnerPwd] = useState('');
  const [areaOwnerPwdError, setAreaOwnerPwdError] = useState(false);

  const handleSelectRole = (role) => {
    if (role === 'area_owner') {
      setShowAreaOwnerLogin(true);
      return;
    }
    if (role === 'admin') {
      setShowAdminLogin(true);
      return;
    }
    selectRole(role);
    if (role === 'supervisor') navigate('/supervisor/upload');
  };

  const handleAdminLogin = (e) => {
    e?.preventDefault();
    if (adminPwd === '11223344') {
      selectRole('admin');
      navigate('/admin');
    } else {
      setPwdError(true);
    }
  };

  const handleAdminPwdChange = (e) => {
    const val = e.target.value;
    setAdminPwd(val);
    setPwdError(false);

    if (val.length === 8) {
      if (val === '11223344') {
        selectRole('admin');
        navigate('/admin');
      } else {
        setPwdError(true);
      }
    }
  };

  const handleAreaOwnerLogin = (e) => {
    e?.preventDefault();
    if (areaOwnerPwd === '44332211') {
      setShowAreaOwnerLogin(false);
      setShowAreaSelect(true);
    } else {
      setAreaOwnerPwdError(true);
    }
  };

  const handleAreaOwnerPwdChange = (e) => {
    const val = e.target.value;
    setAreaOwnerPwd(val);
    setAreaOwnerPwdError(false);

    if (val.length === 8) {
      if (val === '44332211') {
        setShowAreaOwnerLogin(false);
        setShowAreaSelect(true);
      } else {
        setAreaOwnerPwdError(true);
      }
    }
  };

  const handleSelectArea = (areaId) => {
    selectRole('area_owner', areaId);
    navigate('/area-owner/dashboard');
  };

  const roles = [
    {
      id: 'supervisor',
      title: 'ผู้ควบคุมงาน',
      titleEn: 'Work Supervisor',
      description: 'อัปโหลดใบอนุญาตทำงาน ระบุพิกัดบนแผนที่ และตรวจสอบ SIMOPs',
      icon: <HardHat size={32} />,
      color: '#005BAC',
      bgColor: 'rgba(0,91,172,0.08)',
    },
    {
      id: 'area_owner',
      title: 'เจ้าของพื้นที่',
      titleEn: 'Area Owner',
      description: 'ตรวจสอบงานในพื้นที่ดูแล อนุมัติ/ปฏิเสธใบอนุญาต และดูสถานะ SIMOPs',
      icon: <Building2 size={32} />,
      color: '#00AEEF',
      bgColor: 'rgba(0,174,239,0.08)',
    },
    {
      id: 'admin',
      title: 'ผู้ดูแลระบบ',
      titleEn: 'Administrator',
      description: 'จัดการภาพรวมระบบ ดูรายงาน จัดการผู้ใช้ และตั้งค่า SIMOPs Matrix',
      icon: <ShieldCheck size={32} />,
      color: '#003D73',
      bgColor: 'rgba(0,61,115,0.08)',
    },
  ];

  return (
    <div className="role-selection-page">
      <div style={{ width: '100%', maxWidth: 960 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 48 }} className="slide-up">
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'linear-gradient(135deg, #005BAC, #00AEEF)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px',
            boxShadow: '0 8px 32px rgba(0,91,172,0.25)',
          }}>
            <ShieldCheck size={36} color="#FFFFFF" />
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#1A2332', marginBottom: 8 }}>
            SIMOPs GSP
          </h1>
          <p style={{ color: '#546E7A', fontSize: 15 }}>
            ระบบบริหารใบอนุญาตทำงาน — โรงแยกก๊าซธรรมชาติ ระยอง
          </p>
          <p style={{ color: '#90A4AE', fontSize: 13, marginTop: 4 }}>
            เลือกบทบาทของคุณเพื่อเข้าสู่ระบบ
          </p>
        </div>

        {/* Area Owner — Area Selection */}
        {showAreaSelect ? (
          <div className="slide-up">
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => { setShowAreaSelect(false); setMapSelectedZone(null); }}
                style={{ marginBottom: 16 }}
              >
                ← กลับเลือกบทบาท
              </button>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1A2332' }}>
                เลือกระบุพื้นที่ของคุณ
              </h2>
              <p style={{ color: '#546E7A', fontSize: 14, marginTop: 4 }}>
                คลิกเลือกพื้นที่ที่คุณรับผิดชอบจากรายการด้านล่าง
              </p>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
              gap: 16,
              maxWidth: 800,
              margin: '0 auto',
              maxHeight: '55vh',
              overflowY: 'auto',
              padding: '10px 4px'
            }}>
              {AREAS.map((area, idx) => (
                <div key={area.id} 
                  className="card slide-up"
                  style={{ 
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, padding: 16, 
                    border: '1px solid var(--border)', transition: 'all 0.2s', animationDelay: `${idx * 0.05}s`
                  }}
                  onClick={() => handleSelectArea(area.id)}
                  onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)'; }}
                  onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none'; }}
                >
                  <div style={{ flexShrink: 0, width: 40, height: 40, borderRadius: 8, background: 'rgba(0,174,239,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#00AEEF' }}>
                    <MapPin size={20} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--text-primary)' }}>
                      {area.name}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {area.nameEn}
                    </div>
                  </div>
                  <ChevronRight size={16} color="var(--border)" />
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Role Cards */
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(3, 1fr)', 
            gap: 24,
          }}>
            {roles.map((role, i) => (
              <div
                key={role.id}
                className="role-card slide-up"
                style={{ animationDelay: `${i * 0.1}s` }}
                onClick={() => handleSelectRole(role.id)}
              >
                <div
                  className="role-icon"
                  style={{
                    background: role.bgColor,
                    color: role.color,
                  }}
                >
                  {role.icon}
                </div>
                <h3>{role.title}</h3>
                <div style={{ fontSize: 12, color: '#90A4AE', marginBottom: 8 }}>{role.titleEn}</div>
                <p>{role.description}</p>
                <div style={{
                  marginTop: 20,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  gap: 4,
                  color: role.color,
                  fontSize: 13, fontWeight: 600,
                }}>
                  เข้าสู่ระบบ <ChevronRight size={16} />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Area Owner General Login Modal */}
        {showAreaOwnerLogin && (
          <div className="modal-backdrop fade-in" style={{ zIndex: 1000, position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="card slide-up" style={{ width: 400, padding: 32, position: 'relative' }}>
              <button 
                className="btn btn-ghost btn-sm" 
                style={{ position: 'absolute', top: 16, right: 16 }}
                onClick={() => { setShowAreaOwnerLogin(false); setAreaOwnerPwd(''); setAreaOwnerPwdError(false); }}
              >✕</button>
              
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(0,174,239,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <Building2 size={32} color="#00AEEF" />
                </div>
                <h2 style={{ fontSize: 20, fontWeight: 700 }}>เข้าสู่ระบบเจ้าของพื้นที่</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>กรุณาใส่รหัสผ่านเพื่อเข้าถึงส่วนจัดการพื้นที่</p>
              </div>

              <form onSubmit={handleAreaOwnerLogin}>
                <div className="form-group" style={{ marginBottom: 20 }}>
                  <label className="form-label">รหัสผ่าน</label>
                  <input
                    type="password"
                    className="form-input"
                    value={areaOwnerPwd}
                    onChange={handleAreaOwnerPwdChange}
                    autoFocus
                    maxLength={8}
                    placeholder="••••••••"
                  />
                  {areaOwnerPwdError && <p style={{ color: 'var(--risk-red)', fontSize: 12, marginTop: 8 }}>รหัสผ่านไม่ถูกต้อง</p>}
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Admin Login Modal */}
        {showAdminLogin && (
          <div className="modal-backdrop fade-in" style={{ zIndex: 1000, position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="card slide-up" style={{ width: 400, padding: 32, position: 'relative' }}>
              <button 
                className="btn btn-ghost btn-sm" 
                style={{ position: 'absolute', top: 16, right: 16 }}
                onClick={() => { setShowAdminLogin(false); setAdminPwd(''); setPwdError(false); }}
              >✕</button>
              
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(0,61,115,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <ShieldCheck size={32} color="#003D73" />
                </div>
                <h2 style={{ fontSize: 20, fontWeight: 700 }}>เข้าสู่ระบบผู้ดูแลระบบ</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>กรุณาใส่รหัสผ่านเพื่อเข้าถึงส่วนจัดการระบบ</p>
              </div>

              <form onSubmit={handleAdminLogin}>
                <div className="form-group" style={{ marginBottom: 20 }}>
                  <label className="form-label">รหัสผ่าน</label>
                  <input
                    type="password"
                    className="form-input"
                    value={adminPwd}
                    onChange={handleAdminPwdChange}
                    autoFocus
                    maxLength={8}
                    placeholder="••••••••"
                  />
                  {pwdError && <p style={{ color: 'var(--risk-red)', fontSize: 12, marginTop: 8 }}>รหัสผ่านไม่ถูกต้อง</p>}
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Footer */}
        <p style={{ textAlign: 'center', color: '#90A4AE', fontSize: 12, marginTop: 40 }}>
          PTT GSP Rayong — SIMOPs Work Permit Management © {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}

import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getAreaById } from '../../data/areas';
import {
  LayoutDashboard, Upload, Map, Grid3X3,
  Users, LogOut, ShieldCheck, HardHat, Building2,
  BarChart3, FileText, ShieldAlert } from 'lucide-react';

export default function Sidebar() {
  const { userProfile, userRole, logout, selectedArea } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const initials = (userProfile?.displayName || 'U').charAt(0).toUpperCase();
  const area = selectedArea ? getAreaById(selectedArea) : null;

  // Role-based navigation
  const supervisorNav = [
    { to: '/supervisor/dashboard', icon: <LayoutDashboard size={18} />, label: 'แดชบอร์ด', end: true },
    { to: '/supervisor/upload', icon: <Upload size={18} />, label: 'อัพโหลด Work Permit' },
    { to: '/supervisor/map', icon: <Map size={18} />, label: 'แผนที่พื้นที่' },
    { to: '/supervisor/simops-matrix', icon: <Grid3X3 size={18} />, label: 'ตาราง SIMOPs' },
    { to: '/supervisor/workflow', icon: <FileText size={18} />, label: 'คู่มือและขั้นตอน' },
    { to: '/supervisor/simops-measures', icon: <ShieldAlert size={18} />, label: 'มาตรการความปลอดภัย' },
  ];

  const areaOwnerNav = [
    { to: '/area-owner/dashboard', icon: <LayoutDashboard size={18} />, label: 'แดชบอร์ดพื้นที่' },
    { to: '/area-owner/simops-matrix', icon: <Grid3X3 size={18} />, label: 'ตาราง SIMOPs' },
    { to: '/area-owner/workflow', icon: <FileText size={18} />, label: 'คู่มือและขั้นตอน' },
    { to: '/area-owner/simops-measures', icon: <ShieldAlert size={18} />, label: 'มาตรการความปลอดภัย' },
  ];

  const adminNav = [
    { to: '/admin', icon: <BarChart3 size={18} />, label: 'Admin Dashboard', end: true },
    { to: '/admin/map', icon: <Map size={18} />, label: 'แผนที่ภาพรวม' },
    { to: '/admin/users', icon: <Users size={18} />, label: 'ผู้ควบคุมงานในแต่ละพื้นที่' },
    { to: '/admin/simops-matrix', icon: <Grid3X3 size={18} />, label: 'ดู SIMOPs Matrix' },
    { to: '/admin/workflow', icon: <FileText size={18} />, label: 'คู่มือและขั้นตอน' },
    { to: '/admin/simops-measures', icon: <ShieldAlert size={18} />, label: 'มาตรการความปลอดภัย' },
  ];

  const roleIcons = {
    supervisor: <HardHat size={10} style={{ display: 'inline', marginRight: 4 }} />,
    area_owner: <Building2 size={10} style={{ display: 'inline', marginRight: 4 }} />,
    admin: <ShieldCheck size={10} style={{ display: 'inline', marginRight: 4 }} /> };

  const roleLabels = {
    supervisor: 'ผู้ควบคุมงาน',
    area_owner: 'เจ้าของพื้นที่',
    admin: 'ผู้ดูแลระบบ' };

  const currentNav = userRole === 'admin' ? adminNav
    : userRole === 'area_owner' ? areaOwnerNav
    : supervisorNav;

  return (
    <aside className="app-sidebar">
      <div className="sidebar-logo">
        <h1><span className="logo-accent">SIMOPs</span> GSP</h1>
        <p>โรงแยกก๊าซธรรมชาติ ระยอง</p>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">
          {roleIcons[userRole]}
          {roleLabels[userRole] || 'เมนู'}
          {userRole === 'area_owner' && area && (
            <span style={{ marginLeft: 4 }}>— {area.name}</span>
          )}
        </div>
        {currentNav.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end || false}
            className={({ isActive }) => 'sidebar-link' + (isActive ? ' active' : '')}
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{initials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{userProfile?.displayName || 'ผู้ใช้'}</div>
            <div className="sidebar-user-role">
              {roleLabels[userRole] || ''}
              {userRole === 'area_owner' && area ? ` — ${area.name}` : ''}
            </div>
          </div>
          <button className="btn-logout" onClick={handleLogout} title="ออกจากระบบ">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}

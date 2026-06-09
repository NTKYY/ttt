import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

// Roles: 'supervisor' (ผู้ควบคุมงาน), 'area_owner' (เจ้าของพื้นที่), 'admin'
const ROLE_PROFILES = {
  supervisor: { displayName: 'ผู้ควบคุมงาน', role: 'supervisor' },
  area_owner: { displayName: 'เจ้าของพื้นที่', role: 'area_owner' },
  admin: { displayName: 'ผู้ดูแลระบบ', role: 'admin' },
};

export function AuthProvider({ children }) {
  const [userRole, setUserRole] = useState(() => localStorage.getItem('simops_role'));
  const [selectedArea, setSelectedArea] = useState(() => localStorage.getItem('simops_area'));
  const [user, setUser] = useState(() => {
    const role = localStorage.getItem('simops_role');
    return role ? { uid: `demo_${role}`, email: `${role}@simops.local` } : null;
  });
  const [userProfile, setUserProfile] = useState(() => {
    const role = localStorage.getItem('simops_role');
    return role ? (ROLE_PROFILES[role] || ROLE_PROFILES.supervisor) : null;
  });
  const [loading, setLoading] = useState(false);

  const selectRole = (role, areaId = null) => {
    setUserRole(role);
    localStorage.setItem('simops_role', role);
    
    setUser({ uid: `demo_${role}`, email: `${role}@simops.local` });
    setUserProfile(ROLE_PROFILES[role] || ROLE_PROFILES.supervisor);
    
    if (role === 'area_owner' && areaId) {
      setSelectedArea(areaId);
      localStorage.setItem('simops_area', areaId);
    } else {
      setSelectedArea(null);
      localStorage.removeItem('simops_area');
    }
  };

  const setOwnerArea = (areaId) => {
    setSelectedArea(areaId);
    localStorage.setItem('simops_area', areaId);
  };

  const logout = () => {
    setUserRole(null);
    setUser(null);
    setUserProfile(null);
    setSelectedArea(null);
    localStorage.removeItem('simops_role');
    localStorage.removeItem('simops_area');
  };

  const isAdmin = userRole === 'admin';
  const isSupervisor = userRole === 'supervisor';
  const isAreaOwner = userRole === 'area_owner';
  const isUser = !!userRole;

  return (
    <AuthContext.Provider value={{
      user,
      userRole,
      userProfile,
      loading,
      selectedArea,
      selectRole,
      setOwnerArea,
      logout,
      isAdmin,
      isSupervisor,
      isAreaOwner,
      isUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

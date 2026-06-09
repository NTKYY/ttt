import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  writeBatch 
} from 'firebase/firestore';
import { db } from '../firebase';

const PermitContext = createContext(null);

// Detect if real Firebase is configured (not the default placeholder)
const isFirebaseEnabled = () => {
  return db && db.app && db.app.options && db.app.options.projectId && db.app.options.projectId !== 'YOUR_PROJECT_ID';
};

export function PermitProvider({ children }) {
  const { user } = useAuth();
  
  const [permits, setPermits] = useState(() => {
    try { return JSON.parse(localStorage.getItem('simops_permits')) || []; } 
    catch { return []; }
  });
  
  const [sessions, setSessions] = useState(() => {
    try { return JSON.parse(localStorage.getItem('simops_sessions')) || []; } 
    catch { return []; }
  });

  const [loading, setLoading] = useState(false);
  const [activeSession, setActiveSession] = useState(null);
  const [stagingData, setStagingData] = useState(() => {
    try { return JSON.parse(localStorage.getItem('simops_staging')) || null; }
    catch { return null; }
  });

  // Notification system for SIMOPS alerts
  const [notifications, setNotifications] = useState(() => {
    try { return JSON.parse(localStorage.getItem('simops_notifications')) || []; }
    catch { return []; }
  });

  // Sync state to local storage (only when NOT using Firebase)
  useEffect(() => {
    if (!isFirebaseEnabled()) {
      localStorage.setItem('simops_permits', JSON.stringify(permits));
    }
  }, [permits]);

  useEffect(() => {
    if (!isFirebaseEnabled()) {
      localStorage.setItem('simops_sessions', JSON.stringify(sessions));
    }
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('simops_staging', JSON.stringify(stagingData));
  }, [stagingData]);

  // Sync notifications to localStorage
  useEffect(() => {
    localStorage.setItem('simops_notifications', JSON.stringify(notifications));
  }, [notifications]);

  // Firebase Real-time listeners
  useEffect(() => {
    if (!isFirebaseEnabled()) return;

    setLoading(true);
    const unsubSessions = onSnapshot(collection(db, 'sessions'), (snapshot) => {
      const sessList = [];
      snapshot.forEach(doc => {
        sessList.push({ docId: doc.id, ...doc.data() });
      });
      sessList.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      setSessions(sessList);
      setLoading(false);
    }, (error) => {
      console.error("Firestore sessions sync error:", error);
    });

    const unsubPermits = onSnapshot(collection(db, 'permits'), (snapshot) => {
      const permList = [];
      snapshot.forEach(doc => {
        permList.push({ docId: doc.id, ...doc.data() });
      });
      setPermits(permList);
    }, (error) => {
      console.error("Firestore permits sync error:", error);
    });

    return () => {
      unsubSessions();
      unsubPermits();
    };
  }, []);

  // LocalStorage Cross-Tab synchronization fallback
  useEffect(() => {
    if (isFirebaseEnabled()) return;

    const handleStorageChange = (e) => {
      if (e.key === 'simops_permits') {
        try { setPermits(JSON.parse(e.newValue) || []); } catch (err) { console.error(err); }
      }
      if (e.key === 'simops_sessions') {
        try { setSessions(JSON.parse(e.newValue) || []); } catch (err) { console.error(err); }
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Save all pinned permits from a session
  const saveImportedPermits = async (importedPermits, sessionName, date, sessionSupervisor) => {
    const sessionId = 'session_' + Date.now();
    const newSession = {
      name: sessionName,
      date: date || new Date().toISOString().split('T')[0],
      createdBy: user?.uid || 'demo_supervisor',
      supervisorName: sessionSupervisor || 'ไม่ระบุ',
      createdAt: new Date().toISOString(),
      permitCount: importedPermits.length,
      status: 'active',
    };

    const newPermits = importedPermits.map(permit => ({
      ...permit,
      docId: permit.docId || ('permit_' + Math.random().toString(36).substr(2, 9)),
      sessionId,
      uploadedBy: user?.uid || 'demo_supervisor',
      safetyMeasures: permit.safetyMeasures || [],
      ownerFeedback: permit.ownerFeedback || [],
      status: permit.status || 'รออนุมัติ',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));

    if (isFirebaseEnabled()) {
      try {
        const batch = writeBatch(db);
        const sessionRef = doc(db, 'sessions', sessionId);
        batch.set(sessionRef, newSession);

        newPermits.forEach(p => {
          const permitRef = doc(db, 'permits', p.docId);
          batch.set(permitRef, p);
        });

        await batch.commit();
      } catch (err) {
        console.error("Firestore batch save failed:", err);
        throw err;
      }
    } else {
      const fullSession = { docId: sessionId, ...newSession };
      setSessions(prev => [fullSession, ...prev]);
      setPermits(prev => [...newPermits, ...prev]);
    }

    setStagingData(null);
    localStorage.removeItem('simops_staging');
    return sessionId;
  };

  // Notification management functions
  const addNotification = (notification) => {
    const newNotif = {
      id: 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      createdAt: new Date().toISOString(),
      read: false,
      ...notification,
    };
    setNotifications(prev => [newNotif, ...prev]);
    return newNotif;
  };

  const dismissNotification = (notifId) => {
    setNotifications(prev => prev.filter(n => n.id !== notifId));
  };

  const dismissAllNotifications = () => {
    setNotifications([]);
  };

  const updatePermitPin = async (permitDocId, pinX, pinY, areaId) => {
    const updates = { pinX, pinY, areaId, updatedAt: new Date().toISOString() };
    if (isFirebaseEnabled()) {
      try {
        await updateDoc(doc(db, 'permits', permitDocId), updates);
      } catch (err) {
        console.error("Firestore updatePermitPin error:", err);
      }
    } else {
      setPermits(prev => prev.map(p =>
        p.docId === permitDocId ? { ...p, ...updates } : p
      ));
    }
  };

  // Update safety measures for a permit (called by supervisor)
  const updateSafetyMeasures = async (permitDocId, measures) => {
    const updates = { 
      safetyMeasures: measures, 
      measuresUpdatedAt: new Date().toISOString(), 
      updatedAt: new Date().toISOString() 
    };
    if (isFirebaseEnabled()) {
      try {
        await updateDoc(doc(db, 'permits', permitDocId), updates);
      } catch (err) {
        console.error("Firestore updateSafetyMeasures error:", err);
      }
    } else {
      setPermits(prev => prev.map(p =>
        p.docId === permitDocId ? { ...p, ...updates } : p
      ));
    }
  };

  // Submit permit with safety measures (supervisor confirms measures and sends to owner)
  const submitPermitForApproval = async (permitDocId, measures) => {
    const updates = {
      safetyMeasures: measures,
      status: 'รออนุมัติ',
      submittedAt: new Date().toISOString(),
      measuresUpdatedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    if (isFirebaseEnabled()) {
      try {
        await updateDoc(doc(db, 'permits', permitDocId), updates);
      } catch (err) {
        console.error("Firestore submitPermitForApproval error:", err);
      }
    } else {
      setPermits(prev => prev.map(p =>
        p.docId === permitDocId ? { ...p, ...updates } : p
      ));
    }
  };

  // Area owner updates status (approve/reject with feedback)
  const updatePermitStatus = async (permitDocId, status, comment = '') => {
    const targetPermit = permits.find(p => p.docId === permitDocId);
    if (!targetPermit) return;

    const newFeedback = comment ? [
      ...(targetPermit.ownerFeedback || []),
      {
        id: Date.now(),
        status,
        comment,
        createdAt: new Date().toISOString(),
      }
    ] : (targetPermit.ownerFeedback || []);

    const updates = {
      status,
      adminComment: comment,
      ownerFeedback: newFeedback,
      reviewedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      needsRevision: status === 'ตีกลับ',
      revisionRead: false,
    };

    if (isFirebaseEnabled()) {
      try {
        await updateDoc(doc(db, 'permits', permitDocId), updates);
      } catch (err) {
        console.error("Firestore updatePermitStatus error:", err);
      }
    } else {
      setPermits(prev => prev.map(p =>
        p.docId === permitDocId ? { ...p, ...updates } : p
      ));
    }
  };

  const updatePermit = async (permitDocId, updates) => {
    const fullUpdates = { ...updates, updatedAt: new Date().toISOString() };
    if (isFirebaseEnabled()) {
      try {
        await updateDoc(doc(db, 'permits', permitDocId), fullUpdates);
      } catch (err) {
        console.error("Firestore updatePermit error:", err);
      }
    } else {
      setPermits(prev => prev.map(p =>
        p.docId === permitDocId ? { ...p, ...fullUpdates } : p
      ));
    }
  };

  const deletePermit = async (permitDocId) => {
    if (isFirebaseEnabled()) {
      try {
        await deleteDoc(doc(db, 'permits', permitDocId));
      } catch (err) {
        console.error("Firestore deletePermit error:", err);
      }
    } else {
      setPermits(prev => prev.filter(p => p.docId !== permitDocId));
    }
  };

  const deleteSession = async (sessionId) => {
    if (isFirebaseEnabled()) {
      try {
        await deleteDoc(doc(db, 'sessions', sessionId));
        const batch = writeBatch(db);
        const sessionPermits = permits.filter(p => p.sessionId === sessionId);
        sessionPermits.forEach(p => {
          batch.delete(doc(db, 'permits', p.docId));
        });
        await batch.commit();
      } catch (err) {
        console.error("Firestore deleteSession error:", err);
      }
    } else {
      setSessions(prev => prev.filter(s => s.docId !== sessionId));
      setPermits(prev => prev.filter(p => p.sessionId !== sessionId));
    }
  };

  // Multi-pin support: update pinPoints array for a permit
  const updatePermitPinPoints = async (permitDocId, pinPoints, areaId) => {
    // pinPoints is an array of {lat, lng}
    // Also set legacy pinX/pinY to the first point for backward compatibility
    const firstPoint = pinPoints.length > 0 ? pinPoints[0] : null;
    const updates = {
      pinPoints,
      pinX: firstPoint ? firstPoint.lng : null,
      pinY: firstPoint ? firstPoint.lat : null,
      areaId,
      updatedAt: new Date().toISOString(),
    };
    if (isFirebaseEnabled()) {
      try {
        await updateDoc(doc(db, 'permits', permitDocId), updates);
      } catch (err) {
        console.error("Firestore updatePermitPinPoints error:", err);
      }
    } else {
      setPermits(prev => prev.map(p =>
        p.docId === permitDocId ? { ...p, ...updates } : p
      ));
    }
  };

  const rerunAssessment = async () => {};

  return (
    <PermitContext.Provider value={{
      permits,
      sessions,
      loading,
      activeSession,
      setActiveSession,
      stagingData,
      setStagingData,
      saveImportedPermits,
      updatePermitPin,
      updatePermitPinPoints,
      updateSafetyMeasures,
      submitPermitForApproval,
      updatePermitStatus,
      updatePermit,
      deletePermit,
      deleteSession,
      rerunAssessment,
      notifications,
      addNotification,
      dismissNotification,
      dismissAllNotifications,
    }}>
      {children}
    </PermitContext.Provider>
  );
}

export function usePermits() {
  const ctx = useContext(PermitContext);
  if (!ctx) throw new Error('usePermits must be used within PermitProvider');
  return ctx;
}

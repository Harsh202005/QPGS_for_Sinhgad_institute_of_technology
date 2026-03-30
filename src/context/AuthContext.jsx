import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase/config";
import { cacheUserData, clearOfflineCache } from "../utils/offlineCacheManager";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState({ loading: true });
  const [isOnline, setIsOnline] = useState(navigator.onLine); // PWA: offline state

  // PWA: Listen for online/offline events
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        // User logged out - clear offline cache
        clearOfflineCache();
        setUser({ loading: false, uid: null });
        return;
      }
      try {
        const snap = await getDoc(doc(db, "users", firebaseUser.uid));
        if (!snap.exists()) { setUser({ loading: false, uid: null }); return; }
        const d = snap.data();
        const userData = {
          loading:           false,
          uid:               firebaseUser.uid,
          name:              d.name              || "",
          email:             d.email             || "",
          role:              d.role              || "staff",
          department:        d.department        || "",
          assignedSubjects:  d.assignedSubjects  || [],
          assignedSemesters: d.assignedSemesters || [],
          isActive:          d.isActive          !== false,
          isPrivileged:      d.role === "admin"  || d.role === "hod",
        };
        setUser(userData);

        // PWA: Cache user-accessible data for offline use
        cacheUserData(userData).catch(console.error);
      } catch (err) {
        console.error("AuthContext: failed to fetch user doc", err);
        setUser({ loading: false, uid: null });
      }
    });
    return () => unsub();
  }, []);

  return <AuthContext.Provider value={{ ...user, isOnline }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase/config";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState({ loading: true });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser({ loading: false, uid: null });
        return;
      }
      try {
        const snap = await getDoc(doc(db, "users", firebaseUser.uid));
        if (!snap.exists()) { setUser({ loading: false, uid: null }); return; }
        const d = snap.data();
        setUser({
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
        });
      } catch (err) {
        console.error("AuthContext: failed to fetch user doc", err);
        setUser({ loading: false, uid: null });
      }
    });
    return () => unsub();
  }, []);

  return <AuthContext.Provider value={user}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { signOut, getAuth } from "firebase/auth";
import { useAuth } from "../../context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { FaHome, FaUsers, FaCheckCircle, FaClipboardList, FaBook, FaChartBar, FaFileAlt, FaCog, FaBookOpen, FaSignOutAlt } from "react-icons/fa";

const NAV = [
  { path: "/admin",                     label: "Dashboard",         icon: <FaHome /> },
  { path: "/admin/manage-faculty",      label: "Manage Faculty",    icon: <FaUsers /> },
  { path: "/admin/approve-questions",   label: "Approve Questions", icon: <FaCheckCircle /> },
  { path: "/admin/approve-papers",      label: "Approve Papers",    icon: <FaClipboardList /> },
  { path: "/admin/manage-questions",    label: "Manage Questions",  icon: <FaBook /> },
  { path: "/admin/analytics",           label: "Analytics",         icon: <FaChartBar /> },
  { path: "/admin/reports",             label: "Reports",           icon: <FaFileAlt /> },
  { path: "/admin/settings",            label: "Settings",          icon: <FaCog /> },
  { path: "/admin/subjects-management", label: "Subjects",          icon: <FaBookOpen /> },
];

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

export default function AdminLayout({ children }) {
  const location    = useLocation();
  const navigate    = useNavigate();
  const me          = useAuth();
  const [busy, setBusy] = useState(false);

  const handleLogout = async () => {
    if (busy) return;
    setBusy(true);
    try { await signOut(getAuth()); navigate("/"); }
    catch { setBusy(false); }
  };

  const BADGE = {
    admin: { label: "Admin", color: "#FCA5A5", bg: "rgba(239,68,68,0.12)",  border: "rgba(239,68,68,0.25)"  },
    hod:   { label: "HOD",   color: "#FDE68A", bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.25)" },
  };
  const badge = BADGE[me.role] || BADGE.admin;

  return (
    <div style={{
      height: "100vh", display: "flex", overflow: "hidden",
      background: "linear-gradient(160deg, #030711 0%, #0a1628 35%, #0f172a 65%, #0a1628 100%)",
      fontFamily: "'Inter','Segoe UI',system-ui,-apple-system,sans-serif",
      color: "#F1F5F9",
    }}>

      {/* Sidebar */}
      <aside style={{
        width: "238px", flexShrink: 0, display: "flex", flexDirection: "column",
        background: "rgba(255,255,255,0.035)", borderRight: "1px solid rgba(255,255,255,0.07)",
        backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
        padding: "20px 12px", height: "100vh", boxSizing: "border-box", overflowY: "auto",
      }}>

        {/* User info */}
        <div style={{ padding: "4px 8px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", marginBottom: "16px" }}>
          <div style={{
            width: "38px", height: "38px", borderRadius: "10px",
            background: "linear-gradient(135deg, #4F46E5, #7C3AED)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "15px", fontWeight: "700", marginBottom: "10px",
            boxShadow: "0 4px 12px rgba(79,70,229,0.3)",
          }}>
            {me.name?.charAt(0)?.toUpperCase() || "A"}
          </div>
          <p style={{
            margin: "0 0 6px", fontSize: "13px", fontWeight: "600", color: "#E2E8F0",
            maxWidth: "180px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>
            {me.name || "Admin"}
          </p>
          <span style={{
            padding: "2px 10px", borderRadius: "100px", fontSize: "10px", fontWeight: "700",
            background: badge.bg, color: badge.color, border: `1px solid ${badge.border}`,
            textTransform: "uppercase", letterSpacing: "0.06em",
          }}>
            {badge.label}
          </span>
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1, overflowY: "auto" }}>
          <p style={{
            fontSize: "10px", fontWeight: "700", color: "#334155",
            textTransform: "uppercase", letterSpacing: "0.12em",
            padding: "0 10px", marginBottom: "6px",
          }}>
            Admin Panel
          </p>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
            {NAV.map(({ path, label, icon }) => {
              const active = location.pathname === path;
              return (
                <li key={path}>
                  <Link to={path} style={{
                    display: "flex", alignItems: "center", gap: "10px",
                    padding: "9px 12px", borderRadius: "9px", textDecoration: "none",
                    fontSize: "13.5px", fontWeight: active ? "600" : "450",
                    color: active ? "#fff" : "#64748B",
                    background: active
                      ? "linear-gradient(135deg, rgba(79,70,229,0.65), rgba(109,40,217,0.45))"
                      : "transparent",
                    border: active ? "1px solid rgba(79,70,229,0.35)" : "1px solid transparent",
                    boxShadow: active ? "0 2px 12px rgba(79,70,229,0.2)" : "none",
                    transition: "all 0.15s ease",
                  }}
                    onMouseEnter={e => { if (!active) { e.currentTarget.style.background = "rgba(255,255,255,0.055)"; e.currentTarget.style.color = "#CBD5E1"; } }}
                    onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#64748B"; } }}
                  >
                    <span style={{ fontSize: "12px", opacity: active ? 1 : 0.65, flexShrink: 0 }}>{icon}</span>
                    <span style={{ flex: 1 }}>{label}</span>
                    {active && <span style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#818CF8", flexShrink: 0 }} />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout */}
        <div style={{ paddingTop: "14px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <button onClick={handleLogout} style={{
            display: "flex", alignItems: "center", gap: "10px", width: "100%",
            padding: "9px 12px", borderRadius: "9px", fontSize: "13.5px",
            color: busy ? "#475569" : "#F87171", background: "transparent",
            border: "1px solid transparent", cursor: busy ? "not-allowed" : "pointer", fontWeight: "500",
            transition: "all 0.15s ease",
          }}
            onMouseEnter={e => { if (!busy) { e.currentTarget.style.background = "rgba(239,68,68,0.09)"; e.currentTarget.style.borderColor = "rgba(239,68,68,0.2)"; } }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "transparent"; }}
          >
            <FaSignOutAlt style={{ fontSize: "12px", opacity: 0.8 }} />
            {busy ? "Logging out…" : "Logout"}
          </button>
        </div>
      </aside>

      {/* Page content with animation */}
      <main style={{ flex: 1, overflowY: "auto", minWidth: 0 }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            style={{ height: "100%" }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
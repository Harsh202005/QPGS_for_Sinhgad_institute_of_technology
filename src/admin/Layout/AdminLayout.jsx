import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { signOut, getAuth } from "firebase/auth";
import { useAuth } from "../../context/AuthContext";
import { FaHome, FaUsers, FaCheckCircle, FaClipboardList, FaBook, FaChartBar, FaFileAlt, FaCog, FaBookOpen, FaSignOutAlt } from "react-icons/fa";
import { GlobalSearchWrapper } from "../../components/GlobalSearch";

const NAV = [
  { path: "/admin",                   label: "Dashboard",         icon: <FaHome /> },
  { path: "/admin/manage-faculty",    label: "Manage Faculty",    icon: <FaUsers /> },
  { path: "/admin/approve-questions", label: "Approve Questions", icon: <FaCheckCircle /> },
  { path: "/admin/approve-papers",    label: "Approve Papers",    icon: <FaClipboardList /> },
  { path: "/admin/manage-questions",  label: "Manage Questions",  icon: <FaBook /> },
  { path: "/admin/analytics",         label: "Analytics",         icon: <FaChartBar /> },
  { path: "/admin/reports",           label: "Reports",           icon: <FaFileAlt /> },
  { path: "/admin/settings",          label: "Settings",          icon: <FaCog /> },
  { path: "/admin/subjects-management", label: "Subjects",        icon: <FaBookOpen /> },
];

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
    admin: { label: "Admin", color: "#fca5a5", bg: "rgba(239,68,68,0.15)",  border: "rgba(239,68,68,0.3)"  },
    hod:   { label: "HOD",   color: "#fde68a", bg: "rgba(245,158,11,0.15)", border: "rgba(245,158,11,0.3)" },
  };
  const badge = BADGE[me.role] || BADGE.admin;

  return (
    <div style={{ height:"100vh", display:"flex", overflow:"hidden",
      background:"linear-gradient(135deg,#060d1f 0%,#0a1628 50%,#0d1f3c 100%)",
      fontFamily:"'Segoe UI',system-ui,sans-serif", color:"#e2e8f0" }}>

      {/* Sidebar */}
      <aside style={{ width:"230px", flexShrink:0, display:"flex", flexDirection:"column",
        background:"rgba(255,255,255,0.04)", borderRight:"1px solid rgba(255,255,255,0.08)",
        backdropFilter:"blur(16px)", padding:"24px 14px", height:"100vh", boxSizing:"border-box" }}>

        {/* User info */}
        <div style={{ padding:"0 8px 20px", borderBottom:"1px solid rgba(255,255,255,0.07)", marginBottom:"20px" }}>
          <div style={{ width:"40px", height:"40px", borderRadius:"50%",
            background:"linear-gradient(135deg,#6366f1,#8b5cf6)",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:"16px", fontWeight:"700", marginBottom:"10px" }}>
            {me.name?.charAt(0)?.toUpperCase() || "A"}
          </div>
          <p style={{ margin:"0 0 4px", fontSize:"13px", fontWeight:"700", color:"#e2e8f0",
            maxWidth:"180px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
            {me.name || "Admin"}
          </p>
          <span style={{ padding:"2px 10px", borderRadius:"20px", fontSize:"10px", fontWeight:"700",
            background:badge.bg, color:badge.color, border:`1px solid ${badge.border}`, textTransform:"uppercase" }}>
            {badge.label}
          </span>
        </div>

        {/* Nav links */}
        <nav style={{ flex:1, overflowY:"auto" }}>
          <p style={{ fontSize:"10px", fontWeight:"700", color:"#334155",
            textTransform:"uppercase", letterSpacing:"0.1em", padding:"0 10px", marginBottom:"8px" }}>
            Admin Panel
          </p>
          <ul style={{ listStyle:"none", margin:0, padding:0, display:"flex", flexDirection:"column", gap:"3px" }}>
            {NAV.map(({ path, label, icon }) => {
              const active = location.pathname === path;
              return (
                <li key={path}>
                  <Link to={path} style={{
                    display:"flex", alignItems:"center", gap:"10px",
                    padding:"10px 12px", borderRadius:"10px", textDecoration:"none",
                    fontSize:"13px", fontWeight: active ? "700" : "500",
                    color: active ? "#fff" : "#94a3b8",
                    background: active ? "linear-gradient(135deg,rgba(99,102,241,0.7),rgba(139,92,246,0.5))" : "transparent",
                    border: active ? "1px solid rgba(99,102,241,0.4)" : "1px solid transparent",
                    boxShadow: active ? "0 4px 12px rgba(99,102,241,0.25)" : "none",
                    transition:"all 0.15s",
                  }}>
                    <span>{icon}</span>
                    {label}
                    {active && <span style={{ marginLeft:"auto", width:"6px", height:"6px", borderRadius:"50%", background:"#a5b4fc" }} />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout */}
        <div style={{ paddingTop:"16px", borderTop:"1px solid rgba(255,255,255,0.07)" }}>
          <button onClick={handleLogout}
            style={{ display:"flex", alignItems:"center", gap:"10px", width:"100%",
              padding:"10px 12px", borderRadius:"10px", fontSize:"13px",
              color: busy ? "#64748b" : "#f87171", background:"transparent",
              border:"1px solid transparent", cursor: busy ? "not-allowed" : "pointer", fontWeight:"500" }}>
            <FaSignOutAlt /> {busy ? "Logging out…" : "Logout"}
          </button>
        </div>
      </aside>

      {/* Page content */}
      <main style={{ flex:1, overflowY:"auto", minWidth:0, position:"relative" }}>
        {/* Global Search - Fixed position in top right */}
        <GlobalSearchWrapper />
        {children}
      </main>
    </div>
  );
}
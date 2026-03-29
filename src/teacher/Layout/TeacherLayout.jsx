import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getAuth, signOut } from "firebase/auth";
import logo from "../../assets/LOGO.png";
import {
  FaFileAlt, FaBook, FaLayerGroup,
  FaSignOutAlt, FaTachometerAlt,
  FaClipboardList, FaBookOpen, FaCopy, FaCog, FaRobot
} from "react-icons/fa";
import { GlobalSearchWrapper } from "../../components/GlobalSearch";

const navItems = [
  {
    path: "/dashboard",
    label: "Dashboard",
    icon: <FaTachometerAlt />,
    activePaths: ["/dashboard"],
  },
  {
    path: "/generate-paper",
    label: "Generate Paper",
    icon: <FaFileAlt />,
    activePaths: ["/generate-paper"],
  },
  {
    path: "/my-papers",
    label: "My Papers",
    icon: <FaBook />,
    activePaths: ["/my-papers"],
  },
  {
    path: "/manage-questions",
    label: "Question Bank",
    icon: <FaLayerGroup />,
    activePaths: ["/manage-questions", "/upload-questions", "/view-questions"],
  },
  {
    path: "/my-submissions",
    label: "My Submissions",
    icon: <FaClipboardList />,
    activePaths: ["/my-submissions"],
  },
  {
    path: "/subjects",
    label: "My Subjects",
    icon: <FaBookOpen />,
    activePaths: ["/subjects"],
  },
  {
    path: "/templates",
    label: "Templates",
    icon: <FaCopy />,
    activePaths: ["/templates"],
  },
  {
    path: "/settings",
    label: "Settings",
    icon: <FaCog />,
    activePaths: ["/settings"],
  },
  {
    path: "/syllabus-ai",
    label: "AI from Syllabus",
    icon: <FaRobot />,
    activePaths: ["/syllabus-ai"],
  },
];

export default function TeacherLayout({ children }) {
  const location  = useLocation();
  const navigate  = useNavigate();
  const [loggingOut, setLoggingOut] = React.useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await signOut(getAuth());
      navigate("/");
    } catch (err) {
      console.error("Logout failed:", err);
      setLoggingOut(false);
    }
  };

  return (
    <div style={{
      height: "100vh",
      background: "linear-gradient(135deg, #081028 0%, #0f1f4b 50%, #09163a 100%)",
      color: "#fff",
      display: "flex",
      overflow: "hidden",
      fontFamily: "'Segoe UI', system-ui, sans-serif",
    }}>

      {/* ── Sidebar ── */}
      <aside style={{
        width: "240px",
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        background: "rgba(255,255,255,0.04)",
        borderRight: "1px solid rgba(255,255,255,0.08)",
        backdropFilter: "blur(16px)",
        padding: "24px 16px",
        height: "100vh",
        boxSizing: "border-box",
        overflowY: "auto",
      }}>

        {/* Logo */}
        <div style={{ padding: "0 8px 20px", borderBottom: "1px solid rgba(255,255,255,0.07)", flexShrink: 0 }}>
          <img src={logo} alt="QPGS" style={{
            height: "34px",
            objectFit: "contain",
            display: "block",
            filter: "brightness(1.1)",
          }} />
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, paddingTop: "20px" }}>
          <p style={{ fontSize: "10px", fontWeight: "700", color: "#334155", textTransform: "uppercase", letterSpacing: "0.1em", padding: "0 10px", marginBottom: "8px" }}>
            Navigation
          </p>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "4px" }}>
            {navItems.map(({ path, label, icon, activePaths }) => {
              const active = activePaths.some(p => location.pathname === p);
              return (
                <li key={path}>
                  <Link
                    to={path}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "10px 12px",
                      borderRadius: "10px",
                      textDecoration: "none",
                      fontSize: "14px",
                      fontWeight: active ? "700" : "500",
                      color: active ? "#fff" : "#94a3b8",
                      background: active
                        ? "linear-gradient(135deg, rgba(99,102,241,0.7), rgba(139,92,246,0.5))"
                        : "transparent",
                      border: active ? "1px solid rgba(99,102,241,0.4)" : "1px solid transparent",
                      boxShadow: active ? "0 4px 12px rgba(99,102,241,0.25)" : "none",
                      transition: "all 0.15s",
                    }}
                    onMouseEnter={e => {
                      if (!active) {
                        e.currentTarget.style.background = "rgba(255,255,255,0.07)";
                        e.currentTarget.style.color = "#e2e8f0";
                      }
                    }}
                    onMouseLeave={e => {
                      if (!active) {
                        e.currentTarget.style.background = "transparent";
                        e.currentTarget.style.color = "#94a3b8";
                      }
                    }}
                  >
                    <span style={{ fontSize: "14px", opacity: active ? 1 : 0.7 }}>{icon}</span>
                    {label}
                    {active && (
                      <span style={{ marginLeft: "auto", width: "6px", height: "6px", borderRadius: "50%", background: "#a5b4fc" }} />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout */}
        <div style={{ paddingTop: "16px", borderTop: "1px solid rgba(255,255,255,0.07)", flexShrink: 0 }}>
          <button
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              width: "100%",
              padding: "10px 12px",
              borderRadius: "10px",
              fontSize: "14px",
              color: loggingOut ? "#64748b" : "#f87171",
              background: "transparent",
              border: "1px solid transparent",
              cursor: loggingOut ? "not-allowed" : "pointer",
              transition: "all 0.15s",
              fontWeight: "500",
            }}
            onMouseEnter={e => { if (!loggingOut) e.currentTarget.style.background = "rgba(239,68,68,0.1)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
          >
            <FaSignOutAlt style={{ fontSize: "13px" }} />
            {loggingOut ? "Logging out…" : "Logout"}
          </button>
        </div>

      </aside>

      {/* ── Page Content ── */}
      <main style={{ flex: 1, overflowY: "auto", minWidth: 0, position: "relative" }}>
        {/* Global Search - Fixed position in top right */}
        <GlobalSearchWrapper />
        {children}
      </main>

    </div>
  );
}
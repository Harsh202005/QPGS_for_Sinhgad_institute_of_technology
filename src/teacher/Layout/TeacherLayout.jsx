import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getAuth, signOut } from "firebase/auth";
import logo from "../../assets/LOGO.png";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaFileAlt, FaBook, FaLayerGroup,
  FaSignOutAlt, FaTachometerAlt,
  FaClipboardList, FaBookOpen, FaCopy, FaCog, FaBrain,
} from "react-icons/fa";

const navItems = [
  { path: "/dashboard",        label: "Dashboard",      icon: <FaTachometerAlt />, activePaths: ["/dashboard"] },
  { path: "/generate-paper",   label: "Generate Paper", icon: <FaFileAlt />,       activePaths: ["/generate-paper"] },
  { path: "/my-papers",        label: "My Papers",      icon: <FaBook />,          activePaths: ["/my-papers"] },
  { path: "/manage-questions", label: "Question Bank",  icon: <FaLayerGroup />,    activePaths: ["/manage-questions", "/upload-questions", "/view-questions"] },
  { path: "/my-submissions",   label: "My Submissions", icon: <FaClipboardList />, activePaths: ["/my-submissions"] },
  { path: "/subjects",         label: "My Subjects",    icon: <FaBookOpen />,      activePaths: ["/subjects"] },
  { path: "/templates",        label: "Templates",      icon: <FaCopy />,          activePaths: ["/templates"] },
  { path: "/syllabus-ai",     label: "AI from Syllabus",icon: <FaBrain />,         activePaths: ["/syllabus-ai"] },
  { path: "/settings",         label: "Settings",       icon: <FaCog />,           activePaths: ["/settings"] },
];

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.4, 0, 0.2, 1] } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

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
      background: "linear-gradient(160deg, #030711 0%, #0a1628 35%, #0f172a 65%, #0a1628 100%)",
      color: "#F1F5F9",
      display: "flex",
      overflow: "hidden",
      fontFamily: "'Inter','Segoe UI',system-ui,-apple-system,sans-serif",
    }}>

      {/* ── Sidebar ── */}
      <aside style={{
        width: "248px",
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        background: "rgba(255,255,255,0.035)",
        borderRight: "1px solid rgba(255,255,255,0.07)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        padding: "20px 12px",
        height: "100vh",
        boxSizing: "border-box",
        overflowY: "auto",
      }}>

        {/* Logo */}
        <div style={{ padding: "4px 8px 24px", borderBottom: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
          <Link to="/">
            <img src={logo} alt="QPGS" style={{ height: "34px", objectFit: "contain" }} />
          </Link>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, paddingTop: "16px" }}>
          <p style={{
            fontSize: "10px", fontWeight: "700", color: "#334155",
            textTransform: "uppercase", letterSpacing: "0.12em",
            padding: "0 10px", marginBottom: "6px",
          }}>
            Navigation
          </p>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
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
                      padding: "9px 12px",
                      borderRadius: "9px",
                      textDecoration: "none",
                      fontSize: "13.5px",
                      fontWeight: active ? "600" : "450",
                      color: active ? "#fff" : "#64748B",
                      background: active
                        ? "linear-gradient(135deg, rgba(79,70,229,0.65), rgba(109,40,217,0.45))"
                        : "transparent",
                      border: active ? "1px solid rgba(79,70,229,0.35)" : "1px solid transparent",
                      boxShadow: active ? "0 2px 12px rgba(79,70,229,0.2)" : "none",
                      transition: "all 0.15s ease",
                    }}
                    onMouseEnter={e => {
                      if (!active) {
                        e.currentTarget.style.background = "rgba(255,255,255,0.055)";
                        e.currentTarget.style.color = "#CBD5E1";
                      }
                    }}
                    onMouseLeave={e => {
                      if (!active) {
                        e.currentTarget.style.background = "transparent";
                        e.currentTarget.style.color = "#64748B";
                      }
                    }}
                  >
                    <span style={{ fontSize: "13px", opacity: active ? 1 : 0.65, flexShrink: 0 }}>{icon}</span>
                    <span style={{ flex: 1 }}>{label}</span>
                    {active && (
                      <span style={{
                        width: "5px", height: "5px", borderRadius: "50%",
                        background: "#818CF8", flexShrink: 0,
                      }} />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout */}
        <div style={{ paddingTop: "14px", borderTop: "1px solid rgba(255,255,255,0.06)", flexShrink: 0 }}>
          <button
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              width: "100%",
              padding: "9px 12px",
              borderRadius: "9px",
              fontSize: "13.5px",
              color: loggingOut ? "#475569" : "#F87171",
              background: "transparent",
              border: "1px solid transparent",
              cursor: loggingOut ? "not-allowed" : "pointer",
              fontWeight: "500",
              transition: "all 0.15s ease",
            }}
            onMouseEnter={e => { if (!loggingOut) { e.currentTarget.style.background = "rgba(239,68,68,0.09)"; e.currentTarget.style.borderColor = "rgba(239,68,68,0.2)"; } }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "transparent"; }}
          >
            <FaSignOutAlt style={{ fontSize: "13px", opacity: 0.8 }} />
            {loggingOut ? "Logging out…" : "Logout"}
          </button>
        </div>

      </aside>

      {/* ── Page Content with animation ── */}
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
import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebase/config";
import { useAuth } from "../../context/AuthContext";
import logo from "../../assets/LOGO.png";
import { motion } from "framer-motion";

// ── Animation variants ──────────────────────────────────────────────────
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
const itemVariants = {
  hidden:   { opacity: 0, y: 16 },
  visible:  { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.4, 0, 0.2, 1] } },
};

export default function Login() {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loginAs,  setLoginAs]  = useState("staff");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const [showPass, setShowPass] = useState(false);

  const navigate  = useNavigate();
  const location  = useLocation();
  const justRegistered = location.state?.registered;

  const authCtx = useAuth();
  useEffect(() => {
    if (authCtx.loading || !authCtx.uid) return;
    const isAdmin = authCtx.role === "admin" || authCtx.role === "hod";
    navigate(isAdmin ? "/admin" : "/dashboard", { replace: true });
  }, [authCtx.loading, authCtx.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const snap = await getDoc(doc(db, "users", cred.user.uid));

      if (!snap.exists()) {
        setError("User record not found. Please contact admin.");
        setLoading(false); return;
      }

      const data = snap.data();

      if (data.isActive === false) {
        setError("Your account has been deactivated. Please contact your admin.");
        setLoading(false); return;
      }

      const { role } = data;

      const roleMatch = loginAs === "staff"
        ? role === "staff"
        : role === "admin" || role === "hod";

      if (!roleMatch) {
        const roleLabel = role === "staff" ? "Staff" : "Admin";
        setError(`This account is registered as "${roleLabel}". Please select the correct tab.`);
        setLoading(false); return;
      }

      const isAdmin = role === "admin" || role === "hod";
      navigate(isAdmin ? "/admin" : "/dashboard", { replace: true });

    } catch (err) {
      const msgs = {
        "auth/user-not-found":     "No account found with this email.",
        "auth/wrong-password":     "Incorrect password. Please try again.",
        "auth/invalid-email":      "Please enter a valid email address.",
        "auth/invalid-credential": "Invalid email or password.",
        "auth/too-many-requests":  "Too many attempts. Please wait and try again.",
      };
      setError(msgs[err.code] || "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #030711 0%, #0a1628 40%, #0f172a 70%, #0a1628 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: "'Inter','Segoe UI',system-ui,-apple-system,sans-serif",
      padding: "24px", position: "relative", overflow: "hidden",
    }}>

      {/* Background glows */}
      <div style={{ position: "fixed", top: "-140px", left: "-140px", width: "560px", height: "560px", background: "radial-gradient(circle, rgba(79,70,229,0.12) 0%, transparent 65%)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: "-100px", right: "-100px", width: "480px", height: "480px", background: "radial-gradient(circle, rgba(124,58,237,0.10) 0%, transparent 65%)", pointerEvents: "none" }} />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        style={{ width: "100%", maxWidth: "420px", position: "relative", zIndex: 1 }}
      >

        {/* Logo */}
        <motion.div variants={itemVariants} style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "28px" }}>
          <Link to="/" style={{ display: "flex", justifyContent: "center" }}>
            <img src={logo} alt="QPGS" style={{ height: "60px", objectFit: "contain", cursor: "pointer" }} />
          </Link>
          <p style={{ color: "#334155", fontSize: "12.5px", margin: "10px 0 0", letterSpacing: "0.02em" }}>
            Sinhgad Institute of Technology, Lonavala
          </p>
        </motion.div>

        {/* Card */}
        <motion.div variants={itemVariants} style={{
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.09)",
          borderRadius: "20px", padding: "36px",
          backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
          boxShadow: "0 8px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.04)",
        }}>

          <h2 style={{ margin: "0 0 4px", fontSize: "22px", fontWeight: "800", color: "#F1F5F9", letterSpacing: "-0.02em" }}>
            Welcome back
          </h2>
          <p style={{ margin: "0 0 20px", color: "#475569", fontSize: "13px", lineHeight: 1.5 }}>
            Sign in to your QPGS account
          </p>

          {justRegistered && (
            <div style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", borderRadius: "10px", padding: "10px 14px", fontSize: "13px", color: "#6EE7B7", marginBottom: "18px", lineHeight: 1.5 }}>
              ✅ Account created! Your admin will assign your subjects before you can get started.
            </div>
          )}

          {/* Role Tabs */}
          <div style={{ display: "flex", background: "rgba(255,255,255,0.04)", borderRadius: "11px", padding: "4px", marginBottom: "22px", border: "1px solid rgba(255,255,255,0.07)" }}>
            {[
              { key: "staff", label: "👨‍🏫  Staff"      },
              { key: "admin", label: "🔐  Admin / HOD" },
            ].map(({ key, label }) => (
              <button key={key} onClick={() => { setLoginAs(key); setError(""); }}
                style={{
                  flex: 1, padding: "9px", borderRadius: "8px", border: "none",
                  cursor: "pointer", fontSize: "13px", fontWeight: "600",
                  transition: "all 0.2s ease",
                  background: loginAs === key ? "linear-gradient(135deg,#4F46E5,#7C3AED)" : "transparent",
                  color:      loginAs === key ? "#fff" : "#64748B",
                  boxShadow:  loginAs === key ? "0 3px 12px rgba(79,70,229,0.35)" : "none",
                  fontFamily: "inherit",
                }}>
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>

            <div>
              <label style={{ fontSize: "11px", fontWeight: "700", color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", display: "block", marginBottom: "7px" }}>
                Email Address
              </label>
              <input type="email" placeholder="you@example.com" value={email}
                onChange={e => { setEmail(e.target.value); setError(""); }}
                style={{ width: "100%", padding: "11px 14px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", color: "#F1F5F9", fontSize: "14px", outline: "none", boxSizing: "border-box", fontFamily: "inherit", transition: "border-color 0.2s" }}
                onFocus={e => { e.target.style.borderColor = "rgba(79,70,229,0.6)"; e.target.style.boxShadow = "0 0 0 3px rgba(79,70,229,0.12)"; }}
                onBlur={e  => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; e.target.style.boxShadow = "none"; }}
              />
            </div>

            <div>
              <label style={{ fontSize: "11px", fontWeight: "700", color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em", display: "block", marginBottom: "7px" }}>
                Password
              </label>
              <div style={{ position: "relative" }}>
                <input type={showPass ? "text" : "password"} placeholder="••••••••" value={password}
                  onChange={e => { setPassword(e.target.value); setError(""); }}
                  style={{ width: "100%", padding: "11px 44px 11px 14px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", color: "#F1F5F9", fontSize: "14px", outline: "none", boxSizing: "border-box", fontFamily: "inherit", transition: "border-color 0.2s" }}
                  onFocus={e => { e.target.style.borderColor = "rgba(79,70,229,0.6)"; e.target.style.boxShadow = "0 0 0 3px rgba(79,70,229,0.12)"; }}
                  onBlur={e  => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; e.target.style.boxShadow = "none"; }}
                />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#475569", fontSize: "16px", lineHeight: 1, padding: 0 }}>
                  {showPass ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "9px", padding: "10px 14px", fontSize: "13px", color: "#FCA5A5", lineHeight: 1.5 }}>
                ⚠️ {error}
              </motion.div>
            )}

            <motion.button
              type="submit" disabled={loading}
              whileHover={!loading ? { y: -1, boxShadow: "0 6px 28px rgba(79,70,229,0.45)" } : {}}
              whileTap={!loading ? { scale: 0.98 } : {}}
              style={{
                padding: "13px", fontFamily: "inherit",
                background: loading ? "rgba(79,70,229,0.35)" : "linear-gradient(135deg,#4F46E5,#7C3AED)",
                border: "none", borderRadius: "10px", color: "#fff", fontSize: "14px",
                fontWeight: "700", cursor: loading ? "not-allowed" : "pointer",
                boxShadow: loading ? "none" : "0 4px 20px rgba(79,70,229,0.4)",
                transition: "background 0.2s", marginTop: "4px",
              }}>
              {loading ? "Signing in…" : `Sign in as ${loginAs === "staff" ? "Staff" : "Admin"} →`}
            </motion.button>

          </form>

          <p style={{ textAlign: "center", margin: "22px 0 0", fontSize: "13px", color: "#475569", lineHeight: 1.5 }}>
            Don't have an account?{" "}
            <Link to="/register" style={{ color: "#818CF8", fontWeight: "600", textDecoration: "none" }}>Create one →</Link>
          </p>

        </motion.div>

        <p style={{ textAlign: "center", marginTop: "20px", fontSize: "11px", color: "#1E293B", letterSpacing: "0.02em" }}>
          © {new Date().getFullYear()} QPGS · Sinhgad Technical Education Society
        </p>
      </motion.div>

      <style>{`
        input::placeholder { color: #334155; }
        input:-webkit-autofill { -webkit-box-shadow: 0 0 0 30px #0d1b4b inset !important; -webkit-text-fill-color: #F1F5F9 !important; }
      `}</style>
    </div>
  );
}
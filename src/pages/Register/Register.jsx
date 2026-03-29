import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase/config";
import { useAuth } from "../../context/AuthContext";
import logo from "../../assets/LOGO.png";
import { motion, AnimatePresence } from "framer-motion";

const DEPARTMENTS = [
  "Information Technology",
  "Computer Engineering",
  "Electronics & Telecommunication",
  "Mechanical Engineering",
  "Civil Engineering",
];

const REGISTRATION_ROLE = "staff";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
};
const itemVariants = {
  hidden:  { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.4, 0, 0.2, 1] } },
};
const slideIn = {
  hidden:  { opacity: 0, x: 20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } },
  exit:    { opacity: 0, x: -20, transition: { duration: 0.2 } },
};

const inputStyle = {
  width: "100%", padding: "11px 14px",
  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "10px", color: "#F1F5F9", fontSize: "14px", outline: "none",
  boxSizing: "border-box", fontFamily: "inherit", transition: "border-color 0.2s, box-shadow 0.2s",
};
const labelStyle = {
  fontSize: "11px", fontWeight: "700", color: "#475569",
  textTransform: "uppercase", letterSpacing: "0.08em", display: "block", marginBottom: "7px",
};
const focusIn  = e => { e.target.style.borderColor = "rgba(79,70,229,0.6)"; e.target.style.boxShadow = "0 0 0 3px rgba(79,70,229,0.12)"; };
const focusOut = e => { e.target.style.borderColor = "rgba(255,255,255,0.1)"; e.target.style.boxShadow = "none"; };

export default function Register() {
  const [step,       setStep]       = useState(1);
  const [name,       setName]       = useState("");
  const [mobile,     setMobile]     = useState("");
  const [department, setDepartment] = useState("");
  const [email,      setEmail]      = useState("");
  const [password,   setPassword]   = useState("");
  const [confirm,    setConfirm]    = useState("");
  const [showPass,   setShowPass]   = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState("");

  const navigate = useNavigate();
  const authCtx  = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (authCtx.loading || !authCtx.uid) return;
    const isAdmin = authCtx.role === "admin" || authCtx.role === "hod";
    navigate(isAdmin ? "/admin" : "/dashboard", { replace: true });
  }, [authCtx.loading, authCtx.uid, authCtx.role, navigate]);

  const validateStep1 = () => {
    if (!name.trim())             { setError("Full name is required.");                return false; }
    if (!/^\d{10}$/.test(mobile)) { setError("Enter a valid 10-digit mobile number."); return false; }
    if (!department)              { setError("Please select a department.");           return false; }
    setError(""); return true;
  };

  const validateStep2 = () => {
    if (!/\S+@\S+\.\S+/.test(email)) { setError("Enter a valid email address.");            return false; }
    if (password.length < 6)         { setError("Password must be at least 6 characters."); return false; }
    if (password !== confirm)        { setError("Passwords do not match.");                 return false; }
    setError(""); return true;
  };

  const handleNext = () => { if (validateStep1()) setStep(2); };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!validateStep2()) return;
    setLoading(true);
    let cred = null;
    try {
      cred = await createUserWithEmailAndPassword(auth, email, password);

      try {
        await setDoc(doc(db, "users", cred.user.uid), {
          name:              name.trim(),
          mobile:            mobile.trim(),
          email:             email.trim().toLowerCase(),
          department,
          role:              REGISTRATION_ROLE,
          assignedSubjects:  [],
          assignedSemesters: [],
          isActive:          true,
          createdAt:         serverTimestamp(),
        });
      } catch (firestoreErr) {
        await cred.user.delete();
        throw new Error("Failed to save your profile. Please check your connection and try again.");
      }

      navigate("/login", { state: { registered: true } });
    } catch (err) {
      const msgs = {
        "auth/email-already-in-use": "An account with this email already exists.",
        "auth/invalid-email":        "Please enter a valid email address.",
        "auth/weak-password":        "Password should be at least 6 characters.",
      };
      setError(msgs[err.code] || err.message);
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

      <div style={{ position: "fixed", top: "-100px", right: "-100px", width: "500px", height: "500px", background: "radial-gradient(circle, rgba(124,58,237,0.11) 0%, transparent 65%)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: "-80px", left: "-80px", width: "400px", height: "400px", background: "radial-gradient(circle, rgba(79,70,229,0.09) 0%, transparent 65%)", pointerEvents: "none" }} />

      <motion.div
        variants={containerVariants} initial="hidden" animate="visible"
        style={{ width: "100%", maxWidth: "450px", position: "relative", zIndex: 1 }}
      >

        <motion.div variants={itemVariants} style={{ textAlign: "center", marginBottom: "26px" }}>
          <Link to="/"><img src={logo} alt="QPGS" style={{ height: "40px", objectFit: "contain", cursor: "pointer" }} /></Link>
          <p style={{ color: "#334155", fontSize: "12.5px", margin: "8px 0 0", letterSpacing: "0.02em" }}>Sinhgad Institute of Technology</p>
        </motion.div>

        <motion.div variants={itemVariants} style={{
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.09)",
          borderRadius: "20px", padding: "36px",
          backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
          boxShadow: "0 8px 40px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.04)",
        }}>

          {/* Step header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "22px" }}>
            <div>
              <h2 style={{ margin: "0 0 4px", fontSize: "22px", fontWeight: "800", color: "#F1F5F9", letterSpacing: "-0.02em" }}>Create Account</h2>
              <p style={{ margin: 0, color: "#475569", fontSize: "12.5px", lineHeight: 1.5 }}>
                Step {step} of 2 — {step === 1 ? "Personal Info" : "Account Setup"}
              </p>
            </div>
            {/* Progress dots */}
            <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
              {[1, 2].map(s => (
                <motion.div key={s}
                  animate={{ width: s === step ? "22px" : "8px", background: s <= step ? "#4F46E5" : "rgba(255,255,255,0.08)" }}
                  transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                  style={{ height: "8px", borderRadius: "4px" }} />
              ))}
            </div>
          </div>

          {/* Staff-only notice */}
          <div style={{ background: "rgba(79,70,229,0.09)", border: "1px solid rgba(79,70,229,0.22)", borderRadius: "9px", padding: "9px 14px", fontSize: "12px", color: "#818CF8", marginBottom: "18px", lineHeight: 1.5 }}>
            👨‍🏫 Staff accounts only. Admin access is provisioned separately by your institution.
          </div>

          {/* Step forms */}
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div key="step1" variants={slideIn} initial="hidden" animate="visible" exit="exit" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div>
                  <label style={labelStyle}>Full Name</label>
                  <input type="text" placeholder="e.g. Dr. Rahul Sharma" value={name}
                    onChange={e => { setName(e.target.value); setError(""); }}
                    style={inputStyle} onFocus={focusIn} onBlur={focusOut} />
                </div>
                <div>
                  <label style={labelStyle}>Mobile Number</label>
                  <input type="tel" placeholder="10-digit mobile" value={mobile}
                    onChange={e => { setMobile(e.target.value.replace(/\D/g,"")); setError(""); }}
                    style={inputStyle} onFocus={focusIn} onBlur={focusOut} maxLength={10} />
                </div>
                <div>
                  <label style={labelStyle}>Department</label>
                  <select value={department}
                    onChange={e => { setDepartment(e.target.value); setError(""); }}
                    style={{ ...inputStyle, appearance: "none", WebkitAppearance: "none" }}
                    onFocus={focusIn} onBlur={focusOut}>
                    <option value="">Select Department</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                {error && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "9px", padding: "10px 14px", fontSize: "13px", color: "#FCA5A5", lineHeight: 1.5 }}>
                    ⚠️ {error}
                  </motion.div>
                )}
                <motion.button type="button" onClick={handleNext}
                  whileHover={{ y: -1, boxShadow: "0 6px 28px rgba(79,70,229,0.45)" }} whileTap={{ scale: 0.98 }}
                  style={{ padding: "13px", background: "linear-gradient(135deg,#4F46E5,#7C3AED)", border: "none", borderRadius: "10px", color: "#fff", fontSize: "14px", fontWeight: "700", cursor: "pointer", boxShadow: "0 4px 20px rgba(79,70,229,0.4)", marginTop: "4px", fontFamily: "inherit" }}>
                  Continue →
                </motion.button>
              </motion.div>
            ) : (
              <motion.form key="step2" variants={slideIn} initial="hidden" animate="visible" exit="exit"
                onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div>
                  <label style={labelStyle}>Email Address</label>
                  <input type="email" placeholder="you@example.com" value={email}
                    onChange={e => { setEmail(e.target.value); setError(""); }}
                    style={inputStyle} onFocus={focusIn} onBlur={focusOut} />
                </div>
                <div>
                  <label style={labelStyle}>Password</label>
                  <div style={{ position: "relative" }}>
                    <input type={showPass ? "text" : "password"} placeholder="Min. 6 characters" value={password}
                      onChange={e => { setPassword(e.target.value); setError(""); }}
                      style={{ ...inputStyle, paddingRight: "44px" }} onFocus={focusIn} onBlur={focusOut} />
                    <button type="button" onClick={() => setShowPass(p => !p)}
                      style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#475569", fontSize: "16px", lineHeight: 1, padding: 0 }}>
                      {showPass ? "🙈" : "👁"}
                    </button>
                  </div>
                  {password && (
                    <div style={{ display: "flex", gap: "4px", marginTop: "8px", alignItems: "center" }}>
                      {[6, 8, 10].map((thresh, i) => (
                        <motion.div key={i}
                          animate={{ background: password.length >= thresh ? ["#f59e0b","#4F46E5","#10b981"][i] : "rgba(255,255,255,0.08)" }}
                          transition={{ duration: 0.3 }}
                          style={{ flex: 1, height: "3px", borderRadius: "2px" }} />
                      ))}
                      <span style={{ fontSize: "11px", color: "#475569", marginLeft: "6px" }}>
                        {password.length < 6 ? "Weak" : password.length < 8 ? "Fair" : password.length < 10 ? "Good" : "Strong"}
                      </span>
                    </div>
                  )}
                </div>
                <div>
                  <label style={labelStyle}>Confirm Password</label>
                  <input type="password" placeholder="Re-enter password" value={confirm}
                    onChange={e => { setConfirm(e.target.value); setError(""); }}
                    style={{ ...inputStyle, borderColor: confirm && confirm !== password ? "rgba(239,68,68,0.5)" : confirm && confirm === password ? "rgba(16,185,129,0.5)" : "rgba(255,255,255,0.1)" }}
                    onFocus={focusIn} onBlur={focusOut} />
                </div>
                {error && (
                  <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                    style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "9px", padding: "10px 14px", fontSize: "13px", color: "#FCA5A5", lineHeight: 1.5 }}>
                    ⚠️ {error}
                  </motion.div>
                )}
                <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
                  <button type="button" onClick={() => { setStep(1); setError(""); }}
                    style={{ flex: 1, padding: "13px", background: "rgba(255,255,255,0.055)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", color: "#94A3B8", fontSize: "14px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" }}
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.09)"; e.currentTarget.style.color = "#CBD5E1"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.055)"; e.currentTarget.style.color = "#94A3B8"; }}>
                    ← Back
                  </button>
                  <motion.button type="submit" disabled={loading}
                    whileHover={!loading ? { y: -1, boxShadow: "0 6px 28px rgba(79,70,229,0.45)" } : {}} whileTap={!loading ? { scale: 0.98 } : {}}
                    style={{ flex: 2, padding: "13px", background: loading ? "rgba(79,70,229,0.35)" : "linear-gradient(135deg,#4F46E5,#7C3AED)", border: "none", borderRadius: "10px", color: "#fff", fontSize: "14px", fontWeight: "700", cursor: loading ? "not-allowed" : "pointer", boxShadow: loading ? "none" : "0 4px 20px rgba(79,70,229,0.4)", fontFamily: "inherit" }}>
                    {loading ? "Creating account…" : "Create Account →"}
                  </motion.button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          <p style={{ textAlign: "center", margin: "22px 0 0", fontSize: "13px", color: "#475569", lineHeight: 1.5 }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "#818CF8", fontWeight: "600" }}>Sign in →</Link>
          </p>
        </motion.div>

        <p style={{ textAlign: "center", marginTop: "18px", fontSize: "11px", color: "#1E293B", letterSpacing: "0.02em" }}>
          © {new Date().getFullYear()} QPGS · Sinhgad Technical Education Society
        </p>
      </motion.div>

      <style>{`
        select option { background: #0a1628; color: #F1F5F9; }
        input::placeholder { color: #334155; }
        input:-webkit-autofill { -webkit-box-shadow: 0 0 0 30px #0d1b4b inset !important; -webkit-text-fill-color: #F1F5F9 !important; }
      `}</style>
    </div>
  );
}
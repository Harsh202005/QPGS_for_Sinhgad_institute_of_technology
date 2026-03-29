import { motion } from "framer-motion";
import BadgePill from "./BadgePill";
import StatsCounter from "./StatsCounter";
import IllustrationPanel from "./IllustrationPanel";

/**
 * HeroSection — Two-column hero for the QPGS landing page.
 *
 * Props:
 *   authUser      — from Firebase auth (null = loading, false = logged out, object = logged in)
 *   isPrivileged  — boolean (admin/HOD)
 *   stats         — { questions, papers, departments } loaded from Firestore
 *   navigate      — react-router navigate fn
 *   Link          — react-router Link component (passed in to avoid re-importing)
 */
export default function HeroSection({ authUser, isPrivileged, stats, navigate, Link }) {
  /* ── Word-by-word stagger for H1 ── */
  const h1Words1 = ["Generate", "Exam", "Papers"];

  const wordVariants = {
    hidden:  { opacity: 0, y: 22 },
    visible: (i) => ({
      opacity: 1, y: 0,
      transition: { duration: 0.45, delay: 0.2 + i * 0.1, ease: [0.4, 0, 0.2, 1] },
    }),
  };

  return (
    <section style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      maxWidth: "1200px",
      margin: "0 auto",
      padding: "72px 48px 100px",
      gap: "64px",
      minHeight: "88vh",
    }}>

      {/* ── LEFT COLUMN ── */}
      <div style={{ flex: "0 0 48%", maxWidth: "540px" }}>

        {/* 1. Badge — fade + slide down */}
        <BadgePill />

        {/* 2. H1 — word-by-word stagger */}
        <h1 style={{
          fontSize: "clamp(42px, 5.2vw, 64px)",
          fontWeight: "800",
          lineHeight: 1.08,
          margin: "0 0 24px",
          letterSpacing: "-0.04em",
          color: "#f8fafc",
          fontFamily: "'Inter','Segoe UI',system-ui,-apple-system,sans-serif",
        }}>
          <span style={{ display: "flex", flexWrap: "wrap", gap: "0.25em", marginBottom: "4px" }}>
            {h1Words1.map((word, i) => (
              <motion.span
                key={word}
                custom={i}
                variants={wordVariants}
                initial="hidden"
                animate="visible"
                style={{ display: "inline-block" }}
              >
                {word}
              </motion.span>
            ))}
          </span>

          {/* "Effortlessly" — gradient shimmer */}
          <motion.span
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.55, ease: [0.4, 0, 0.2, 1] }}
            style={{
              display: "inline-block",
              backgroundImage: "linear-gradient(270deg, #c084fc, #818cf8, #a855f7, #c084fc)",
              backgroundSize: "200% auto",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              animation: "heroShimmer 3.5s linear infinite",
            }}
          >
            Effortlessly
          </motion.span>
        </h1>

        {/* 3. Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5, ease: [0.4, 0, 0.2, 1] }}
          style={{
            fontSize: "16px",
            color: "#94a3b8",
            lineHeight: 1.8,
            margin: "0 0 36px",
            maxWidth: "420px",
            fontFamily: "'Inter','Segoe UI',system-ui,-apple-system,sans-serif",
          }}
        >
          Create, customize, and export exam-ready question papers in seconds
          &mdash; powered by an intelligent question bank with difficulty
          balancing and instant PDF export.
        </motion.p>

        {/* 4. CTA Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.7, ease: [0.4, 0, 0.2, 1] }}
          style={{ marginBottom: "36px" }}
        >
          {authUser ? (
            <motion.button
              onClick={() => navigate(isPrivileged ? "/admin" : "/dashboard")}
              whileHover={{
                scale: 1.05,
                boxShadow: "0 12px 40px rgba(124,58,237,0.55)",
              }}
              whileTap={{ scale: 0.97 }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "16px 32px",
                background: "linear-gradient(135deg, #7c3aed, #a855f7)",
                border: "none",
                borderRadius: "12px",
                color: "#fff",
                fontSize: "16px",
                fontWeight: "700",
                cursor: "pointer",
                boxShadow: "0 6px 28px rgba(124,58,237,0.45)",
                fontFamily: "'Inter','Segoe UI',system-ui,-apple-system,sans-serif",
                letterSpacing: "0.01em",
                transition: "background 0.2s",
              }}
            >
              Go to Dashboard →
            </motion.button>
          ) : (
            <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <motion.div whileHover={{ scale: 1.05, boxShadow: "0 12px 40px rgba(124,58,237,0.55)" }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/login"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "16px 32px",
                    background: "linear-gradient(135deg, #7c3aed, #a855f7)",
                    border: "none",
                    borderRadius: "12px",
                    color: "#fff",
                    fontSize: "16px",
                    fontWeight: "700",
                    textDecoration: "none",
                    boxShadow: "0 6px 28px rgba(124,58,237,0.45)",
                    fontFamily: "'Inter','Segoe UI',system-ui,-apple-system,sans-serif",
                    letterSpacing: "0.01em",
                  }}
                >
                  Get Started →
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.03, borderColor: "rgba(255,255,255,0.25)" }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/register"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    padding: "16px 28px",
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "12px",
                    color: "#cbd5e1",
                    fontSize: "16px",
                    fontWeight: "600",
                    textDecoration: "none",
                    fontFamily: "'Inter','Segoe UI',system-ui,-apple-system,sans-serif",
                  }}
                >
                  Create Account
                </Link>
              </motion.div>
            </div>
          )}
        </motion.div>

        {/* 5. Stats counter — viewport-triggered count-up */}
        <StatsCounter stats={stats} />

      </div>

      {/* ── RIGHT COLUMN ── */}
      <IllustrationPanel />

      {/* Gradient shimmer keyframe */}
      <style>{`
        @keyframes heroShimmer {
          0%   { background-position: 200% center; }
          100% { background-position: -200% center; }
        }
      `}</style>
    </section>
  );
}

import { motion } from "framer-motion";

export default function BadgePill() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1], delay: 0 }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "9px",
        background: "rgba(124,58,237,0.08)",
        border: "1px solid rgba(124,58,237,0.28)",
        borderRadius: "100px",
        padding: "6px 16px 6px 10px",
        marginBottom: "28px",
        backdropFilter: "blur(8px)",
      }}
    >
      {/* Glowing pulsing dot */}
      <span style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{
          width: "8px", height: "8px", borderRadius: "50%",
          background: "#a855f7",
          display: "block",
          boxShadow: "0 0 0 0 rgba(168,85,247,0.7)",
          animation: "badgePulse 2.2s ease-in-out infinite",
        }} />
      </span>
      <span style={{
        fontSize: "11px",
        fontWeight: "700",
        letterSpacing: "0.1em",
        color: "#c4b5fd",
        textTransform: "uppercase",
        fontFamily: "'Inter','Segoe UI',system-ui,sans-serif",
      }}>
        Smart Exam Paper Platform
      </span>

      <style>{`
        @keyframes badgePulse {
          0%   { box-shadow: 0 0 0 0 rgba(168,85,247,0.7); }
          60%  { box-shadow: 0 0 0 7px rgba(168,85,247,0); }
          100% { box-shadow: 0 0 0 0 rgba(168,85,247,0); }
        }
      `}</style>
    </motion.div>
  );
}

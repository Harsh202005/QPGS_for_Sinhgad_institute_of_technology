import { Link } from "react-router-dom";
import { useRef, useEffect } from "react";
import logo from "../../assets/LOGO.png";
import { motion } from "framer-motion";

export default function About() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.3, dx: (Math.random() - 0.5) * 0.3,
      dy: (Math.random() - 0.5) * 0.3, o: Math.random() * 0.5 + 0.1,
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(148,163,255,${p.o})`; ctx.fill();
        p.x += p.dx; p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  const team = [
    {
      name: "Harsh Murkewar",
      role: "Lead Developer & Creator of QPGS",
      avatar: "👨‍💻",
      badge: "Creator",
      dept: "Information Technology",
      institution: "Sinhgad Institute of Technology, Lonavala",
      desc: "Designed and built QPGS from the ground up — from Firebase architecture and role-based access to PDF generation and the full UI. Passionate about building tools that reduce manual work for educators.",
      skills: ["React", "Firebase", "Node.js", "UI/UX", "PDF Generation"],
      contact: {
        email: "harshmurkewar20@gmail.com",
        phone: "+91 83298 08472",
      },
    },
    {
      name: "Sanket Bhapkar",
      role: "Frontend Developer & UI Designer",
      avatar: "🎨",
      badge: "Frontend",
      dept: "Information Technology",
      institution: "Sinhgad Institute of Technology, Lonavala",
      desc: "Contributed to the visual design and frontend architecture of QPGS. Focused on creating intuitive, responsive interfaces that make the platform easy to use for both staff and administrators.",
      skills: ["React", "CSS", "UI Design", "Responsive Layout", "Figma"],
      contact: null,
    },
    {
      name: "Balaji Uplenchwar",
      role: "Backend Developer & Database Engineer",
      avatar: "🛠️",
      badge: "Backend",
      dept: "Information Technology",
      institution: "Sinhgad Institute of Technology, Lonavala",
      desc: "Worked on the backend logic, Firestore data modelling, and security rules. Ensured data integrity across the question bank, paper generation pipeline, and user role management.",
      skills: ["Firebase", "Firestore", "Security Rules", "REST APIs", "Node.js"],
      contact: null,
    },
    {
      name: "Vinayak Godse",
      role: "QA Engineer & Documentation",
      avatar: "🧪",
      badge: "QA",
      dept: "Information Technology",
      institution: "Sinhgad Institute of Technology, Lonavala",
      desc: "Handled end-to-end testing, bug reporting, and documentation for QPGS. Ensured the platform performs reliably across different roles, devices, and edge cases before deployment.",
      skills: ["Testing", "Documentation", "Bug Tracking", "Firebase Console", "Git"],
      contact: null,
    },
  ];

  const badgeColors = {
    Creator:  { bg: "rgba(99,102,241,0.2)",  color: "#a5b4fc", border: "rgba(99,102,241,0.3)"  },
    Frontend: { bg: "rgba(236,72,153,0.15)", color: "#f9a8d4", border: "rgba(236,72,153,0.3)"  },
    Backend:  { bg: "rgba(20,184,166,0.15)", color: "#5eead4", border: "rgba(20,184,166,0.3)"  },
    QA:       { bg: "rgba(245,158,11,0.15)", color: "#fcd34d", border: "rgba(245,158,11,0.3)"  },
  };

  const avatarGradients = {
    Creator:  "linear-gradient(135deg,#6366f1,#8b5cf6)",
    Frontend: "linear-gradient(135deg,#ec4899,#a855f7)",
    Backend:  "linear-gradient(135deg,#14b8a6,#06b6d4)",
    QA:       "linear-gradient(135deg,#f59e0b,#ef4444)",
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#060d1f 0%,#0a1628 40%,#0d1f3c 70%,#0a1628 100%)", color: "#e2e8f0", fontFamily: "'Segoe UI',system-ui,sans-serif", overflowX: "hidden", position: "relative" }}>

      <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "fixed", top: "-100px", left: "-100px", width: "500px", height: "500px", background: "radial-gradient(circle,rgba(99,102,241,0.12) 0%,transparent 70%)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "fixed", bottom: "-100px", right: "-100px", width: "600px", height: "600px", background: "radial-gradient(circle,rgba(139,92,246,0.1) 0%,transparent 70%)", pointerEvents: "none", zIndex: 0 }} />

      <div style={{ position: "relative", zIndex: 1 }}>

        {/* Navbar */}
        <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 64px", borderBottom: "1px solid rgba(255,255,255,0.06)", backdropFilter: "blur(12px)", background: "rgba(6,13,31,0.6)", position: "sticky", top: 0, zIndex: 100 }}>
          <Link to="/">
            <img src={logo} alt="QPGS" style={{ height: "38px", objectFit: "contain" }} />
          </Link>
          <div style={{ display: "flex", gap: "36px", alignItems: "center" }}>
            {[["Home", "/"], ["Features", "/#features"], ["Contact", "/#contact"]].map(([label, href]) => (
              <a key={label} href={href} style={{ color: "#94a3b8", textDecoration: "none", fontSize: "14px", fontWeight: "500", transition: "color 0.2s" }}
                onMouseEnter={e => e.target.style.color = "#e2e8f0"}
                onMouseLeave={e => e.target.style.color = "#94a3b8"}>
                {label}
              </a>
            ))}
            <Link to="/login" style={{ padding: "8px 22px", border: "1px solid rgba(99,102,241,0.6)", borderRadius: "8px", color: "#a5b4fc", fontSize: "14px", fontWeight: "600", textDecoration: "none", background: "rgba(99,102,241,0.08)" }}>
              Login
            </Link>
          </div>
        </nav>

        {/* Hero */}
        <section style={{ textAlign: "center", padding: "72px 64px 48px", maxWidth: "900px", margin: "0 auto" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "100px", padding: "6px 14px", fontSize: "12px", color: "#a5b4fc", fontWeight: "600", marginBottom: "24px", letterSpacing: "0.04em" }}>
            ✦ ABOUT US
          </div>
          <h1 style={{ fontSize: "clamp(32px,5vw,52px)", fontWeight: "900", lineHeight: 1.1, margin: "0 0 20px", letterSpacing: "-0.03em", color: "#f1f5f9" }}>
            The People Behind{" "}
            <span style={{ background: "linear-gradient(135deg,#818cf8 0%,#a78bfa 50%,#60a5fa 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              QPGS
            </span>
          </h1>
          <p style={{ fontSize: "17px", color: "#64748b", lineHeight: 1.7, margin: 0, maxWidth: "600px", marginInline: "auto" }}>
            QPGS was built with a singular vision — to eliminate the manual effort of creating exam papers and empower educators to focus on what matters most: teaching.
          </p>
        </section>

        {/* Platform info cards */}
        <section style={{ padding: "0 64px 60px", maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "14px", marginBottom: "64px" }}>
            {[
              { icon: "🌐", label: "Platform",  value: "Enterprise Web Application"  },
              { icon: "🏫", label: "Built For", value: "Any Educational Institution" },
              { icon: "🔒", label: "Access",    value: "Role-Based (Staff & Admin)"  },
              { icon: "📄", label: "Output",    value: "Branded PDF Question Papers" },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "14px", padding: "22px", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(99,102,241,0.08)"; e.currentTarget.style.borderColor = "rgba(99,102,241,0.25)"; e.currentTarget.style.transform = "translateY(-3px)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.transform = "translateY(0)"; }}>
                <div style={{ fontSize: "26px", marginBottom: "10px" }}>{icon}</div>
                <p style={{ margin: "0 0 4px", fontSize: "10px", color: "#475569", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</p>
                <p style={{ margin: 0, fontSize: "13px", color: "#cbd5e1", fontWeight: "600", lineHeight: 1.4 }}>{value}</p>
              </div>
            ))}
          </div>

          {/* Team section heading */}
          <div style={{ textAlign: "center", marginBottom: "40px" }}>
            <p style={{ fontSize: "12px", color: "#6366f1", fontWeight: "700", letterSpacing: "0.1em", textTransform: "uppercase", margin: "0 0 10px" }}>TEAM</p>
            <h2 style={{ fontSize: "32px", fontWeight: "800", color: "#f1f5f9", margin: "0 0 10px", letterSpacing: "-0.02em" }}>Meet the Team</h2>
            <p style={{ margin: 0, fontSize: "14px", color: "#475569" }}>The minds that brought QPGS to life</p>
          </div>

          {/* Team grid — creator full width, rest in 3 columns */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

            {/* Harsh — full width featured card */}
            {(() => {
              const member = team[0];
              const bc = badgeColors[member.badge];
              const ag = avatarGradients[member.badge];
              return (
                <div key={member.name}
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "24px", padding: "40px 48px", backdropFilter: "blur(16px)", boxShadow: "0 8px 32px rgba(0,0,0,0.3), 0 0 0 1px rgba(99,102,241,0.1)", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: "-60px", right: "-60px", width: "240px", height: "240px", background: "radial-gradient(circle,rgba(99,102,241,0.15) 0%,transparent 70%)", pointerEvents: "none" }} />
                  <div style={{ display: "flex", gap: "32px", alignItems: "flex-start", flexWrap: "wrap", position: "relative", zIndex: 1 }}>
                    <div style={{ flexShrink: 0 }}>
                      <div style={{ width: "90px", height: "90px", borderRadius: "50%", background: ag, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "38px", boxShadow: "0 8px 32px rgba(99,102,241,0.4)", border: "3px solid rgba(99,102,241,0.3)" }}>
                        {member.avatar}
                      </div>
                    </div>
                    <div style={{ flex: 1, minWidth: "260px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "6px" }}>
                        <h3 style={{ margin: 0, fontSize: "22px", fontWeight: "800", color: "#f1f5f9" }}>{member.name}</h3>
                        <span style={{ padding: "3px 12px", borderRadius: "20px", fontSize: "11px", fontWeight: "700", background: bc.bg, color: bc.color, border: `1px solid ${bc.border}` }}>
                          {member.badge}
                        </span>
                      </div>
                      <p style={{ margin: "0 0 4px", fontSize: "14px", color: "#6366f1", fontWeight: "600" }}>{member.role}</p>
                      <p style={{ margin: "0 0 4px", fontSize: "12px", color: "#475569" }}>{member.dept}</p>
                      <p style={{ margin: "0 0 18px", fontSize: "12px", color: "#475569" }}>{member.institution}</p>
                      <p style={{ margin: "0 0 18px", fontSize: "14px", color: "#94a3b8", lineHeight: 1.7 }}>{member.desc}</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "22px" }}>
                        {member.skills.map(s => (
                          <span key={s} style={{ padding: "4px 12px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", background: "rgba(99,102,241,0.12)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.25)" }}>{s}</span>
                        ))}
                      </div>
                      <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
                        <a href={`mailto:${member.contact.email}`}
                          style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 16px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "8px", color: "#cbd5e1", fontSize: "13px", textDecoration: "none", transition: "all 0.2s" }}
                          onMouseEnter={e => { e.currentTarget.style.background = "rgba(99,102,241,0.15)"; e.currentTarget.style.borderColor = "rgba(99,102,241,0.35)"; }}
                          onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; }}>
                          📧 {member.contact.email}
                        </a>
                        <a href={`tel:${member.contact.phone}`}
                          style={{ display: "flex", alignItems: "center", gap: "8px", padding: "8px 16px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "8px", color: "#cbd5e1", fontSize: "13px", textDecoration: "none", transition: "all 0.2s" }}
                          onMouseEnter={e => { e.currentTarget.style.background = "rgba(99,102,241,0.15)"; e.currentTarget.style.borderColor = "rgba(99,102,241,0.35)"; }}
                          onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.06)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; }}>
                          📞 {member.contact.phone}
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Remaining 3 members in a grid */}
            <motion.div
              style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "20px" }}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
            >
              {team.slice(1).map((member) => {
                const bc = badgeColors[member.badge];
                const ag = avatarGradients[member.badge];
                return (
                  <motion.div key={member.name}
                    variants={{ hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] } } }}
                    whileHover={{ y: -6, boxShadow: "0 16px 48px rgba(0,0,0,0.35)", borderColor: "rgba(79,70,229,0.3)" }}
                    style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "20px", padding: "28px", backdropFilter: "blur(16px)", position: "relative", overflow: "hidden", transition: "background 0.2s" }}>

                    {/* Subtle glow per badge color */}
                    <div style={{ position: "absolute", top: "-40px", right: "-40px", width: "140px", height: "140px", background: `radial-gradient(circle,${bc.bg} 0%,transparent 70%)`, pointerEvents: "none" }} />

                    <div style={{ position: "relative", zIndex: 1 }}>
                      {/* Avatar + badge */}
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                        <div style={{ width: "64px", height: "64px", borderRadius: "50%", background: ag, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "28px", border: `2px solid ${bc.border}`, boxShadow: `0 4px 16px ${bc.bg}` }}>
                          {member.avatar}
                        </div>
                        <span style={{ padding: "3px 12px", borderRadius: "20px", fontSize: "11px", fontWeight: "700", background: bc.bg, color: bc.color, border: `1px solid ${bc.border}` }}>
                          {member.badge}
                        </span>
                      </div>

                      {/* Name & role */}
                      <h3 style={{ margin: "0 0 4px", fontSize: "17px", fontWeight: "800", color: "#f1f5f9" }}>{member.name}</h3>
                      <p style={{ margin: "0 0 2px", fontSize: "13px", color: bc.color, fontWeight: "600" }}>{member.role}</p>
                      <p style={{ margin: "0 0 14px", fontSize: "11px", color: "#475569" }}>{member.dept}</p>

                      {/* Desc */}
                      <p style={{ margin: "0 0 16px", fontSize: "13px", color: "#64748b", lineHeight: 1.65 }}>{member.desc}</p>

                      {/* Skills */}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                        {member.skills.map(s => (
                          <span key={s} style={{ padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", background: bc.bg, color: bc.color, border: `1px solid ${bc.border}` }}>{s}</span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </section>

        {/* Mission */}
        <section style={{ padding: "0 64px 80px", maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ background: "linear-gradient(135deg,rgba(99,102,241,0.12) 0%,rgba(139,92,246,0.08) 100%)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: "20px", padding: "48px", textAlign: "center" }}>
            <div style={{ fontSize: "40px", marginBottom: "16px" }}>🎯</div>
            <h2 style={{ fontSize: "26px", fontWeight: "800", color: "#f1f5f9", margin: "0 0 12px", letterSpacing: "-0.02em" }}>Our Mission</h2>
            <p style={{ color: "#64748b", fontSize: "15px", lineHeight: 1.8, maxWidth: "600px", margin: "0 auto 28px" }}>
              To give every educational institution — large or small — the tools to generate high-quality, balanced, and professional exam papers without manual effort, ensuring academic integrity and saving educators hours every semester.
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
              <Link to="/register" style={{ padding: "11px 28px", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", borderRadius: "10px", color: "#fff", fontSize: "14px", fontWeight: "700", textDecoration: "none", boxShadow: "0 8px 24px rgba(99,102,241,0.4)" }}>
                Get Started
              </Link>
              <Link to="/" style={{ padding: "11px 28px", background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "10px", color: "#cbd5e1", fontSize: "14px", fontWeight: "600", textDecoration: "none" }}>
                Back to Home
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer style={{ borderTop: "1px solid rgba(255,255,255,0.06)", padding: "24px 64px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <img src={logo} alt="QPGS" style={{ height: "28px", opacity: 0.6 }} />
          <p style={{ color: "#334155", fontSize: "12px", margin: 0 }}>© {new Date().getFullYear()} QPGS — Developed by Harsh Murkewar & Team</p>
        </footer>
      </div>

      <style>{`@keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-16px)} }`}</style>
    </div>
  );
}
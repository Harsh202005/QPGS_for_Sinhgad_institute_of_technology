import { Link } from "react-router-dom";
import { useRef, useEffect } from "react";
import logo from "../../assets/LOGO.png";
import harshImg from "../../assets/Harsh.png";

export default function Contact() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animationFrameId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    // Subtle, slow-moving particles for a premium professional feel
    const particles = Array.from({ length: 40 }, () => ({
      x: Math.random() * canvas.width, 
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.2, 
      dx: (Math.random() - 0.5) * 0.15,
      dy: (Math.random() - 0.5) * 0.15, 
      o: Math.random() * 0.3 + 0.05,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        ctx.beginPath(); 
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(148,163,255,${p.o})`; 
        ctx.fill();
        p.x += p.dx; p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
      });
      animationFrameId = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: "#020617", color: "#e2e8f0", fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif", overflowX: "hidden", position: "relative" }}>
      
      {/* Background Effects */}
      <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "fixed", top: "0", left: "0", width: "100%", height: "100%", background: "radial-gradient(circle at 50% 0%, rgba(30,58,138,0.15) 0%, transparent 60%)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "fixed", bottom: "-200px", right: "-200px", width: "800px", height: "800px", background: "radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 }} />

      <div style={{ position: "relative", zIndex: 1 }}>
        
        {/* Navbar */}
        <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "20px 64px", borderBottom: "1px solid rgba(255,255,255,0.05)", backdropFilter: "blur(20px)", background: "rgba(2,6,23,0.7)", position: "sticky", top: 0, zIndex: 100 }}>
          <Link to="/">
            <img src={logo} alt="QPGS" style={{ height: "38px", objectFit: "contain" }} />
          </Link>
          <div style={{ display: "flex", gap: "36px", alignItems: "center" }}>
            {[["Home", "/"], ["About Us", "/about"], ["Features", "/#features"]].map(([label, href]) => (
              <a key={label} href={href} style={{ color: "#94a3b8", textDecoration: "none", fontSize: "14px", fontWeight: "500", transition: "color 0.2s" }}
                onMouseEnter={e => e.target.style.color = "#f8fafc"}
                onMouseLeave={e => e.target.style.color = "#94a3b8"}>
                {label}
              </a>
            ))}
            <Link to="/login" style={{ padding: "8px 24px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", color: "#f8fafc", fontSize: "14px", fontWeight: "600", textDecoration: "none", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.background="rgba(255,255,255,0.1)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.2)"; }}
              onMouseLeave={e => { e.currentTarget.style.background="rgba(255,255,255,0.05)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.1)"; }}>
              Portal Login
            </Link>
          </div>
        </nav>

        {/* Hero Section */}
        <section style={{ textAlign: "center", padding: "100px 64px 60px", maxWidth: "900px", margin: "0 auto" }}>
          <div style={{ display: "inline-block", background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: "100px", padding: "6px 16px", color: "#818cf8", fontSize: "13px", fontWeight: "600", letterSpacing: "0.05em", marginBottom: "24px" }}>
            CONTACT US
          </div>
          <h1 style={{ fontSize: "clamp(40px, 6vw, 64px)", fontWeight: "800", lineHeight: 1.1, margin: "0 0 24px", color: "#f8fafc", letterSpacing: "-0.03em" }}>
            Get in <span style={{ color: "#818cf8" }}>Touch</span>
          </h1>
          <p style={{ fontSize: "18px", color: "#94a3b8", lineHeight: 1.6, margin: "0 auto", maxWidth: "700px" }}>
            Whether you need technical support, are looking to deploy QPGS at your educational institution, or just want to say hello—our team is here to help.
          </p>
        </section>

        {/* Contact Category Cards */}
        <section style={{ padding: "0 64px 60px", maxWidth: "1100px", margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "24px", marginBottom: "64px" }}>
            {[
              { icon: "🏫", title: "Institutional Deployment", desc: "Partner with us to completely automate examination papers across all your collegiate departments.", email: "harshmurkewar20@gmail.com" },
              { icon: "🛠️", title: "Technical Support", desc: "Encountered a bug or need help navigating the platform? Reach out for priority technical troubleshooting.", email: "harshmurkewar20@gmail.com" },
              { icon: "💬", title: "General Inquiries", desc: "For feedback, general questions, or to learn more about the technology stack powering QPGS.", email: "harshmurkewar20@gmail.com" },
            ].map(({ icon, title, desc, email }) => (
              <div key={title}
                style={{ background: "rgba(30,41,59,0.4)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "20px", padding: "36px 32px", transition: "all 0.3s", cursor: "pointer", display: "flex", flexDirection: "column", height: "100%" }}
                onMouseEnter={e=>{ e.currentTarget.style.background="rgba(40,53,75,0.6)"; e.currentTarget.style.borderColor="rgba(99,102,241,0.3)"; e.currentTarget.style.transform="translateY(-4px)"; }}
                onMouseLeave={e=>{ e.currentTarget.style.background="rgba(30,41,59,0.4)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.06)"; e.currentTarget.style.transform="translateY(0)"; }}
                onClick={() => window.location.href = `mailto:${email}`}>
                <div style={{ fontSize: "36px", marginBottom: "20px", background: "rgba(255,255,255,0.05)", width: "70px", height: "70px", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid rgba(255,255,255,0.05)" }}>
                  {icon}
                </div>
                <h3 style={{ margin: "0 0 12px", fontSize: "20px", fontWeight: "700", color: "#f8fafc" }}>{title}</h3>
                <p style={{ margin: "0 0 24px", fontSize: "14px", color: "#94a3b8", lineHeight: 1.6, flexGrow: 1 }}>{desc}</p>
                <div style={{ color: "#818cf8", fontSize: "13px", fontWeight: "600", display: "flex", alignItems: "center", gap: "6px" }}>
                  Send Email →
                </div>
              </div>
            ))}
          </div>

          {/* Lead Developer Direct Contact Card */}
          <div style={{ background: "rgba(15,23,42,0.6)", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "24px", padding: "48px", display: "flex", alignItems: "center", gap: "40px", flexWrap: "wrap", position: "relative", overflow: "hidden", boxShadow: "0 10px 40px -10px rgba(99,102,241,0.15)" }}>
            <div style={{ position: "absolute", top: "-50px", right: "-50px", width: "300px", height: "300px", background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
            
            <div style={{ width: "120px", height: "120px", borderRadius: "20px", background: "rgba(255,255,255,0.03)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "40px", border: "1px solid rgba(255,255,255,0.08)", flexShrink: 0, overflow: "hidden" }}>
              <img src={harshImg} alt="Harsh Murkewar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>

            <div style={{ flex: 1, minWidth: "250px", position: "relative", zIndex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "8px" }}>
                <h3 style={{ margin: 0, fontSize: "26px", fontWeight: "800", color: "#f8fafc" }}>Harsh Murkewar</h3>
                <span style={{ padding: "4px 12px", borderRadius: "20px", fontSize: "11px", fontWeight: "700", background: "rgba(99,102,241,0.2)", color: "#a5b4fc", border: "1px solid rgba(99,102,241,0.3)" }}>Creator & Lead Maintainer</span>
              </div>
              <p style={{ margin: "0 0 16px", fontSize: "15px", color: "#818cf8", fontWeight: "500" }}>Sinhgad Institute of Technology, Lonavala</p>
              <p style={{ margin: "0 0 24px", fontSize: "15px", color: "#94a3b8", lineHeight: 1.6, maxWidth: "600px" }}>
                Leading the architectural vision and technical roadmap of QPGS. Available for partnership discussions and direct technical consultations regarding the platform's infrastructure.
              </p>
              
              <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
                <a href="mailto:harshmurkewar20@gmail.com"
                  style={{ display: "flex", alignItems: "center", gap: "8px", padding: "12px 24px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", color: "#f8fafc", fontSize: "14px", fontWeight: "600", textDecoration: "none", transition: "all 0.2s" }}
                  onMouseEnter={e=>{ e.currentTarget.style.background="rgba(99,102,241,0.2)"; e.currentTarget.style.borderColor="rgba(99,102,241,0.4)"; }}
                  onMouseLeave={e=>{ e.currentTarget.style.background="rgba(255,255,255,0.05)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.1)"; }}>
                  ✉️ harshmurkewar20@gmail.com
                </a>
                <a href="tel:+918329808472"
                  style={{ display: "flex", alignItems: "center", gap: "8px", padding: "12px 24px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", color: "#f8fafc", fontSize: "14px", fontWeight: "600", textDecoration: "none", transition: "all 0.2s" }}
                  onMouseEnter={e=>{ e.currentTarget.style.background="rgba(16,185,129,0.15)"; e.currentTarget.style.borderColor="rgba(16,185,129,0.3)"; }}
                  onMouseLeave={e=>{ e.currentTarget.style.background="rgba(255,255,255,0.05)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.1)"; }}>
                  📞 +91 83298 08472
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section style={{ padding: "0 64px 80px", maxWidth: "1000px", margin: "0 auto" }}>
          <div style={{ background: "linear-gradient(135deg, rgba(30,58,138,0.4) 0%, rgba(15,23,42,0.8) 100%)", border: "1px solid rgba(59,130,246,0.3)", borderRadius: "24px", padding: "50px", textAlign: "center", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: "-100px", left: "50%", transform: "translateX(-50%)", width: "300px", height: "300px", background: "radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)", pointerEvents: "none" }} />
            
            <h2 style={{ fontSize: "32px", fontWeight: "800", color: "#f8fafc", margin: "0 0 16px", letterSpacing: "-0.01em", position: "relative", zIndex: 1 }}>Ready to Deploy QPGS?</h2>
            <p style={{ color: "#94a3b8", fontSize: "16px", lineHeight: 1.6, maxWidth: "600px", margin: "0 auto 32px", position: "relative", zIndex: 1 }}>
              Securely automate your academic examination lifecycle today. Join us in building a smarter educational ecosystem.
            </p>
            <div style={{ display: "flex", gap: "16px", justifyContent: "center", position: "relative", zIndex: 1 }}>
              <Link to="/register" style={{ padding: "14px 32px", background: "#3b82f6", borderRadius: "12px", color: "#fff", fontSize: "15px", fontWeight: "600", textDecoration: "none", transition: "all 0.2s", boxShadow: "0 8px 20px -6px rgba(59,130,246,0.5)" }}
                onMouseEnter={e => { e.currentTarget.style.background = "#2563eb"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "#3b82f6"; e.currentTarget.style.transform = "translateY(0)"; }}>
                Request Institute Access
              </Link>
              <Link to="/" style={{ padding: "14px 32px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#f8fafc", fontSize: "15px", fontWeight: "600", textDecoration: "none", transition: "all 0.2s" }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}>
                Back to Home
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer style={{ borderTop: "1px solid rgba(255,255,255,0.05)", padding: "32px 64px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(2,6,23,0.8)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <img src={logo} alt="QPGS" style={{ height: "24px", opacity: 0.8 }} />
            <span style={{ color: "#64748b", fontSize: "13px", fontWeight: "500" }}>Question Paper Generation System</span>
          </div>
          <p style={{ color: "#475569", fontSize: "13px", margin: 0, fontWeight: "500" }}>© {new Date().getFullYear()} Developed at Sinhgad Institute of Technology</p>
        </footer>
      </div>
    </div>
  );
}
import { Link } from "react-router-dom";
import { useRef, useEffect } from "react";
import logo from "../../assets/LOGO.png";

export default function Contact() {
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

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#060d1f 0%,#0a1628 40%,#0d1f3c 70%,#0a1628 100%)", color:"#e2e8f0", fontFamily:"'Segoe UI',system-ui,sans-serif", overflowX:"hidden", position:"relative" }}>

      <canvas ref={canvasRef} style={{ position:"fixed", inset:0, pointerEvents:"none", zIndex:0 }} />
      <div style={{ position:"fixed", top:"-100px", left:"-100px", width:"500px", height:"500px", background:"radial-gradient(circle,rgba(99,102,241,0.12) 0%,transparent 70%)", pointerEvents:"none", zIndex:0 }} />
      <div style={{ position:"fixed", bottom:"-100px", right:"-100px", width:"600px", height:"600px", background:"radial-gradient(circle,rgba(139,92,246,0.1) 0%,transparent 70%)", pointerEvents:"none", zIndex:0 }} />

      <div style={{ position:"relative", zIndex:1 }}>

        {/* Navbar */}
        <nav style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"20px 64px", borderBottom:"1px solid rgba(255,255,255,0.06)", backdropFilter:"blur(12px)", background:"rgba(6,13,31,0.6)", position:"sticky", top:0, zIndex:100 }}>
          <Link to="/"><img src={logo} alt="QPGS" style={{ height:"38px", objectFit:"contain" }} /></Link>
          <div style={{ display:"flex", gap:"36px", alignItems:"center" }}>
            {[["Home","/"],["About Us","/about"],["Features","/#features"]].map(([label,href])=>(
              <a key={label} href={href} style={{ color:"#94a3b8", textDecoration:"none", fontSize:"14px", fontWeight:"500", transition:"color 0.2s" }}
                onMouseEnter={e=>e.currentTarget.style.color="#e2e8f0"}
                onMouseLeave={e=>e.currentTarget.style.color="#94a3b8"}>
                {label}
              </a>
            ))}
            <Link to="/login" style={{ padding:"8px 22px", border:"1px solid rgba(99,102,241,0.6)", borderRadius:"8px", color:"#a5b4fc", fontSize:"14px", fontWeight:"600", textDecoration:"none", background:"rgba(99,102,241,0.08)" }}
              onMouseEnter={e=>{ e.currentTarget.style.background="rgba(99,102,241,0.2)"; e.currentTarget.style.borderColor="#6366f1"; }}
              onMouseLeave={e=>{ e.currentTarget.style.background="rgba(99,102,241,0.08)"; e.currentTarget.style.borderColor="rgba(99,102,241,0.6)"; }}>
              Login
            </Link>
          </div>
        </nav>

        {/* Hero */}
        <section style={{ textAlign:"center", padding:"72px 64px 48px", maxWidth:"800px", margin:"0 auto" }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:"8px", background:"rgba(99,102,241,0.12)", border:"1px solid rgba(99,102,241,0.3)", borderRadius:"100px", padding:"6px 14px", fontSize:"12px", color:"#a5b4fc", fontWeight:"600", marginBottom:"24px", letterSpacing:"0.04em" }}>
            ✦ CONTACT
          </div>
          <h1 style={{ fontSize:"clamp(32px,5vw,52px)", fontWeight:"900", lineHeight:1.1, margin:"0 0 20px", letterSpacing:"-0.03em", color:"#f1f5f9" }}>
            Get in{" "}
            <span style={{ background:"linear-gradient(135deg,#818cf8 0%,#a78bfa 50%,#60a5fa 100%)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
              Touch
            </span>
          </h1>
          <p style={{ fontSize:"17px", color:"#64748b", lineHeight:1.7, margin:0 }}>
            Have questions or want to deploy QPGS at your institution? Reach out directly.
          </p>
        </section>

        {/* Contact cards */}
        <section style={{ padding:"0 64px 60px", maxWidth:"900px", margin:"0 auto" }}>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"16px", marginBottom:"48px" }}>
            {[
              { icon:"👨‍💻", title:"Developer", lines:["Harsh Murkewar","Creator & Maintainer of QPGS"], href:null },
              { icon:"📧",   title:"Email",     lines:["harshmurkewar20@gmail.com"],                       href:"mailto:harshmurkewar20@gmail.com" },
              { icon:"📞",   title:"Phone",     lines:["+91 83298 08472","Available for support & queries"], href:"tel:+918329808472" },
            ].map(({ icon, title, lines, href }) => (
              <div key={title}
                onClick={() => href && window.open(href)}
                style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:"16px", padding:"32px 24px", textAlign:"center", transition:"all 0.2s", cursor: href ? "pointer" : "default" }}
                onMouseEnter={e=>{ e.currentTarget.style.background="rgba(99,102,241,0.08)"; e.currentTarget.style.borderColor="rgba(99,102,241,0.25)"; e.currentTarget.style.transform="translateY(-3px)"; }}
                onMouseLeave={e=>{ e.currentTarget.style.background="rgba(255,255,255,0.04)"; e.currentTarget.style.borderColor="rgba(255,255,255,0.08)"; e.currentTarget.style.transform="translateY(0)"; }}>
                <div style={{ fontSize:"32px", marginBottom:"14px" }}>{icon}</div>
                <h3 style={{ margin:"0 0 12px", fontSize:"15px", fontWeight:"700", color:"#e2e8f0" }}>{title}</h3>
                {lines.map((line, i) => (
                  <p key={i} style={{ margin:"0 0 4px", fontSize:"13px", color: i===0 ? "#94a3b8" : "#64748b", lineHeight:1.5 }}>{line}</p>
                ))}
              </div>
            ))}
          </div>

          {/* Big contact card */}
          <div style={{ background:"rgba(255,255,255,0.04)", border:"1px solid rgba(99,102,241,0.2)", borderRadius:"20px", padding:"40px 48px", display:"flex", alignItems:"center", gap:"32px", flexWrap:"wrap", position:"relative", overflow:"hidden" }}>
            <div style={{ position:"absolute", top:"-40px", right:"-40px", width:"200px", height:"200px", background:"radial-gradient(circle,rgba(99,102,241,0.12) 0%,transparent 70%)", pointerEvents:"none" }} />
            <div style={{ width:"70px", height:"70px", borderRadius:"50%", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"28px", boxShadow:"0 8px 24px rgba(99,102,241,0.4)", flexShrink:0 }}>
              👨‍💻
            </div>
            <div style={{ flex:1, minWidth:"200px" }}>
              <h3 style={{ margin:"0 0 4px", fontSize:"20px", fontWeight:"800", color:"#f1f5f9" }}>Harsh Murkewar</h3>
              <p style={{ margin:"0 0 12px", fontSize:"14px", color:"#6366f1", fontWeight:"600" }}>Developer & Creator of QPGS</p>
              <p style={{ margin:0, fontSize:"13px", color:"#64748b", lineHeight:1.6 }}>
                Sinhgad Institute of Technology, Lonavala · Information Technology
              </p>
            </div>
            <div style={{ display:"flex", gap:"12px", flexWrap:"wrap" }}>
              <a href="mailto:harshmurkewar20@gmail.com"
                style={{ display:"flex", alignItems:"center", gap:"8px", padding:"10px 18px", background:"rgba(99,102,241,0.15)", border:"1px solid rgba(99,102,241,0.3)", borderRadius:"10px", color:"#a5b4fc", fontSize:"13px", fontWeight:"600", textDecoration:"none", transition:"all 0.2s" }}
                onMouseEnter={e=>{ e.currentTarget.style.background="rgba(99,102,241,0.25)"; }}
                onMouseLeave={e=>{ e.currentTarget.style.background="rgba(99,102,241,0.15)"; }}>
                📧 Send Email
              </a>
              <a href="tel:+918329808472"
                style={{ display:"flex", alignItems:"center", gap:"8px", padding:"10px 18px", background:"rgba(16,185,129,0.1)", border:"1px solid rgba(16,185,129,0.25)", borderRadius:"10px", color:"#6ee7b7", fontSize:"13px", fontWeight:"600", textDecoration:"none", transition:"all 0.2s" }}
                onMouseEnter={e=>{ e.currentTarget.style.background="rgba(16,185,129,0.2)"; }}
                onMouseLeave={e=>{ e.currentTarget.style.background="rgba(16,185,129,0.1)"; }}>
                📞 Call Now
              </a>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section style={{ padding:"0 64px 80px", maxWidth:"900px", margin:"0 auto" }}>
          <div style={{ background:"linear-gradient(135deg,rgba(99,102,241,0.12) 0%,rgba(139,92,246,0.08) 100%)", border:"1px solid rgba(99,102,241,0.2)", borderRadius:"20px", padding:"40px", textAlign:"center" }}>
            <div style={{ fontSize:"36px", marginBottom:"14px" }}>🚀</div>
            <h2 style={{ fontSize:"24px", fontWeight:"800", color:"#f1f5f9", margin:"0 0 10px", letterSpacing:"-0.02em" }}>Ready to get started?</h2>
            <p style={{ color:"#64748b", fontSize:"14px", lineHeight:1.7, margin:"0 0 24px" }}>
              Deploy QPGS at your institution and streamline exam paper creation today.
            </p>
            <div style={{ display:"flex", gap:"12px", justifyContent:"center" }}>
              <Link to="/register" style={{ padding:"11px 28px", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", borderRadius:"10px", color:"#fff", fontSize:"14px", fontWeight:"700", textDecoration:"none", boxShadow:"0 8px 24px rgba(99,102,241,0.4)" }}>
                Create Account
              </Link>
              <Link to="/" style={{ padding:"11px 28px", background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.15)", borderRadius:"10px", color:"#cbd5e1", fontSize:"14px", fontWeight:"600", textDecoration:"none" }}>
                Back to Home
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer style={{ borderTop:"1px solid rgba(255,255,255,0.06)", padding:"24px 64px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <img src={logo} alt="QPGS" style={{ height:"28px", opacity:0.6 }} />
          <p style={{ color:"#334155", fontSize:"12px", margin:0 }}>© {new Date().getFullYear()} QPGS — Developed by Harsh Murkewar</p>
        </footer>
      </div>
    </div>
  );
}
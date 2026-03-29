import { Link, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState, useCallback } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { auth, db } from "../../firebase/config";
import logo from "../../assets/LOGO.png";
import { motion } from "framer-motion";
import { FaBolt, FaBullseye, FaFolderOpen, FaFilePdf, FaLock, FaChartLine, FaCloudUploadAlt, FaSlidersH, FaDownload, FaCheckCircle, FaBars, FaTimes } from "react-icons/fa";
import HeroSection from "./HeroSection";

const features = [
  { icon: <FaBolt />,       color: "#fbbf24", title: "Instant Generation",  desc: "Generate complete question papers in seconds with smart difficulty balancing." },
  { icon: <FaBullseye />,   color: "#34d399", title: "Difficulty Control",   desc: "Set Easy, Medium, and Hard ratios precisely for every section of your paper." },
  { icon: <FaFolderOpen />, color: "#60a5fa", title: "Question Bank",        desc: "Organize thousands of questions by subject, semester, unit, and CO mapping." },
  { icon: <FaFilePdf />,    color: "#f87171", title: "PDF Export",           desc: "Download beautifully formatted PDFs with your institution's branding." },
  { icon: <FaLock />,       color: "#a78bfa", title: "Role-Based Access",    desc: "Separate Staff and Admin portals with secure Firebase authentication." },
  { icon: <FaChartLine />,  color: "#38bdf8", title: "Analytics Dashboard",  desc: "Track paper history, question coverage, and difficulty distribution trends." },
];

const steps = [
  { num: "01", icon: <FaCloudUploadAlt />, title: "Upload Questions", desc: "Bulk upload from Excel or add questions individually to your bank." },
  { num: "02", icon: <FaSlidersH />,       title: "Configure Paper",  desc: "Set difficulty, marks, OR grouping, and exam metadata in the template." },
  { num: "03", icon: <FaBolt />,           title: "Generate",         desc: "Smart algorithm shuffles and picks balanced questions automatically." },
  { num: "04", icon: <FaDownload />,       title: "Download PDF",     desc: "Export a print-ready question paper with institution header instantly." },
];

function useCounter(target, duration = 1800) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);
  const start = useCallback(() => {
    if (started.current || target === null) return;
    started.current = true;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(eased * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration]);
  return { val, ref, start };
}

function useReveal(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

export default function Landing() {
  const canvasRef = useRef(null);
  const navigate  = useNavigate();
  const [authUser, setAuthUser] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) { setAuthUser(false); return; }
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        setAuthUser(snap.exists() ? snap.data() : false);
      } catch { setAuthUser(false); }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;
    const particles = Array.from({ length: 55 }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 1.4 + 0.3, dx: (Math.random() - 0.5) * 0.18,
      dy: (Math.random() - 0.5) * 0.18, o: Math.random() * 0.3 + 0.05,
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(99,102,241,${0.04*(1-dist/150)})`; ctx.stroke();
          }
        }
      }
      particles.forEach(p => {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(148,163,255,${p.o})`; ctx.fill();
        p.x += p.dx; p.y += p.dy;
        if (p.x < 0 || p.x > w) p.dx *= -1;
        if (p.y < 0 || p.y > h) p.dy *= -1;
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    const onResize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
    window.addEventListener("resize", onResize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", onResize); };
  }, []);

  const isPrivileged = authUser && (authUser.role === "admin" || authUser.role === "hod");
  const [stats, setStats] = useState({ questions: null, papers: null, departments: null });
  useEffect(() => {
    if (!authUser) return;
    (async () => {
      try {
        const [qSnap, pSnap] = await Promise.all([
          getDocs(collection(db, "questions")),
          getDocs(collection(db, "papers")),
        ]);
        const depts = new Set(qSnap.docs.map(d => d.data().Department).filter(Boolean));
        setStats({ questions: qSnap.size, papers: pSnap.size, departments: depts.size });
      } catch {}
    })();
  }, [authUser]);

  const qCounter = useCounter(stats.questions);
  const pCounter = useCounter(stats.papers);
  const dCounter = useCounter(stats.departments);
  const heroReveal     = useReveal(0.1);
  const featuresReveal = useReveal(0.1);
  const stepsReveal    = useReveal(0.1);
  const ctaReveal      = useReveal(0.15);

  useEffect(() => {
    if (heroReveal.visible) { qCounter.start(); pCounter.start(); dCounter.start(); }
  }, [heroReveal.visible, qCounter, pCounter, dCounter]);

  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { href: "#features", label: "Features" },
    { href: "#how-it-works", label: "How It Works" },
    { to: "/about", label: "About" },
    { to: "/contact", label: "Contact" },
  ];

  return (
    <div className="land-root">
      <canvas ref={canvasRef} className="land-canvas" />
      <div className="land-blob land-blob-1" />
      <div className="land-blob land-blob-2" />
      <div className="land-blob land-blob-3" />
      <div className="land-content">

        {/* ── Navbar ── */}
        <nav className={`land-nav ${scrolled ? "land-nav-scrolled" : ""}`}>
          <div className="land-nav-inner">
            <img src={logo} alt="QPGS" className="land-logo" />
            <div className="land-nav-links">
              {navLinks.map(item => item.to
                ? <Link key={item.label} to={item.to} className="land-nav-link">{item.label}</Link>
                : <a key={item.label} href={item.href} className="land-nav-link">{item.label}</a>
              )}
            </div>
            <div className="land-nav-actions">
              {authUser
                ? <button onClick={() => navigate(isPrivileged ? "/admin" : "/dashboard")} className="land-btn-nav">Dashboard &rarr;</button>
                : <Link to="/login" className="land-btn-nav">Login</Link>
              }
            </div>
            <button className="land-hamburger" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Menu">
              {mobileMenu ? <FaTimes /> : <FaBars />}
            </button>
          </div>
          {mobileMenu && (
            <div className="land-mobile-menu">
              {navLinks.map(item => item.to
                ? <Link key={item.label} to={item.to} className="land-mobile-link" onClick={() => setMobileMenu(false)}>{item.label}</Link>
                : <a key={item.label} href={item.href} className="land-mobile-link" onClick={() => setMobileMenu(false)}>{item.label}</a>
              )}
              {authUser
                ? <button onClick={() => { navigate(isPrivileged ? "/admin" : "/dashboard"); setMobileMenu(false); }} className="land-btn-nav land-mobile-cta">Dashboard &rarr;</button>
                : <Link to="/login" className="land-btn-nav land-mobile-cta" onClick={() => setMobileMenu(false)}>Login</Link>
              }
            </div>
          )}
        </nav>

        {/* ── Hero ── */}
        <HeroSection
          authUser={authUser}
          isPrivileged={isPrivileged}
          stats={stats}
          navigate={navigate}
          Link={Link}
        />

        {/* heroReveal ref for stats counter compat */}
        <div ref={heroReveal.ref} />


        {/* ── Trust Bar ── */}
        <section className="land-trust">
          {[
            { icon: <FaCheckCircle color="#34d399" />, text: "Institute Verified" },
            { icon: <FaLock color="#a78bfa" />,        text: "Firebase Secured" },
            { icon: <FaBolt color="#fbbf24" />,        text: "Instant Generation" },
            { icon: <FaChartLine color="#38bdf8" />,   text: "Built-in Analytics" },
          ].map(({ icon, text }) => (
            <div key={text} className="land-trust-item">
              <span className="land-trust-icon">{icon}</span>
              <span>{text}</span>
            </div>
          ))}
        </section>

        {/* ── Features ── */}
        <section id="features" ref={featuresReveal.ref} className={`land-section land-reveal ${featuresReveal.visible ? "land-visible" : ""}`}>
          <div className="land-section-header">
            <span className="land-section-tag">FEATURES</span>
            <h2 className="land-h2">Everything you need to create perfect papers</h2>
            <p className="land-section-desc">A complete toolkit built for exam paper generation and management</p>
          </div>
          <motion.div
            className="land-features-grid"
            variants={{ visible: { transition: { staggerChildren: 0.07 } } }}
            initial="hidden"
            animate={featuresReveal.visible ? "visible" : "hidden"}
          >
            {features.map(({ icon, color, title, desc }, i) => (
              <motion.div
                key={title}
                className="land-feature-card"
                style={{ "--accent": color, "--delay": `${i * 0.08}s` }}
                variants={{ hidden: { opacity: 0, y: 22 }, visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] } } }}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
              >
                <div className="land-feature-icon" style={{ background: `${color}12`, borderColor: `${color}30`, color }}>{icon}</div>
                <h3 className="land-feature-title">{title}</h3>
                <p className="land-feature-desc">{desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* ── How It Works ── */}
        <section id="how-it-works" ref={stepsReveal.ref} className={`land-section land-reveal ${stepsReveal.visible ? "land-visible" : ""}`}>
          <div className="land-section-header">
            <span className="land-section-tag land-section-tag-purple">HOW IT WORKS</span>
            <h2 className="land-h2">Four simple steps to your paper</h2>
            <p className="land-section-desc">From question bank to print-ready paper in minutes</p>
          </div>
          <div className="land-steps-grid">
            <div className="land-steps-line" />
            {steps.map(({ num, icon, title, desc }) => (
              <div key={num} className="land-step">
                <div className="land-step-circle">
                  {icon}<span className="land-step-num">{num}</span>
                </div>
                <h3 className="land-step-title">{title}</h3>
                <p className="land-step-desc">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA ── */}
        <section ref={ctaReveal.ref} className={`land-section land-reveal ${ctaReveal.visible ? "land-visible" : ""}`}>
          <div className="land-cta">
            <div className="land-cta-glow land-cta-glow-1" />
            <div className="land-cta-glow land-cta-glow-2" />
            <h2 className="land-cta-title">Ready to streamline exam paper creation?</h2>
            <p className="land-cta-desc">Built exclusively for Sinhgad Institute of Technology, Lonavala.</p>
            <div className="land-cta-actions">
              <Link to="/register" className="land-btn-primary">Create Account</Link>
              <Link to="/contact" className="land-btn-secondary">Contact Us</Link>
            </div>
          </div>
        </section>

        {/* ── Footer ── */}
        <footer className="land-footer">
          <div className="land-footer-top">
            <div className="land-footer-brand">
              <img src={logo} alt="QPGS" className="land-footer-logo" />
              <p className="land-footer-tagline">Smart Question Paper Generation System for Sinhgad Institute of Technology.</p>
            </div>
            <div className="land-footer-col">
              <h4 className="land-footer-heading">Quick Links</h4>
              <Link to="/about" className="land-footer-link">About Us</Link>
              <a href="#features" className="land-footer-link">Features</a>
              <a href="#how-it-works" className="land-footer-link">How It Works</a>
              <Link to="/contact" className="land-footer-link">Contact</Link>
            </div>
            <div className="land-footer-col">
              <h4 className="land-footer-heading">Get Started</h4>
              <Link to="/login" className="land-footer-link">Login</Link>
              <Link to="/register" className="land-footer-link">Register</Link>
            </div>
          </div>
          <div className="land-footer-bottom">
            <p>&copy; {new Date().getFullYear()} QPGS &mdash; Developed by Harsh Murkewar &amp; Team</p>
          </div>
        </footer>
      </div>

      <style>{`
        /* ══ Base ══ */
        .land-root{min-height:100vh;background:linear-gradient(160deg,#030711 0%,#0a1628 30%,#0f172a 60%,#0a1628 100%);color:#e2e8f0;font-family:'Inter','Segoe UI',system-ui,-apple-system,sans-serif;overflow-x:hidden;position:relative;}
        .land-canvas{position:fixed;inset:0;pointer-events:none;z-index:0;}
        .land-blob{position:fixed;border-radius:50%;pointer-events:none;z-index:0;filter:blur(80px);}
        .land-blob-1{top:-120px;left:-120px;width:500px;height:500px;background:rgba(99,102,241,0.08);}
        .land-blob-2{bottom:-100px;right:-100px;width:600px;height:600px;background:rgba(139,92,246,0.06);}
        .land-blob-3{top:40%;left:50%;width:400px;height:400px;background:rgba(59,130,246,0.04);transform:translate(-50%,-50%);}
        .land-content{position:relative;z-index:1;}
        .land-reveal{opacity:0;transform:translateY(40px);transition:opacity .8s cubic-bezier(.4,0,.2,1),transform .8s cubic-bezier(.4,0,.2,1);}
        .land-visible{opacity:1;transform:translateY(0);}

        /* ══ Navbar ══ */
        .land-nav{position:sticky;top:0;z-index:100;backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);background:rgba(3,7,17,0.5);border-bottom:1px solid rgba(255,255,255,0.05);transition:all .35s cubic-bezier(.4,0,.2,1);}
        .land-nav-scrolled{background:rgba(3,7,17,0.9);box-shadow:0 4px 30px rgba(0,0,0,.4),0 0 1px rgba(99,102,241,.15);}
        .land-nav-inner{display:flex;align-items:center;justify-content:space-between;max-width:1200px;margin:0 auto;padding:16px 48px;transition:padding .3s ease;}
        .land-nav-scrolled .land-nav-inner{padding-top:12px;padding-bottom:12px;}
        .land-logo{height:36px;object-fit:contain;}
        .land-nav-links{display:flex;gap:32px;}
        .land-nav-link{color:#64748b;text-decoration:none;font-size:13.5px;font-weight:500;letter-spacing:.01em;transition:color .2s;position:relative;}
        .land-nav-link::after{content:'';position:absolute;bottom:-4px;left:0;width:0;height:2px;background:linear-gradient(90deg,#6366f1,#a78bfa);border-radius:2px;transition:width .25s ease;}
        .land-nav-link:hover{color:#e2e8f0;}.land-nav-link:hover::after{width:100%;}
        .land-btn-nav{display:inline-block;padding:8px 24px;border-radius:10px;font-size:13.5px;font-weight:600;color:#e2e8f0;text-decoration:none;background:rgba(99,102,241,0.12);border:1px solid rgba(99,102,241,0.35);cursor:pointer;transition:all .25s;}
        .land-btn-nav:hover{background:rgba(99,102,241,0.25);border-color:rgba(99,102,241,0.6);box-shadow:0 4px 20px rgba(99,102,241,.2);}
        .land-hamburger{display:none;background:none;border:none;color:#94a3b8;font-size:20px;cursor:pointer;padding:4px;}
        .land-mobile-menu{display:none;flex-direction:column;gap:4px;padding:12px 48px 20px;border-top:1px solid rgba(255,255,255,.05);animation:landSlideDown .2s ease;}
        @keyframes landSlideDown{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:translateY(0)}}
        .land-mobile-link{color:#94a3b8;text-decoration:none;font-size:14px;font-weight:500;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.04);transition:color .2s;}
        .land-mobile-link:hover{color:#e2e8f0;}.land-mobile-cta{margin-top:12px;text-align:center;width:100%;}
        .land-nav-actions{display:flex;}

        /* ══ Hero ══ */
        .land-hero{display:flex;align-items:center;justify-content:space-between;max-width:1200px;margin:0 auto;padding:80px 48px 100px;gap:64px;min-height:80vh;}
        .land-hero-text{flex:1;max-width:540px;}
        .land-badge{display:inline-flex;align-items:center;gap:8px;background:rgba(99,102,241,0.1);border:1px solid rgba(99,102,241,0.25);border-radius:100px;padding:6px 16px;font-size:11px;color:#818cf8;font-weight:700;letter-spacing:.08em;margin-bottom:32px;}
        .land-badge-dot{width:7px;height:7px;border-radius:50%;background:#6366f1;display:inline-block;animation:landPulse 2s ease-in-out infinite;}
        @keyframes landPulse{0%,100%{box-shadow:0 0 0 0 rgba(99,102,241,.6)}50%{box-shadow:0 0 0 6px rgba(99,102,241,0)}}
        .land-h1{font-size:clamp(38px,5.2vw,60px);font-weight:800;line-height:1.08;margin:0 0 24px;letter-spacing:-.04em;color:#f8fafc;}
        .land-gradient-text{background:linear-gradient(135deg,#818cf8 0%,#c084fc 40%,#60a5fa 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
        .land-hero-desc{font-size:16px;color:#64748b;line-height:1.8;margin:0 0 36px;max-width:480px;}
        .land-hero-ctas{display:flex;gap:12px;flex-wrap:wrap;}
        .land-btn-primary{display:inline-flex;align-items:center;gap:6px;padding:14px 32px;background:linear-gradient(135deg,#6366f1,#8b5cf6);border:none;border-radius:12px;color:#fff;font-size:15px;font-weight:700;text-decoration:none;cursor:pointer;box-shadow:0 8px 32px rgba(99,102,241,.4),inset 0 1px 0 rgba(255,255,255,.15);transition:all .3s cubic-bezier(.4,0,.2,1);}
        .land-btn-primary:hover{transform:translateY(-2px);box-shadow:0 16px 48px rgba(99,102,241,.55),inset 0 1px 0 rgba(255,255,255,.2);}
        .land-btn-secondary{display:inline-flex;align-items:center;gap:6px;padding:14px 32px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-radius:12px;color:#cbd5e1;font-size:15px;font-weight:600;text-decoration:none;cursor:pointer;transition:all .3s;}
        .land-btn-secondary:hover{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.2);color:#fff;}
        .land-stats{display:flex;gap:40px;margin-top:52px;padding-top:32px;border-top:1px solid rgba(255,255,255,.06);}
        .land-stat-num{display:block;font-size:30px;font-weight:800;color:#a5b4fc;font-variant-numeric:tabular-nums;letter-spacing:-.02em;}
        .land-stat-label{display:block;margin-top:4px;font-size:12px;color:#475569;font-weight:500;letter-spacing:.02em;}

        /* ══ Hero Visual ══ */
        .land-hero-visual{flex:1;display:flex;justify-content:center;align-items:center;position:relative;}
        .land-hero-glow{position:absolute;width:460px;height:460px;background:radial-gradient(circle,rgba(99,102,241,0.18) 0%,rgba(139,92,246,0.10) 40%,transparent 70%);border-radius:50%;animation:isoGP 5.5s ease-in-out infinite;}
        @keyframes isoGP{0%,100%{transform:scale(1);opacity:.6}50%{transform:scale(1.14);opacity:1}}
        .land-lab-art{width:520px;position:relative;z-index:2;filter:drop-shadow(0 28px 80px rgba(99,102,241,0.45));animation:isoFloat 5.5s ease-in-out infinite;}
        @keyframes isoFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-18px)}}

        /* Platform glow breathes */
        .iso-platformGlow{animation:isoPG 3.5s ease-in-out infinite;}
        @keyframes isoPG{0%,100%{opacity:.6}50%{opacity:1}}

        /* Blob breathe */
        .iso-blobA{animation:isoBB 3.8s ease-in-out infinite;}
        .iso-blobB{animation:isoBB 4.5s ease-in-out 1s infinite;}
        @keyframes isoBB{0%,100%{opacity:.55;transform:scale(1)}50%{opacity:1;transform:scale(1.1)}}

        /* Stations stagger in */
        .iso-station{opacity:0;}
        .iso-st1{animation:isoST .6s .18s cubic-bezier(.22,1,.36,1) forwards;}
        .iso-st2{animation:isoST .6s .36s cubic-bezier(.22,1,.36,1) forwards;}
        .iso-st3{animation:isoST .6s .54s cubic-bezier(.22,1,.36,1) forwards;}
        .iso-st4{animation:isoST .6s .72s cubic-bezier(.22,1,.36,1) forwards;}
        .iso-st5{animation:isoST .6s .90s cubic-bezier(.22,1,.36,1) forwards;}
        @keyframes isoST{from{opacity:0;transform:translateY(12px) scale(.93)}to{opacity:1;transform:translateY(0) scale(1)}}

        /* Screen panel fades in */
        .iso-screenPanel{opacity:0;animation:isoFD .7s 1.1s cubic-bezier(.22,1,.36,1) forwards;}
        @keyframes isoFD{from{opacity:0;transform:translateY(-8px) scale(.96)}to{opacity:1;transform:translateY(0) scale(1)}}

        /* Pulsing dots */
        .iso-dot1{animation:isoDT 2.2s 0.0s ease-in-out infinite;}
        .iso-dot2{animation:isoDT 2.2s .55s ease-in-out infinite;}
        .iso-dot3{animation:isoDT 2.2s 1.1s ease-in-out infinite;}
        .iso-dot4{animation:isoDT 2.2s 1.65s ease-in-out infinite;}
        @keyframes isoDT{0%,100%{opacity:.35}50%{opacity:1}}

        /* Cable flow animation */
        .iso-flow{stroke-dashoffset:0;animation:isoFL 1.5s linear infinite;}
        @keyframes isoFL{to{stroke-dashoffset:-30}}

        /* Paper pages stagger in */
        .iso-pg{opacity:0;}
        .iso-pg5{animation:isoPAGE .4s .22s ease forwards;}
        .iso-pg4{animation:isoPAGE .4s .34s ease forwards;}
        .iso-pg3{animation:isoPAGE .4s .46s ease forwards;}
        .iso-pg2{animation:isoPAGE .4s .58s ease forwards;}
        .iso-pg1{animation:isoPAGE .4s .70s ease forwards;}
        @keyframes isoPAGE{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}

        /* OR text fades */
        .iso-or{opacity:0;}
        .iso-or1{animation:isoFD2 .3s .95s ease forwards;}
        .iso-or2{animation:isoFD2 .3s 1.15s ease forwards;}
        @keyframes isoFD2{from{opacity:0}to{opacity:1}}

        /* Approved badge */
        .iso-approved{opacity:0;animation:isoFD2 .4s 1.4s ease forwards;}

        /* Paper glow breathe */
        .iso-paperGlow{animation:isoPAG 3s ease-in-out infinite;}
        @keyframes isoPAG{0%,100%{opacity:.65}50%{opacity:1}}

        /* Scan line sweep */
        .iso-scan{animation:isoSCAN 2.8s ease-in-out .8s infinite;transform-origin:0 0;}
        @keyframes isoSCAN{0%{transform:translateY(0);opacity:.92}78%{transform:translateY(162px);opacity:.88}100%{transform:translateY(162px);opacity:0}}
        .iso-scanPanel{animation:isoSCAN2 3s ease-in-out 1.2s infinite;transform-origin:0 0;}
        @keyframes isoSCAN2{0%{transform:translateY(0);opacity:.9}80%{transform:translateY(108px);opacity:.85}100%{transform:translateY(108px);opacity:0}}

        /* OR badge chips */
        .iso-orbadge{opacity:0;}
        .iso-ob1{animation:isoFD2 .3s 1.3s ease forwards;}
        .iso-ob2{animation:isoFD2 .3s 1.5s ease forwards;}

        /* Sparkles */
        .iso-sp1{animation:isoSPK 2.8s 0.0s ease-in-out infinite alternate;}
        .iso-sp2{animation:isoSPK 2.5s .4s  ease-in-out infinite alternate;}
        .iso-sp3{animation:isoSPK 3.0s .8s  ease-in-out infinite alternate;}
        .iso-sp4{animation:isoSPK 2.4s 1.2s ease-in-out infinite alternate;}
        .iso-sp5{animation:isoSPK 2.9s .6s  ease-in-out infinite alternate;}
        .iso-sp6{animation:isoSPK 2.6s 1.0s ease-in-out infinite alternate;}
        @keyframes isoSPK{0%{opacity:.08;transform:scale(.6)}100%{opacity:.85;transform:scale(1.4)}}

        /* ══ Trust Bar ══ */
        .land-trust{display:flex;align-items:center;justify-content:center;gap:48px;flex-wrap:wrap;max-width:1200px;margin:0 auto;padding:40px 48px;border-top:1px solid rgba(255,255,255,.04);border-bottom:1px solid rgba(255,255,255,.04);}
        .land-trust-item{display:flex;align-items:center;gap:10px;font-size:13px;color:#475569;font-weight:500;}
        .land-trust-icon{font-size:16px;display:flex;}

        /* ══ Sections ══ */
        .land-section{max-width:1200px;margin:0 auto;padding:100px 48px;}
        .land-section-header{text-align:center;margin-bottom:64px;}
        .land-section-tag{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#6366f1;margin-bottom:16px;background:rgba(99,102,241,0.1);padding:4px 14px;border-radius:100px;}
        .land-section-tag-purple{color:#a78bfa;background:rgba(139,92,246,0.1);}
        .land-h2{font-size:clamp(28px,3.5vw,40px);font-weight:800;color:#f1f5f9;margin:0 0 12px;letter-spacing:-.03em;line-height:1.2;}
        .land-section-desc{color:#475569;font-size:15px;max-width:480px;margin:0 auto;line-height:1.7;}

        /* ══ Features ══ */
        .land-features-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;}
        .land-feature-card{background:rgba(255,255,255,.02);border:1px solid rgba(255,255,255,.06);border-radius:20px;padding:32px;transition:all .4s cubic-bezier(.4,0,.2,1);position:relative;overflow:hidden;}
        .land-feature-card::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,var(--accent),transparent);opacity:0;transition:opacity .4s;}
        .land-feature-card:hover{background:rgba(99,102,241,.06);border-color:rgba(99,102,241,.2);transform:translateY(-8px);box-shadow:0 20px 60px rgba(99,102,241,.1),0 0 0 1px rgba(99,102,241,.08);}
        .land-feature-card:hover::before{opacity:1;}
        .land-feature-icon{width:52px;height:52px;border-radius:14px;border:1px solid;display:flex;align-items:center;justify-content:center;font-size:20px;margin-bottom:20px;transition:transform .3s;}
        .land-feature-card:hover .land-feature-icon{transform:scale(1.1);}
        .land-feature-title{margin:0 0 8px;font-size:16px;font-weight:700;color:#e2e8f0;}
        .land-feature-desc{margin:0;font-size:13.5px;color:#64748b;line-height:1.75;}

        /* ══ Steps ══ */
        .land-steps-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:28px;position:relative;text-align:center;}
        .land-steps-line{position:absolute;top:42px;left:12.5%;right:12.5%;height:2px;background:linear-gradient(90deg,rgba(99,102,241,.05),rgba(99,102,241,.35),rgba(139,92,246,.35),rgba(99,102,241,.05));z-index:0;border-radius:2px;}
        .land-step{position:relative;z-index:1;}
        .land-step-circle{width:64px;height:64px;border-radius:50%;background:linear-gradient(135deg,rgba(99,102,241,.15),rgba(139,92,246,.1));border:2px solid rgba(99,102,241,.3);display:flex;align-items:center;justify-content:center;margin:0 auto 20px;font-size:22px;color:#a5b4fc;position:relative;box-shadow:0 4px 24px rgba(99,102,241,.15);transition:all .3s;}
        .land-step:hover .land-step-circle{transform:scale(1.12);box-shadow:0 8px 36px rgba(99,102,241,.35);border-color:rgba(99,102,241,.6);}
        .land-step-num{position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;background:linear-gradient(135deg,#6366f1,#8b5cf6);font-size:10px;font-weight:800;color:#fff;display:flex;align-items:center;justify-content:center;}
        .land-step-title{margin:0 0 8px;font-size:15px;font-weight:700;color:#e2e8f0;}
        .land-step-desc{margin:0;font-size:12.5px;color:#64748b;line-height:1.7;padding:0 4px;}

        /* ══ CTA ══ */
        .land-cta{background:linear-gradient(135deg,rgba(99,102,241,.12) 0%,rgba(139,92,246,.08) 100%);border:1px solid rgba(99,102,241,.2);border-radius:28px;padding:72px 48px;text-align:center;position:relative;overflow:hidden;}
        .land-cta-glow{position:absolute;border-radius:50%;pointer-events:none;}
        .land-cta-glow-1{top:-80px;right:-80px;width:240px;height:240px;background:radial-gradient(circle,rgba(139,92,246,.18),transparent 70%);}
        .land-cta-glow-2{bottom:-60px;left:-60px;width:200px;height:200px;background:radial-gradient(circle,rgba(99,102,241,.15),transparent 70%);}
        .land-cta-title{font-size:clamp(24px,3vw,34px);font-weight:800;color:#f1f5f9;margin:0 0 12px;letter-spacing:-.02em;position:relative;}
        .land-cta-desc{color:#64748b;font-size:15px;margin:0 0 36px;position:relative;}
        .land-cta-actions{display:flex;gap:14px;justify-content:center;position:relative;flex-wrap:wrap;}

        /* ══ Footer ══ */
        .land-footer{border-top:1px solid rgba(255,255,255,.05);max-width:1200px;margin:0 auto;padding:0 48px;}
        .land-footer-top{display:grid;grid-template-columns:2fr 1fr 1fr;gap:48px;padding:56px 0 48px;}
        .land-footer-logo{height:30px;opacity:.7;margin-bottom:16px;display:block;}
        .land-footer-tagline{color:#475569;font-size:13px;line-height:1.7;margin:0;max-width:300px;}
        .land-footer-col{display:flex;flex-direction:column;gap:10px;}
        .land-footer-heading{font-size:13px;font-weight:700;color:#94a3b8;margin:0 0 8px;letter-spacing:.03em;}
        .land-footer-link{color:#475569;text-decoration:none;font-size:13px;transition:color .2s;}
        .land-footer-link:hover{color:#a5b4fc;}
        .land-footer-bottom{border-top:1px solid rgba(255,255,255,.04);padding:20px 0;text-align:center;}
        .land-footer-bottom p{color:#334155;font-size:12px;margin:0;}

        /* ══ Responsive ══ */
        @media(max-width:1024px){
          .land-hero{flex-direction:column;text-align:center;padding:60px 32px 80px;min-height:auto;gap:48px;}
          .land-hero-text{max-width:100%;}
          .land-hero-desc{margin-left:auto;margin-right:auto;}
          .land-hero-ctas{justify-content:center;}
          .land-stats{justify-content:center;}
          .land-hero-visual{order:-1;}
          .land-features-grid{grid-template-columns:repeat(2,1fr);}
          .land-steps-grid{grid-template-columns:repeat(2,1fr);gap:40px;}
          .land-steps-line{display:none;}
          .land-footer-top{grid-template-columns:1fr 1fr;gap:36px;}
          .land-footer-brand{grid-column:1/-1;}
        }
        @media(max-width:768px){
          .land-nav-inner{padding:14px 24px;}
          .land-nav-links{display:none;}
          .land-nav-actions{display:none;}
          .land-hamburger{display:block;}
          .land-mobile-menu{display:flex;padding:12px 24px 20px;}
          .land-hero{padding:48px 24px 60px;}
          .land-h1{font-size:34px;}
          .land-hero-desc{font-size:15px;}
          .land-stats{gap:28px;flex-wrap:wrap;}
          .land-stat-num{font-size:24px;}
          .land-lab-art{width:400px;}
          .land-hero-glow{width:360px;height:360px;}
          .land-section{padding:60px 24px;}
          .land-features-grid{grid-template-columns:1fr;gap:16px;}
          .land-steps-grid{grid-template-columns:1fr 1fr;}
          .land-trust{gap:24px;padding:32px 24px;}
          .land-trust-item{font-size:12px;}
          .land-cta{padding:48px 24px;border-radius:20px;}
          .land-footer{padding:0 24px;}
          .land-footer-top{grid-template-columns:1fr;gap:32px;}
        }
        @media(max-width:480px){
          .land-h1{font-size:28px;}
          .land-hero-ctas{flex-direction:column;align-items:stretch;}
          .land-btn-primary,.land-btn-secondary{text-align:center;justify-content:center;}
          .land-stats{flex-direction:column;gap:16px;align-items:center;}
          .land-lab-art{width:310px;}
          .land-hero-glow{width:280px;height:280px;}
          .land-steps-grid{grid-template-columns:1fr;}
          .land-trust{flex-direction:column;gap:16px;align-items:center;}
        }
      `}</style>
    </div>
  );
}

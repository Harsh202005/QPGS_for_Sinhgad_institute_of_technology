import { motion } from "framer-motion";

/**
 * IllustrationPanel — the right-column isometric 3D illustration
 * Animations:
 *   - Entry: fade in + float up from 30px (delay 0.3s)
 *   - Continuous: slow up/down float loop
 *   - Background: radial glow pulse (scale 1→1.1, 5s infinite)
 *   - Circuit tubes: animated via CSS stroke-dashoffset (iso-flow class)
 */
export default function IllustrationPanel() {
  return (
    <div style={{ position: "relative", flex: 1, display: "flex", justifyContent: "center", alignItems: "center" }}>

      {/* Radial background pulse glow */}
      <motion.div
        animate={{ scale: [1, 1.1, 1], opacity: [0.13, 0.22, 0.13] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: "absolute",
          width: "520px", height: "520px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(139,92,246,0.35) 0%, rgba(99,102,241,0.12) 50%, transparent 70%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* Illustration: entry fade+float, then continuous float loop */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: [0, -10, 0] }}
        transition={{
          opacity: { duration: 0.7, delay: 0.3, ease: [0.4, 0, 0.2, 1] },
          y: {
            delay: 0.3,
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
            times: [0, 0.5, 1],
          },
        }}
        style={{ position: "relative", zIndex: 1 }}
      >
        <svg
          viewBox="0 0 600 620"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            width: "520px",
            filter: "drop-shadow(0 28px 80px rgba(99,102,241,0.45))",
          }}
        >
          <defs>
            {/* Platform gradients */}
            <linearGradient id="il-gPfTop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2a3d9f"/><stop offset="100%" stopColor="#1a2878"/>
            </linearGradient>
            <linearGradient id="il-gPfL" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0f1550"/><stop offset="100%" stopColor="#192068"/>
            </linearGradient>
            <linearGradient id="il-gPfR" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1e2a80"/><stop offset="100%" stopColor="#0e1445"/>
            </linearGradient>
            {/* Cube face gradients */}
            <linearGradient id="il-gCubeTop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#252e85"/><stop offset="100%" stopColor="#1a2270"/>
            </linearGradient>
            <linearGradient id="il-gCubeL" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0d1248"/><stop offset="100%" stopColor="#161d68"/>
            </linearGradient>
            <linearGradient id="il-gCubeR" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1a2272"/><stop offset="100%" stopColor="#0c1140"/>
            </linearGradient>
            {/* Paper gradients */}
            <linearGradient id="il-gPaper1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e8eeff"/><stop offset="100%" stopColor="#b8caff"/>
            </linearGradient>
            <linearGradient id="il-gPaper2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ccd8ff"/><stop offset="100%" stopColor="#9ab2ff"/>
            </linearGradient>
            <linearGradient id="il-gPaper3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#afc0ff"/><stop offset="100%" stopColor="#8098ee"/>
            </linearGradient>
            <linearGradient id="il-gPaperGlow" x1="0.5" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="rgba(139,92,246,0.9)"/>
              <stop offset="100%" stopColor="rgba(99,102,241,0)"/>
            </linearGradient>
            <linearGradient id="il-gScan" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(99,102,241,0)"/>
              <stop offset="45%" stopColor="rgba(167,139,250,1)"/>
              <stop offset="100%" stopColor="rgba(99,102,241,0)"/>
            </linearGradient>
            <linearGradient id="il-gScreen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1c2875"/><stop offset="100%" stopColor="#111a55"/>
            </linearGradient>
            <linearGradient id="il-gCable" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6366f1"/><stop offset="100%" stopColor="#8b5cf6"/>
            </linearGradient>
            <radialGradient id="il-gUnderGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(139,92,246,0.55)"/>
              <stop offset="60%" stopColor="rgba(99,102,241,0.18)"/>
              <stop offset="100%" stopColor="rgba(99,102,241,0)"/>
            </radialGradient>
            <radialGradient id="il-gPaperUnder" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(167,139,250,0.7)"/>
              <stop offset="100%" stopColor="rgba(99,102,241,0)"/>
            </radialGradient>
            {/* Filters */}
            <filter id="il-fBlur" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="20"/>
            </filter>
            <filter id="il-fBlurMd" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="10"/>
            </filter>
            <filter id="il-fBlurSm" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="5"/>
            </filter>
            <filter id="il-fBlurXs" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3"/>
            </filter>
            <filter id="il-fShadow">
              <feDropShadow dx="0" dy="8" stdDeviation="14" floodColor="rgba(80,60,200,0.55)"/>
            </filter>
            <filter id="il-fShadowSm">
              <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="rgba(80,60,200,0.45)"/>
            </filter>
            <filter id="il-fPaperShadow">
              <feDropShadow dx="4" dy="8" stdDeviation="12" floodColor="rgba(40,30,120,0.6)"/>
            </filter>
          </defs>

          {/* BG GLOW */}
          <ellipse cx="310" cy="320" rx="240" ry="200" fill="url(#il-gUnderGlow)" filter="url(#il-fBlur)" className="iso-blobA"/>
          <ellipse cx="310" cy="300" rx="130" ry="110" fill="rgba(139,92,246,0.12)" filter="url(#il-fBlurMd)" className="iso-blobB"/>

          {/* SPARKLES */}
          <circle cx="30"  cy="100" r="2.5" fill="#a78bfa" className="iso-sp iso-sp1"/>
          <circle cx="555" cy="88"  r="2"   fill="#818cf8" className="iso-sp iso-sp2"/>
          <circle cx="570" cy="360" r="2.5" fill="#c4b5fd" className="iso-sp iso-sp3"/>
          <circle cx="15"  cy="470" r="3"   fill="#6366f1" className="iso-sp iso-sp4"/>
          <circle cx="165" cy="565" r="2"   fill="#a5b4fc" className="iso-sp iso-sp5"/>
          <circle cx="450" cy="568" r="2.5" fill="#8b5cf6" className="iso-sp iso-sp6"/>
          <g className="iso-sp iso-sp2" transform="translate(88,62)">
            <line x1="-5" y1="0" x2="5" y2="0" stroke="#a5b4fc" strokeWidth="1.2" strokeLinecap="round"/>
            <line x1="0" y1="-5" x2="0" y2="5" stroke="#a5b4fc" strokeWidth="1.2" strokeLinecap="round"/>
          </g>
          <g className="iso-sp iso-sp4" transform="translate(510,178)">
            <line x1="-4" y1="0" x2="4" y2="0" stroke="#818cf8" strokeWidth="1" strokeLinecap="round"/>
            <line x1="0" y1="-4" x2="0" y2="4" stroke="#818cf8" strokeWidth="1" strokeLinecap="round"/>
          </g>

          {/* FLOATING GROUP */}
          <g className="iso-float">

            {/* MAIN PLATFORM */}
            <ellipse cx="300" cy="280" rx="175" ry="95" fill="url(#il-gUnderGlow)" filter="url(#il-fBlur)" className="iso-platformGlow"/>

            {/* TOP FACE */}
            <polygon points="300,195 445,278 300,360 155,278"
              fill="url(#il-gPfTop)" stroke="rgba(180,160,255,0.7)" strokeWidth="1.5"/>
            {/* LEFT FACE */}
            <polygon points="155,278 300,360 300,432 155,350"
              fill="url(#il-gPfL)" stroke="rgba(99,102,241,0.45)" strokeWidth="1"/>
            {/* RIGHT FACE */}
            <polygon points="300,360 445,278 445,350 300,432"
              fill="url(#il-gPfR)" stroke="rgba(99,102,241,0.35)" strokeWidth="1"/>

            {/* Grid lines on top */}
            <line x1="228" y1="237" x2="372" y2="319" stroke="rgba(180,160,255,0.18)" strokeWidth="0.9"/>
            <line x1="264" y1="216" x2="408" y2="298" stroke="rgba(180,160,255,0.12)" strokeWidth="0.9"/>
            <line x1="192" y1="318" x2="336" y2="236" stroke="rgba(180,160,255,0.18)" strokeWidth="0.9"/>
            <line x1="228" y1="339" x2="372" y2="257" stroke="rgba(180,160,255,0.12)" strokeWidth="0.9"/>

            {/* Platform rim lights */}
            <line x1="300" y1="195" x2="445" y2="278" stroke="rgba(210,190,255,0.72)" strokeWidth="2.5"/>
            <line x1="300" y1="195" x2="155" y2="278" stroke="rgba(210,190,255,0.48)" strokeWidth="2.5"/>
            <line x1="155" y1="350" x2="300" y2="432" stroke="rgba(99,102,241,0.28)" strokeWidth="1"/>
            <line x1="300" y1="432" x2="445" y2="350" stroke="rgba(99,102,241,0.22)" strokeWidth="1"/>
            <line x1="155" y1="278" x2="155" y2="350" stroke="rgba(99,102,241,0.35)" strokeWidth="1"/>
            <line x1="445" y1="278" x2="445" y2="350" stroke="rgba(99,102,241,0.28)" strokeWidth="1"/>

            {/* Top face inner glow */}
            <ellipse cx="300" cy="278" rx="100" ry="50" fill="rgba(139,92,246,0.14)" filter="url(#il-fBlurSm)"/>

            {/* ═══ CABLES ═══ */}

            {/* Cable: Questions (top-left) → platform */}
            <path d="M112,215 C145,215 160,232 178,245 C196,258 215,265 240,272" fill="none" stroke="rgba(99,102,241,0.35)" strokeWidth="18" strokeLinecap="round" filter="url(#il-fBlurXs)"/>
            <path d="M112,215 C145,215 160,232 178,245 C196,258 215,265 240,272" fill="none" stroke="rgba(30,40,120,0.9)" strokeWidth="10" strokeLinecap="round"/>
            <path d="M112,215 C145,215 160,232 178,245 C196,258 215,265 240,272" fill="none" stroke="rgba(99,102,241,0.7)" strokeWidth="6" strokeLinecap="round"/>
            <path d="M112,215 C145,215 160,232 178,245 C196,258 215,265 240,272" fill="none" stroke="rgba(167,139,250,0.9)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="9 6" className="iso-flow"/>
            <circle r="6" fill="rgba(167,139,250,0.95)" filter="url(#il-fBlurXs)">
              <animateMotion dur="2.4s" repeatCount="indefinite" path="M112,215 C145,215 160,232 178,245 C196,258 215,265 240,272"/>
            </circle>

            {/* Cable: Intelligent Bank (bottom-left) → platform */}
            <path d="M110,370 C142,368 162,362 182,352 C202,342 218,336 242,330" fill="none" stroke="rgba(99,102,241,0.32)" strokeWidth="16" strokeLinecap="round" filter="url(#il-fBlurXs)"/>
            <path d="M110,370 C142,368 162,362 182,352 C202,342 218,336 242,330" fill="none" stroke="rgba(25,35,110,0.9)" strokeWidth="9" strokeLinecap="round"/>
            <path d="M110,370 C142,368 162,362 182,352 C202,342 218,336 242,330" fill="none" stroke="rgba(99,102,241,0.65)" strokeWidth="5.5" strokeLinecap="round"/>
            <path d="M110,370 C142,368 162,362 182,352 C202,342 218,336 242,330" fill="none" stroke="rgba(167,139,250,0.88)" strokeWidth="2" strokeLinecap="round" strokeDasharray="8 6" className="iso-flow"/>
            <circle r="5.5" fill="rgba(167,139,250,0.95)" filter="url(#il-fBlurXs)">
              <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.6s" path="M110,370 C142,368 162,362 182,352 C202,342 218,336 242,330"/>
            </circle>

            {/* Cable: Difficulty Balance (bottom-center) → platform */}
            <path d="M300,450 C300,445 300,442 300,438" fill="none" stroke="rgba(251,191,36,0.35)" strokeWidth="16" strokeLinecap="round" filter="url(#il-fBlurXs)"/>
            <path d="M300,450 C300,445 300,442 300,438" fill="none" stroke="rgba(120,90,10,0.9)" strokeWidth="9" strokeLinecap="round"/>
            <path d="M300,450 C300,445 300,442 300,438" fill="none" stroke="rgba(251,191,36,0.7)" strokeWidth="5.5" strokeLinecap="round"/>
            <path d="M300,508 L300,450" fill="none" stroke="rgba(251,191,36,0.32)" strokeWidth="16" strokeLinecap="round" filter="url(#il-fBlurXs)"/>
            <path d="M300,508 L300,450" fill="none" stroke="rgba(100,75,10,0.88)" strokeWidth="9" strokeLinecap="round"/>
            <path d="M300,508 L300,450" fill="none" stroke="rgba(251,191,36,0.65)" strokeWidth="5.5" strokeLinecap="round"/>
            <path d="M300,508 L300,450" fill="none" stroke="rgba(253,211,77,0.92)" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="7 5" className="iso-flow"/>
            <circle r="5.5" fill="rgba(253,211,77,0.95)" filter="url(#il-fBlurXs)">
              <animateMotion dur="1.7s" repeatCount="indefinite" path="M300,508 L300,450"/>
            </circle>

            {/* Cable: Effortless Pipeline (right) → platform */}
            <path d="M490,340 C470,338 455,334 442,328 C428,322 418,316 408,308" fill="none" stroke="rgba(52,211,153,0.32)" strokeWidth="16" strokeLinecap="round" filter="url(#il-fBlurXs)"/>
            <path d="M490,340 C470,338 455,334 442,328 C428,322 418,316 408,308" fill="none" stroke="rgba(10,50,35,0.9)" strokeWidth="9" strokeLinecap="round"/>
            <path d="M490,340 C470,338 455,334 442,328 C428,322 418,316 408,308" fill="none" stroke="rgba(52,211,153,0.65)" strokeWidth="5.5" strokeLinecap="round"/>
            <path d="M490,340 C470,338 455,334 442,328 C428,322 418,316 408,308" fill="none" stroke="rgba(110,240,185,0.9)" strokeWidth="2" strokeLinecap="round" strokeDasharray="8 6" className="iso-flow"/>
            <circle r="5.5" fill="rgba(110,240,185,0.95)" filter="url(#il-fBlurXs)">
              <animateMotion dur="2.0s" repeatCount="indefinite" begin="-0.4s" path="M490,340 C470,338 455,334 442,328 C428,322 418,316 408,308"/>
            </circle>

            {/* Cable: Customization (top-right) → platform */}
            <path d="M488,220 C468,220 455,228 440,238 C425,248 415,258 400,268" fill="none" stroke="rgba(99,102,241,0.33)" strokeWidth="16" strokeLinecap="round" filter="url(#il-fBlurXs)"/>
            <path d="M488,220 C468,220 455,228 440,238 C425,248 415,258 400,268" fill="none" stroke="rgba(28,38,118,0.9)" strokeWidth="9" strokeLinecap="round"/>
            <path d="M488,220 C468,220 455,228 440,238 C425,248 415,258 400,268" fill="none" stroke="rgba(99,102,241,0.68)" strokeWidth="5.5" strokeLinecap="round"/>
            <path d="M488,220 C468,220 455,228 440,238 C425,248 415,258 400,268" fill="none" stroke="rgba(167,139,250,0.9)" strokeWidth="2" strokeLinecap="round" strokeDasharray="9 6" className="iso-flow"/>
            <circle r="5.5" fill="rgba(192,168,255,0.95)" filter="url(#il-fBlurXs)">
              <animateMotion dur="2.2s" repeatCount="indefinite" begin="-0.9s" path="M488,220 C468,220 455,228 440,238 C425,248 415,258 400,268"/>
            </circle>

            {/* ═══ PAPER STACK ═══ */}
            <ellipse cx="300" cy="295" rx="95" ry="65" fill="url(#il-gPaperUnder)" filter="url(#il-fBlurMd)" className="iso-paperGlow"/>

            {/* Pages (back to front) */}
            <g className="iso-pg iso-pg5" transform="rotate(-9,300,240)">
              <rect x="238" y="118" width="124" height="168" rx="4" fill="#8098ee" stroke="rgba(120,140,220,0.4)" strokeWidth="0.8" filter="url(#il-fPaperShadow)"/>
            </g>
            <g className="iso-pg iso-pg4" transform="rotate(-6,300,240)">
              <rect x="238" y="118" width="124" height="168" rx="4" fill="#9ab2ff" stroke="rgba(140,160,240,0.5)" strokeWidth="0.8" filter="url(#il-fPaperShadow)"/>
            </g>
            <g className="iso-pg iso-pg3" transform="rotate(-3,300,240)">
              <rect x="238" y="118" width="124" height="168" rx="4" fill="url(#il-gPaper3)" stroke="rgba(160,180,255,0.6)" strokeWidth="0.8" filter="url(#il-fPaperShadow)"/>
            </g>
            <g className="iso-pg iso-pg2" transform="rotate(0,300,240)">
              <rect x="238" y="118" width="124" height="168" rx="4" fill="url(#il-gPaper2)" stroke="rgba(180,200,255,0.7)" strokeWidth="1" filter="url(#il-fPaperShadow)"/>
            </g>
            <g className="iso-pg iso-pg1" transform="rotate(3,300,240)">
              <rect x="238" y="118" width="124" height="168" rx="4" fill="url(#il-gPaper1)" stroke="rgba(200,215,255,0.85)" strokeWidth="1.2" filter="url(#il-fPaperShadow)"/>

              {/* Paper content lines */}
              <rect x="252" y="132" width="96" height="5"   rx="2" fill="rgba(60,80,180,0.55)"/>
              <rect x="252" y="141" width="68" height="3.5" rx="2" fill="rgba(60,80,180,0.35)"/>
              <rect x="252" y="153" width="88" height="3.5" rx="2" fill="rgba(60,80,180,0.38)"/>
              <rect x="252" y="160" width="72" height="3"   rx="2" fill="rgba(60,80,180,0.28)"/>
              <rect x="252" y="170" width="84" height="3.5" rx="2" fill="rgba(60,80,180,0.38)"/>
              <rect x="252" y="177" width="60" height="3"   rx="2" fill="rgba(60,80,180,0.25)"/>

              {/* OR dividers */}
              <line x1="258" y1="192" x2="278" y2="192" stroke="rgba(80,100,200,0.5)" strokeWidth="0.8"/>
              <text x="293" y="195" textAnchor="middle" fill="rgba(60,80,180,0.8)" fontSize="7" fontWeight="800" fontFamily="sans-serif" letterSpacing="2" className="iso-or iso-or1">OR</text>
              <line x1="308" y1="192" x2="328" y2="192" stroke="rgba(80,100,200,0.5)" strokeWidth="0.8"/>

              <rect x="252" y="200" width="76" height="3.5" rx="2" fill="rgba(60,80,180,0.35)"/>
              <rect x="252" y="207" width="55" height="3"   rx="2" fill="rgba(60,80,180,0.25)"/>

              <line x1="258" y1="220" x2="278" y2="220" stroke="rgba(80,100,200,0.5)" strokeWidth="0.8"/>
              <text x="293" y="223" textAnchor="middle" fill="rgba(60,80,180,0.8)" fontSize="7" fontWeight="800" fontFamily="sans-serif" letterSpacing="2" className="iso-or iso-or2">OR</text>
              <line x1="308" y1="220" x2="328" y2="220" stroke="rgba(80,100,200,0.5)" strokeWidth="0.8"/>

              <rect x="252" y="228" width="82" height="3.5" rx="2" fill="rgba(60,80,180,0.35)"/>
              <rect x="252" y="235" width="62" height="3"   rx="2" fill="rgba(60,80,180,0.25)"/>

              {/* Difficulty dots */}
              <circle cx="258" cy="254" r="3.5" fill="rgba(52,211,153,0.9)"/>
              <circle cx="270" cy="254" r="3.5" fill="rgba(251,191,36,0.9)"/>
              <circle cx="282" cy="254" r="3.5" fill="rgba(248,113,113,0.9)"/>

              {/* Approved stamp */}
              <rect x="252" y="264" width="60" height="14" rx="6" fill="rgba(34,197,94,0.15)" stroke="rgba(34,197,94,0.5)" strokeWidth="0.8" className="iso-approved"/>
              <path d="M261 271 L263 273 L267 269" stroke="#4ade80" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" className="iso-approved"/>
              <rect x="271" y="269" width="28" height="3" rx="1" fill="rgba(74,222,128,0.6)" className="iso-approved"/>
            </g>

            {/* Paper scan line */}
            <rect x="238" y="118" width="124" height="3" rx="1" fill="url(#il-gScan)" className="iso-scan" transform="rotate(3,300,240)"/>

            {/* ═══ CUBE STATIONS ═══ */}

            {/* Station: Questions (top-left) */}
            <g className="iso-station iso-st1" filter="url(#il-fShadow)">
              <polygon points="80,188 126,212 80,236 34,212" fill="url(#il-gCubeTop)" stroke="rgba(167,139,250,0.65)" strokeWidth="1.2"/>
              <polygon points="34,212 80,236 80,270 34,246"  fill="url(#il-gCubeL)" stroke="rgba(99,102,241,0.4)" strokeWidth="1"/>
              <polygon points="80,236 126,212 126,246 80,270" fill="url(#il-gCubeR)" stroke="rgba(99,102,241,0.3)" strokeWidth="1"/>
              <line x1="80" y1="188" x2="126" y2="212" stroke="rgba(210,190,255,0.6)" strokeWidth="1.8"/>
              <line x1="80" y1="188" x2="34"  y2="212" stroke="rgba(210,190,255,0.4)" strokeWidth="1.8"/>
              {/* Icon: stacked cards */}
              <rect x="64" y="194" width="18" height="13" rx="2.5" fill="rgba(99,102,241,0.2)" stroke="rgba(99,102,241,0.5)" strokeWidth="0.8" transform="rotate(-4,73,200)"/>
              <rect x="67" y="191" width="18" height="13" rx="2.5" fill="rgba(99,102,241,0.35)" stroke="rgba(99,102,241,0.6)" strokeWidth="0.8" transform="rotate(1,76,197)"/>
              <rect x="70" y="188" width="18" height="13" rx="2.5" fill="rgba(99,102,241,0.55)" stroke="rgba(167,139,250,0.75)" strokeWidth="0.8"/>
              <rect x="73" y="192" width="11" height="2" rx="1" fill="rgba(220,210,255,0.7)"/>
              <rect x="73" y="196" width="8"  height="1.5" rx="1" fill="rgba(220,210,255,0.45)"/>
              <text x="80" y="284" textAnchor="middle" fill="rgba(165,180,252,0.95)" fontSize="10" fontWeight="700" fontFamily="Inter,system-ui,sans-serif">Questions</text>
              <text x="80" y="296" textAnchor="middle" fill="rgba(100,116,139,0.7)" fontSize="7.5" fontFamily="Inter,system-ui,sans-serif">Source Pool</text>
              <circle cx="124" cy="196" r="5.5" fill="#6366f1" filter="url(#il-fBlurXs)" className="iso-dot iso-dot1"/>
            </g>

            {/* Station: Intelligent Bank (bottom-left) */}
            <g className="iso-station iso-st2" filter="url(#il-fShadow)">
              <polygon points="78,356 124,380 78,404 32,380" fill="url(#il-gCubeTop)" stroke="rgba(139,92,246,0.65)" strokeWidth="1.2"/>
              <polygon points="32,380 78,404 78,438 32,414"  fill="url(#il-gCubeL)" stroke="rgba(99,102,241,0.38)" strokeWidth="1"/>
              <polygon points="78,404 124,380 124,414 78,438" fill="url(#il-gCubeR)" stroke="rgba(99,102,241,0.28)" strokeWidth="1"/>
              <line x1="78" y1="356" x2="124" y2="380" stroke="rgba(200,180,255,0.58)" strokeWidth="1.8"/>
              <line x1="78" y1="356" x2="32"  y2="380" stroke="rgba(200,180,255,0.38)" strokeWidth="1.8"/>
              {/* Icon: database cylinders */}
              <ellipse cx="78" cy="362" rx="14" ry="4" fill="rgba(139,92,246,0.25)" stroke="rgba(139,92,246,0.58)" strokeWidth="0.9"/>
              <rect x="64" y="362" width="28" height="11" fill="rgba(139,92,246,0.15)" stroke="rgba(139,92,246,0.38)" strokeWidth="0.7"/>
              <ellipse cx="78" cy="373" rx="14" ry="4" fill="rgba(139,92,246,0.28)" stroke="rgba(139,92,246,0.55)" strokeWidth="0.9"/>
              <ellipse cx="78" cy="367" rx="14" ry="4" fill="none" stroke="rgba(139,92,246,0.22)" strokeWidth="0.6"/>
              <circle cx="72" cy="367" r="1.3" fill="rgba(192,168,255,0.7)"/>
              <circle cx="78" cy="367" r="1.3" fill="rgba(192,168,255,0.9)"/>
              <circle cx="84" cy="367" r="1.3" fill="rgba(192,168,255,0.7)"/>
              <text x="78" y="452" textAnchor="middle" fill="rgba(167,139,250,0.95)" fontSize="10" fontWeight="700" fontFamily="Inter,system-ui,sans-serif">Intelligent Bank</text>
              <text x="78" y="464" textAnchor="middle" fill="rgba(100,116,139,0.7)" fontSize="7.5" fontFamily="Inter,system-ui,sans-serif">AI-Powered</text>
              <circle cx="122" cy="364" r="5.5" fill="#8b5cf6" filter="url(#il-fBlurXs)" className="iso-dot iso-dot2"/>
            </g>

            {/* Station: Difficulty Balance (bottom-center) */}
            <g className="iso-station iso-st3" filter="url(#il-fShadow)">
              <polygon points="300,452 346,476 300,500 254,476" fill="url(#il-gCubeTop)" stroke="rgba(52,211,153,0.6)" strokeWidth="1.2"/>
              <polygon points="254,476 300,500 300,534 254,510" fill="url(#il-gCubeL)" stroke="rgba(52,211,153,0.32)" strokeWidth="1"/>
              <polygon points="300,500 346,476 346,510 300,534" fill="url(#il-gCubeR)" stroke="rgba(52,211,153,0.25)" strokeWidth="1"/>
              <line x1="300" y1="452" x2="346" y2="476" stroke="rgba(110,240,185,0.55)" strokeWidth="1.8"/>
              <line x1="300" y1="452" x2="254" y2="476" stroke="rgba(110,240,185,0.38)" strokeWidth="1.8"/>
              {/* Icon: pen nib */}
              <path d="M292,458 L308,458 L312,470 L300,475 L288,470 Z" fill="rgba(251,191,36,0.6)" stroke="rgba(251,191,36,0.85)" strokeWidth="0.9"/>
              <path d="M296,470 L304,470 L300,476 Z" fill="rgba(251,191,36,0.9)" stroke="rgba(253,211,77,0.95)" strokeWidth="0.6"/>
              <circle cx="300" cy="462" r="3" fill="rgba(253,211,77,0.5)" stroke="rgba(251,191,36,0.7)" strokeWidth="0.7"/>
              <text x="300" y="548" textAnchor="middle" fill="rgba(52,211,153,0.95)" fontSize="10" fontWeight="700" fontFamily="Inter,system-ui,sans-serif">Difficulty Balance</text>
              <text x="300" y="560" textAnchor="middle" fill="rgba(100,116,139,0.7)" fontSize="7.5" fontFamily="Inter,system-ui,sans-serif">Smart Ratio</text>
            </g>

            {/* Station: Effortless Pipeline (right) */}
            <g className="iso-station iso-st4" filter="url(#il-fShadow)">
              <polygon points="462,308 508,332 462,356 416,332" fill="url(#il-gCubeTop)" stroke="rgba(52,211,153,0.6)" strokeWidth="1.2"/>
              <polygon points="416,332 462,356 462,390 416,366" fill="url(#il-gCubeL)" stroke="rgba(52,211,153,0.32)" strokeWidth="1"/>
              <polygon points="462,356 508,332 508,366 462,390" fill="url(#il-gCubeR)" stroke="rgba(52,211,153,0.25)" strokeWidth="1"/>
              <line x1="462" y1="308" x2="508" y2="332" stroke="rgba(110,240,185,0.55)" strokeWidth="1.8"/>
              <line x1="462" y1="308" x2="416" y2="332" stroke="rgba(110,240,185,0.38)" strokeWidth="1.8"/>
              {/* Icon: gauge */}
              <path d="M450,316 A14,14,0,0,1,474,316" fill="none" stroke="rgba(52,211,153,0.28)" strokeWidth="3.5" strokeLinecap="round"/>
              <path d="M450,316 A14,14,0,0,1,462,304" fill="none" stroke="rgba(52,211,153,0.88)" strokeWidth="3.5" strokeLinecap="round"/>
              <line x1="462" y1="316" x2="462" y2="306" stroke="rgba(52,211,153,0.95)" strokeWidth="1.8" strokeLinecap="round"/>
              <circle cx="462" cy="316" r="3.5" fill="rgba(52,211,153,0.25)" stroke="rgba(52,211,153,0.7)" strokeWidth="1"/>
              <circle cx="456" cy="322" r="2.5" fill="#34d399"/>
              <circle cx="462" cy="322" r="2.5" fill="#fbbf24"/>
              <circle cx="468" cy="322" r="2.5" fill="#f87171"/>
              <text x="462" y="404" textAnchor="middle" fill="rgba(52,211,153,0.95)" fontSize="10" fontWeight="700" fontFamily="Inter,system-ui,sans-serif">Effortless Pipeline</text>
              <text x="462" y="416" textAnchor="middle" fill="rgba(100,116,139,0.7)" fontSize="7.5" fontFamily="Inter,system-ui,sans-serif">Automated Flow</text>
              <circle cx="506" cy="316" r="5.5" fill="#34d399" filter="url(#il-fBlurXs)" className="iso-dot iso-dot3"/>
            </g>

            {/* Station: Customization (top-right) */}
            <g className="iso-station iso-st5" filter="url(#il-fShadow)">
              <polygon points="460,188 506,212 460,236 414,212" fill="url(#il-gCubeTop)" stroke="rgba(167,139,250,0.65)" strokeWidth="1.2"/>
              <polygon points="414,212 460,236 460,270 414,246" fill="url(#il-gCubeL)" stroke="rgba(99,102,241,0.4)" strokeWidth="1"/>
              <polygon points="460,236 506,212 506,246 460,270" fill="url(#il-gCubeR)" stroke="rgba(99,102,241,0.3)" strokeWidth="1"/>
              <line x1="460" y1="188" x2="506" y2="212" stroke="rgba(210,190,255,0.6)" strokeWidth="1.8"/>
              <line x1="460" y1="188" x2="414" y2="212" stroke="rgba(210,190,255,0.4)" strokeWidth="1.8"/>
              {/* Icon: rocket */}
              <path d="M454,194 L466,194 L472,186 L472,202 L466,194" fill="rgba(251,191,36,0.65)" stroke="rgba(253,211,77,0.85)" strokeWidth="0.9"/>
              <rect x="444" y="192" width="10" height="5" rx="2" fill="rgba(251,191,36,0.25)" stroke="rgba(251,191,36,0.5)" strokeWidth="0.7"/>
              <line x1="436" y1="191" x2="443" y2="191" stroke="rgba(251,191,36,0.3)" strokeWidth="1" strokeLinecap="round"/>
              <line x1="434" y1="194" x2="443" y2="194" stroke="rgba(251,191,36,0.45)" strokeWidth="1" strokeLinecap="round"/>
              <line x1="436" y1="197" x2="443" y2="197" stroke="rgba(251,191,36,0.3)" strokeWidth="1" strokeLinecap="round"/>
              <text x="460" y="284" textAnchor="middle" fill="rgba(165,180,252,0.95)" fontSize="10" fontWeight="700" fontFamily="Inter,system-ui,sans-serif">Customization</text>
              <text x="460" y="296" textAnchor="middle" fill="rgba(100,116,139,0.7)" fontSize="7.5" fontFamily="Inter,system-ui,sans-serif">Full Control</text>
              <circle cx="416" cy="196" r="5.5" fill="#6366f1" filter="url(#il-fBlurXs)" className="iso-dot iso-dot4"/>
            </g>

            {/* ═══ FLOATING SCREEN PANEL (top-right) ═══ */}
            <g className="iso-screenPanel" filter="url(#il-fShadowSm)">
              {/* Panel body */}
              <rect x="392" y="46" width="170" height="200" rx="10" fill="rgba(10,15,60,0.6)" transform="translate(4,6)"/>
              <rect x="392" y="46" width="170" height="200" rx="10" fill="url(#il-gScreen)" stroke="rgba(139,92,246,0.6)" strokeWidth="1.5"/>
              {/* Panel header */}
              <rect x="392" y="46" width="170" height="32" rx="10" fill="rgba(30,44,130,0.8)"/>
              <rect x="392" y="66" width="170" height="12" fill="rgba(30,44,130,0.8)"/>
              <circle cx="406" cy="62" r="5" fill="rgba(139,92,246,0.5)" stroke="rgba(167,139,250,0.7)" strokeWidth="0.8"/>
              <text x="477" y="66" textAnchor="middle" fill="rgba(165,180,252,0.9)" fontSize="8.5" fontWeight="700" fontFamily="Inter,system-ui,sans-serif" letterSpacing="0.05em">Smart Paper Lab</text>

              {/* Panel rows */}
              <rect x="404" y="88"  width="5" height="12" rx="1.5" fill="#6366f1"/>
              <rect x="413" y="90"  width="50" height="3.5" rx="1.5" fill="rgba(165,180,252,0.65)"/>
              <rect x="413" y="96"  width="36" height="2.5" rx="1.5" fill="rgba(165,180,252,0.35)"/>
              <rect x="468" y="88"  width="22" height="12" rx="4" fill="rgba(52,211,153,0.12)" stroke="rgba(52,211,153,0.45)" strokeWidth="0.7"/>
              <rect x="473" y="93"  width="12" height="2.5" rx="1" fill="rgba(52,211,153,0.7)"/>

              <line x1="410" y1="110" x2="430" y2="110" stroke="rgba(99,102,241,0.25)" strokeWidth="0.7"/>
              <text x="448" y="112" textAnchor="middle" fill="rgba(139,92,246,0.85)" fontSize="6.5" fontWeight="800" fontFamily="sans-serif" letterSpacing="1.5" className="iso-or iso-or1">OR</text>
              <line x1="465" y1="110" x2="485" y2="110" stroke="rgba(99,102,241,0.25)" strokeWidth="0.7"/>

              <rect x="404" y="120" width="5" height="12" rx="1.5" fill="#8b5cf6"/>
              <rect x="413" y="122" width="44" height="3.5" rx="1.5" fill="rgba(165,180,252,0.55)"/>
              <rect x="413" y="128" width="30" height="2.5" rx="1.5" fill="rgba(165,180,252,0.28)"/>
              <rect x="468" y="120" width="22" height="12" rx="4" fill="rgba(251,191,36,0.1)" stroke="rgba(251,191,36,0.4)" strokeWidth="0.7"/>
              <rect x="473" y="125" width="12" height="2.5" rx="1" fill="rgba(251,191,36,0.65)"/>

              <line x1="410" y1="140" x2="430" y2="140" stroke="rgba(99,102,241,0.25)" strokeWidth="0.7"/>
              <text x="448" y="142" textAnchor="middle" fill="rgba(139,92,246,0.85)" fontSize="6.5" fontWeight="800" fontFamily="sans-serif" letterSpacing="1.5" className="iso-or iso-or2">OR</text>
              <line x1="465" y1="140" x2="485" y2="140" stroke="rgba(99,102,241,0.25)" strokeWidth="0.7"/>

              <rect x="404" y="150" width="5" height="12" rx="1.5" fill="#a78bfa"/>
              <rect x="413" y="152" width="56" height="3.5" rx="1.5" fill="rgba(165,180,252,0.48)"/>
              <rect x="413" y="158" width="40" height="2.5" rx="1.5" fill="rgba(165,180,252,0.22)"/>
              <rect x="468" y="150" width="22" height="12" rx="4" fill="rgba(248,113,113,0.1)" stroke="rgba(248,113,113,0.4)" strokeWidth="0.7"/>
              <rect x="473" y="155" width="12" height="2.5" rx="1" fill="rgba(248,113,113,0.6)"/>

              {/* Approved badge */}
              <g className="iso-approved">
                <rect x="404" y="172" width="55" height="13" rx="5" fill="rgba(34,197,94,0.09)" stroke="rgba(34,197,94,0.38)" strokeWidth="0.7"/>
                <circle cx="413" cy="178.5" r="4" fill="rgba(34,197,94,0.15)" stroke="rgba(34,197,94,0.5)" strokeWidth="0.7"/>
                <path d="M411 178.5 L412.5 180 L416 176.5" stroke="#4ade80" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                <rect x="420" y="176" width="22" height="2.5" rx="1" fill="rgba(74,222,128,0.55)"/>
                <rect x="420" y="180" width="14" height="2" rx="1" fill="rgba(74,222,128,0.30)"/>
              </g>

              {/* Difficulty legend */}
              <circle cx="410" cy="202" r="3" fill="#34d399"/>
              <circle cx="420" cy="202" r="3" fill="#fbbf24"/>
              <circle cx="430" cy="202" r="3" fill="#f87171"/>
              <rect x="438" y="199" width="40" height="6" rx="2" fill="rgba(99,102,241,0.1)" stroke="rgba(99,102,241,0.22)" strokeWidth="0.6"/>
              <rect x="441" y="201" width="10" height="2" rx="1" fill="rgba(165,180,252,0.4)"/>

              {/* Panel scan line */}
              <rect x="392" y="88" width="170" height="2" rx="1" fill="url(#il-gScan)" className="iso-scanPanel"/>

              {/* OR badge chips beside panel */}
              <rect x="374" y="118" width="15" height="11" rx="4" fill="rgba(99,102,241,0.18)" stroke="rgba(139,92,246,0.45)" strokeWidth="0.7" className="iso-orbadge iso-ob1"/>
              <text x="381.5" y="127" textAnchor="middle" fill="rgba(167,139,250,0.95)" fontSize="5.5" fontWeight="800" fontFamily="sans-serif" letterSpacing="1" className="iso-orbadge iso-ob1">OR</text>
              <rect x="374" y="135" width="15" height="11" rx="4" fill="rgba(139,92,246,0.15)" stroke="rgba(139,92,246,0.38)" strokeWidth="0.7" className="iso-orbadge iso-ob2"/>
              <text x="381.5" y="144" textAnchor="middle" fill="rgba(192,168,255,0.92)" fontSize="5.5" fontWeight="800" fontFamily="sans-serif" letterSpacing="1" className="iso-orbadge iso-ob2">OR</text>
            </g>

          </g>{/* end iso-float */}
        </svg>
      </motion.div>
    </div>
  );
}

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, useInView } from "framer-motion";

function useCounter(target, duration = 1800) {
  const [val, setVal] = useState(0);
  const started = useRef(false);

  const start = useCallback(() => {
    if (started.current || target === null || target === undefined) return;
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

  return { val, start };
}

/**
 * StatsCounter — animated counter row
 * Props:
 *   stats: { questions, papers, departments } — may be null until loaded
 *   fallback: string to show when not logged in (e.g. "162+")
 */
export default function StatsCounter({ stats, fallback }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  const qCounter = useCounter(stats?.questions ?? null);
  const pCounter = useCounter(stats?.papers    ?? null);
  const dCounter = useCounter(stats?.departments ?? null);

  useEffect(() => {
    if (inView) {
      qCounter.start();
      pCounter.start();
      dCounter.start();
    }
  }, [inView]); // eslint-disable-line react-hooks/exhaustive-deps

  const items = [
    { counter: qCounter, label: "Questions",        raw: stats?.questions,   fb: "162" },
    { counter: pCounter, label: "Papers Generated", raw: stats?.papers,      fb: "27"  },
    { counter: dCounter, label: "Departments",      raw: stats?.departments, fb: "1"   },
  ];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.9, ease: [0.4, 0, 0.2, 1] }}
      style={{
        display: "flex",
        gap: "40px",
        paddingTop: "28px",
        borderTop: "1px solid rgba(255,255,255,0.07)",
        flexWrap: "wrap",
      }}
    >
      {items.map(({ counter, label, raw, fb }, i) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 10 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, delay: 0.95 + i * 0.1, ease: [0.4, 0, 0.2, 1] }}
          style={{ display: "flex", flexDirection: "column", gap: "3px" }}
        >
          <span style={{
            fontSize: "32px",
            fontWeight: "800",
            color: "#fff",
            letterSpacing: "-0.02em",
            lineHeight: 1,
            fontFamily: "'Inter','Segoe UI',system-ui,sans-serif",
          }}>
            {raw !== null && raw !== undefined
              ? `${counter.val}+`
              : `${fb}+`
            }
          </span>
          <span style={{
            fontSize: "12.5px",
            color: "#64748b",
            fontWeight: "500",
            fontFamily: "'Inter','Segoe UI',system-ui,sans-serif",
          }}>
            {label}
          </span>
        </motion.div>
      ))}
    </motion.div>
  );
}

import { useEffect, useState } from "react";
import { collection, getDocs, doc, writeBatch } from "firebase/firestore";
import { db } from "../../firebase/config";
import { useAuth } from "../../context/AuthContext";

const card = {
  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: "16px", backdropFilter: "blur(16px)", boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
};

const inp = {
  padding: "9px 14px", background: "rgba(255,255,255,0.07)",
  border: "1px solid rgba(255,255,255,0.15)", borderRadius: "10px",
  color: "#e2e8f0", fontSize: "13px", outline: "none",
};

const toTitleCase = (s) => s ? s.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.slice(1)) : s;

const LEVEL_COLORS = {
  Easy:      { bg: "rgba(16,185,129,0.15)", color: "#6ee7b7" },
  Medium:    { bg: "rgba(245,158,11,0.15)", color: "#fde68a" },
  Difficult: { bg: "rgba(239,68,68,0.15)",  color: "#fca5a5" },
};

const Shimmer = ({ w = "100%", h = "14px", radius = "6px" }) => (
  <div style={{ width: w, height: h, borderRadius: radius, background: "linear-gradient(90deg,rgba(255,255,255,0.04) 25%,rgba(255,255,255,0.1) 50%,rgba(255,255,255,0.04) 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.6s infinite" }} />
);

const Toast = ({ msg, type }) => (
  <div style={{ position: "fixed", bottom: "28px", right: "28px", zIndex: 200, padding: "12px 20px", borderRadius: "12px", fontSize: "13px", fontWeight: "600", background: type === "success" ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)", border: `1px solid ${type === "success" ? "rgba(16,185,129,0.4)" : "rgba(239,68,68,0.4)"}`, color: type === "success" ? "#6ee7b7" : "#fca5a5", boxShadow: "0 8px 32px rgba(0,0,0,0.4)", display: "flex", alignItems: "center", gap: "10px", animation: "slideUp 0.25s ease" }}>
    {type === "success" ? "✓" : "✕"} {msg}
  </div>
);

export default function SubjectsManagement() {
  const me = useAuth();

  const [allQuestions,  setAllQuestions]  = useState([]);   // raw Firestore docs
  const [subjectData,   setSubjectData]   = useState([]);   // computed per-subject stats
  const [loading,       setLoading]       = useState(true);
  const [deptFilter,    setDeptFilter]    = useState("");
  const [search,        setSearch]        = useState("");

  // Rename modal
  const [renameTarget, setRenameTarget] = useState(null);   // { subject, dept }
  const [renameVal,    setRenameVal]    = useState("");
  const [renaming,     setRenaming]     = useState(false);

  // Delete confirm modal
  const [deleteTarget, setDeleteTarget] = useState(null);   // { subject, dept, count }
  const [deleting,     setDeleting]     = useState(false);

  const [toast, setToast] = useState(null);
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    if (!me.loading) fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me.loading]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "questions"));
      const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setAllQuestions(docs);
      computeSubjects(docs);
    } catch (e) {
      console.error(e);
      showToast("Failed to load question bank.", "error");
    } finally {
      setLoading(false);
    }
  };

  const computeSubjects = (docs) => {
    // Group by Department + Subject
    const map = {};
    docs.forEach(q => {
      const dept    = q.Department || "Unknown";
      const subject = q.Subject    || "Unknown";
      const key     = `${dept}||${subject}`;
      if (!map[key]) map[key] = { dept, subject, total: 0, Easy: 0, Medium: 0, Difficult: 0, cos: new Set() };
      map[key].total++;
      const lvl = q["Level of que"];
      if (lvl && map[key][lvl] !== undefined) map[key][lvl]++;
      if (q.CO) map[key].cos.add(q.CO);
    });

    const result = Object.values(map).map(s => ({ ...s, cos: [...s.cos].sort() }));
    result.sort((a, b) => a.dept.localeCompare(b.dept) || a.subject.localeCompare(b.subject));
    setSubjectData(result);
  };

  // ── Rename all questions with this subject ─────────────────────────────
  const doRename = async () => {
    if (!renameVal.trim()) { showToast("New name cannot be empty.", "error"); return; }
    const newName = renameVal.trim();
    if (newName === renameTarget.subject) { setRenameTarget(null); return; }

    // Check if target name already exists in the same dept
    const exists = subjectData.some(s => s.dept === renameTarget.dept && s.subject === newName);
    if (exists) { showToast(`"${newName}" already exists in ${toTitleCase(renameTarget.dept)}.`, "error"); return; }

    setRenaming(true);
    try {
      const toUpdate = allQuestions.filter(q => q.Subject === renameTarget.subject && q.Department === renameTarget.dept);
      // Batch update in chunks of 490
      for (let i = 0; i < toUpdate.length; i += 490) {
        const batch = writeBatch(db);
        toUpdate.slice(i, i + 490).forEach(q => batch.update(doc(db, "questions", q.id), { Subject: newName }));
        await batch.commit();
      }
      // Update local state
      const updatedDocs = allQuestions.map(q =>
        q.Subject === renameTarget.subject && q.Department === renameTarget.dept
          ? { ...q, Subject: newName }
          : q
      );
      setAllQuestions(updatedDocs);
      computeSubjects(updatedDocs);
      setRenameTarget(null);
      setRenameVal("");
      showToast(`Renamed "${renameTarget.subject}" → "${newName}" across ${toUpdate.length} questions.`);
    } catch (e) {
      console.error(e);
      showToast("Rename failed. Try again.", "error");
    } finally {
      setRenaming(false);
    }
  };

  // ── Delete all questions for a subject ────────────────────────────────
  const doDelete = async () => {
    setDeleting(true);
    try {
      const toDelete = allQuestions.filter(q => q.Subject === deleteTarget.subject && q.Department === deleteTarget.dept);
      for (let i = 0; i < toDelete.length; i += 490) {
        const batch = writeBatch(db);
        toDelete.slice(i, i + 490).forEach(q => batch.delete(doc(db, "questions", q.id)));
        await batch.commit();
      }
      const remainingDocs = allQuestions.filter(q => !(q.Subject === deleteTarget.subject && q.Department === deleteTarget.dept));
      setAllQuestions(remainingDocs);
      computeSubjects(remainingDocs);
      showToast(`Deleted all ${toDelete.length} questions for "${deleteTarget.subject}".`);
      setDeleteTarget(null);
    } catch (e) {
      console.error(e);
      showToast("Delete failed. Try again.", "error");
    } finally {
      setDeleting(false);
    }
  };

  // ── Derived ───────────────────────────────────────────────────────────
  const uniqueDepts = [...new Set(subjectData.map(s => s.dept))].sort();

  const filtered = subjectData.filter(s =>
    (!deptFilter || s.dept === deptFilter) &&
    (!search.trim() || s.subject.toLowerCase().includes(search.toLowerCase()))
  );

  const totalSubjects   = filtered.length;
  const totalQuestions  = filtered.reduce((sum, s) => sum + s.total, 0);

  if (me.loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: "32px", height: "32px", border: "3px solid rgba(99,102,241,0.3)", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", padding: "36px 32px", fontFamily: "'Segoe UI',system-ui,sans-serif", color: "#e2e8f0", position: "relative" }}>
      <div style={{ position: "fixed", top: "-10%", left: "-5%", width: "400px", height: "400px", background: "radial-gradient(circle,rgba(99,102,241,0.1) 0%,transparent 70%)", pointerEvents: "none", zIndex: 0 }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: "1200px", margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: "28px", display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <h1 style={{ fontSize: "26px", fontWeight: "800", color: "#f1f5f9", margin: 0 }}>📚 Subjects Management</h1>
            <p style={{ color: "#64748b", fontSize: "14px", marginTop: "6px" }}>
              {loading ? "Loading…" : `${totalSubjects} subject${totalSubjects !== 1 ? "s" : ""} · ${totalQuestions} questions`}
            </p>
          </div>
          <button onClick={fetchData} style={{ ...inp, cursor: "pointer" }}>🔄 Refresh</button>
        </div>

        {/* Stats row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "12px", marginBottom: "24px" }}>
          {[
            { label: "Total Subjects",   value: subjectData.length,                                                          color: "#a5b4fc", icon: "📚" },
            { label: "Easy Questions",   value: subjectData.reduce((s, x) => s + x.Easy, 0),                                 color: "#6ee7b7", icon: "🟢" },
            { label: "Medium Questions", value: subjectData.reduce((s, x) => s + x.Medium, 0),                               color: "#fde68a", icon: "🟡" },
            { label: "Difficult Qs",     value: subjectData.reduce((s, x) => s + x.Difficult, 0),                            color: "#fca5a5", icon: "🔴" },
          ].map(({ label, value, color, icon }) => (
            <div key={label} style={{ ...card, padding: "16px 20px", display: "flex", alignItems: "center", gap: "12px" }}>
              <span style={{ fontSize: "22px" }}>{icon}</span>
              <div>
                <p style={{ margin: 0, fontSize: "10px", color: "#64748b", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.07em" }}>{label}</p>
                <p style={{ margin: "3px 0 0", fontSize: "24px", fontWeight: "800", color, lineHeight: 1 }}>{loading ? "…" : value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "14px", flexWrap: "wrap", alignItems: "center" }}>
          <select style={inp} value={deptFilter} onChange={e => setDeptFilter(e.target.value)}>
            <option value="">All Departments</option>
            {uniqueDepts.map(d => <option key={d} value={d}>{toTitleCase(d)}</option>)}
          </select>
          <div style={{ position: "relative", flexGrow: 1, minWidth: "200px" }}>
            <span style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#64748b" }}>🔍</span>
            <input type="text" placeholder="Search subjects…" value={search} onChange={e => setSearch(e.target.value)}
              style={{ ...inp, paddingLeft: "34px", width: "100%", boxSizing: "border-box" }} />
          </div>
          <span style={{ fontSize: "13px", color: "#64748b", whiteSpace: "nowrap" }}>
            {filtered.length} of {subjectData.length}
          </span>
          {(deptFilter || search) && (
            <button onClick={() => { setDeptFilter(""); setSearch(""); }}
              style={{ padding: "9px 14px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "10px", color: "#94a3b8", fontSize: "12px", cursor: "pointer" }}>
              ✕ Clear
            </button>
          )}
        </div>

        {/* Table */}
        <div style={{ ...card, overflow: "hidden" }}>
          {loading ? (
            <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}>
              {Array(6).fill(0).map((_, i) => <Shimmer key={i} h="44px" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: "60px", textAlign: "center" }}>
              <div style={{ fontSize: "36px", marginBottom: "12px" }}>📭</div>
              <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>
                {subjectData.length === 0 ? "No questions in the bank yet." : "No subjects match your filters."}
              </p>
            </div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
              <thead>
                <tr style={{ background: "rgba(99,102,241,0.15)", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
                  {["Subject", "Department", "Total", "Easy", "Medium", "Difficult", "COs", "Difficulty Mix", "Actions"].map(h => (
                    <th key={h} style={{ padding: "11px 14px", textAlign: "left", color: "#94a3b8", fontSize: "10px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.07em", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, idx) => {
                  const pctE = s.total ? Math.round((s.Easy      / s.total) * 100) : 0;
                  const pctM = s.total ? Math.round((s.Medium    / s.total) * 100) : 0;
                  const pctD = s.total ? Math.round((s.Difficult / s.total) * 100) : 0;

                  return (
                    <tr key={`${s.dept}||${s.subject}`}
                      style={{ borderBottom: "1px solid rgba(255,255,255,0.05)", background: idx % 2 === 0 ? "transparent" : "rgba(255,255,255,0.02)", transition: "background 0.15s" }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(99,102,241,0.07)"}
                      onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 0 ? "transparent" : "rgba(255,255,255,0.02)"}>

                      <td style={{ padding: "11px 14px" }}>
                        <span style={{ color: "#e2e8f0", fontWeight: "700" }}>{s.subject}</span>
                      </td>

                      <td style={{ padding: "11px 14px", color: "#94a3b8", fontSize: "12px" }}>
                        {toTitleCase(s.dept)}
                      </td>

                      <td style={{ padding: "11px 14px", color: "#a5b4fc", fontWeight: "800", fontSize: "15px" }}>
                        {s.total}
                      </td>

                      {/* Level counts */}
                      {["Easy", "Medium", "Difficult"].map(lvl => {
                        const lc = LEVEL_COLORS[lvl];
                        return (
                          <td key={lvl} style={{ padding: "11px 14px" }}>
                            <span style={{ padding: "3px 9px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", background: lc.bg, color: lc.color }}>
                              {s[lvl]}
                            </span>
                          </td>
                        );
                      })}

                      {/* CO tags */}
                      <td style={{ padding: "11px 14px", maxWidth: "120px" }}>
                        {s.cos.length === 0
                          ? <span style={{ color: "#475569", fontSize: "11px" }}>—</span>
                          : <div style={{ display: "flex", flexWrap: "wrap", gap: "3px" }}>
                              {s.cos.slice(0, 3).map(co => (
                                <span key={co} style={{ padding: "1px 6px", background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.22)", borderRadius: "4px", fontSize: "10px", color: "#818cf8", fontWeight: "600" }}>{co}</span>
                              ))}
                              {s.cos.length > 3 && <span style={{ fontSize: "10px", color: "#475569" }}>+{s.cos.length - 3}</span>}
                            </div>
                        }
                      </td>

                      {/* Stacked difficulty bar */}
                      <td style={{ padding: "11px 14px", minWidth: "100px" }}>
                        {s.total > 0 ? (
                          <div>
                            <div style={{ height: "6px", borderRadius: "3px", overflow: "hidden", display: "flex", gap: "1px", marginBottom: "4px" }}>
                              {pctE > 0 && <div style={{ flex: pctE, background: "#6ee7b7" }} />}
                              {pctM > 0 && <div style={{ flex: pctM, background: "#fde68a" }} />}
                              {pctD > 0 && <div style={{ flex: pctD, background: "#fca5a5" }} />}
                            </div>
                            <div style={{ fontSize: "10px", color: "#475569" }}>
                              {pctE}% · {pctM}% · {pctD}%
                            </div>
                          </div>
                        ) : <span style={{ color: "#475569", fontSize: "11px" }}>—</span>}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: "11px 14px" }}>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button onClick={() => { setRenameTarget(s); setRenameVal(s.subject); }}
                            style={{ padding: "5px 12px", background: "rgba(99,102,241,0.2)", border: "1px solid rgba(99,102,241,0.4)", borderRadius: "7px", color: "#a5b4fc", fontSize: "11px", fontWeight: "700", cursor: "pointer" }}>
                            ✏ Rename
                          </button>
                          <button onClick={() => setDeleteTarget(s)}
                            style={{ padding: "5px 12px", background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "7px", color: "#fca5a5", fontSize: "11px", fontWeight: "700", cursor: "pointer" }}>
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Info banner */}
        <div style={{ marginTop: "16px", padding: "12px 18px", background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)", borderRadius: "12px", fontSize: "12px", color: "#94a3b8", lineHeight: 1.6 }}>
          ℹ️ <strong style={{ color: "#a5b4fc" }}>Rename</strong> updates the Subject field across all matching questions in the question bank.&nbsp;
          <strong style={{ color: "#fca5a5" }}>Delete</strong> permanently removes all questions for that subject.
        </div>
      </div>

      {/* ── Rename Modal ── */}
      {renameTarget && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}
          onClick={() => !renaming && setRenameTarget(null)}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: "#0d1b4b", border: "1px solid rgba(99,102,241,0.3)", borderRadius: "16px", width: "100%", maxWidth: "440px", padding: "28px", boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>
            <h3 style={{ margin: "0 0 8px", fontSize: "17px", fontWeight: "700", color: "#f1f5f9" }}>✏ Rename Subject</h3>
            <p style={{ color: "#64748b", fontSize: "13px", margin: "0 0 18px" }}>
              Renames <strong style={{ color: "#e2e8f0" }}>"{renameTarget.subject}"</strong> across all <strong style={{ color: "#a5b4fc" }}>{renameTarget.total}</strong> questions in {toTitleCase(renameTarget.dept)}.
            </p>
            <label style={{ fontSize: "11px", fontWeight: "700", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: "6px" }}>New Subject Name</label>
            <input
              autoFocus
              value={renameVal}
              onChange={e => setRenameVal(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") doRename(); if (e.key === "Escape") setRenameTarget(null); }}
              style={{ ...inp, width: "100%", boxSizing: "border-box", marginBottom: "18px" }}
              placeholder="Enter new subject name…"
            />
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => setRenameTarget(null)} disabled={renaming}
                style={{ flex: 1, padding: "11px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", color: "#94a3b8", fontSize: "14px", fontWeight: "600", cursor: "pointer" }}>
                Cancel
              </button>
              <button onClick={doRename} disabled={renaming || !renameVal.trim()}
                style={{ flex: 2, padding: "11px", background: renaming || !renameVal.trim() ? "rgba(99,102,241,0.4)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", borderRadius: "10px", color: "#fff", fontSize: "14px", fontWeight: "700", cursor: renaming || !renameVal.trim() ? "not-allowed" : "pointer" }}>
                {renaming ? "Renaming…" : "Rename Subject"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Delete Confirm Modal ── */}
      {deleteTarget && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}
          onClick={() => !deleting && setDeleteTarget(null)}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: "#0d1b4b", border: "1px solid rgba(239,68,68,0.4)", borderRadius: "16px", width: "100%", maxWidth: "440px", padding: "28px", boxShadow: "0 20px 60px rgba(0,0,0,0.7)", textAlign: "center" }}>
            <div style={{ fontSize: "44px", marginBottom: "14px" }}>⚠️</div>
            <h3 style={{ margin: "0 0 8px", fontSize: "18px", fontWeight: "800", color: "#f1f5f9" }}>Delete Subject?</h3>
            <p style={{ color: "#94a3b8", fontSize: "13px", margin: "0 0 8px" }}>
              This will permanently delete all <strong style={{ color: "#fca5a5" }}>{deleteTarget.total}</strong> questions for:
            </p>
            <p style={{ color: "#e2e8f0", fontSize: "15px", fontWeight: "700", margin: "0 0 18px" }}>
              "{deleteTarget.subject}" · {toTitleCase(deleteTarget.dept)}
            </p>
            <div style={{ padding: "10px 16px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: "8px", marginBottom: "20px" }}>
              <p style={{ color: "#fca5a5", fontSize: "13px", margin: 0, fontWeight: "600" }}>⚠ This action cannot be undone.</p>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button onClick={() => setDeleteTarget(null)} disabled={deleting}
                style={{ flex: 1, padding: "11px", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "10px", color: "#94a3b8", fontSize: "14px", fontWeight: "600", cursor: "pointer" }}>
                Cancel
              </button>
              <button onClick={doDelete} disabled={deleting}
                style={{ flex: 2, padding: "11px", background: deleting ? "rgba(239,68,68,0.3)" : "linear-gradient(135deg,#ef4444,#dc2626)", border: "none", borderRadius: "10px", color: "#fff", fontSize: "14px", fontWeight: "700", cursor: deleting ? "not-allowed" : "pointer" }}>
                {deleting ? "Deleting…" : `Delete ${deleteTarget.total} Questions`}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes slideUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        select option{background:#0d1b4b;color:#e2e8f0}
        input::placeholder{color:#475569}
        ::-webkit-scrollbar{width:5px}
        ::-webkit-scrollbar-thumb{background:rgba(99,102,241,0.4);border-radius:3px}
      `}</style>
      {toast && <Toast msg={toast.msg} type={toast.type} />}
    </div>
  );
}
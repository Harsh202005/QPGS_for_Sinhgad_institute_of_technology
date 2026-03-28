import { useState } from "react";
import * as XLSX from "xlsx";
import { db } from "../../firebase/config";
import { collection, getDocs, query, where, Timestamp, writeBatch, doc } from "firebase/firestore";
import { useAuth } from "../../context/AuthContext";

const REQUIRED     = ["Department","Semester","Subject","Question","Marks","Level of que"];
const VALID_LEVELS = ["Easy","Medium","Difficult"];

const normaliseLevel = (raw) => {
  if (!raw) return "";
  const s = String(raw).trim().toLowerCase();
  if (s === "easy")                      return "Easy";
  if (s === "medium")                    return "Medium";
  if (s === "difficult" || s === "hard") return "Difficult";
  return String(raw).trim();
};

const normaliseSemester = (raw) => {
  if (!raw) return "";
  const s = String(raw).trim().toLowerCase();
  const words = { first:"1", second:"2", third:"3", fourth:"4", fifth:"5", sixth:"6", seventh:"7", eighth:"8" };
  if (words[s]) return words[s];
  const ordinal = s.match(/^(\d+)(st|nd|rd|th)$/);
  if (ordinal) return ordinal[1];
  if (/^\d+$/.test(s)) return s;
  return String(raw).trim();
};

export default function UploadQuestions() {
  const me           = useAuth();
  const isPrivileged = me.role === "admin" || me.role === "hod";

  const [rows,      setRows]      = useState([]);
  const [fileName,  setFileName]  = useState("");
  const [missing,   setMissing]   = useState([]);
  const [uploading, setUploading] = useState(false);
  const [done,      setDone]      = useState(false);
  const [dragOver,  setDragOver]  = useState(false);
  const [stats,     setStats]     = useState(null);
  const [dupes,     setDupes]     = useState([]);

  if (me.loading) {
    return (
      <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#060d1f,#0a1628,#0d1f3c)", display:"flex", alignItems:"center", justifyContent:"center" }}>
        <div style={{ width:"32px", height:"32px", border:"3px solid rgba(99,102,241,0.3)", borderTop:"3px solid #6366f1", borderRadius:"50%", animation:"spin 0.8s linear infinite" }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  const parseFile = (file) => {
    if (!file) return;

    // 🔒 SECURITY FIX 1: File size validation (max 5MB)
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    if (file.size > MAX_FILE_SIZE) {
      alert('❌ File too large. Maximum size allowed is 5MB. Please reduce file size and try again.');
      return;
    }

    // 🔒 SECURITY FIX 2: Strict MIME type validation
    const allowedTypes = [
      'application/vnd.ms-excel', // .xls
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'text/csv' // .csv
    ];

    if (!allowedTypes.includes(file.type) && file.type !== '') {
      // Some browsers don't set MIME type, so also check extension as fallback
      const extension = file.name.toLowerCase().split('.').pop();
      if (!['xlsx', 'xls', 'csv'].includes(extension)) {
        alert('❌ Invalid file format. Only Excel (.xlsx, .xls) and CSV (.csv) files are allowed.');
        return;
      }
    }

    // 🔒 SECURITY FIX 3: Basic file name validation (prevent path traversal)
    if (file.name.includes('..') || file.name.includes('/') || file.name.includes('\\')) {
      alert('❌ Invalid file name. File names cannot contain path characters.');
      return;
    }

    setFileName(file.name);
    setRows([]); setMissing([]); setDone(false); setStats(null);

    const reader = new FileReader();

    // 🔒 SECURITY FIX 4: Processing timeout (30 seconds)
    const timeout = setTimeout(() => {
      reader.abort();
      alert('⏱️ File processing timeout. Your file may be too large or corrupted. Please try a smaller file.');
    }, 30000);

    // 🔒 SECURITY FIX 5: Enhanced error handling
    reader.onerror = () => {
      clearTimeout(timeout);
      alert('❌ Error reading file. The file may be corrupted or invalid.');
    };

    reader.onabort = () => {
      clearTimeout(timeout);
      console.warn('File reading was aborted');
    };

    reader.onload = (e) => {
      clearTimeout(timeout);

      try {
        // 🔒 SECURITY FIX 6: Secure XLSX parsing options
        const wb = XLSX.read(new Uint8Array(e.target.result), {
          type: "array",
          cellStyles: false,    // Disable potential XSS vectors
          cellHTML: false,      // Disable HTML parsing
          cellNF: false,        // Disable number format parsing
          cellDates: false,     // Disable date parsing
          bookVBA: false,       // Disable VBA/macro parsing
          bookSST: false,       // Disable shared string table
          cellText: false       // Disable text parsing enhancements
        });

        if (!wb.SheetNames || wb.SheetNames.length === 0) {
          alert('❌ No worksheets found in the file. Please check your file format.');
          return;
        }

        const firstSheet = wb.Sheets[wb.SheetNames[0]];
        if (!firstSheet) {
          alert('❌ Cannot read the first worksheet. File may be corrupted.');
          return;
        }

        const json = XLSX.utils.sheet_to_json(firstSheet);

        if (!json.length) {
          alert("📝 File appears empty. Please ensure your file contains data rows with the required columns.");
          return;
        }

        // 🔒 SECURITY FIX 7: Limit maximum rows processed (prevent memory exhaustion)
        const MAX_ROWS = 10000;
        if (json.length > MAX_ROWS) {
          alert(`❌ File contains too many rows (${json.length}). Maximum ${MAX_ROWS} rows allowed. Please split your data into smaller files.`);
          return;
        }

        const miss = REQUIRED.filter(c => !Object.keys(json[0]).includes(c));
        setMissing(miss);
        setRows(json);

      } catch (err) {
        console.error('File parsing error:', err);
        alert('❌ Invalid file format or corrupted file. Please check your file and try again.');
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const handleFile = (e) => parseFile(e.target.files[0]);
  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) {
      parseFile(f); // Use the same secure parseFile function
    } else {
      alert("❌ No file detected. Please try again.");
    }
  };

  const validateRow = (row) => {
    const issues  = [];
    const subject = row.Subject?.trim() || "";
    const level   = normaliseLevel(row["Level of que"]);
    const marks   = Number(row.Marks);

    if (!isPrivileged && (me.assignedSubjects || []).length > 0 && !me.assignedSubjects.includes(subject)) {
      issues.push(`Subject "${subject}" not in your assigned subjects`);
    }
    if (!VALID_LEVELS.includes(level)) {
      issues.push(`Level "${row["Level of que"] ?? ""}" must be Easy, Medium, or Difficult`);
    }
    if (row.Marks === undefined || row.Marks === "") {
      issues.push("Marks is empty");
    } else if (isNaN(marks) || marks <= 0) {
      issues.push(`Marks "${row.Marks}" must be a positive number`);
    }
    if (!row.Question?.trim()) {
      issues.push("Question text is empty");
    }
    return issues;
  };

  const rowsWithIssues = rows.filter(r => validateRow(r).length > 0);

  const upload = async () => {
    if (missing.length > 0) { alert(`Missing columns: ${missing.join(", ")}`); return; }
    if (!rows.length)        { alert("No questions to upload."); return; }
    if (!me.uid)             { alert("Not logged in. Please refresh and try again."); return; }

    if (rowsWithIssues.length > 0) {
      const msgs = rowsWithIssues.slice(0, 5).map(r => {
        const rowNum = rows.indexOf(r) + 2;
        return `Row ${rowNum}: ${validateRow(r).join("; ")}`;
      });
      alert(
        `Fix these issues before uploading:\n\n${msgs.join("\n")}` +
        (rowsWithIssues.length > 5 ? `\n\n…and ${rowsWithIssues.length - 5} more rows.` : "")
      );
      return;
    }

    setUploading(true);
    try {
      // FIX: only block questions already in the bank OR currently PENDING review.
      // Old approved/rejected questionRequests must NOT block re-uploads —
      // that was causing "duplicate" errors after deleting questions from the bank.
      const [qSnap, rSnap] = await Promise.all([
        getDocs(collection(db, "questions")),
        getDocs(query(collection(db, "questionRequests"), where("status", "==", "pending"))),
      ]);

      const existing = new Set();
      qSnap.forEach(d => { const q = d.data().Question?.trim().toLowerCase(); if (q) existing.add(q); });
      rSnap.forEach(d => { const q = d.data().question?.trim().toLowerCase();  if (q) existing.add(q); });

      const toSubmit = [], skipped = [];
      rows.forEach(row => {
        const qt = row.Question?.trim().toLowerCase();
        if (qt && existing.has(qt)) skipped.push(row.Question);
        else toSubmit.push(row);
      });

      const colRef = collection(db, "questionRequests");
      const batches = [];
      let batch = writeBatch(db);
      let count = 0;
      for (const row of toSubmit) {
        const ref = doc(colRef);
        batch.set(ref, {
          question:        row.Question?.trim()              || "",
          subject:         row.Subject?.trim()               || "",
          department:      row.Department?.trim()            || "",
          semester:        normaliseSemester(row.Semester),
          marks:           Number(row.Marks),
          "Level of que":  normaliseLevel(row["Level of que"]),
          status:          "pending",
          submittedBy:     me.uid,
          submittedByName: me.name || "",
          submittedAt:     Timestamp.now(),
          reviewedBy:      "",
          reviewNote:      "",
          reviewedAt:      null,
        });
        count++;
        if (count % 500 === 0) {
          batches.push(batch);
          batch = writeBatch(db);
        }
      }
      if (count % 500 !== 0) batches.push(batch);
      await Promise.all(batches.map(b => b.commit()));

      setDupes(skipped);
      setStats({ submitted: toSubmit.length, skipped: skipped.length });
      setDone(true);
      setRows([]); setFileName("");
    } catch (e) {
      console.error(e);
      alert("Upload failed. Check console for details.");
    } finally { setUploading(false); }
  };

  const reset = () => {
    setRows([]); setFileName(""); setMissing([]);
    setDone(false); setStats(null); setDupes([]);
  };

  const card = {
    background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.1)",
    borderRadius:"16px", backdropFilter:"blur(16px)", boxShadow:"0 8px 32px rgba(0,0,0,0.3)", padding:"28px",
  };

  return (
    <div style={{ minHeight:"100vh", background:"linear-gradient(135deg,#060d1f 0%,#0a1628 50%,#0d1f3c 100%)", padding:"48px 40px", fontFamily:"'Segoe UI',system-ui,sans-serif", color:"#e2e8f0" }}>
      <div style={{ maxWidth:"960px", margin:"0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom:"32px" }}>
          <h1 style={{ fontSize:"28px", fontWeight:"800", color:"#f1f5f9", margin:"0 0 8px" }}>📤 Upload Questions</h1>
          <p style={{ color:"#64748b", fontSize:"14px", margin:0 }}>Questions go for admin review before entering the question bank.</p>
          <div style={{ marginTop:"14px", padding:"12px 16px", background:"rgba(245,158,11,0.1)", border:"1px solid rgba(245,158,11,0.25)", borderRadius:"10px", fontSize:"13px", color:"#fde68a", display:"flex", gap:"10px" }}>
            <span>ℹ️</span>
            <span>Your uploaded questions will be reviewed by your HOD/Admin before being added to the question bank.</span>
          </div>
          {!isPrivileged && (
            <div style={{ marginTop:"10px", padding:"10px 16px", background:"rgba(99,102,241,0.08)", border:"1px solid rgba(99,102,241,0.2)", borderRadius:"10px", fontSize:"13px", color:"#a5b4fc", display:"flex", gap:"10px" }}>
              <span>🔒</span>
              <span>
                You can only upload questions for:&nbsp;
                <strong>
                  {(me.assignedSubjects || []).length > 0
                    ? (me.assignedSubjects || []).join(", ")
                    : "No subjects assigned yet — contact your admin"}
                </strong>
              </span>
            </div>
          )}
        </div>

        {done ? (
          /* Success screen */
          <div style={{ ...card, border:"1px solid rgba(34,197,94,0.3)", textAlign:"center" }}>
            <div style={{ fontSize:"52px", marginBottom:"14px" }}>🎉</div>
            <h2 style={{ fontSize:"22px", fontWeight:"700", color:"#f1f5f9", margin:"0 0 8px" }}>Submitted for Review!</h2>
            <p style={{ color:"#94a3b8", margin:"0 0 24px" }}>Your questions have been sent to your HOD/Admin for approval.</p>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"14px", maxWidth:"360px", margin:"0 auto 24px" }}>
              <div style={{ background:"rgba(34,197,94,0.1)", border:"1px solid rgba(34,197,94,0.25)", borderRadius:"12px", padding:"18px" }}>
                <div style={{ fontSize:"32px", fontWeight:"800", color:"#4ade80" }}>{stats?.submitted}</div>
                <div style={{ color:"#86efac", fontSize:"12px", fontWeight:"600", marginTop:"4px" }}>Submitted</div>
              </div>
              <div style={{ background:"rgba(234,179,8,0.1)", border:"1px solid rgba(234,179,8,0.25)", borderRadius:"12px", padding:"18px" }}>
                <div style={{ fontSize:"32px", fontWeight:"800", color:"#fde047" }}>{stats?.skipped}</div>
                <div style={{ color:"#fde047", fontSize:"12px", fontWeight:"600", marginTop:"4px" }}>Duplicates Skipped</div>
              </div>
            </div>
            {dupes.length > 0 && (
              <div style={{ maxWidth:"360px", margin:"0 auto 24px", background:"rgba(234,179,8,0.07)", border:"1px solid rgba(234,179,8,0.2)", borderRadius:"10px", padding:"14px 18px", textAlign:"left" }}>
                <p style={{ color:"#fde047", fontSize:"13px", fontWeight:"700", margin:"0 0 8px" }}>⚠ Already exists (skipped):</p>
                <ul style={{ margin:0, padding:"0 0 0 16px", maxHeight:"100px", overflowY:"auto" }}>
                  {dupes.map((q, i) => <li key={i} style={{ color:"#94a3b8", fontSize:"12px", marginBottom:"3px" }}>{q}</li>)}
                </ul>
              </div>
            )}
            <button onClick={reset}
              style={{ padding:"11px 28px", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none", borderRadius:"10px", color:"#fff", fontSize:"14px", fontWeight:"700", cursor:"pointer" }}>
              Upload Another File
            </button>
          </div>
        ) : (
          <>
            {/* Drop zone */}
            <div style={{ ...card, marginBottom:"20px" }}>
              <div
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => document.getElementById("fileInput").click()}
                style={{ border:`2px dashed ${dragOver ? "rgba(99,102,241,0.8)" : "rgba(255,255,255,0.15)"}`, borderRadius:"12px", padding:"44px 24px", textAlign:"center", background:dragOver ? "rgba(99,102,241,0.08)" : "transparent", transition:"all 0.2s", cursor:"pointer" }}>
                <div style={{ fontSize:"40px", marginBottom:"12px" }}>☁️</div>
                <p style={{ color:"#e2e8f0", fontSize:"16px", fontWeight:"600", margin:"0 0 6px" }}>
                  {fileName ? <span style={{ color:"#a5b4fc" }}>📄 {fileName}</span> : "Drag & drop your file here"}
                </p>
                <p style={{ color:"#475569", fontSize:"13px", margin:"0 0 16px" }}>or click to browse — .xlsx, .xls, .csv</p>
                <input id="fileInput" type="file" accept=".xlsx,.xls,.csv" onChange={handleFile} style={{ display:"none" }} />
                <button onClick={e => { e.stopPropagation(); document.getElementById("fileInput").click(); }}
                  style={{ padding:"8px 20px", background:"rgba(99,102,241,0.2)", border:"1px solid rgba(99,102,241,0.4)", borderRadius:"8px", color:"#a5b4fc", fontSize:"13px", fontWeight:"600", cursor:"pointer" }}>
                  Browse File
                </button>
              </div>
            </div>

            {/* Required columns */}
            <div style={{ ...card, marginBottom:"20px", padding:"18px 24px" }}>
              <p style={{ fontSize:"11px", fontWeight:"700", color:"#64748b", textTransform:"uppercase", letterSpacing:"0.07em", margin:"0 0 10px" }}>Required Columns</p>
              <div style={{ display:"flex", flexWrap:"wrap", gap:"7px" }}>
                {REQUIRED.map(col => (
                  <span key={col} style={{ padding:"4px 12px", borderRadius:"20px", fontSize:"12px", fontWeight:"600",
                    ...(missing.includes(col)
                      ? { background:"rgba(239,68,68,0.15)", border:"1px solid rgba(239,68,68,0.4)", color:"#fca5a5" }
                      : rows.length > 0
                        ? { background:"rgba(34,197,94,0.12)", border:"1px solid rgba(34,197,94,0.3)", color:"#86efac" }
                        : { background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#94a3b8" }
                    ) }}>
                    {rows.length > 0 && !missing.includes(col) ? "✓ " : ""}{col}
                  </span>
                ))}
              </div>
              {missing.length > 0 && (
                <p style={{ color:"#fca5a5", fontSize:"13px", marginTop:"10px", marginBottom:0 }}>
                  ❌ Missing columns — fix your file before uploading.
                </p>
              )}
              <p style={{ margin:"12px 0 0", fontSize:"12px", color:"#475569" }}>
                <strong style={{ color:"#94a3b8" }}>Level of que</strong> must be:&nbsp;
                <span style={{ color:"#6ee7b7" }}>Easy</span> ·&nbsp;
                <span style={{ color:"#fde68a" }}>Medium</span> ·&nbsp;
                <span style={{ color:"#fca5a5" }}>Difficult</span>
                <span style={{ color:"#64748b" }}> — case-insensitive, "Hard" also accepted</span>
              </p>
            </div>

            {/* Preview */}
            {rows.length > 0 && (
              <div style={card}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"14px" }}>
                  <div>
                    <h2 style={{ fontSize:"15px", fontWeight:"700", color:"#f1f5f9", margin:0 }}>Preview</h2>
                    <p style={{ color:"#64748b", fontSize:"12px", margin:"3px 0 0" }}>
                      First 5 of <span style={{ color:"#a5b4fc", fontWeight:"600" }}>{rows.length}</span> questions
                      {rowsWithIssues.length > 0 && (
                        <span style={{ color:"#fca5a5", marginLeft:"8px" }}>
                          · ⚠ {rowsWithIssues.length} row{rowsWithIssues.length !== 1 ? "s" : ""} have issues
                        </span>
                      )}
                    </p>
                  </div>
                  <button onClick={reset}
                    style={{ padding:"5px 12px", background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.25)", borderRadius:"7px", color:"#fca5a5", fontSize:"12px", fontWeight:"600", cursor:"pointer" }}>
                    ✕ Clear
                  </button>
                </div>
                <div style={{ overflowX:"auto" }}>
                  <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"12px" }}>
                    <thead>
                      <tr style={{ background:"rgba(99,102,241,0.15)" }}>
                        <th style={{ padding:"8px 12px", textAlign:"left", color:"#94a3b8", fontSize:"10px", fontWeight:"700", textTransform:"uppercase", border:"1px solid rgba(99,102,241,0.2)", whiteSpace:"nowrap" }}>Status</th>
                        {Object.keys(rows[0]).map(k => (
                          <th key={k} style={{ padding:"8px 12px", textAlign:"left", color:missing.includes(k)?"#fca5a5":"#c7d2fe", fontSize:"10px", fontWeight:"700", textTransform:"uppercase", letterSpacing:"0.06em", border:"1px solid rgba(99,102,241,0.2)", whiteSpace:"nowrap" }}>{k}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.slice(0, 5).map((row, i) => {
                        const issues   = validateRow(row);
                        const hasIssue = issues.length > 0;
                        return (
                          <tr key={i} style={{ background:hasIssue?"rgba(239,68,68,0.06)":i%2===0?"transparent":"rgba(255,255,255,0.02)", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                            <td style={{ padding:"8px 12px", border:"1px solid rgba(255,255,255,0.06)", whiteSpace:"nowrap" }}>
                              {hasIssue
                                ? <span title={issues.join("\n")} style={{ color:"#fca5a5", fontWeight:"700", fontSize:"11px", cursor:"help" }}>✕ {issues[0]}</span>
                                : <span style={{ color:"#6ee7b7", fontWeight:"700", fontSize:"11px" }}>✓ OK</span>
                              }
                            </td>
                            {Object.values(row).map((val, j) => (
                              <td key={j} style={{ padding:"8px 12px", color:hasIssue?"#fca5a5":"#e2e8f0", border:"1px solid rgba(255,255,255,0.06)", maxWidth:"180px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{String(val)}</td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div style={{ marginTop:"18px", display:"flex", alignItems:"center", gap:"14px", flexWrap:"wrap" }}>
                  <button onClick={upload}
                    disabled={uploading || missing.length > 0 || rowsWithIssues.length > 0}
                    style={{ padding:"12px 28px", background:missing.length>0||rowsWithIssues.length>0?"rgba(99,102,241,0.3)":"linear-gradient(135deg,#6366f1,#8b5cf6)", border:"none", borderRadius:"10px", color:"#fff", fontSize:"14px", fontWeight:"700", cursor:missing.length>0||uploading||rowsWithIssues.length>0?"not-allowed":"pointer", boxShadow:missing.length>0||rowsWithIssues.length>0?"none":"0 4px 18px rgba(99,102,241,0.45)" }}>
                    {uploading ? "Submitting…" : `Submit ${rows.length} Questions for Review`}
                  </button>
                  {rowsWithIssues.length > 0 && (
                    <span style={{ fontSize:"12px", color:"#f87171" }}>
                      ⚠ Fix all {rowsWithIssues.length} row issue{rowsWithIssues.length !== 1 ? "s" : ""} before submitting.
                    </span>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
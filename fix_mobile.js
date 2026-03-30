const fs = require('fs');

// 1. Fix Dashboard
let dashboard = fs.readFileSync('src/teacher/Dashboard/Dashboard.jsx', 'utf8');

// Strip out the old `<style>` block we mistakenly tried to add if it's there
dashboard = dashboard.replace(/<style>\{`\s*@keyframes pulse[^`]*`\}<\/style>/s, "<style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} } @keyframes spin { to{transform:rotate(360deg)} }`}</style>");

// Header overflow
dashboard = dashboard.replace(
  /<div className="dash-header" style=\{\{ display:"flex", flexDirection:"column", gap:"14px", alignItems:"flex-start", paddingRight:"140px" \}\}>/g,
  '<div className="flex flex-col gap-[14px] items-start pr-0 md:pr-[140px]">'
);
// In case the className wasn't added
dashboard = dashboard.replace(
  /<div style=\{\{ display:"flex", flexDirection:"column", gap:"14px", alignItems:"flex-start", paddingRight:"140px" \}\}>/g,
  '<div className="flex flex-col gap-[14px] items-start pr-0 md:pr-[140px]">'
);

// Stats grid
dashboard = dashboard.replace(
  /<div className="dash-stats" style=\{\{ display:"grid", gridTemplateColumns: "var\(--grid-3, 1fr 1fr 1fr\)", gap:"14px" \}\}>/g,
  '<div className="grid grid-cols-1 md:grid-cols-3 gap-[14px]">'
);
dashboard = dashboard.replace(
  /<div style=\{\{ display:"grid", gridTemplateColumns: "var\(--grid-3, 1fr 1fr 1fr\)", gap:"14px" \}\}>/g,
  '<div className="grid grid-cols-1 md:grid-cols-3 gap-[14px]">'
);

// Mid row
dashboard = dashboard.replace(
  /<div style=\{\{ display:"grid", gridTemplateColumns: "var\(--grid-200, 200px 1fr\)", gap:"14px" \}\}>/g,
  '<div className="grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-[14px]">'
);

// Charts row
dashboard = dashboard.replace(
  /<div style=\{\{ display:"grid", gridTemplateColumns: "var\(--grid-2, 1fr 1fr\)", gap:"14px" \}\}>/g,
  '<div className="grid grid-cols-1 lg:grid-cols-2 gap-[14px]">'
);

// Recent Papers table
dashboard = dashboard.replace(
  /<div style=\{\{ display:"grid", gridTemplateColumns:"1fr 90px 80px 80px", gap:"8px", padding:"0 8px 6px", borderBottom:"1px solid rgba\(255,255,255,0\.07\)" \}\}>/g,
  '<div className="grid grid-cols-2 md:grid-cols-[1fr_90px_80px_80px] gap-2 px-2 pb-1.5 border-b border-white/10">'
);
dashboard = dashboard.replace(
  /\{\["Subject \/ Exam","Date","Marks","Difficulty"\]\.map\(h => \(\s*<span key=\{h\} style=\{\{ fontSize:"10px", fontWeight:"700", color:"#475569", textTransform:"uppercase", letterSpacing:"0\.06em" \}\}>\{h\}<\/span>\s*\)\)\}/g,
  `{["Subject / Exam","Date","Marks","Difficulty"].map((h, i) => (
                  <span key={h} className={i === 1 || i === 2 ? "hidden md:block" : ""} style={{ fontSize:"10px", fontWeight:"700", color:"#475569", textTransform:"uppercase", letterSpacing:"0.06em" }}>{h}</span>
                ))}`
);
dashboard = dashboard.replace(
  /<div key=\{p\.id\}\s*style=\{\{ display:"grid", gridTemplateColumns:"1fr 90px 80px 80px", gap:"8px", alignItems:"center", padding:"8px", borderRadius:"8px", background:i%2===0\?"rgba\(255,255,255,0\.03\)":"transparent", transition:"background 0\.15s" \}\}/g,
  '<div key={p.id} className="grid grid-cols-2 md:grid-cols-[1fr_90px_80px_80px] gap-2 items-center p-2 rounded-lg transition hover:bg-indigo-500/10" style={{ background:i%2===0?"rgba(255,255,255,0.03)":"transparent" }}'
);
// And the spans inside the row
dashboard = dashboard.replace(
  /<span style=\{\{ fontSize:"12px", color:"#94a3b8" \}\}>\{formatDate\(p\.createdAt\)\}<\/span>/g,
  '<span className="hidden md:block" style={{ fontSize:"12px", color:"#94a3b8" }}>{formatDate(p.createdAt)}</span>'
);
dashboard = dashboard.replace(
  /<span style=\{\{ fontSize:"13px", fontWeight:"700", color:"#a5b4fc" \}\}>\{p\.totalMarks\?\?"—"\}<\/span>/g,
  '<span className="hidden md:block" style={{ fontSize:"13px", fontWeight:"700", color:"#a5b4fc" }}>{p.totalMarks??"—"}</span>'
);
dashboard = dashboard.replace(
  /<span style=\{\{ fontSize:"11px", fontWeight:"600", color:dc\.color, background:dc\.bg, border:`1px solid \$\{dc\.border\}`, borderRadius:"6px", padding:"2px 8px", textAlign:"center" \}\}>/g,
  '<span style={{ fontSize:"11px", fontWeight:"600", color:dc.color, background:dc.bg, border:`1px solid ${dc.border}`, borderRadius:"6px", padding:"2px 8px", textAlign:"center", marginLeft:"auto" }}>'
);
fs.writeFileSync('src/teacher/Dashboard/Dashboard.jsx', dashboard);


// 2. Fix Admin Dashboard
let adminDash = fs.readFileSync('src/admin/Dashboard/AdminDashboard.jsx', 'utf8');
adminDash = adminDash.replace(
  /<div style=\{\{ display:"grid", gridTemplateColumns:"var\(--grid-3, repeat\(3,1fr\)\)", gap:"14px", marginBottom:"28px" \}\}>/g,
  '<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[14px] mb-[28px]">'
);
adminDash = adminDash.replace(
  /<div style=\{\{ display:"grid", gridTemplateColumns:"var\(--grid-2, 1fr 1fr\)", gap:"20px" \}\}>/g,
  '<div className="grid grid-cols-1 lg:grid-cols-2 gap-[20px]">'
);
fs.writeFileSync('src/admin/Dashboard/AdminDashboard.jsx', adminDash);


// 3. Fix ManageQuestions
let manageQs = fs.readFileSync('src/teacher/Questions/ManageQuestions.jsx', 'utf8');
manageQs = manageQs.replace(
  /<div style=\{\{ display: "grid", gridTemplateColumns: "var\(--grid-4, repeat\(4,1fr\)\)", gap: "12px", marginBottom: "22px" \}\}>/g,
  '<div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-[12px] mb-[22px]">'
);
fs.writeFileSync('src/teacher/Questions/ManageQuestions.jsx', manageQs);


// 4. Fix UploadQuestions
let uploadQs = fs.readFileSync('src/teacher/Questions/UploadQuestions.jsx', 'utf8');
uploadQs = uploadQs.replace(
  /<div style=\{\{ display: "grid", gridTemplateColumns: "var\(--grid-3, 1fr 1fr 1fr\)", gap: "12px" \}\}>/g,
  '<div className="grid grid-cols-1 md:grid-cols-3 gap-[12px]">'
);
fs.writeFileSync('src/teacher/Questions/UploadQuestions.jsx', uploadQs);


// 5. Fix ViewQuestions padding (Wait, is this one present?)
if (fs.existsSync('src/teacher/Questions/ViewQuestions.jsx')) {
  let viewQs = fs.readFileSync('src/teacher/Questions/ViewQuestions.jsx', 'utf8');
  viewQs = viewQs.replace(
    /padding: "?48px 40px"?/g,
    'padding: window.innerWidth < 768 ? "24px 16px" : "48px 40px"'
  );
  // Also look for justifyContent: "space-between" without wrap
  viewQs = viewQs.replace(
    /display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "32px"/g,
    'display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap:"14px", marginBottom: "32px"'
  );
  fs.writeFileSync('src/teacher/Questions/ViewQuestions.jsx', viewQs);
}

// 6. Fix General Dash padding (Admin and Teacher Layout Content)
let indexCss = fs.readFileSync('src/index.css', 'utf8');
if(!indexCss.includes('.responsive-layout-padding')) {
  indexCss = indexCss.replace(
    /@media \(max-width: 767px\) \{/,
    `@media (max-width: 767px) {
  /* Override massive padding on all dashboard pages */
  .dash-root, .admin-layout-content > div, .teacher-layout-content > div, #root > div > div > div > div {
    padding: 24px 16px !important;
  }
`
  );
  fs.writeFileSync('src/index.css', indexCss);
}

console.log("Fixes applied successfully!");

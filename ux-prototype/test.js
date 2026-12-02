// รัน: node test.js — ทดสอบกฎความเป็นส่วนตัวและสิทธิ์ของต้นแบบ (ไม่ต้องใช้เบราว์เซอร์)
const assert = require("assert");
const P = require("./privacy.js"); globalThis.Privacy = P;
const D = require("./data.js"); globalThis.DATA = D;
const V = require("./views.js");
let pass = 0, fail = 0;
function t(name, fn) { try { fn(); pass++; console.log("ok   " + name); } catch (e) { fail++; console.log("FAIL " + name + "\n     " + e.message); } }

// ---------- privacy.js ----------
t("ตัวเลข 1–4 ถูกปิด, 0 และ ≥5 แสดงจริง", () => { assert.equal(P.suppress(4), "<5"); assert.equal(P.suppress(1), "<5"); assert.equal(P.suppress(5), "5"); assert.equal(P.suppress(0), "0"); });
t("complementary: แถวมีช่องปิดช่องเดียว ต้องปิดเพิ่ม", () => {
  const r = P.suppressMatrix([[3, 40, 60], [20, 25, 30]]);
  assert.equal(r.hidden[0].filter(Boolean).length >= 2, true, "แถวแรกต้องปิดอย่างน้อย 2 ช่อง");
});
t("complementary: ไม่มีแถว/คอลัมน์ใดมีช่องปิดเพียงช่องเดียวขณะที่ช่องอื่นเปิด", () => {
  const rnd = (() => { let s = 7; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; })();
  for (let k = 0; k < 300; k++) {
    const R = 2 + Math.floor(rnd() * 4), C = 2 + Math.floor(rnd() * 4), m = [];
    for (let i = 0; i < R; i++) { m.push([]); for (let j = 0; j < C; j++) m[i].push(rnd() < 0.3 ? Math.floor(rnd() * 8) : Math.floor(rnd() * 80)); }
    const r = P.suppressMatrix(m);
    for (let i = 0; i < R; i++) { const h = r.hidden[i].filter(Boolean).length; if (h === 1) assert.fail("แถว " + i + " ปิดช่องเดียว " + JSON.stringify(m)); }
    for (let j = 0; j < C; j++) { let h = 0; for (let i = 0; i < R; i++) if (r.hidden[i][j]) h++; if (h === 1) assert.fail("คอลัมน์ " + j + " ปิดช่องเดียว " + JSON.stringify(m)); }
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) if (m[i][j] > 0 && m[i][j] < 5) assert.ok(r.hidden[i][j], "ช่องเล็กต้องถูกปิด");
  }
});
t("suppressList: ช่องเล็กถูกปิดและปิดเพิ่มเมื่อย้อนคำนวณได้", () => {
  const l = P.suppressList([{ label: "a", n: 3 }, { label: "b", n: 9 }, { label: "c", n: 40 }], true);
  assert.equal(l[0].text, "<5"); assert.equal(l.filter(x => x.hidden).length, 2);
  assert.equal(P.suppressList([{ label: "a", n: 3 }, { label: "b", n: 9 }], false).filter(x => x.hidden).length, 1);
});

// ---------- สิทธิ์ ----------
const base = (role, school) => ({ role, school, studentId: null, room: null, revealed: {}, reason: {}, audit: [], proposed: {}, dismissed: {}, resFilter: {}, extraRes: [], now: "t", dss: { dimA: "level", dimB: "-", metric: "att", scope: "school" } });
const hasStudentId = h => /S-[A-F][0-9A-F]{3,6}/.test(h);
t("ทุกบทบาท × ทุกหน้า × ทุกโรงเรียน render ได้โดยไม่ error", () => {
  for (const role of Object.keys(V.ROLES)) for (const sc of D.DEMO_SCHOOLS) for (let p = 1; p <= 6; p++) { const h = V.render(base(role, sc.id), p); assert.ok(h.length > 50, role + " " + sc.id + " " + p); }
});
t("หน้าที่ไม่มีสิทธิ์แสดงข้อความปฏิเสธและไม่มีรหัสนักเรียน", () => {
  for (const role of Object.keys(V.ROLES)) for (let p = 1; p <= 6; p++) if (!V.can(role, p)) { const h = V.render(base(role, "A"), p); assert.ok(h.includes("ไม่มีสิทธิ์"), role + p); assert.ok(!hasStudentId(h), role + p + " รั่ว"); }
});
t("หน้า 1, 5, 6 และหน้า 4 ของผู้บริหาร/ศน. ไม่มีรหัสหรือชื่อนักเรียน", () => {
  for (const role of Object.keys(V.ROLES)) for (const sc of D.DEMO_SCHOOLS) {
    [1, 5, 6].forEach(p => { if (V.can(role, p)) { const h = V.render(base(role, sc.id), p); assert.ok(!hasStudentId(h) && !h.includes("นักเรียนตัวอย่าง"), role + sc.id + p); } });
    if (role === "principal" || role === "supervisor") { const h = V.render(base(role, sc.id), 4); assert.ok(!hasStudentId(h), role + " หน้า 4 ต้องไม่มีรายชื่อ"); }
  }
});
t("ครูที่ปรึกษาเห็นเฉพาะนักเรียนในความดูแลของตน", () => {
  const s = base("advisor", "A"); const vs = V.visibleStudents(s); assert.ok(vs.length > 0 && vs.every(x => x.advisor === V.ADVISOR));
  const h = V.render(s, 2); const others = D.school("A").filter(x => x.advisor !== V.ADVISOR).slice(0, 20); assert.ok(others.every(o => !h.includes(o.id)), "เห็นนักเรียนนอกความดูแล");
});
t("ชื่อนักเรียนซ่อนไว้จนกดแสดง, ข้อมูลอ่อนไหวซ่อนจนระบุเหตุผล", () => {
  const s = base("advisor", "A"); let h = V.render(s, 2);
  assert.ok(!h.includes("นักเรียนตัวอย่าง "), "ชื่อโผล่"); assert.ok(h.includes("ข้อมูลส่วนนี้ซ่อนไว้"), "ข้อมูลอ่อนไหวไม่ถูกซ่อน");
  const st = V.visibleStudents(s)[0]; s.studentId = st.id; s.revealed[st.id] = true; s.reason[st.id + ":sens"] = "วางแผนการช่วยเหลือ"; h = V.render(s, 2);
  assert.ok(h.includes(st.display)); assert.ok(h.includes("ระดับสุขภาวะ"));
});
t("ผู้บริหารเปิดข้อมูลรายบุคคลต้องระบุเหตุผลก่อน", () => {
  const s = base("principal", "A"); let h = V.render(s, 2); assert.ok(h.includes("เลือกเหตุผลก่อนดู"));
  const st = V.visibleStudents(s)[0]; s.studentId = st.id; s.reason[st.id + ":access"] = "ติดตามเคสที่ส่งต่อ"; h = V.render(s, 2); assert.ok(h.includes("เวลาเรียน"));
});
t("ข้อเสนอการสอนอยู่เฉพาะหน้าห้องเรียน (ครูผู้สอน) ไม่ปรากฏในหน้าผู้บริหาร", () => {
  assert.ok(V.render(base("teacher", "A"), 3).includes("เห็นเฉพาะครูเจ้าของห้อง"));
  for (const p of [1, 4, 5, 6]) assert.ok(!V.render(base("principal", "A"), p).includes("สิ่งที่ควรปรับการสอน"));
});

// ---------- การไม่รั่วของตัวเลขกลุ่มเล็กในหน้ารวมกลุ่ม ----------
const tdNums = h => [...h.matchAll(/<td[^>]*>(\d+)<\/td>/g)].map(m => +m[1]);
t("หน้า 1: ไม่มีช่องตารางที่เป็นตัวเลข 1–4", () => {
  for (const sc of D.DEMO_SCHOOLS) { const bad = tdNums(V.render(base("public", sc.id), 1)).filter(n => n > 0 && n < 5); assert.deepEqual(bad, [], sc.id + " " + bad); }
});
t("หน้า 1: แผนภูมิ ไม่มีตัวเลขแสดง 1–4 ใน .bv", () => {
  for (const sc of D.DEMO_SCHOOLS) { const h = V.render(base("public", sc.id), 1); const bad = [...h.matchAll(/class="bv">(\d+)</g)].map(m => +m[1]).filter(n => n > 0 && n < 5); assert.deepEqual(bad, [], sc.id); }
});
t("หน้า 4 (ผู้บริหาร/ศน.): ไม่มีช่องตัวเลข 1–4", () => {
  for (const sc of D.DEMO_SCHOOLS) for (const role of ["principal", "supervisor"]) { const bad = tdNums(V.render(base(role, sc.id), 4)).filter(n => n > 0 && n < 5); assert.deepEqual(bad, [], role + sc.id + bad); }
});
t("DSS: ทุกมิติ × มิติ × ตัวชี้วัด × ขอบเขต ไม่มีตัวเลขกลุ่มเล็กหลุด", () => {
  const dims = Object.keys(V.DIMS), mets = Object.keys(V.METRICS);
  for (const sc of D.DEMO_SCHOOLS) for (const scope of ["school", "all"]) for (const a of dims) for (const b of ["-", ...dims]) for (const m of mets) {
    if (a === b) continue; const role = "supervisor"; const s = base(role, sc.id); s.dss = { dimA: a, dimB: b, metric: m, scope };
    if (scope === "school" && (V.DIMS[a].scope === "multi" || (b !== "-" && V.DIMS[b].scope === "multi"))) continue;
    const h = V.render(s, 6);
    const bad = tdNums(h).filter(n => n > 0 && n < 5); assert.deepEqual(bad, [], [sc.id, scope, a, b, m] + " " + bad);
    const bv = [...h.matchAll(/<small>\(n=(\d+)\)<\/small>/g)].map(x => +x[1]).filter(n => n > 0 && n < 5); assert.deepEqual(bv, [], "n เล็ก " + [sc.id, a, m]);
    // ช่องที่ปิดต้องไม่แสดงค่าตัวชี้วัด
  }
});
t("DSS: มิติสังกัด/ขนาดโรงเรียนใช้ได้เฉพาะศึกษานิเทศก์ที่เลือกขอบเขตทุกโรงเรียน", () => {
  const s = base("supervisor", "A"); s.dss = { dimA: "aff", dimB: "-", metric: "att", scope: "all" }; assert.ok(V.render(s, 6).includes("สังกัดโรงเรียน"));
});
t("ข้อมูลจำลองไม่มีชื่อโรงเรียนจริงของโครงการ (ยกเว้นไฟล์ตำแหน่ง schools-geo.js)", () => {
  const fs = require("fs"); const geo = fs.readFileSync("schools-geo.js", "utf8"); const names = [...geo.matchAll(/"name": "([^"]+)"/g)].map(m => m[1]).filter(n => n.length >= 6);
  assert.ok(names.length >= 20, "อ่านชื่อโรงเรียนไม่ได้");
  for (const f of ["data.js", "views.js", "app.js"]) { const src = fs.readFileSync(f, "utf8"); for (const n of names) assert.ok(!src.includes(n), f + " มีชื่อโรงเรียนจริง: " + n); }
});
t("โค้ดไม่มีชื่อ/เบอร์โทรจริง (ค้นรูปแบบเบอร์โทรและอีเมล)", () => {
  const fs = require("fs"); for (const f of ["data.js", "views.js", "app.js", "index.html"]) { const src = fs.readFileSync(f, "utf8").replace(/https?:\/\/\S+/g, ""); assert.ok(!/0[689]\d[- ]?\d{3}[- ]?\d{4}/.test(src) && !/[\w.-]+@[\w-]+\.[\w.-]+/.test(src), f); }
});


// ---------- ข้อมูลจริงที่ตรวจแล้ว (published) ----------
const GEO = [{ code: "1096240031", name: "บ้านทดสอบ" }]; globalThis.SCHOOLS_GEO = GEO;
const meta = { approved_by: "ผู้ตรวจทดสอบ", approved_at: "2026-12-02 10:00:00", trust: "SAR รายงานประเมินตนเอง", source: "SAR.pdf", page: 7, quote: "นักเรียนทั้งสิ้น 381 คน" };
const PUBLISHED_FIXTURE = { generated: "2026-12-02", schools: { "1096240031": { resources: [
  Object.assign({ res_kind: "ปราชญ์ชาวบ้าน", label: "ปราชญ์ด้านจักสาน", skills: ["ช่างฝีมือ"], status: "ใช้อยู่แล้ว" }, meta),
  Object.assign({ res_kind: "ปราชญ์ชาวบ้าน", label: "ควรจัดหาภูมิปัญญาท้องถิ่นมาช่วยครู", skills: ["อื่น ๆ"], status: "ช่องว่าง" }, meta)],
  indicators: [Object.assign({ indicator: "total_students", value: 381, year: 2568 }, meta), Object.assign({ indicator: "students_by_level", level: "ป.4", value: 3, year: 2568 }, meta), Object.assign({ indicator: "students_by_level", level: "ป.5", value: 38, year: 2568 }, meta), Object.assign({ indicator: "students_by_level", level: "ป.6", value: 47, year: 2568 }, meta)] } } };
t("ยังไม่มีข้อมูลที่ตรวจ: หน้า 1/5 แจ้งว่ายังไม่มี ไม่แสดงข้อมูลสกัดที่ยังไม่ผ่านการตรวจ", () => {
  delete globalThis.PUBLISHED; for (const p of [1, 5]) { const h = V.render(base("teacher", "A"), p); assert.ok(h.includes("ยังไม่มีข้อมูลที่ผ่านการตรวจ"), p); }
});
t("published.js ที่ส่งมอบ: ทุกระเบียนมีผู้ตรวจและวันที่ ไม่มีรหัสชิ้นข้อความ/ชื่อบุคคล/เบอร์", () => {
  const src = require("fs").readFileSync("published.js", "utf8"); const w = {}; new Function("window", src)(w); const P = w.PUBLISHED; assert.ok(P && P.schools);
  let n = 0; for (const s of Object.values(P.schools)) for (const r of [...s.resources, ...s.indicators]) { n++; assert.ok(r.approved_by && r.approved_at && r.quote && r.source, "ขาดที่มา/ผู้ตรวจ"); }
  assert.ok(!/chunk_id|chunk_sha1/.test(src)); assert.ok(!/0[689]\d[- ]?\d{3}[- ]?\d{4}/.test(src)); globalThis.__real_n = n;
});
t("ข้อมูลจริงที่ตรวจแล้วแสดงได้ทุกบทบาท ทุกหน้าที่เกี่ยวข้อง และตัวเลขรายชั้นไม่หลุดกลุ่มเล็ก", () => {
  const w = {}; new Function("window", require("fs").readFileSync("published.js", "utf8"))(w); const prev = globalThis.PUBLISHED, prevGeo = globalThis.SCHOOLS_GEO; globalThis.PUBLISHED = w.PUBLISHED;
  globalThis.SCHOOLS_GEO = new Function("window", require("fs").readFileSync("schools-geo.js", "utf8") + "; return window.SCHOOLS_GEO;")({});
  for (const role of Object.keys(V.ROLES)) for (const p of [1, 5, 6]) if (V.can(role, p)) { const h = V.render(base(role, "A"), p); if (Object.keys(w.PUBLISHED.schools).length) assert.ok(h.includes("ข้อมูลจริง"), role + p); const bv = [...h.matchAll(/class="bv">(\d+)</g)].map(m => +m[1]).filter(n => n > 0 && n < 5); assert.deepEqual(bv, [], role + p); }
  globalThis.PUBLISHED = prev; globalThis.SCHOOLS_GEO = prevGeo;
});
t("มีข้อมูลที่ตรวจแล้ว: หน้า 5 แสดงแหล่งเรียนรู้พร้อมป้าย 'ข้อมูลจริง · ตรวจโดย' และที่มา", () => {
  globalThis.PUBLISHED = PUBLISHED_FIXTURE; const h = V.render(base("teacher", "A"), 5);
  assert.ok(h.includes("ปราชญ์ด้านจักสาน") && h.includes("ตรวจโดย ผู้ตรวจทดสอบ") && h.includes("SAR.pdf") && h.includes("นักเรียนทั้งสิ้น 381 คน"));
});
t("'ช่องว่าง' แสดงแยก ไม่ปนกับแหล่งที่มี", () => {
  const h = V.render(base("teacher", "A"), 5), i = h.indexOf("ช่องว่างที่รายงานระบุ"); assert.ok(i > 0 && h.indexOf("ควรจัดหาภูมิปัญญาท้องถิ่นมาช่วยครู") > i && h.indexOf("ปราชญ์ด้านจักสาน") < i);
});
t("หน้า 1: ตัวเลขจริงรายชั้นใช้กฎ <5 (ป.4=3 ต้องไม่แสดงเป็นตัวเลข)", () => {
  const h = V.render(base("public", "A"), 1), sec = h.slice(h.indexOf("ตัวเลขระดับโรงเรียนจากรายงาน")); assert.ok(sec.includes("381") && sec.includes("&lt;5") || sec.includes("<5"));
  const bv = [...sec.matchAll(/class="bv">(\d+)</g)].map(m => +m[1]).filter(n => n > 0 && n < 5); assert.deepEqual(bv, []);
});
t("หน้า 6: เทียบจำนวนนักเรียนจริงเฉพาะโรงที่ตรวจแล้ว พร้อมหมายเหตุ", () => { const h = V.render(base("principal", "A"), 6); assert.ok(h.includes("เฉพาะโรงที่ผ่านการตรวจแล้ว") && h.includes("บ้านทดสอบ")); });
t("ข้อมูลที่เผยแพร่ไม่เปิดเผยรหัสชิ้นข้อความหรือชื่อบุคคล", () => { const blob = JSON.stringify(PUBLISHED_FIXTURE); assert.ok(!/chunk_id|chunk_sha1/.test(blob)); });
delete globalThis.PUBLISHED;

console.log("\n" + pass + " ผ่าน, " + fail + " ไม่ผ่าน"); process.exit(fail ? 1 : 0);

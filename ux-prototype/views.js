/* มุมมองทั้ง 6 หน้าจอ — ฟังก์ชันล้วน คืนสตริง HTML จาก (state) ใช้ได้ทั้งเบราว์เซอร์และ Node เพื่อทดสอบ */
(function (root) {
  var D = root.DATA || require("./data.js");
  var P = root.Privacy || require("./privacy.js");

  var ROLES = {
    public:     { label: "ผู้เยี่ยมชม (สาธารณะ)", pages: [1] },
    teacher:    { label: "ครูผู้สอน", pages: [1, 3, 5] },
    advisor:    { label: "ครูที่ปรึกษา", pages: [1, 2, 4, 5] },
    principal:  { label: "ผู้บริหารโรงเรียน", pages: [1, 2, 4, 5, 6] },
    supervisor: { label: "ศึกษานิเทศก์/หน่วยงาน", pages: [1, 4, 6] }
  };
  var PAGES = {
    1: { title: "ภาพรวมผู้เรียน", icon: "▦", level: "public" },
    2: { title: "ข้อมูลนักเรียนรายบุคคล", icon: "◉", level: "restricted" },
    3: { title: "ห้องเรียนเพื่อการเรียนรู้", icon: "▤", level: "restricted" },
    4: { title: "ระบบดูแลช่วยเหลือผู้เรียน", icon: "♡", level: "restricted" },
    5: { title: "แหล่งส่งเสริมการเรียนรู้", icon: "⌖", level: "public" },
    6: { title: "DSS สนับสนุนการตัดสินใจ", icon: "◈", level: "public" }
  };
  var ADVISOR = "ครูที่ปรึกษาตัวอย่าง 3";
  var CARE = { 1: { t: "เฝ้าระวัง", i: "◔" }, 2: { t: "ช่วยเหลือเข้ม", i: "◑" }, 3: { t: "ส่งต่อหน่วยงาน", i: "●" } };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function can(role, p) { return ROLES[role].pages.indexOf(p) >= 0; }
  function avg(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; }
  function pct(x) { return (x * 100).toFixed(1) + "%"; }
  function countBy(arr, f) { var m = {}; arr.forEach(function (x) { var k = f(x); m[k] = (m[k] || 0) + 1; }); return m; }
  function students(state) { return D.school(state.school); }
  function sc(state) { return D.DEMO_SCHOOLS.filter(function (s) { return s.id === state.school; })[0]; }
  function lastComp(s) { return avg(s.comp.map(function (c) { return c[c.length - 1]; })); }
  function levelGroup(l) { return /^อ/.test(l) ? "อนุบาล" : /^ป/.test(l) ? "ประถม" : /^ม\.[123]$/.test(l) ? "มัธยมต้น" : "มัธยมปลาย"; }
  function hash(str) { var h = 0; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return Math.abs(h); }

  function badge(level) {
    var m = { public: ["สาธารณะ · ข้อมูลรวมกลุ่ม", "b-public", "◍"], restricted: ["จำกัดสิทธิ์ · รายบุคคล", "b-restricted", "▣"], sensitive: ["อ่อนไหว · ต้องระบุเหตุผล", "b-sensitive", "▲"] }[level];
    return '<span class="badge ' + m[1] + '"><span aria-hidden="true">' + m[2] + "</span> " + m[0] + "</span>";
  }
  function srcNote(txt) { return '<p class="src">ที่มา: ' + esc(txt) + " · ข้อมูล ณ " + esc(D.AS_OF) + "</p>"; }

  /* ---------- กราฟแบบ HTML/CSS/SVG ---------- */
  function barList(items, opt) { // items จาก suppressList
    opt = opt || {}; var max = Math.max.apply(null, items.filter(function (i) { return !i.hidden; }).map(function (i) { return i.n; }).concat([1]));
    return '<ul class="bars" role="list">' + items.map(function (i) {
      var w = i.hidden ? 6 : Math.max(2, Math.round(i.n / max * 100));
      return '<li><span class="bl">' + esc(i.label) + '</span><span class="bt"><span class="bf' + (i.hidden ? " hid" : "") + '" style="width:' + w + '%"></span></span><span class="bv">' + esc(i.text) + "</span></li>";
    }).join("") + "</ul>";
  }
  function lineChart(series, labels, ymax) {
    var W = 360, H = 150, L = 28, B = 22, T = 8, R = 8, cols = ["#1f6f8b", "#c25b00", "#5b8c3a", "#8a4fa0", "#a8324a"];
    var x = function (i) { return L + (W - L - R) * (labels.length === 1 ? 0.5 : i / (labels.length - 1)); }, y = function (v) { return T + (H - T - B) * (1 - v / ymax); };
    var g = "";
    for (var k = 0; k <= 4; k++) { var v = ymax * k / 4; g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" class="grid"/><text x="2" y="' + (y(v) + 4) + '" class="ax">' + (ymax > 10 ? Math.round(v) : v.toFixed(0)) + "</text>"; }
    labels.forEach(function (lb, i) { g += '<text x="' + x(i) + '" y="' + (H - 6) + '" class="ax" text-anchor="middle">' + esc(lb) + "</text>"; });
    series.forEach(function (s, si) {
      g += '<polyline fill="none" stroke="' + cols[si % 5] + '" stroke-width="2" points="' + s.v.map(function (v, i) { return x(i) + "," + y(v); }).join(" ") + '"/>';
      s.v.forEach(function (v, i) { g += '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3" fill="' + cols[si % 5] + '"/>'; });
    });
    var legend = series.map(function (s, si) { return '<span class="lg"><i style="background:' + cols[si % 5] + '"></i>' + esc(s.name) + "</span>"; }).join("");
    return '<svg viewBox="0 0 ' + W + " " + H + '" class="line" role="img" aria-label="กราฟเส้นแนวโน้ม">' + g + "</svg><div class=\"legend\">" + legend + "</div>";
  }
  function heat(rowLabels, colLabels, cells, hiddenM, colorFn) {
    var h = '<div class="tablewrap"><table class="heat"><thead><tr><th></th>' + colLabels.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr></thead><tbody>";
    rowLabels.forEach(function (rl, r) {
      h += "<tr><th>" + esc(rl) + "</th>" + colLabels.map(function (c, ci) {
        var hid = hiddenM[r][ci], v = cells[r][ci];
        return '<td class="' + (hid ? "hid" : "") + '"' + (hid ? "" : ' style="background:' + colorFn(v) + '"') + ">" + (hid ? "<5" : esc(v.txt)) + "</td>";
      }).join("") + "</tr>";
    });
    return h + "</tbody></table></div>";
  }


  /* ---------- ข้อมูลจริงที่คนตรวจแล้ว (published.js) ---------- */
  function pub() { return (root.PUBLISHED && root.PUBLISHED.schools) || {}; }
  function realCodes() { return Object.keys(pub()); }
  function geoName(code) { var g = (root.SCHOOLS_GEO || []).filter(function (x) { return x.code === code; })[0]; return g ? g.name : code; }
  function realSel(state) { var c = realCodes(); return c.indexOf(state.realSchool) >= 0 ? state.realSchool : c[0]; }
  function realBadge(rec) { return '<span class="badge b-public">✓ ข้อมูลจริง · ตรวจโดย ' + esc(rec.approved_by) + " · " + esc(String(rec.approved_at).slice(0, 10)) + "</span>"; }
  function provenance(rec) { return '<p class="src">ที่มา: ' + esc(rec.trust) + " · " + esc(rec.source) + " หน้า " + esc(rec.page) + '</p><details class="q"><summary>ดูข้อความต้นฉบับที่ใช้ยืนยัน</summary><p class="src">' + esc(rec.quote) + "</p></details>"; }
  function realPicker(state) {
    return '<label class="rsel">โรงเรียน (ข้อมูลจริง) <select id="real-school">' + realCodes().map(function (c) { return '<option value="' + c + '"' + (c === realSel(state) ? " selected" : "") + ">" + esc(geoName(c)) + "</option>"; }).join("") + "</select></label>";
  }
  function realEmpty(what) { return '<section class="card real"><h2>' + what + ' <span class="badge b-restricted">ข้อมูลจริง</span></h2><p>ยังไม่มีข้อมูลที่ผ่านการตรวจโดยคน ระบบสกัดข้อมูลจากรายงานได้แล้ว แต่จะแสดงที่นี่หลังผู้ตรวจกดยืนยันเท่านั้น</p></section>'; }
  function realIndicators(state) {
    if (!realCodes().length) return realEmpty("ตัวเลขระดับโรงเรียนจากรายงาน");
    var code = realSel(state), s = pub()[code], I = s.indicators, h = '<section class="card real wide"><h2>ตัวเลขระดับโรงเรียนจากรายงาน</h2>' + realPicker(state);
    var tot = I.filter(function (i) { return i.indicator === "total_students"; })[0];
    if (tot) h += '<p class="big">' + tot.value.toLocaleString() + ' <small>นักเรียนทั้งหมด ปีการศึกษา ' + esc(tot.year) + "</small></p>" + realBadge(tot) + provenance(tot);
    var lv = I.filter(function (i) { return i.indicator === "students_by_level"; });
    if (lv.length) { var items = P.suppressList(lv.map(function (i) { return { label: i.level, n: i.value }; }), !!tot); h += "<h3>แยกตามระดับชั้น</h3>" + barList(items) + '<p class="src">ช่องที่น้อยกว่า 5 คนแสดง "&lt;5" ตามกฎเดียวกับหน้าอื่น · ' + realBadge(lv[0]) + "</p>"; }
    var on = I.filter(function (i) { return i.indicator === "onet_avg"; });
    if (on.length) h += "<h3>O-NET " + esc(on[0].grade) + " (คะแนนเฉลี่ยโรงเรียน)</h3><ul class=\"bars\">" + on.map(function (i) { return '<li><span class="bl">' + esc(i.subject) + '</span><span class="bt"><span class="bf" style="width:' + Math.min(100, i.value) + '%"></span></span><span class="bv">' + i.value + "</span></li>"; }).join("") + "</ul>" + realBadge(on[0]) + provenance(on[0]);
    if (!tot && !lv.length && !on.length) h += "<p>โรงเรียนนี้ยังไม่มีตัวเลขที่ผ่านการตรวจ</p>";
    return h + "</section>";
  }
  function realResources(state) {
    if (!realCodes().length) return realEmpty("แหล่งเรียนรู้จากรายงาน");
    var code = realSel(state), R = pub()[code].resources, have = R.filter(function (r) { return r.status !== "ช่องว่าง"; }), gap = R.filter(function (r) { return r.status === "ช่องว่าง"; });
    var h = '<section class="card real wide"><h2>แหล่งเรียนรู้จากรายงาน (ตรวจโดยคนแล้ว)</h2>' + realPicker(state) + '<div class="cards">' + (have.map(function (r) { return '<article class="card res"><span class="tag">' + esc(r.res_kind) + "</span><h3>" + esc(r.label) + '</h3><p class="chips">' + (r.skills || []).map(function (k) { return "<span>" + esc(k) + "</span>"; }).join("") + "</p><p>" + esc(r.status) + "</p>" + realBadge(r) + provenance(r) + "</article>"; }).join("") || "<p>ยังไม่มีรายการที่ยืนยัน</p>") + "</div>";
    if (gap.length) h += "<h3>ช่องว่างที่รายงานระบุ (ยังไม่มีหรือยังไม่ได้ใช้)</h3><ul>" + gap.map(function (r) { return "<li>" + esc(r.label) + " " + realBadge(r) + provenance(r) + "</li>"; }).join("") + "</ul>";
    return h + "</section>";
  }
  function realCompare() {
    var rows = realCodes().map(function (c) { var t = pub()[c].indicators.filter(function (i) { return i.indicator === "total_students"; })[0]; return t ? { c: c, v: t.value } : null; }).filter(Boolean);
    if (!rows.length) return "";
    var max = Math.max.apply(null, rows.map(function (r) { return r.v; }));
    return '<section class="card real wide"><h2>จำนวนนักเรียนทั้งหมดของโรงเรียนจริงที่มีข้อมูลตรวจแล้ว</h2><ul class="bars">' + rows.map(function (r) { return '<li><span class="bl">' + esc(geoName(r.c)) + '</span><span class="bt"><span class="bf" style="width:' + Math.round(r.v / max * 100) + '%"></span></span><span class="bv">' + r.v.toLocaleString() + "</span></li>"; }).join("") + '</ul><p class="src">ข้อมูลจริงเฉพาะโรงที่ผ่านการตรวจแล้ว ไม่ใช่ทุกโรงในโครงการ</p></section>';
  }

  /* ---------- หน้าจอ 1: ภาพรวมผู้เรียน ---------- */
  function aggregate1(state) {
    var S = students(state), s = sc(state);
    var levelItems = s.levels.map(function (l) { return { label: l, n: S.filter(function (x) { return x.level === l; }).length }; });
    var genderItems = ["หญิง", "ชาย"].map(function (g) { return { label: g, n: S.filter(function (x) { return x.gender === g; }).length }; });
    var langItems = D.LANGS.map(function (l) { return { label: l, n: S.filter(function (x) { return x.lang === l; }).length }; });
    var areaItems = s.districts.map(function (d) { return { label: "อ." + d, n: S.filter(function (x) { return x.area === d; }).length }; });
    var needItems = D.NEEDS.map(function (nd) { return { label: nd, n: S.filter(function (x) { return x.needs.indexOf(nd) >= 0; }).length }; });
    var groups = ["อนุบาล", "ประถม", "มัธยมต้น", "มัธยมปลาย"].filter(function (g) { return S.some(function (x) { return levelGroup(x.level) === g; }); });
    var cross = groups.map(function (g) { return ["หญิง", "ชาย"].map(function (ge) { return S.filter(function (x) { return levelGroup(x.level) === g && x.gender === ge; }).length; }); });
    return { S: S, s: s, level: P.suppressList(levelItems, true), gender: P.suppressList(genderItems, true), lang: P.suppressList(langItems, true), area: P.suppressList(areaItems, true), need: P.suppressList(needItems, false), groups: groups, crossRaw: cross, cross: P.suppressMatrix(cross) };
  }
  function view1(state) {
    var a = aggregate1(state), S = a.S, s = a.s, hiddenCount = [a.level, a.gender, a.lang, a.area, a.need].reduce(function (n, l) { return n + l.filter(function (i) { return i.hidden; }).length; }, 0) + a.cross.hidden.reduce(function (n, r) { return n + r.filter(Boolean).length; }, 0);
    var crossHtml = '<div class="tablewrap"><table class="xt"><thead><tr><th>ช่วงชั้น</th><th>หญิง</th><th>ชาย</th><th>รวม</th></tr></thead><tbody>' + a.groups.map(function (g, r) {
      return "<tr><th>" + g + "</th>" + [0, 1].map(function (c) { return '<td class="' + (a.cross.hidden[r][c] ? "hid" : "") + '">' + (a.cross.hidden[r][c] ? "&lt;5" : a.crossRaw[r][c]) + "</td>"; }).join("") + "<td>" + P.suppress(a.cross.rowTotals[r]).replace("<", "&lt;") + "</td></tr>";
    }).join("") + "</tbody></table></div>";
    return '<header class="ph"><h1>ภาพรวมผู้เรียน · ' + esc(s.name) + "</h1>" + badge("public") + "</header>" +
      '<div class="kpis"><div class="kpi"><b>' + S.length.toLocaleString() + '</b><span>นักเรียนทั้งหมด</span></div><div class="kpi"><b>' + esc(s.levels[0]) + "–" + esc(s.levels[s.levels.length - 1]) + "</b><span>ช่วงชั้นที่เปิดสอน</span></div><div class=\"kpi\"><b>" + esc(s.size) + "</b><span>ขนาดโรงเรียน (เกณฑ์ ข)</span></div><div class=\"kpi\"><b>" + esc(s.aff) + "</b><span>สังกัด</span></div></div>" +
      '<div class="note priv">🔒 ช่องที่มีนักเรียนน้อยกว่า 5 คนแสดงเป็น "&lt;5" และอาจปิดช่องข้างเคียงด้วย เพื่อไม่ให้เดาตัวผู้เรียนได้ (ปิดในหน้านี้ ' + hiddenCount + " ช่อง) หน้านี้ไม่มีชื่อหรือรหัสนักเรียน</div>" +
      '<div class="grid2"><section class="card"><h2>ระดับชั้น</h2>' + barList(a.level) + "</section><section class=\"card\"><h2>เพศ</h2>" + barList(a.gender) + "</section>" +
      '<section class="card"><h2>ภาษาที่ใช้ที่บ้าน</h2>' + barList(a.lang) + "</section><section class=\"card\"><h2>พื้นที่ที่นักเรียนอยู่ (ระดับอำเภอ)</h2>" + barList(a.area) + '<div id="map1" class="map" aria-label="แผนที่"></div><p class="src">วงกลม = ตำแหน่งโรงเรียนจริงในโครงการ (ข้อมูลสาธารณะ) · แรเงา = สัดส่วนนักเรียนจำลองตามอำเภอ</p></section>' +
      '<section class="card"><h2>ความต้องการพิเศษ (หมวดกว้าง)</h2>' + barList(a.need) + '<p class="src">ไม่ระบุการวินิจฉัยและไม่แยกตามชั้น/เพศ</p></section><section class="card"><h2>ช่วงชั้น × เพศ</h2>' + crossHtml + '<p class="src">แสดงสูงสุด 2 มิติ ตามกฎป้องกันการเดา</p></section></div>' + srcNote("ทะเบียนนักเรียนจำลอง (ในระบบจริง: ทะเบียนโรงเรียน/ไฟล์ที่ครูส่ง)") + realIndicators(state);
  }

  /* ---------- หน้าจอ 2: นักเรียนรายบุคคล ---------- */
  function visibleStudents(state) {
    var S = students(state);
    if (state.role === "advisor") return S.filter(function (x) { return x.advisor === ADVISOR; });
    return S;
  }
  function calendar(s) {
    var seed = hash(s.id), absent = 1 - s.att[2], cells = "";
    for (var w = 0; w < 12; w++) { cells += '<div class="cw">'; for (var d = 0; d < 5; d++) { var v = ((seed + w * 17 + d * 31) % 100) / 100; cells += '<i class="' + (v < absent ? "ab" : "pr") + '" title="สัปดาห์ ' + (w + 1) + '"></i>'; } cells += "</div>"; }
    return '<div class="cal" role="img" aria-label="ปฏิทินการมาเรียน 12 สัปดาห์ล่าสุด">' + cells + '</div><p class="src">ช่องเข้ม = ขาดเรียน · 12 สัปดาห์ล่าสุด</p>';
  }
  function view2(state) {
    var list = visibleStudents(state), s = list.filter(function (x) { return x.id === state.studentId; })[0] || list[0];
    var gate = state.role === "principal" && !state.reason[s.id + ":access"];
    var h = '<header class="ph"><h1>ข้อมูลนักเรียนรายบุคคล</h1>' + badge("restricted") + "</header>";
    h += '<div class="split"><aside class="card list" aria-label="รายชื่อนักเรียน"><h2>' + (state.role === "advisor" ? "นักเรียนในความดูแลของคุณ (" + list.length + ")" : "นักเรียนทั้งหมด (" + list.length + ")") + "</h2><ul>" +
      list.slice(0, 40).map(function (x) { return '<li><button data-act="pick-student" data-id="' + x.id + '" class="' + (x.id === s.id ? "sel" : "") + '"><b>' + x.id + "</b> <span>" + x.level + "</span>" + (x.care ? ' <span class="care c' + x.care + '" title="' + CARE[x.care].t + '">' + CARE[x.care].i + " " + CARE[x.care].t + "</span>" : "") + "</button></li>"; }).join("") + "</ul></aside><section class=\"detail\">";
    if (gate) {
      return h + '<div class="split"><aside class="card list"><h2>รายชื่อ</h2><p>ผู้บริหารเปิดข้อมูลรายบุคคลได้ตามเหตุจำเป็นเท่านั้น</p></aside><section class="detail"><div class="card gate"><h2>▲ เปิดข้อมูลรายบุคคล: ' + s.id + '</h2><p>เลือกเหตุผลก่อนดู ระบบจะบันทึกชื่อคุณ เวลา และเหตุผล และแจ้งครูที่ปรึกษา</p><select id="reason-access" aria-label="เหตุผลการเข้าถึง"><option value="">— เลือกเหตุผล —</option><option>ติดตามเคสที่ส่งต่อ</option><option>ประชุมทีมดูแลช่วยเหลือ</option><option>ตรวจสอบตามคำร้อง</option></select> <button class="btn" data-act="open-access" data-id="' + s.id + '">เปิดดู</button></div></section></div>';
    }
    var nameShown = state.revealed[s.id];
    h += '<div class="card hd"><div><h2>' + esc(s.id) + '</h2><p>' + (nameShown ? esc(s.display) + " (ชื่อสมมติ)" : "ชื่อถูกซ่อน") + ' · ชั้น ' + s.level + " · " + esc(s.advisor) + '</p></div><div class="acts"><button class="btn ghost" data-act="reveal" data-id="' + s.id + '">' + (nameShown ? "ซ่อนชื่อ" : "แสดงชื่อ (บันทึกการเข้าถึง)") + '</button><button class="btn" data-act="propose-care" data-id="' + s.id + '">เสนอเข้าระบบดูแลช่วยเหลือ</button></div></div>';
    h += '<div class="watermark" aria-hidden="true">' + esc(ROLES[state.role].label) + " · " + esc(state.now) + " · " + s.id + "</div>";
    h += '<div class="grid2"><section class="card"><h2>ความสนใจ</h2><p class="chips">' + s.interests.map(function (i) { return "<span>" + esc(i) + "</span>"; }).join("") + '</p><h2 class="mt">แผนการเรียน</h2><p>' + esc(s.plan) + '</p></section>' +
      '<section class="card"><h2>เวลาเรียน</h2><p class="big">' + pct(s.att[2]) + ' <small>ภาคเรียนล่าสุด</small></p>' + calendar(s) + '<p class="src">รายภาคเรียน: ' + s.att.map(function (a, i) { return D.TERMS[i] + " " + pct(a); }).join(" · ") + "</p></section>" +
      '<section class="card wide"><h2>ความก้าวหน้าการเรียนรู้ตามสมรรถนะ (0–4)</h2>' + lineChart(D.COMPETENCIES.map(function (c, i) { return { name: c, v: s.comp[i] }; }), D.TERMS, 4) + "</section>" +
      '<section class="card wide"><h2>การได้รับการช่วยเหลือ</h2>' + (s.support.length ? '<ol class="tl">' + s.support.map(function (x) { return "<li><b>" + esc(x.date) + "</b> " + esc(x.type) + " · " + esc(x.agency) + "</li>"; }).join("") + "</ol>" : "<p>ยังไม่มีบันทึกการช่วยเหลือ</p>") + "</section>";
    var sensOk = state.reason[s.id + ":sens"];
    h += '<section class="card wide sens">' + badge("sensitive") + "<h2>สุขภาวะและปัจจัยที่ต้องใส่ใจ</h2>" + (sensOk ? '<p>ระดับสุขภาวะ (1–3 ไม่ใช่การวินิจฉัย): <b>' + s.wellbeing + "</b></p><ul class=\"risks\">" + (s.risks.length ? s.risks.map(function (r) { return "<li>" + esc(r) + " <small>(แหล่ง: ครูที่ปรึกษา · " + esc(D.TERMS[2]) + ")</small></li>"; }).join("") : "<li>ยังไม่มีรายการ</li>") + "</ul><p class=\"src\">เหตุผลที่เปิดดู: " + esc(sensOk) + " (บันทึกแล้ว)</p>" :
      '<p>ข้อมูลส่วนนี้ซ่อนไว้ เลือกเหตุผลก่อนเปิดดู</p><select id="reason-sens" aria-label="เหตุผลการเปิดข้อมูลอ่อนไหว"><option value="">— เลือกเหตุผล —</option><option>วางแผนการช่วยเหลือ</option><option>เตรียมประชุมทีมดูแล</option><option>ประสานหน่วยงาน</option></select> <button class="btn" data-act="open-sens" data-id="' + s.id + '">เปิดดู</button>') + "</section></div></section></div>";
    h += '<section class="card audit"><h2>บันทึกการเข้าถึงล่าสุด (ของนักเรียนคนนี้)</h2><ul>' + (state.audit.filter(function (a) { return a.id === s.id; }).slice(-5).reverse().map(function (a) { return "<li>" + esc(a.t) + " · " + esc(a.who) + " · " + esc(a.what) + "</li>"; }).join("") || "<li>ยังไม่มีบันทึกในเซสชันนี้</li>") + "</ul></section>";
    return h;
  }

  /* ---------- หน้าจอ 3: ห้องเรียน ---------- */
  function view3(state) {
    var S = students(state), rooms = Array.from(new Set(S.map(function (x) { return x.room; }))).sort().slice(0, 6), room = state.room && rooms.indexOf(state.room) >= 0 ? state.room : rooms[0];
    var C = S.filter(function (x) { return x.room === room; });
    var h = '<header class="ph"><h1>ห้องเรียนเพื่อการเรียนรู้ · ' + esc(room) + "</h1>" + badge("restricted") + "</header>";
    h += '<div class="toolbar"><label>ห้อง <select id="room-sel">' + rooms.map(function (r) { return '<option value="' + r + '"' + (r === room ? " selected" : "") + ">" + r + "</option>"; }).join("") + "</select></label><span>นักเรียน " + C.length + " คน</span></div>";
    var dist = D.COMPETENCIES.map(function (c, ci) {
      var b = [0, 0, 0, 0]; C.forEach(function (s) { var v = s.comp[ci][2]; b[v < 1.5 ? 0 : v < 2.5 ? 1 : v < 3.5 ? 2 : 3]++; }); return { c: c, b: b };
    });
    h += '<div class="grid2"><section class="card wide"><h2>ผลการเรียนรู้ตามสมรรถนะ (ภาคเรียนล่าสุด)</h2><ul class="stack">' + dist.map(function (d) {
      var t = d.b.reduce(function (a, b) { return a + b; }, 0) || 1; return "<li><span class=\"bl\">" + esc(d.c) + '</span><span class="bt stk">' + d.b.map(function (n, i) { return '<span class="s' + i + '" style="width:' + (n / t * 100) + '%" title="' + ["ต้องพัฒนา", "พอใช้", "ดี", "ดีเยี่ยม"][i] + " " + n + ' คน"></span>'; }).join("") + "</span></li>";
    }).join("") + '</ul><div class="legend"><span class="lg"><i class="s0"></i>ต้องพัฒนา</span><span class="lg"><i class="s1"></i>พอใช้</span><span class="lg"><i class="s2"></i>ดี</span><span class="lg"><i class="s3"></i>ดีเยี่ยม</span></div></section>';
    h += '<section class="card wide"><h2>ความก้าวหน้าของนักเรียน (เทียบ 2 ภาคเรียนล่าสุด · ไม่จัดอันดับ)</h2><div class="tablewrap"><table class="tbl"><thead><tr><th>รหัส</th><th>ภาพรวม</th><th>แนวโน้ม</th><th>เวลาเรียน</th></tr></thead><tbody>' + C.slice(0, 14).map(function (s) {
      var a = avg(s.comp.map(function (c) { return c[1]; })), b = lastComp(s), d = b - a; return "<tr><td>" + s.id + "</td><td>" + b.toFixed(1) + "</td><td>" + (d > 0.1 ? "▲ ดีขึ้น" : d < -0.1 ? "▼ ลดลง" : "● คงที่") + "</td><td>" + pct(s.att[2]) + "</td></tr>";
    }).join("") + "</tbody></table></div><p class=\"src\">เรียงตามรหัสนามแฝง แสดง 14 คนแรก</p></section>";
    h += '<section class="card wide"><h2>ชิ้นงานของผู้เรียน</h2><div class="gal">' + D.WORKS.map(function (w) { return '<article class="work"><div class="thumb" aria-hidden="true">▧</div><h3>' + esc(w.title) + "</h3><p>" + esc(w.comp) + " · " + w.level + '</p><p class="rub">เกณฑ์: ' + w.rubric.map(function (v) { return "●".repeat(v) + "○".repeat(4 - v); }).join(" / ") + "</p><p class=\"src\">" + esc(w.note) + "</p></article>"; }).join("") + "</div></section>";
    var weak = dist.slice().sort(function (a, b) { return (b.b[0] + b.b[1]) / C.length - (a.b[0] + a.b[1]) / C.length; })[0];
    h += '<section class="card wide suggest"><h2>สิ่งที่ควรปรับการสอน <span class="badge b-restricted">เห็นเฉพาะครูเจ้าของห้อง</span></h2><ul><li><b>ควรพิจารณา:</b> เพิ่มกิจกรรมฝึก "' + esc(weak.c) + '" เพราะนักเรียน ' + (weak.b[0] + weak.b[1]) + " จาก " + C.length + " คน ยังอยู่ระดับต้องพัฒนา/พอใช้ <small>(หลักฐาน: ผลสมรรถนะภาคเรียนล่าสุด ข้างบน)</small></li><li><b>ควรพิจารณา:</b> ใช้ชิ้นงานกลุ่มและสื่อสองภาษา เพราะนักเรียนที่ใช้ภาษามลายูถิ่นที่บ้านมี " + C.filter(function (s) { return s.lang !== "ไทย"; }).length + " คน</li></ul><p class=\"src\">เป็นข้อเสนอจากข้อมูลห้องนี้ ไม่ใช่การประเมินครู และไม่ส่งถึงผู้บริหารโดยอัตโนมัติ</p></section></div>";
    return h;
  }

  /* ---------- หน้าจอ 4: ระบบดูแลช่วยเหลือ ---------- */
  function candidates(S, state) {
    return S.filter(function (s) { return !s.care && (s.att[2] < 0.85 || s.risks.length >= 3) && !state.dismissed[s.id] && !state.proposed[s.id]; }).slice(0, 5);
  }
  function view4(state) {
    var S = visibleStudents(state), agg = state.role === "principal" || state.role === "supervisor";
    var cases = S.filter(function (s) { return s.care || state.proposed[s.id]; });
    var h = '<header class="ph"><h1>ระบบดูแลช่วยเหลือผู้เรียน</h1>' + badge(agg ? "public" : "restricted") + "</header>";
    if (agg) {
      var groups = ["อนุบาล", "ประถม", "มัธยมต้น", "มัธยมปลาย"].filter(function (g) { return students(state).some(function (x) { return levelGroup(x.level) === g; }); });
      var m = groups.map(function (g) { return [1, 2, 3].map(function (c) { return students(state).filter(function (s) { return levelGroup(s.level) === g && s.care === c; }).length; }); });
      var sup = P.suppressMatrix(m);
      h += '<div class="note priv">🔒 ผู้บริหารและศึกษานิเทศก์เห็นเฉพาะจำนวนรวม ไม่เห็นรายชื่อเคสในหน้านี้ ช่องที่น้อยกว่า 5 คนแสดง "&lt;5"</div><div class="grid2"><section class="card wide"><h2>จำนวนนักเรียนที่ได้รับการดูแล แยกตามระดับการดูแล</h2><div class="tablewrap"><table class="xt"><thead><tr><th>ช่วงชั้น</th>' + [1, 2, 3].map(function (c) { return "<th>" + CARE[c].i + " " + CARE[c].t + "</th>"; }).join("") + "<th>รวม</th></tr></thead><tbody>" + groups.map(function (g, r) {
        return "<tr><th>" + g + "</th>" + [0, 1, 2].map(function (c) { return '<td class="' + (sup.hidden[r][c] ? "hid" : "") + '">' + (sup.hidden[r][c] ? "&lt;5" : m[r][c]) + "</td>"; }).join("") + "<td>" + P.suppress(sup.rowTotals[r]).replace("<", "&lt;") + "</td></tr>";
      }).join("") + "</tbody></table></div></section>";
      var overdue = students(state).filter(function (s) { return s.care && s.support.length === 0; }).length;
      h += '<section class="card"><h2>สถานะการติดตาม</h2><p class="big">' + (overdue < 5 ? "&lt;5" : overdue) + ' <small>คนยังไม่มีบันทึกการช่วยเหลือ</small></p></section></div>' + srcNote("ระบบดูแลช่วยเหลือจำลอง");
      return h;
    }
    h += '<div class="toolbar"><span>เคสของคุณ: ' + cases.length + ' คน</span></div><div class="board">' + [1, 2, 3].map(function (c) {
      var col = cases.filter(function (s) { return (state.proposed[s.id] ? 1 : s.care) === c; });
      return '<section class="col"><h2>' + CARE[c].i + " " + CARE[c].t + " <small>(" + col.length + ")</small></h2>" + col.slice(0, 8).map(function (s) {
        var last = s.support[s.support.length - 1];
        return '<article class="case"><b>' + s.id + "</b> <span>" + s.level + "</span><p>" + (state.proposed[s.id] ? "รอยืนยันเปิดเคส" : last ? esc(last.type) : "ยังไม่มีการช่วยเหลือ") + '</p><p class="src">ผู้ดูแล: ' + esc(s.advisor) + (last ? " · หน่วยงาน: " + esc(last.agency) : "") + " · นัดติดตาม: " + (s.support.length ? "15 ก.พ. 2570" : '<b class="due">ยังไม่กำหนด</b>') + "</p></article>";
      }).join("") + (col.length > 8 ? '<p class="src">… อีก ' + (col.length - 8) + " คน</p>" : "") + "</section>";
    }).join("") + "</div>";
    var cd = candidates(S, state);
    h += '<section class="card"><h2>ควรพิจารณา (สัญญาณจากข้อมูล · ต้องให้ครูยืนยัน)</h2><p class="src">ระบบแนะนำเท่านั้น ไม่ได้ติดป้ายนักเรียน ยืนยันแล้วจึงเปิดเคส</p>' + (cd.length ? '<ul class="ews">' + cd.map(function (s) { return "<li><b>" + s.id + "</b> " + s.level + " — " + (s.att[2] < 0.85 ? "มาเรียน " + pct(s.att[2]) : "มีปัจจัยที่ต้องใส่ใจ " + s.risks.length + " รายการ") + ' <button class="btn" data-act="propose-care" data-id="' + s.id + '">ยืนยันเปิดเคส</button> <button class="btn ghost" data-act="dismiss" data-id="' + s.id + '">ไม่ใช่ตอนนี้</button></li>'; }).join("") + "</ul>" : "<p>ไม่มีสัญญาณใหม่</p>") + "</section>";
    return h;
  }

  /* ---------- หน้าจอ 5: แหล่งส่งเสริมการเรียนรู้ ---------- */
  function view5(state) {
    var R = D.RESOURCES.concat(state.extraRes || []), f = state.resFilter || {};
    var list = R.filter(function (r) { return (!f.type || r.type === f.type) && (!f.skill || r.skills.indexOf(f.skill) >= 0) && (!f.district || r.district === f.district); });
    var types = Array.from(new Set(R.map(function (r) { return r.type; })));
    var h = '<header class="ph"><h1>แหล่งส่งเสริมการเรียนรู้</h1>' + badge("public") + "</header>";
    h += '<div class="toolbar"><label>ประเภท <select id="f-type"><option value="">ทั้งหมด</option>' + types.map(function (t) { return '<option' + (f.type === t ? " selected" : "") + ">" + esc(t) + "</option>"; }).join("") + '</select></label><label>ทักษะ <select id="f-skill"><option value="">ทั้งหมด</option>' + D.INTERESTS.map(function (t) { return '<option' + (f.skill === t ? " selected" : "") + ">" + esc(t) + "</option>"; }).join("") + '</select></label><label>อำเภอ <select id="f-district"><option value="">ทั้งหมด</option>' + Array.from(new Set(R.map(function (r) { return r.district; }))).sort().map(function (t) { return '<option' + (f.district === t ? " selected" : "") + ">" + esc(t) + "</option>"; }).join("") + "</select></label><span>พบ " + list.length + " รายการ</span></div>";
    h += '<div class="cards">' + list.map(function (r) { return '<article class="card res"><span class="tag">' + esc(r.type) + "</span><h3>" + esc(r.name) + '</h3><p class="chips">' + r.skills.map(function (k) { return "<span>" + esc(k) + "</span>"; }).join("") + "</p><p>อ." + esc(r.district) + " · " + esc(r.activity) + "</p><p class=\"src\">อุปกรณ์: " + esc(r.gear) + " · ติดต่อผ่านผู้ประสานงานโรงเรียน (ไม่แสดงเบอร์ส่วนตัว)</p></article>"; }).join("") + "</div>";
    var S = students(state), cnt = D.INTERESTS.map(function (i) { return { label: i, n: S.filter(function (s) { return s.interests.indexOf(i) >= 0; }).length, supply: R.filter(function (r) { return r.skills.indexOf(i) >= 0; }).length }; });
    var sup = P.suppressList(cnt.map(function (c) { return { label: c.label + " (แหล่งที่มี " + c.supply + ")", n: c.n }; }), false);
    h += '<section class="card"><h2>ความสนใจของนักเรียน เทียบกับแหล่งที่มี (เป็นกลุ่ม)</h2>' + barList(sup) + '<p class="src">ใช้ดูว่าความสนใจใดยังไม่มีแหล่งรองรับ ไม่ระบุตัวนักเรียน</p></section>';
    h += '<section class="card"><h2>เพิ่มแหล่งเรียนรู้ (ฟอร์มสั้น)</h2><form id="res-form" class="form"><input name="name" placeholder="ชื่อแหล่ง/ผู้ให้ความรู้" required aria-label="ชื่อ"> <select name="type" aria-label="ประเภท">' + types.map(function (t) { return "<option>" + esc(t) + "</option>"; }).join("") + '</select> <select name="skill" aria-label="ทักษะ">' + D.INTERESTS.map(function (t) { return "<option>" + esc(t) + "</option>"; }).join("") + '</select> <select name="district" aria-label="อำเภอ">' + ["เมือง", "ตากใบ", "บาเจาะ", "ยี่งอ", "ระแงะ", "ศรีสาคร", "สุไหงโก-ลก", "สุไหงปาดี", "จะแนะ", "เจาะไอร้อง", "แว้ง"].map(function (t) { return "<option>" + t + "</option>"; }).join("") + '</select> <label class="chk"><input type="checkbox" required> เจ้าของข้อมูลยินยอมให้แสดงในระบบ</label> <button class="btn" type="submit">เพิ่ม</button></form></section>';
    return h + srcNote("รายการแหล่งเรียนรู้จำลอง") + realResources(state);
  }

  /* ---------- หน้าจอ 6: DSS ---------- */
  var DIMS = {
    level: { t: "ระดับชั้น", f: function (s) { return levelGroup(s.level); }, scope: "school", ready: true },
    gender: { t: "เพศ", f: function (s) { return s.gender; }, scope: "school", ready: true },
    lang: { t: "ภาษาที่ใช้ที่บ้าน", f: function (s) { return s.lang; }, scope: "school", ready: true },
    area: { t: "พื้นที่ที่นักเรียนอยู่ (อำเภอ)", f: function (s) { return "อ." + s.area; }, scope: "school", ready: true },
    need: { t: "ความต้องการพิเศษ", f: function (s) { return s.needs.length ? "มี" : "ไม่มี"; }, scope: "school", ready: true },
    care: { t: "ระดับการดูแล", f: function (s) { return s.care ? CARE[s.care].t : "ไม่ต้องดูแลพิเศษ"; }, scope: "school", ready: true },
    aff: { t: "สังกัดโรงเรียน", f: function (s) { return s._aff; }, scope: "multi", ready: true },
    size: { t: "ขนาดโรงเรียน", f: function (s) { return "ขนาด" + s._size; }, scope: "multi", ready: true }
  };
  var MISSING = ["ผลทดสอบระดับชาติรายบุคคล (ยังไม่ได้รับข้อมูล)", "ฐานะครอบครัว (ยังไม่มีการเก็บ)", "ภาวะโภชนาการ (ยังไม่ได้รับข้อมูล)", "การย้ายโรงเรียน/ออกกลางคันย้อนหลัง (ยังไม่ได้รับข้อมูล)"];
  var METRICS = {
    att: { t: "เวลาเรียนเฉลี่ย (%)", f: function (g) { return avg(g.map(function (s) { return s.att[2]; })); }, txt: function (v) { return (v * 100).toFixed(1) + "%"; }, color: function (v) { return "rgba(31,111,139," + (0.15 + Math.max(0, (v - 0.8)) * 3.5).toFixed(2) + ")"; } },
    comp: { t: "สมรรถนะเฉลี่ย (0–4)", f: function (g) { return avg(g.map(lastComp)); }, txt: function (v) { return v.toFixed(2); }, color: function (v) { return "rgba(91,140,58," + (0.15 + Math.max(0, (v - 2)) * 0.5).toFixed(2) + ")"; } },
    absent: { t: "สัดส่วนที่มาเรียนต่ำกว่า 80%", f: function (g) { return g.filter(function (s) { return s.att[2] < 0.8; }).length / g.length; }, txt: function (v) { return (v * 100).toFixed(1) + "%"; }, color: function (v) { return "rgba(194,91,0," + (0.1 + Math.min(0.6, v * 3)).toFixed(2) + ")"; } },
    coverage: { t: "ความครอบคลุมการช่วยเหลือ (%)", f: function (g) { var c = g.filter(function (s) { return s.care; }); return c.length ? c.filter(function (s) { return s.support.length; }).length / c.length : 0; }, txt: function (v) { return (v * 100).toFixed(0) + "%"; }, color: function (v) { return "rgba(138,79,160," + (0.12 + v * 0.5).toFixed(2) + ")"; } }
  };
  function dssPool(state) {
    if (state.role === "supervisor" && state.dss.scope === "all") {
      var all = []; D.DEMO_SCHOOLS.forEach(function (sch) { D.school(sch.id).forEach(function (s) { all.push(Object.assign({}, s, { _aff: sch.aff, _size: sch.size })); }); }); return all;
    }
    var s0 = sc(state); return students(state).map(function (s) { return Object.assign({}, s, { _aff: s0.aff, _size: s0.size }); });
  }
  function groupBy(pool, dim) { var m = {}; pool.forEach(function (s) { var k = DIMS[dim].f(s); (m[k] = m[k] || []).push(s); }); return m; }
  function dssData(state) {
    var d = state.dss, pool = dssPool(state), M = METRICS[d.metric], A = groupBy(pool, d.dimA), keysA = Object.keys(A).sort();
    var out = { pool: pool, M: M, keysA: keysA };
    if (d.dimB && d.dimB !== "-") {
      var B = groupBy(pool, d.dimB), keysB = Object.keys(B).sort(), counts = [], vals = [];
      keysA.forEach(function (ka) { var cr = [], vr = []; keysB.forEach(function (kb) { var g = pool.filter(function (s) { return DIMS[d.dimA].f(s) === ka && DIMS[d.dimB].f(s) === kb; }); cr.push(g.length); vr.push(g.length ? { v: M.f(g), txt: M.txt(M.f(g)) } : { v: 0, txt: "–" }); }); counts.push(cr); vals.push(vr); });
      out.keysB = keysB; out.counts = counts; out.vals = vals; out.sup = P.suppressMatrix(counts);
    } else {
      out.items = P.suppressList(keysA.map(function (k) { return { label: k, n: A[k].length }; }), true);
      out.vals1 = keysA.map(function (k) { return M.f(A[k]); });
    }
    return out;
  }
  function view6(state) {
    var d = state.dss, o = dssData(state), M = o.M, multi = state.role === "supervisor" && d.scope === "all";
    var dimOptions = function (sel, none) { return (none ? '<option value="-">— ไม่ใช้ —</option>' : "") + Object.keys(DIMS).filter(function (k) { return DIMS[k].scope === "school" || multi; }).map(function (k) { return '<option value="' + k + '"' + (sel === k ? " selected" : "") + ">" + DIMS[k].t + "</option>"; }).join(""); };
    var h = '<header class="ph"><h1>DSS สนับสนุนการตัดสินใจ</h1>' + badge("public") + "</header>";
    h += '<div class="toolbar"><label>มิติหลัก <select id="dss-a">' + dimOptions(d.dimA, false) + '</select></label><label>มิติรอง <select id="dss-b">' + dimOptions(d.dimB, true) + '</select></label><label>ตัวชี้วัด <select id="dss-m">' + Object.keys(METRICS).map(function (k) { return '<option value="' + k + '"' + (d.metric === k ? " selected" : "") + ">" + METRICS[k].t + "</option>"; }).join("") + "</select></label>" + (state.role === "supervisor" ? '<label>ขอบเขต <select id="dss-scope"><option value="school"' + (d.scope === "school" ? " selected" : "") + ">โรงเรียนที่เลือก</option><option value=\"all\"" + (d.scope === "all" ? " selected" : "") + ">ทุกโรงเรียนตัวอย่าง (ข้อมูลรวมกลุ่ม)</option></select></label>" : "") + "<span>ฐาน " + o.pool.length.toLocaleString() + " คน</span></div>";
    h += '<div class="note priv">🔒 ทุกช่องที่มีน้อยกว่า 5 คนถูกปิดเป็น "&lt;5" และส่งออกได้เฉพาะข้อมูลรวมกลุ่ม</div>';
    h += '<section class="card ready"><h2>ความพร้อมของข้อมูล</h2><p class="chips">' + Object.keys(DIMS).map(function (k) { return '<span class="ok">✓ ' + DIMS[k].t + "</span>"; }).join("") + MISSING.map(function (m) { return '<span class="no" title="ยังไม่มีข้อมูล">○ ' + esc(m) + "</span>"; }).join("") + '</p><p class="src">มิติสีเทายังใช้ไม่ได้ จนกว่าจะได้รับข้อมูลจริง</p></section>';
    h += '<div class="grid2"><section class="card wide"><h2>' + M.t + " ตาม" + DIMS[d.dimA].t + (o.keysB ? " × " + DIMS[d.dimB].t : "") + "</h2>";
    if (o.keysB) {
      h += heat(o.keysA, o.keysB, o.vals, o.sup.hidden, function (v) { return M.color(v.v); });
    } else {
      h += '<ul class="bars">' + o.items.map(function (it, i) { return '<li><span class="bl">' + esc(it.label) + '</span><span class="bt"><span class="bf' + (it.hidden ? " hid" : "") + '" style="width:' + (it.hidden ? 6 : Math.min(100, Math.round(o.vals1[i] / (d.metric === "comp" ? 4 : 1) * 100))) + '%"></span></span><span class="bv">' + (it.hidden ? "&lt;5" : M.txt(o.vals1[i])) + ' <small>(n=' + esc(it.text) + ")</small></span></li>"; }).join("") + "</ul>";
    }
    h += "</section>";
    // แนวโน้มตามภาคเรียน
    var tr = D.TERMS.map(function (t, ti) { return avg(o.pool.map(function (s) { return d.metric === "comp" ? avg(s.comp.map(function (c) { return c[ti]; })) : s.att[ti]; })); });
    var trSeries = d.metric === "comp" ? [{ name: "สมรรถนะเฉลี่ย", v: tr }] : [{ name: "เวลาเรียนเฉลี่ย (%)", v: tr.map(function (x) { return x * 100; }) }];
    h += '<section class="card"><h2>แนวโน้มตามภาคเรียน</h2>' + (d.metric === "comp" || d.metric === "att" ? lineChart(trSeries, D.TERMS, d.metric === "comp" ? 4 : 100) : "<p>แนวโน้มแสดงเฉพาะเวลาเรียนและสมรรถนะ</p>") + "</section>";
    // เปรียบเทียบโรงเรียนกลุ่มเดียวกัน
    var peers = D.DEMO_SCHOOLS.filter(function (x) { return x.size === sc(state).size; }), pi = peers.map(function (x) { var pool = D.school(x.id); return { label: x.name.replace("โรงเรียน", "") + (x.id === state.school ? " (โรงเรียนนี้)" : ""), n: pool.length, v: M.f(pool) }; });
    h += '<section class="card"><h2>เทียบโรงเรียนขนาดเดียวกัน (' + esc(sc(state).size) + ")</h2>" + (pi.length > 1 ? '<ul class="bars">' + pi.map(function (p) { return '<li><span class="bl">' + esc(p.label) + '</span><span class="bt"><span class="bf" style="width:' + Math.min(100, Math.round(p.v / (d.metric === "comp" ? 4 : 1) * 100)) + '%"></span></span><span class="bv">' + M.txt(p.v) + "</span></li>"; }).join("") + "</ul>" : "<p>ไม่มีโรงเรียนขนาดเดียวกันในชุดจำลองนี้</p>") + "</section></div>";
    // ข้อสังเกต
    var obs = "";
    if (!o.keysB && o.items) {
      var vis = o.items.map(function (it, i) { return { it: it, v: o.vals1[i] }; }).filter(function (x) { return !x.it.hidden; }).sort(function (a, b) { return a.v - b.v; });
      if (vis.length > 1) { var lo = vis[0], hi = vis[vis.length - 1]; obs = "<li>กลุ่ม \"" + esc(lo.it.label) + '" มี' + M.t + " " + M.txt(lo.v) + " ต่ำที่สุด ส่วน \"" + esc(hi.it.label) + "\" สูงที่สุด " + M.txt(hi.v) + " (n=" + lo.it.text + " และ " + hi.it.text + ")</li>"; }
    }
    h += '<section class="card suggest"><h2>ข้อสังเกตจากตัวเลข <span class="badge b-public">AI ช่วยสรุป · คนตัดสินใจ</span></h2><ul>' + (obs || "<li>เลือกมิติเดียวเพื่อดูข้อสังเกตอัตโนมัติ</li>") + '</ul><p class="src">เป็นข้อสังเกตเชิงสถิติ ไม่ใช่ข้อสรุปเรื่องสาเหตุ ควรดูร่วมกับบริบทโรงเรียน</p></section>';
    return h + srcNote("คำนวณจากข้อมูลจำลองด้วย SQL ในระบบจริง ส่วนคำอธิบายมาจาก RAG") + realCompare();
  }

  function denied(state, p) {
    return '<header class="ph"><h1>' + esc(PAGES[p].title) + '</h1></header><div class="card gate"><h2>▣ ไม่มีสิทธิ์เข้าถึงหน้านี้</h2><p>บทบาท "' + esc(ROLES[state.role].label) + '" ไม่มีสิทธิ์ดูหน้านี้ ระบบบันทึกความพยายามเข้าถึงนี้ไว้แล้ว</p></div>';
  }

  var CHAT = {
    1: [["นักเรียนที่ใช้ภาษามลายูถิ่นที่บ้านมีสัดส่วนเท่าไร", "ตามข้อมูลจำลอง กลุ่ม \"มลายูถิ่น\" และ \"ไทย+มลายูถิ่น\" รวมกันเป็นส่วนใหญ่ของโรงเรียนนี้ [ตารางภาษาที่ใช้ที่บ้าน] ตัวเลขกลุ่มเล็กถูกปิดตามกฎ <5"]],
    2: [["ปัจจัยที่ต้องใส่ใจของนักเรียนคนนี้มีอะไร", "(ตัวอย่าง) สรุปจากบล็อกอ่อนไหวที่คุณเปิดดูแล้วเท่านั้น และอ้างแหล่งว่ามาจากบันทึกของครูที่ปรึกษา [แหล่ง: บันทึกครูที่ปรึกษา]"]],
    3: [["ควรปรับการสอนเรื่องใดก่อน", "(ตัวอย่าง) สมรรถนะที่มีนักเรียนต้องพัฒนามากที่สุดในห้องนี้ [กราฟผลการเรียนรู้]"]],
    4: [["เคสไหนเกินกำหนดนัดติดตาม", "(ตัวอย่าง) แสดงเฉพาะเคสในความดูแลของคุณ [กระดานเคส]"]],
    5: [["มีปราชญ์ชาวบ้านด้านช่างฝีมืออยู่ที่ไหน", "(ตัวอย่าง) ปราชญ์ตัวอย่าง: งานช่างเรือกอและ อ.ตากใบ ติดต่อผ่านผู้ประสานงานโรงเรียน [รายการแหล่งเรียนรู้]"]],
    6: [["กลุ่มไหนมีเวลาเรียนต่ำสุด", "(ตัวอย่าง) ดูกล่อง \"ข้อสังเกตจากตัวเลข\" ซึ่งอ้างตัวเลขต้นทางและจำนวนคนในแต่ละกลุ่ม [ตารางและกล่องข้อสังเกต]"]]
  };

  function render(state, route) {
    if (!can(state.role, route)) return denied(state, route);
    return { 1: view1, 2: view2, 3: view3, 4: view4, 5: view5, 6: view6 }[route](state);
  }

  var api = { ROLES: ROLES, PAGES: PAGES, CHAT: CHAT, ADVISOR: ADVISOR, render: render, can: can, aggregate1: aggregate1, dssData: dssData, DIMS: DIMS, METRICS: METRICS, visibleStudents: visibleStudents, esc: esc, levelGroup: levelGroup };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.Views = api;
})(typeof window !== "undefined" ? window : globalThis);

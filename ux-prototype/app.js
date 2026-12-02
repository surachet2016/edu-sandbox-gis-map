/* ส่วนเชื่อมหน้าเว็บ: เลือกบทบาท/โรงเรียน เส้นทาง #/1..#/6 เหตุการณ์คลิก และแผนที่ */
(function () {
  var V = window.Views, D = window.DATA;
  var state = {
    role: "advisor", school: "A", studentId: null, room: null, revealed: {}, reason: {}, audit: [], proposed: {}, dismissed: {},
    resFilter: {}, extraRes: [], now: "", dss: { dimA: "level", dimB: "-", metric: "att", scope: "school" }
  };
  var route = 1, map = null;
  var $ = function (s) { return document.querySelector(s); };

  function stamp() { var d = new Date(); return d.toLocaleDateString("th-TH") + " " + d.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }); }
  function log(id, what) { state.audit.push({ id: id, t: stamp(), who: V.ROLES[state.role].label, what: what }); }

  function parseRoute() { var m = /^#\/(\d)/.exec(location.hash); var r = m ? +m[1] : 1; return V.PAGES[r] ? r : 1; }

  function drawNav() {
    var items = [1, 2, 3, 4, 5, 6].filter(function (p) { return V.can(state.role, p); });
    var btn = function (p, cls) { return '<button data-go="' + p + '"' + (p === route ? ' aria-current="page"' : "") + '><span class="ic" aria-hidden="true">' + V.PAGES[p].icon + "</span><span>" + V.PAGES[p].title + "</span></button>"; };
    $("#side").innerHTML = items.map(btn).join("");
    $("#bottom").innerHTML = items.map(btn).join("");
  }

  function afterRender() {
    if (route !== 1 || !$("#map1") || typeof L === "undefined") return;
    var a = V.aggregate1(state), total = a.S.length, byD = {};
    a.area.forEach(function (it) { byD[it.label.replace("อ.", "")] = it; });
    var geo = window.SCHOOLS_GEO, cent = {};
    geo.forEach(function (g) { var c = cent[g.district] || (cent[g.district] = { la: 0, lo: 0, n: 0 }); c.la += g.lat; c.lo += g.lng; c.n++; });
    map = L.map("map1", { scrollWheelZoom: false }).setView([6.25, 101.8], 9);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 16, attribution: "&copy; OpenStreetMap" }).addTo(map);
    Object.keys(byD).forEach(function (d) { var c = cent[d]; if (!c) return; var it = byD[d]; L.circle([c.la / c.n, c.lo / c.n], { radius: it.hidden ? 4000 : 2500 + 14000 * it.n / total, color: "#1f6f8b", fillOpacity: it.hidden ? 0.06 : 0.28, weight: 1, dashArray: it.hidden ? "4" : null }).addTo(map).bindTooltip("อ." + d + " · " + it.text + " คน (จำลอง)"); });
    geo.forEach(function (g) { L.circleMarker([g.lat, g.lng], { radius: 3, color: "#444", weight: 1, fillOpacity: 0.7 }).addTo(map).bindTooltip(g.name + " (" + g.aff + ")"); });
  }

  function draw() {
    state.now = stamp(); route = parseRoute();
    if (map) { map.remove(); map = null; }
    drawNav();
    if (!V.can(state.role, route)) state.audit.push({ id: "-", t: state.now, who: V.ROLES[state.role].label, what: "พยายามเข้าหน้า " + V.PAGES[route].title + " (ไม่มีสิทธิ์)" });
    $("#view").innerHTML = V.render(state, route);
    $("#asof").textContent = "ข้อมูล ณ " + D.AS_OF + " · " + V.ROLES[state.role].label;
    var chat = V.CHAT[route] || []; $("#chat").innerHTML = '<h2>ถามผู้ช่วย AI <small>(ตัวอย่างจำลอง)</small></h2><p class="src">ตอบจากข้อมูลที่คุณมีสิทธิ์ พร้อมอ้างอิง</p>' + chat.map(function (c, i) { return '<button class="q" data-q="' + i + '">' + V.esc(c[0]) + '</button><div class="a" id="ans' + i + '" hidden>' + V.esc(c[1]) + "</div>"; }).join("");
    afterRender();
  }

  function init() {
    $("#role").innerHTML = Object.keys(V.ROLES).map(function (k) { return '<option value="' + k + '"' + (k === state.role ? " selected" : "") + ">" + V.ROLES[k].label + "</option>"; }).join("");
    $("#school").innerHTML = D.DEMO_SCHOOLS.map(function (s) { return '<option value="' + s.id + '">' + s.name + " (" + s.aff + ")</option>"; }).join("");
    $("#role").onchange = function () { state.role = this.value; if (!V.can(state.role, route)) location.hash = "#/1"; draw(); };
    $("#school").onchange = function () { state.school = this.value; state.studentId = null; state.room = null; draw(); };
    $("#chat-btn").onclick = function () { var c = $("#chat"); c.hidden = !c.hidden; };
    window.addEventListener("hashchange", draw);

    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-go],[data-act],[data-q]"); if (!t) return;
      if (t.dataset.go) { location.hash = "#/" + t.dataset.go; return; }
      if (t.dataset.q !== undefined) { var a = $("#ans" + t.dataset.q); a.hidden = !a.hidden; return; }
      var id = t.dataset.id, act = t.dataset.act;
      if (act === "pick-student") state.studentId = id;
      if (act === "reveal") { state.revealed[id] = !state.revealed[id]; if (state.revealed[id]) log(id, "แสดงชื่อนักเรียน"); }
      if (act === "open-sens") { var r = $("#reason-sens").value; if (!r) return alert("กรุณาเลือกเหตุผล"); state.reason[id + ":sens"] = r; log(id, "เปิดข้อมูลอ่อนไหว: " + r); }
      if (act === "open-access") { var r2 = $("#reason-access").value; if (!r2) return alert("กรุณาเลือกเหตุผล"); state.reason[id + ":access"] = r2; log(id, "ผู้บริหารเปิดข้อมูลรายบุคคล: " + r2); }
      if (act === "propose-care") { state.proposed[id] = true; log(id, "เสนอ/ยืนยันเข้าระบบดูแลช่วยเหลือ"); }
      if (act === "dismiss") state.dismissed[id] = true;
      draw();
    });
    document.addEventListener("change", function (e) {
      var id = e.target.id;
      if (id === "room-sel") state.room = e.target.value;
      else if (id === "real-school") state.realSchool = e.target.value;
      else if (id === "f-type") state.resFilter.type = e.target.value;
      else if (id === "f-skill") state.resFilter.skill = e.target.value;
      else if (id === "f-district") state.resFilter.district = e.target.value;
      else if (id === "dss-a") state.dss.dimA = e.target.value;
      else if (id === "dss-b") state.dss.dimB = e.target.value;
      else if (id === "dss-m") state.dss.metric = e.target.value;
      else if (id === "dss-scope") { state.dss.scope = e.target.value; if (e.target.value !== "all") { if (V.DIMS[state.dss.dimA].scope === "multi") state.dss.dimA = "level"; if (V.DIMS[state.dss.dimB] && V.DIMS[state.dss.dimB].scope === "multi") state.dss.dimB = "-"; } }
      else return;
      draw();
    });
    document.addEventListener("submit", function (e) {
      if (e.target.id !== "res-form") return; e.preventDefault();
      var f = e.target; state.extraRes.push({ id: 100 + state.extraRes.length, type: f.type.value, name: f.name.value, skills: [f.skill.value], district: f.district.value, activity: "เพิ่มโดยครู (ตัวอย่าง)", gear: "-" }); draw();
    });
    draw();
  }
  document.addEventListener("DOMContentLoaded", init);
})();

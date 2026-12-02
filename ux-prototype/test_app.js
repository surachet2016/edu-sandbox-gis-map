// ทดสอบส่วนเชื่อมหน้าเว็บด้วย DOM จำลองแบบเรียบง่าย (ตรวจว่าไม่มี error ตอนสลับบทบาท/หน้า/คลิก)
const els = {}, handlers = {};
const el = s => els[s] || (els[s] = { innerHTML: "", textContent: "", value: "", hidden: false, set onchange(f) { this._oc = f; }, get onchange() { return this._oc; }, set onclick(f) { this._ck = f; }, get onclick() { return this._ck; } });
globalThis.window = globalThis; globalThis.location = { hash: "#/1" };
globalThis.document = { querySelector: el, addEventListener: (ev, f) => { (handlers[ev] = handlers[ev] || []).push(f); }, };
globalThis.window.addEventListener = (ev, f) => { (handlers[ev] = handlers[ev] || []).push(f); };
globalThis.alert = () => {};
globalThis.Privacy = require("./privacy.js"); globalThis.DATA = require("./data.js"); require("./schools-geo.js" .replace("schools-geo.js", "schools-geo.js"));
globalThis.Views = require("./views.js");
require("./app.js");
const fire = (ev, arg) => (handlers[ev] || []).forEach(f => f(arg));
let n = 0, bad = 0;
const tgt = (dataset, extra = {}) => Object.assign({ closest: () => tgt2, dataset }, extra);
fire("DOMContentLoaded");
for (const role of ["public", "teacher", "advisor", "principal", "supervisor"]) {
  el("#role").value = role; el("#role").onchange.call(el("#role"));
  for (let p = 1; p <= 6; p++) {
    globalThis.location.hash = "#/" + p; fire("hashchange");
    n++; const html = el("#view").innerHTML; if (!html || html.length < 50) { bad++; console.log("empty", role, p); }
    if (/undefined|NaN|\[object/.test(html)) { bad++; console.log("พบข้อความผิดปกติ", role, p, (html.match(/.{20}(undefined|NaN|\[object).{20}/) || [""])[0]); }
  }
}
// คลิกจำลอง
let tgt2;
const click = (dataset) => { tgt2 = { dataset }; fire("click", { target: { closest: () => tgt2 } }); };
el("#role").value = "advisor"; el("#role").onchange.call(el("#role")); location.hash = "#/2"; fire("hashchange");
const id = (el("#view").innerHTML.match(/data-id="(S-[0-9A-F]+)"/) || [])[1]; if (!id) { bad++; console.log("ไม่พบรายชื่อนักเรียน"); }
click({ act: "pick-student", id }); click({ act: "reveal", id });
if (!/นักเรียนตัวอย่าง \d+ \(ชื่อสมมติ\)/.test(el("#view").innerHTML)) { bad++; console.log("แสดงชื่อไม่ทำงาน"); }
click({ act: "open-sens", id });  // ยังไม่เลือกเหตุผล
el("#reason-sens").value = "วางแผนการช่วยเหลือ"; click({ act: "open-sens", id });
if (!/ระดับสุขภาวะ/.test(el("#view").innerHTML)) { bad++; console.log("เปิดข้อมูลอ่อนไหวไม่ทำงาน"); }
click({ act: "propose-care", id }); location.hash = "#/4"; fire("hashchange");
if (!/รอยืนยันเปิดเคส|เคสของคุณ/.test(el("#view").innerHTML)) { bad++; console.log("หน้า 4 ผิดปกติ"); }
location.hash = "#/6"; el("#role").value = "supervisor"; el("#role").onchange.call(el("#role")); fire("hashchange");
document.addEventListener; for (const [i, v] of [["dss-scope", "all"], ["dss-a", "aff"], ["dss-b", "size"], ["dss-m", "coverage"]]) fire("change", { target: { id: i, value: v } });
if (!/ขนาดโรงเรียน|สังกัดโรงเรียน/.test(el("#view").innerHTML)) { bad++; console.log("DSS หลายโรงเรียนไม่ทำงาน"); }
fire("change", { target: { id: "dss-scope", value: "school" } });
if (/NaN|undefined/.test(el("#view").innerHTML)) { bad++; console.log("DSS หลังสลับขอบเขตมีค่าผิดปกติ"); }
console.log("draw", n, "ครั้ง, ปัญหา", bad); process.exit(bad ? 1 : 0);

/* ข้อมูลจำลอง (สร้างจาก seed ตายตัว) — ไม่ใช่ข้อมูลนักเรียน ครู หรือโรงเรียนจริง
 * ใช้เพื่อให้เห็นหน้าจอเท่านั้น ชื่อโรงเรียน "ตัวอย่าง ก–ฉ" และชื่อนักเรียน "นักเรียนตัวอย่าง NN" เป็นชื่อสมมติ */
(function (root) {
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pick(r, arr, w) { // เลือกแบบมีน้ำหนัก
    if (!w) return arr[Math.floor(r() * arr.length)];
    var s = w.reduce(function (a, b) { return a + b; }, 0), x = r() * s;
    for (var i = 0; i < arr.length; i++) { x -= w[i]; if (x <= 0) return arr[i]; }
    return arr[arr.length - 1];
  }

  var TERMS = ["1/2568", "2/2568", "1/2569"];
  var LEVELS_PRIMARY = ["อ.1", "อ.2", "อ.3", "ป.1", "ป.2", "ป.3", "ป.4", "ป.5", "ป.6"];
  var LEVELS_JUNIOR = ["ม.1", "ม.2", "ม.3"];
  var LANGS = ["ไทย", "มลายูถิ่น", "ไทย+มลายูถิ่น", "อื่น ๆ"];
  var NEEDS = ["การเรียนรู้", "การมองเห็น/การได้ยิน", "การเคลื่อนไหว/สุขภาพ", "พฤติกรรม/อารมณ์"];
  var COMPETENCIES = ["การอ่านและสื่อสาร", "การคิดและแก้ปัญหา", "ทักษะชีวิต", "ทักษะอาชีพ", "การใช้เทคโนโลยี"];
  var INTERESTS = ["ฟุตบอล", "ศิลปะ/วาดภาพ", "ดนตรี/นาชีด", "วิทยาศาสตร์/ทดลอง", "การเกษตร/ปลูกผัก", "ทำอาหาร/แปรรูป", "คอมพิวเตอร์/เกม", "อ่านหนังสือ", "ช่างฝีมือ", "ภาษา/การเล่าเรื่อง"];
  var RISKS = ["ขาดเรียนต่อเนื่อง", "ผลการเรียนลดลงต่อเนื่อง", "ครอบครัวมีรายได้น้อย", "เดินทางไกล/ค่าเดินทางสูง", "อยู่กับผู้สูงอายุ/ญาติ", "ช่วยงานครอบครัวช่วงฤดูกาล", "ภาษาที่บ้านต่างจากภาษาสอน", "ต่อรอยต่อชั้นสำคัญ (ป.6→ม.1)"];
  var HELP_TYPES = ["สอนเสริมรายบุคคล", "ติดตามการมาเรียน/เยี่ยมบ้าน", "ทุน/ค่าเดินทาง", "ปรึกษาและสนับสนุนด้านจิตใจ", "ปรับสื่อการเรียน", "ส่งต่อสุขภาพ"];
  var AGENCIES = ["งานแนะแนว โรงเรียน", "อบต./เทศบาล", "รพ.สต.", "พัฒนาสังคมและความมั่นคงของมนุษย์จังหวัด", "ศูนย์การศึกษาพิเศษ", "ชุมชน/มัสยิด"];
  var PLANS = ["เรียนต่อ ม.ปลาย สายสามัญ", "เรียนต่ออาชีวศึกษา", "เรียนต่อสถาบันศาสนา", "ทำงาน/สานต่ออาชีพครอบครัว", "ยังไม่ได้วางแผน"];

  var DEMO_SCHOOLS = [
    { id: "A", name: "โรงเรียนตัวอย่าง ก", aff: "สพป. เขต 2", size: "ใหญ่", levels: LEVELS_PRIMARY.concat(LEVELS_JUNIOR), n: 560, districts: ["สุไหงโก-ลก", "สุไหงปาดี", "ตากใบ"], w: [6, 3, 1] },
    { id: "B", name: "โรงเรียนตัวอย่าง ข", aff: "สช.", size: "ใหญ่พิเศษ", levels: LEVELS_PRIMARY.concat(LEVELS_JUNIOR), n: 940, districts: ["เมือง", "ตากใบ", "ยี่งอ"], w: [6, 2, 2] },
    { id: "C", name: "โรงเรียนตัวอย่าง ค", aff: "สพม.", size: "ใหญ่", levels: LEVELS_JUNIOR.concat(["ม.4", "ม.5", "ม.6"]), n: 620, districts: ["ระแงะ", "จะแนะ", "เจาะไอร้อง"], w: [5, 3, 2] },
    { id: "D", name: "โรงเรียนตัวอย่าง ง", aff: "สพป. เขต 3", size: "กลาง", levels: LEVELS_PRIMARY, n: 230, districts: ["ระแงะ", "เจาะไอร้อง"], w: [7, 3] },
    { id: "E", name: "โรงเรียนตัวอย่าง จ", aff: "สพป. เขต 2", size: "เล็ก", levels: LEVELS_PRIMARY, n: 96, districts: ["สุไหงปาดี"], w: [1] },
    { id: "F", name: "โรงเรียนตัวอย่าง ฉ", aff: "สพป. เขต 1", size: "กลาง", levels: LEVELS_PRIMARY.concat(LEVELS_JUNIOR), n: 350, districts: ["บาเจาะ", "ศรีสาคร", "แว้ง"], w: [5, 3, 2] }
  ];

  function genSchool(sc, seed) {
    var r = rng(seed), out = [], idx = 0;
    for (var i = 0; i < sc.n; i++) {
      var level = pick(r, sc.levels), gender = r() < 0.5 ? "หญิง" : "ชาย", lang = pick(r, LANGS, [0.28, 0.42, 0.26, 0.04]);
      var area = pick(r, sc.districts, sc.w), needs = [];
      if (r() < 0.085) needs.push(pick(r, NEEDS, [0.45, 0.2, 0.15, 0.2]));
      var risks = []; RISKS.forEach(function (x) { if (r() < 0.07 + (lang !== "ไทย" ? 0.03 : 0)) risks.push(x); });
      var base = 0.93 - risks.length * 0.05 - r() * 0.06, att = TERMS.map(function () { return Math.max(0.4, Math.min(1, base + (r() - 0.5) * 0.08)); });
      var comp = COMPETENCIES.map(function (c, ci) { var b = 2.1 + r() * 1.3 - risks.length * 0.15, v = []; TERMS.forEach(function (t, ti) { v.push(+Math.max(0.5, Math.min(4, b + ti * 0.08 + (r() - 0.5) * 0.4)).toFixed(1)); }); return v; });
      var care = (risks.length >= 3 || att[2] < 0.78 || needs.length && r() < 0.4) ? pick(r, [1, 2, 3], [0.55, 0.33, 0.12]) : 0;
      var s = {
        id: "S-" + (sc.id + (1000 + (i * 7919) % 9000).toString(16)).toUpperCase().slice(0, 7), display: "นักเรียนตัวอย่าง " + String(i + 1).padStart(3, "0"),
        level: level, room: level + "/" + (1 + Math.floor(r() * 2)), gender: gender, lang: lang, area: area, needs: needs,
        interests: [pick(r, INTERESTS), pick(r, INTERESTS)], att: att, comp: comp, risks: risks, wellbeing: risks.length >= 3 ? pick(r, [2, 3], [0.6, 0.4]) : pick(r, [1, 2], [0.8, 0.2]),
        plan: pick(r, PLANS), care: care, advisor: "ครูที่ปรึกษาตัวอย่าง " + (1 + (i % 9)), support: []
      };
      if (care) { var n = 1 + Math.floor(r() * 2); for (var k = 0; k < n; k++) s.support.push({ date: ["2568-06-" + (10 + k * 3), "2568-09-" + (5 + k), "2569-01-" + (12 + k)][k % 3], type: pick(r, HELP_TYPES), agency: pick(r, AGENCIES), note: "บันทึกตัวอย่าง" }); }
      out.push(s);
    }
    return out;
  }

  var RESOURCES = [
    { id: 1, type: "ปราชญ์ชาวบ้าน", name: "ปราชญ์ตัวอย่าง: งานช่างเรือกอและ", skills: ["ช่างฝีมือ", "ศิลปะ/วาดภาพ"], district: "ตากใบ", activity: "สาธิตการทำเรือจำลอง ปีละ 2 ครั้ง", gear: "เครื่องมือช่างไม้พื้นฐาน" },
    { id: 2, type: "ปราชญ์ชาวบ้าน", name: "ปราชญ์ตัวอย่าง: แปรรูปอาหารท้องถิ่น", skills: ["ทำอาหาร/แปรรูป", "การเกษตร/ปลูกผัก"], district: "ยี่งอ", activity: "ฐานเรียนรู้แปรรูปผลไม้", gear: "ตู้อบ/อุปกรณ์ครัว" },
    { id: 3, type: "แหล่งเรียนรู้", name: "ศูนย์เรียนรู้ป่าพรุ (ตัวอย่าง)", skills: ["วิทยาศาสตร์/ทดลอง"], district: "สุไหงปาดี", activity: "เดินศึกษาธรรมชาติ", gear: "กล้องส่องทางไกล" },
    { id: 4, type: "แหล่งเรียนรู้", name: "สวนผลไม้ชุมชน (ตัวอย่าง)", skills: ["การเกษตร/ปลูกผัก"], district: "ระแงะ", activity: "ฐานเก็บเกี่ยว-คัดแยก-ขาย", gear: "ตะกร้า/เครื่องชั่ง" },
    { id: 5, type: "กิจกรรม", name: "ค่ายนักประกอบการน้อย (ตัวอย่าง)", skills: ["ทำอาหาร/แปรรูป", "ภาษา/การเล่าเรื่อง"], district: "เมือง", activity: "ค่ายประจำปี 3 วัน", gear: "ชุดวัสดุทำสินค้า" },
    { id: 6, type: "กิจกรรม", name: "ชมรมนาชีด-ดนตรี (ตัวอย่าง)", skills: ["ดนตรี/นาชีด"], district: "บาเจาะ", activity: "ซ้อมทุกสัปดาห์", gear: "เครื่องดนตรี" },
    { id: 7, type: "อุปกรณ์การเรียนรู้", name: "ชุดทดลองวิทยาศาสตร์เคลื่อนที่ (ตัวอย่าง)", skills: ["วิทยาศาสตร์/ทดลอง"], district: "แว้ง", activity: "ยืมข้ามโรงเรียน", gear: "ชุดทดลอง 12 ชุด" },
    { id: 8, type: "อุปกรณ์การเรียนรู้", name: "ห้องคอมพิวเตอร์เคลื่อนที่ (ตัวอย่าง)", skills: ["คอมพิวเตอร์/เกม"], district: "จะแนะ", activity: "หมุนเวียนตามตาราง", gear: "โน้ตบุ๊ก 20 เครื่อง" },
    { id: 9, type: "ผู้เกี่ยวข้อง", name: "อสม. ตัวอย่าง (ผ่านผู้ประสานงานโรงเรียน)", skills: ["ภาษา/การเล่าเรื่อง"], district: "ศรีสาคร", activity: "ให้ความรู้ด้านสุขภาพ", gear: "-" },
    { id: 10, type: "ปราชญ์ชาวบ้าน", name: "ปราชญ์ตัวอย่าง: จักสานและงานหัตถกรรม", skills: ["ช่างฝีมือ", "ศิลปะ/วาดภาพ"], district: "เจาะไอร้อง", activity: "ฐานจักสานเด็กโต", gear: "วัสดุจักสาน" },
    { id: 11, type: "แหล่งเรียนรู้", name: "ห้องสมุดชุมชน (ตัวอย่าง)", skills: ["อ่านหนังสือ", "ภาษา/การเล่าเรื่อง"], district: "สุไหงโก-ลก", activity: "ยืมหนังสือ เล่านิทาน", gear: "หนังสือ 2,000 เล่ม" },
    { id: 12, type: "กิจกรรม", name: "ลีกฟุตบอลเยาวชน (ตัวอย่าง)", skills: ["ฟุตบอล"], district: "เมือง", activity: "แข่งภาคเรียนละครั้ง", gear: "สนาม/อุปกรณ์กีฬา" }
  ];

  var WORKS = [
    { id: 1, title: "โครงงานแปรรูปผลไม้ท้องถิ่น", comp: "ทักษะอาชีพ", level: "ป.5", rubric: [3, 4, 3], note: "ลงมือทำจริง ควรเพิ่มการคิดต้นทุน" },
    { id: 2, title: "เล่าเรื่องชุมชนของฉัน (สองภาษา)", comp: "การอ่านและสื่อสาร", level: "ป.4", rubric: [2, 3, 3], note: "สื่อสารภาษาไทยดีขึ้น ใช้ภาพช่วยได้ดี" },
    { id: 3, title: "สำรวจน้ำในคลองใกล้บ้าน", comp: "การคิดและแก้ปัญหา", level: "ม.2", rubric: [3, 3, 4], note: "สมมติฐานชัด บันทึกผลครบ" },
    { id: 4, title: "แผนที่หมู่บ้านและแหล่งเรียนรู้", comp: "ทักษะชีวิต", level: "ป.6", rubric: [4, 3, 3], note: "ร่วมมือกันดี" },
    { id: 5, title: "สไลด์นำเสนอการออมเงินของครอบครัว", comp: "การใช้เทคโนโลยี", level: "ม.1", rubric: [2, 2, 3], note: "ต้องฝึกเลือกข้อมูล" },
    { id: 6, title: "จักสานตะกร้าจากวัสดุท้องถิ่น", comp: "ทักษะอาชีพ", level: "ม.3", rubric: [4, 4, 3], note: "ฝีมือประณีต" }
  ];

  var cache = {};
  function school(id) { if (!cache[id]) { var sc = DEMO_SCHOOLS.filter(function (s) { return s.id === id; })[0]; cache[id] = genSchool(sc, 20260 + id.charCodeAt(0)); } return cache[id]; }

  root.DATA = { TERMS: TERMS, LEVELS_PRIMARY: LEVELS_PRIMARY, LEVELS_JUNIOR: LEVELS_JUNIOR, LANGS: LANGS, NEEDS: NEEDS, COMPETENCIES: COMPETENCIES, INTERESTS: INTERESTS, RISKS: RISKS, HELP_TYPES: HELP_TYPES, AGENCIES: AGENCIES,
    DEMO_SCHOOLS: DEMO_SCHOOLS, RESOURCES: RESOURCES, WORKS: WORKS, school: school, AS_OF: "1 ธ.ค. 2569 (ข้อมูลจำลอง)" };
  if (typeof module !== "undefined" && module.exports) module.exports = root.DATA;
})(typeof window !== "undefined" ? window : globalThis);

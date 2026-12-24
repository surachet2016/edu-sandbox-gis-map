# EDU-Sandbox นราธิวาส: แผนที่ GIS และต้นแบบหน้าจอ

- `index.html` หน้าแรก ตัวเลข ประเภท และภาพแผนที่สร้างจากข้อมูลจริงด้วย `npm run home` (รันทุกครั้งหลังแก้ข้อมูลโรงเรียนหรือแหล่งเรียนรู้)
- `map/` แผนที่โรงเรียนในโครงการ 30 โรง (ไฟล์ HTML เดียว ใช้ Leaflet) พิกัด ขนาด และสังกัดมาจากข้อมูลเปิดและรายงาน SAR ยังเป็นร่าง บางพิกัดมีสถานะ "ต้องตรวจ"
- `map/learning.js` แหล่งเรียนรู้ 137 แห่ง รวบรวมจากอินเทอร์เน็ต พิกัดบางส่วนจาก [GeoNames](https://www.geonames.org/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) และ OpenStreetMap ยังไม่ได้ตรวจภาคสนาม
- `ux-prototype/` ต้นแบบหน้าจอ 6 หน้า ใช้ข้อมูลจำลองทั้งหมด (ชื่อโรงเรียน "ตัวอย่าง ก–ฉ" ชื่อนักเรียนสมมติ) `published.js` ว่างโดยตั้งใจ
- `ux-design-spec.md` ข้อกำหนดการออกแบบ

ไม่มีข้อมูลรายบุคคลของนักเรียน ฐานข้อมูล RAG หรือไฟล์ที่ได้รับจากโรงเรียนใน repo นี้
เว็บเป็นไฟล์ static ตั้งค่า Vercel เป็น Framework: Other และไม่ต้องมี build command

เว็บ: https://edu-sandbox-gis-map.vercel.app (deploy อัตโนมัติเมื่อ push ขึ้น main)

## แก้หน้าตาแผนที่ (CSS)
CSS อยู่ใน `styles/` เขียนด้วย Tailwind v4 แล้วสร้างเป็น `map/style.css` และ `home.css` (commit สองไฟล์นี้ด้วย ห้ามแก้โดยตรง)

- `theme.css` สี ขนาดตัวอักษร เงา · `layout.css` โครงหน้า · `components.css` เมนูซ้าย · `leaflet.css` สิ่งที่อยู่บนแผนที่ · `effects.css` ลูกเล่น · `fonts.css` ฟอนต์ · `home.css` หน้าแรก
- ครั้งแรก: `npm install`
- หลังแก้ CSS: `npm run css` หรือเปิด `npm run css:watch` ทิ้งไว้ระหว่างแก้ (เฉพาะหน้าแผนที่)

`.vercelignore` ซ่อนไฟล์เครื่องมือจาก Vercel เว็บจึงยังเป็น static ไม่มีขั้นตอน build

การเคลื่อนไหวของแผนที่อยู่ใน `map/effects.js` ถ้าเอาไฟล์นี้ออก แผนที่ยังใช้งานได้แบบไม่มีลูกเล่น

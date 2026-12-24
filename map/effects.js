// ลูกเล่นการเคลื่อนไหวของแผนที่ (ไม่ใช้ไลบรารีเพิ่ม)
// index.html เรียกผ่าน FX ซึ่งมีแบบธรรมดาสำรองไว้: ฟังก์ชันที่คืน false หรือ error จะถูกแทนด้วยแบบธรรมดา
// ผู้ที่ตั้งเครื่องให้ลดการเคลื่อนไหว จะเห็นแค่การเน้นสี ไม่มีการบิน เด้ง หรือนับตัวเลข
(()=>{
 const calm=matchMedia('(prefers-reduced-motion: reduce)'),still=()=>calm.matches;

 /* ---------- บินไปยังสถานที่ ---------- */
 let trip=0,flying=false;
 // แตะ เลื่อน หรือซูมระหว่างบิน = หยุดตรงนั้น และปัดซูมให้ลงตัวเพื่อไม่ให้ภาพแผนที่เบลอ
 function halt(map){
  if(!flying)return;
  flying=false;trip++;map.setView(map.getCenter(),Math.round(map.getZoom()),{animate:false});
 }
 function guard(map){
  if(guard.on)return;guard.on=true;
  // Leaflet ยืดภาพเส้นเขตเดิมระหว่างบิน เส้นจึงพองและขาด วาดใหม่ทุกเฟรมแทน
  const lines=map.getRenderer(L.polyline([]));
  map.on('zoom',()=>{if(flying&&lines._map)lines._reset();});
  ['pointerdown','wheel','keydown'].forEach(t=>map.getContainer().addEventListener(t,()=>halt(map),{capture:true,passive:true}));
 }
 function fly(map,center,zoom,then){
  guard(map);
  const id=++trip,far=map.latLngToContainerPoint(center).distanceTo(map.getSize().divideBy(2));
  const there=()=>map.getZoom()===zoom&&map.latLngToContainerPoint(center).distanceTo(map.getSize().divideBy(2))<3;
  if(there()){map._stop();flying=false;if(then)then(id);return;}
  const seconds=Math.min(1.4,.6+Math.abs(map.getZoom()-zoom)*.1+Math.min(far/4000,.4));
  const arrive=()=>{
   if(id!==trip)return;
   if(!there()){map.once('moveend',arrive);return;}
   flying=false;if(then)then(id);
  };
  map.once('moveend',arrive);flying=true;map.flyTo(center,zoom,{duration:seconds});
 }
 function fit(map,bounds,opts,then){
  if(still()||!map._loaded){halt(map);return false;}
  const t=map._getBoundsCenterZoom(bounds,opts);
  fly(map,t.center,t.zoom,then&&(()=>then()));
 }
 function visit(map,group,m,zoom){
  if(still()){halt(map);return false;}
  fly(map,m.getLatLng(),Math.max(Math.round(map.getZoom()),zoom),id=>{
   const open=()=>{if(id===trip&&m._map){m.openPopup();hop(m);}};
   // รอให้กลุ่มหมุดแตกตัวเสร็จก่อน แล้วค่อยเปิดกล่องรายละเอียด
   const wait=()=>{
    if(id!==trip||(group&&!group._map))return; // กดอย่างอื่นต่อ หรือสลับแท็บไปแล้ว
    if(!group||!group.hasLayer(m))open();
    else if(group._inZoomAnimation)group.once('animationend',wait);
    else group.zoomToShowLayer(m,open);
   };
   wait();
  });
 }

 /* ---------- ตัวเลขนับ ---------- */
 const NUM=/\d[\d,]*/g,nums=s=>(s.match(NUM)||[]).map(x=>+x.replace(/,/g,'')),shape=s=>s.replace(NUM,'#'),runs=new WeakMap();
 function text(el,str,ms=450){
  cancelAnimationFrame(runs.get(el));
  const now=el.textContent,to=nums(str);
  if(still()||document.hidden||now===str||(now&&shape(now)!==shape(str)))return false;
  const from=now?nums(now):to.map(()=>0),commas=/\d,\d/.test(str),t0=performance.now();
  const step=t=>{
   const k=Math.min(1,Math.max(0,(t-t0)/ms)),e=1-(1-k)**3;let n=0;
   if(k===1){el.textContent=str;return;}
   el.textContent=str.replace(NUM,()=>{const v=Math.round(from[n]+(to[n]-from[n])*e);n++;return commas?v.toLocaleString():v;});
   runs.set(el,requestAnimationFrame(step));
  };
  step(t0);
 }

 /* ---------- หมุดทยอยหล่น และหมุดเด้ง ---------- */
 // ขยับเฉพาะชั้นในของหมุด เพราะชั้นนอก Leaflet ใช้กำหนดตำแหน่ง
 function drop(map){
  if(still())return false;
  [...map.getContainer().querySelectorAll('.pin,.marker-cluster,.lpin,.lcl')]
   .map(e=>({e:e.firstElementChild,x:e.getBoundingClientRect().left})).filter(o=>o.e).sort((a,b)=>a.x-b.x)
   .forEach((o,i,all)=>o.e.animate([{translate:'0 -26px',opacity:0},{translate:'0 2px',opacity:1,offset:.75},{translate:'0 0',opacity:1}],
    {duration:360,delay:i*Math.min(22,500/all.length),easing:'ease-out',fill:'backwards'}));
 }
 function hop(m){
  const e=m._icon&&m._icon.firstElementChild;
  if(e&&!still())e.animate([{translate:'0 0'},{translate:'0 -9px'},{translate:'0 0'},{translate:'0 -4px'},{translate:'0 0'}],{duration:480,easing:'ease-in-out'});
 }

 /* ---------- รายการกับหมุดเชื่อมกัน ---------- */
 function lift(m,on){
  if(on)m._fxZ=m.options.zIndexOffset||0;
  m.setZIndexOffset(m._fxZ+(on?3000:0));
  if(m._icon)m._icon.classList.toggle('hl',on);
 }
 // เลื่อนแถบซ้ายไปหารายการ ถ้ากลุ่มพับอยู่ให้เน้นหัวกลุ่มแทน
 function rowOf(rows){
  const seen=rows.find(r=>r.offsetParent);if(seen)return seen;
  const det=rows[0].closest('details:not([open])');return det?det.querySelector('summary'):null;
 }
 function reveal(row){
  const side=row.closest('#side');if(!side)return;
  const a=side.getBoundingClientRect(),b=row.getBoundingClientRect(),head=side.querySelector('.tabs').offsetHeight;
  if(b.top<a.top+head||b.bottom>a.bottom)side.scrollBy({top:b.top-a.top-a.height/2,behavior:still()?'auto':'smooth'});
 }
 // shown() คืนหมุด หรือกลุ่มหมุดที่ครอบหมุดนี้อยู่ตอนนี้
 function link(m,rows,shown){
  let up=null,lit=null,timer=0,open=false;
  const light=on=>{
   if(lit){lit.classList.remove('lit');lit=null;}
   if(on&&(lit=rowOf(rows)))lit.classList.add('lit');
  };
  const down=()=>{if(up){lift(up,false);up=null;}};
  rows.forEach(r=>{
   r.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse'||flying)return;down();up=shown();if(up){lift(up,true);hop(up);}});
   r.addEventListener('pointerleave',down);
   r.addEventListener('click',down);
  });
  m.on('mouseover',()=>{lift(m,true);light(true);clearTimeout(timer);timer=setTimeout(()=>{if(lit)reveal(lit);},200);});
  m.on('mouseout',()=>{lift(m,false);clearTimeout(timer);if(!open)light(false);});
  // จอสัมผัสไม่มีการชี้ จึงเน้นรายการเมื่อเปิดกล่องรายละเอียดด้วย
  m.on('popupopen',()=>{open=true;light(true);if(lit)reveal(lit);});
  m.on('popupclose',()=>{open=false;light(false);});
 }

 /* ---------- ชี้อำเภอ: พื้นที่เข้มขึ้นด้วย CSS (.area:hover) ส่วนป้ายชื่อลอยขึ้นหน้าสุด ---------- */
 function area(label,on){lift(label,on);}

 window.MapEffects={fit,visit,text,drop,link,area};
})();

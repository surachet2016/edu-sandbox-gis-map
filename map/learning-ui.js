// แท็บ "แหล่งเรียนรู้" ในแถบซ้าย ใช้ map, DIST, NODIST, items ฯลฯ จาก index.html
(()=>{
 const side=$('side'),school=document.createElement('div'),pane=document.createElement('div');
 school.append(...side.childNodes);pane.hidden=true;pane.className='lpane';
 const tabs=document.createElement('div');tabs.className='tabs';
 tabs.innerHTML='<button type="button" aria-pressed="true">โรงเรียน</button><button type="button" aria-pressed="false">แหล่งเรียนรู้</button>';
 side.append(tabs,school,pane,school.querySelector('.foot')); // ลิขสิทธิ์อยู่ท้ายเมนูทั้งสองแท็บ
 const NOJOIN=Object.keys(NODIST),ALL={...DIST,...NODIST},types=Object.keys(LEARN_TYPES);
 const onType=allOn(types),onD=allOn(Object.keys(ALL));let q='',active=false;
 pane.innerHTML='<div class="bar"><label class="search"><input type="search" placeholder="ค้นหาชื่อ ตำบล อำเภอ หรือเรื่องที่เรียน" aria-label="ค้นหาแหล่งเรียนรู้"></label><div class="tools"><label><input type="checkbox" class="withsc"> แสดงโรงเรียนร่วมด้วย</label><button type="button" class="reset lreset">ล้างตัวเลือก</button></div></div>'+
  '<details class="card" open><summary><h2>ประเภท</h2></summary><div class="types"></div></details>'+
  '<details class="card"><summary><h2>อำเภอ</h2></summary><div class="ds"></div></details>'+
  '<section class="card"><h2>รายการ <small class="n"></small></h2><div class="list"></div></section>'+
  '<section class="card"><small>รวบรวมจากอินเทอร์เน็ต ยังไม่ได้ตรวจภาคสนาม · หมุดขอบประ = พิกัดโดยประมาณ<br>พิกัดบางส่วนจาก <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>)</small></section>';
 const el=s=>pane.querySelector(s),layer=L.markerClusterGroup({maxClusterRadius:30,animate:MOVE,showCoverageOnHover:false,iconCreateFunction:c=>L.divIcon({className:'lcl',html:'<span>'+c.getChildCount()+'</span>',iconSize:[30,30]})}),areas=L.layerGroup();

 // สัญลักษณ์ประเภท ใช้ชุดเดียวกันทั้งหมุด ตัวกรอง และรายการ สีอยู่ที่ class lb-<ประเภท> ใน styles/
 const badge=(t,cls='')=>'<span class="lb lb-'+t+' '+cls+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+LEARN_TYPES[t][1]+'"/></svg></span>';
 function check(box,label,on,key,mark=''){
  const l=document.createElement('label');l.className='chk';
  l.innerHTML='<input type="checkbox" checked>'+mark+'<span class="cl">'+esc(label)+'</span><b></b>';
  l.querySelector('input').onchange=e=>{on[key]=e.target.checked;draw();};
  box.appendChild(l);return l.querySelector('b');
 }
 const typeN={},distN={};
 types.forEach(t=>typeN[t]=check(el('.types'),LEARN_TYPES[t][0],onType,t,badge(t)));
 Object.keys(ALL).forEach(k=>distN[k]=check(el('.ds'),'อ.'+k+(NOJOIN.includes(k)?' (ไม่เข้าร่วมโครงการ)':''),onD,k));

 const rows=LEARN.map((p,n)=>{
  const tname=LEARN_TYPES[p.type][0],out=NOJOIN.includes(p.district),has=p.lat!=null,no=n+1;
  const note=out?' · พื้นที่ไม่เข้าร่วมโครงการ':'',pos=!has?'ยังไม่มีพิกัด':p.coord==='approx'?'พิกัดโดยประมาณ':'';
  const info=card({cls:'t-'+p.type,mark:badge(p.type),kind:tname+' · อ.'+p.district,title:p.name,desc:p.desc,chips:[out?'พื้นที่ไม่เข้าร่วมโครงการ':''],
   warn:!has?'ยังไม่มีพิกัด แสดงไว้กลางอำเภอ':pos?'พิกัดโดยประมาณ ตรวจสถานที่ก่อนเดินทาง':'',at:has?[p.lat,p.lng]:null,video:p.video&&p.video[0],src:p.src,
   more:[['ลำดับ',no],['พิกัด',has?p.lat.toFixed(5)+', '+p.lng.toFixed(5)+(pos?' ('+pos+')':''):''],['อ้างอิง',p.src],['วิดีโอจากช่อง',p.video?p.video[1]:'']]});
  const m=has?L.marker([p.lat,p.lng],{title:p.name,zIndexOffset:1000,icon:L.divIcon({className:'lpin',html:badge(p.type,p.coord==='approx'?'approx':''),iconSize:[26,26],iconAnchor:[13,13],popupAnchor:[0,-13]})}).bindPopup(info,CARD):null;
  const d=document.createElement('div');d.className='item';
  d.innerHTML=badge(p.type)+'<span>'+no+'. '+esc(p.name)+'<small>'+esc(tname)+' · อ.'+esc(p.district)+note+(pos?' · <span class="warn">'+pos+'</span>':'')+'</small></span>';
  // รายการไม่มีพิกัด: ซูมไปอำเภอและเปิดรายละเอียดกลางอำเภอ
  d.onclick=()=>{closeSide();
   if(m)FX.visit(map,layer,m,14);
   else{const b=L.geoJSON(ALL[p.district]).getBounds();FX.fit(map,b.pad(.08),{},()=>active&&L.popup(CARD).setLatLng(b.getCenter()).setContent(info).openOn(map));}};
  el('.list').appendChild(d);
  if(m)FX.link(m,[d],()=>layer.hasLayer(m)?layer.getVisibleParent(m):null);
  return {p,m,d,info};
 });

 function draw(){
  const match=r=>!q||(r.p.name+' อ.'+r.p.district+' '+r.p.desc).toLowerCase().includes(q);
  layer.clearLayers();areas.clearLayers();
  let shownN=0;const vis=[];
  rows.forEach(r=>{const v=match(r)&&onType[r.p.type]&&onD[r.p.district];r.d.hidden=!v;if(v){shownN++;if(r.m)vis.push(r.m);}});layer.addLayers(vis);
  FX.text(el('.n'),shownN+'/'+rows.length+' แห่ง');
  types.forEach(t=>FX.text(typeN[t],''+rows.filter(r=>r.p.type===t&&onD[r.p.district]&&match(r)).length));
  Object.entries(ALL).forEach(([k,geo])=>{
   const n=rows.filter(r=>r.p.district===k&&onType[r.p.type]&&match(r)).length,out=NOJOIN.includes(k),col=out?'#666':'#b00020';
   FX.text(distN[k],''+n);
   if(!onD[k])return;
   const g=L.geoJSON(geo,{style:{className:'area area-info',color:col,weight:2.4,dashArray:'7 5',fillColor:col,fillOpacity:out?.18:.05}}).addTo(areas);
   const label=L.marker(g.getBounds().getCenter(),{interactive:false,icon:distIcon(k,n+' แห่ง'+(out?' · ไม่เข้าร่วม':''),out?' class="out"':'')}).addTo(areas);
   g.on('mouseover mouseout',e=>FX.area(label,e.type==='mouseover'));
  });
 }

 // สลับชั้นของโรงเรียนโดยไม่แตะค่าตัวกรองฝั่งโรงเรียน
 let hadDist=true;
 function schools(v){
  [cl,big].forEach(l=>v?map.addLayer(l):map.removeLayer(l));
  const lg=map.getContainer().querySelector('.legend');if(lg)lg.hidden=!v;
  if(v)spread();
 }
 function show(on){
  if(on===active)return;active=on;
  school.hidden=on;pane.hidden=!on;
  [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===(on?1:0)));
  map.closePopup();
  if(on){hadDist=map.hasLayer(distGroup);map.removeLayer(distGroup);ring.remove();schools(el('.withsc').checked);areas.addTo(map);layer.addTo(map);draw();}
  else{map.removeLayer(areas);map.removeLayer(layer);if(hadDist)map.addLayer(distGroup);schools(true);refresh();}
  FX.drop(map);
 }
 [...tabs.children].forEach((b,i)=>b.onclick=()=>show(i===1));
 el('input[type=search]').oninput=e=>{q=e.target.value.trim().toLowerCase();draw();};
 el('.withsc').onchange=e=>schools(e.target.checked);
 // คืนค่าเริ่มต้นของแท็บนี้: ทุกประเภท ทุกอำเภอ ไม่แสดงโรงเรียน และมุมมองทั้งจังหวัด
 function clear(){
  [onType,onD].forEach(on=>Object.keys(on).forEach(k=>on[k]=true));q='';
  el('input[type=search]').value='';pane.querySelectorAll('.chk input').forEach(c=>c.checked=true);
 }
 el('.lreset').onclick=()=>{
  clear();
  el('.withsc').checked=false;schools(false);map.closePopup();draw();FX.fit(map,HOME);
 };

 // แหล่งเรียนรู้ใกล้โรงเรียน: 3 สถานที่ที่ใกล้ที่สุด กับหน่วยงานที่ใกล้ที่สุด 1 แห่ง (ศูนย์ สกร. มีทุกตำบล ถ้าไม่แยกจะกินที่หมด)
 const far=m=>m<100?'ไม่ถึง 100 ม.':m<950?Math.round(m/50)*50+' ม.':(m/1000).toFixed(1)+' กม.';
 items.forEach((i,n)=>{
  const at=i.m.getLatLng(),by=rows.filter(r=>r.m).map(r=>({r,m:map.distance(at,r.m.getLatLng())})).sort((a,b)=>a.m-b.m),org=x=>x.r.p.type==='agency';
  const near=[...by.filter(x=>!org(x)).slice(0,3),...by.filter(org).slice(0,1)].sort((a,b)=>a.m-b.m);
  const card=i.m.getPopup().getContent(),more=card.querySelector('details'),box=document.createElement('details');
  box.className='near';box.name=more.name='card'+n;box.innerHTML='<summary>แหล่งเรียนรู้ใกล้โรงเรียน</summary>';
  near.forEach(({r,m})=>{const b=document.createElement('button'),rough=r.p.coord==='approx'||i.bad;b.type='button';
   b.innerHTML=badge(r.p.type)+'<span>'+esc(r.p.name.replace('ศูนย์ส่งเสริมการเรียนรู้ สกร.','ศูนย์ สกร.'))+'</span><em>'+(rough?'ราว ':'')+far(m)+'</em>';b.onclick=()=>go(r,i);box.appendChild(b);});
  box.insertAdjacentHTML('beforeend','<small>วัดเป็นเส้นตรง ระยะตามถนนจะไกลกว่านี้</small>');
  more.before(box);
 });
 // เปิดแหล่งเรียนรู้จากการ์ดโรงเรียน โดยยังเห็นหมุดโรงเรียน และมีปุ่มกลับ
 function go(r,i){
  const sc=el('.withsc'),was=sc.checked;sc.checked=true;
  if(active)schools(true);else show(true);
  if(r.d.hidden){clear();draw();}
  const back=document.createElement('button');back.type='button';back.className='from';back.textContent='‹ กลับไป '+i.m.options.title;
  back.onclick=()=>{sc.checked=was;show(false);FX.visit(map,cl.hasLayer(i.m)?cl:null,i.m,15);};
  r.info.querySelectorAll('.from').forEach(b=>b.remove());r.info.prepend(back);
  r.m.off('popupclose',r.end);r.end=()=>setTimeout(()=>back.remove()); // ลบทันทีไม่ได้: Leaflet จะนับเป็นการคลิกแผนที่แล้วปิดการ์ดใหม่
  r.d.onclick();r.m.on('popupclose',r.end);
 }
 if(location.hash==='#learning')show(true); // ลิงก์จากหน้าแรก
})();

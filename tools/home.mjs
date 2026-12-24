// อัปเดตหน้าแรกจากข้อมูลจริงของแผนที่: ตัวเลขสรุป รายการประเภท และภาพแผนที่จังหวัด
// ใช้: npm run home (หลังแก้ข้อมูลโรงเรียนหรือแหล่งเรียนรู้)
import fs from 'node:fs';
const root=new URL('../',import.meta.url),read=f=>fs.readFileSync(new URL(f,root),'utf8');
const src=read('map/index.html');
function json(name){ // ดึงค่า const NAME={...} จากหน้าแผนที่
 const at=src.indexOf('const '+name+'=');if(at<0)throw Error('ไม่พบ '+name);
 const from=src.indexOf('{',at);let n=0,i=from;
 do{if(src[i]==='{')n++;else if(src[i]==='}')n--;i++;}while(n);
 return JSON.parse(src.slice(from,i));
}
const schools=json('DATA').features,DIST=json('DIST'),NODIST=json('NODIST');
const {LEARN,LEARN_TYPES}=new Function(read('map/learning.js')+';return {LEARN,LEARN_TYPES}')();

const rings=g=>(g.type==='Polygon'?[g.coordinates]:g.coordinates).map(p=>p[0]);
const all=Object.values({...DIST,...NODIST}).flatMap(rings).flat();
const xs=all.map(c=>c[0]),ys=all.map(c=>c[1]),x0=Math.min(...xs),y1=Math.max(...ys),k=Math.cos(6.3*Math.PI/180);
const S=440/((Math.max(...xs)-x0)*k),W=460,H=Math.ceil((y1-Math.min(...ys))*S)+20;
const xy=([x,y])=>[+((x-x0)*k*S+10).toFixed(1),+((y1-y)*S+10).toFixed(1)];
function thin(p,tol){ // Douglas-Peucker
 if(p.length<3)return p;const [a,b]=[p[0],p.at(-1)],len=Math.hypot(b[0]-a[0],b[1]-a[1]);let far=0,at=0;
 p.forEach((q,i)=>{const v=len?Math.abs((b[0]-a[0])*(a[1]-q[1])-(a[0]-q[0])*(b[1]-a[1]))/len:Math.hypot(q[0]-a[0],q[1]-a[1]);if(v>far){far=v;at=i;}});
 return far>tol?[...thin(p.slice(0,at+1),tol).slice(0,-1),...thin(p.slice(at),tol)]:[a,b];
}
const path=(g,cls)=>'<path'+cls+' d="'+rings(g).map(r=>'M'+thin(r.map(xy),.6).map(c=>c.join(' ')).join('L')+'Z').join('')+'"/>';
const dot=(c,r,cls,t)=>{const [x,y]=xy(c);return '<circle class="'+cls+'" cx="'+x+'" cy="'+y+'" r="'+r+'" style="--d:'+Math.round(t+y*1.2)+'"/>';};
const svg='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="แผนที่จังหวัดนราธิวาส แสดงตำแหน่งโรงเรียนและแหล่งเรียนรู้">'+
 Object.values(NODIST).map(g=>path(g,' class="out"')).join('')+Object.values(DIST).map(g=>path(g,'')).join('')+
 LEARN.filter(p=>p.lat!=null).map(p=>dot([p.lng,p.lat],3,'l',100)).join('')+schools.map(f=>dot(f.geometry.coordinates,6,'s',500)).join('')+'</svg>';

const nums=[['โรงเรียนนำร่อง',schools.length],['อำเภอที่เข้าร่วม',new Set(schools.map(f=>f.properties.district)).size],['นักเรียน',schools.reduce((n,f)=>n+(f.properties.students||0),0)],['แหล่งเรียนรู้',LEARN.length]]
 .map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v.toLocaleString('en-US')+'</dd></div>').join('');
const types=Object.entries(LEARN_TYPES).map(([t,[name,icon]])=>'<li class="t-'+t+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icon+'"/></svg>'+name+'<b>'+LEARN.filter(p=>p.type===t).length+'</b></li>').join('\n');

let page=read('index.html');
for(const [k,v] of Object.entries({map:svg,nums,types})){const re=new RegExp('(<!--'+k+'-->)[^]*?(<!--/'+k+'-->)');if(!re.test(page))throw Error('ไม่พบช่อง '+k);page=page.replace(re,(_,a,b)=>a+v+b);}
fs.writeFileSync(new URL('index.html',root),page);
console.log('index.html:',schools.length,'โรงเรียน',LEARN.length,'แหล่งเรียนรู้');

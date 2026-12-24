// นาฬิกาบนหัวเว็บ ใช้ร่วมกันทั้งหน้าแรกและหน้าแผนที่: เวลาไทยและปี พ.ศ. เสมอ ไม่ว่าเปิดจากที่ไหน
(()=>{
 const el=document.querySelector('.clock');if(!el)return;
 const fmt=o=>{const f=new Intl.DateTimeFormat('th-TH-u-ca-buddhist-nu-latn',{timeZone:'Asia/Bangkok',hourCycle:'h23',...o});
  return t=>Object.fromEntries(f.formatToParts(t).map(p=>[p.type,p.value]));};
 const day={day:'numeric',year:'numeric'},long=fmt({...day,weekday:'long',month:'long'}),short=fmt({...day,weekday:'short',month:'short'}),
  clock=fmt({hour:'2-digit',minute:'2-digit',second:'2-digit'});
 el.innerHTML='<span class="dl"></span><span class="ds"></span><span class="tm"><b></b><i></i> น.</span>';
 const [dl,ds,hm,sec]=['.dl','.ds','b','i'].map(s=>el.querySelector(s));let timer,shown='';
 function tick(){
  const now=new Date(),c=clock(now),a=short(now),date=a.weekday+' '+a.day+' '+a.month+' '+a.year;
  if(date!==shown){const b=long(now);shown=ds.textContent=date;dl.textContent=b.weekday+'ที่ '+b.day+' '+b.month+' '+b.year;}
  hm.textContent=c.hour+':'+c.minute;sec.textContent=':'+c.second;el.dateTime=now.toISOString();
  clearTimeout(timer);if(!document.hidden)timer=setTimeout(tick,1000-now%1000); // ตรงกับต้นวินาทีถัดไป
 }
 document.addEventListener('visibilitychange',tick); // หยุดเมื่ออยู่แท็บอื่น กลับมาแล้วตั้งเวลาใหม่ทันที
 tick();el.hidden=false;
})();

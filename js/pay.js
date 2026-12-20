// Omairemi pay engine: rates, premiums, rounding, month totals.
// Pay rules: see CLAUDE.md. Never change without Iane's approval.
// Shares the page's global scope with app.js (uses `shifts` from app.js at run time).
const BASE_RATE=15.50,TARGET=80,BASE_SALARY=1240;
const FI_HOLIDAYS=["2025-01-01","2025-01-06","2025-04-18","2025-04-20","2025-04-21","2025-05-01","2025-05-29","2025-06-08","2025-06-20","2025-06-21","2025-11-01","2025-12-06","2025-12-24","2025-12-25","2025-12-26","2026-01-01","2026-01-06","2026-04-03","2026-04-05","2026-04-06","2026-05-01","2026-05-14","2026-05-24","2026-06-19","2026-06-20","2026-10-31","2026-12-06","2026-12-24","2026-12-25","2026-12-26","2027-01-01","2027-01-06","2027-03-26","2027-03-28","2027-03-29","2027-05-01","2027-05-06","2027-05-16","2027-06-25","2027-06-26","2027-11-06","2027-12-06","2027-12-24","2027-12-25","2027-12-26"];
const pad2=n=>String(n).padStart(2,'0');
const localDate=d=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
const round2=n=>Math.round(n*100)/100;
function roundHM(str,dir){const[h,m]=str.split(':').map(Number);let t=h*60+m;t=dir==='down'?Math.floor(t/15)*15:Math.ceil(t/15)*15;t%=1440;return `${pad2(Math.floor(t/60))}:${pad2(t%60)}`}
function endDT(s){const st=new Date(s.date+'T'+s.start),en=new Date(s.date+'T'+s.end);if(en<=st)en.setDate(en.getDate()+1);return en}
const isPlanned=s=>s.kind!=='sick'&&s.start!=='-'&&endDT(s)>new Date();
function calc(dateStr,s,e){
  const start=new Date(`${dateStr}T${s}`);let end=new Date(`${dateStr}T${e}`);
  if(end<=start)end.setDate(end.getDate()+1);
  const hours=(end-start)/3600000;if(!(hours>0))return null;
  let eve=0,night=0,sat=0,sun=0,normal=0;const cur=new Date(start);
  while(cur<end){const day=cur.getDay(),hr=cur.getHours();const hol=FI_HOLIDAYS.includes(localDate(cur));
    if(day===0||hol)sun+=BASE_RATE/60;else if(day===6)sat+=BASE_RATE/60*.2;
    else if(hr>=22||hr<6)night+=BASE_RATE/60*.4;else if(hr>=18)eve+=BASE_RATE/60*.15;else normal++;
    cur.setMinutes(cur.getMinutes()+1)}
  const tags=[];if(normal>0)tags.push('Day');if(eve>0)tags.push('Eve');if(night>0)tags.push('Night');if(sat>0||sun>0)tags.push('Wknd/Hol');
  return{hours,tags,eve,night,sat,sun}}
function buildPayload(dateStr,s,e,notes,who){
  const st=roundHM(s,'down'),en=roundHM(e,'up');
  const d=calc(dateStr,st,en);if(!d)return null;
  return{kind:'work',household:who||null,work_date:dateStr,start_time:st,end_time:en,notes:notes||null,total_hours:d.hours,
    eve_bonus:round2(d.eve),night_bonus:round2(d.night),sat_bonus:round2(d.sat),sun_bonus:round2(d.sun),tags:d.tags}}
function totals(m){
  const ms=shifts.filter(s=>s.date.startsWith(m));
  const done=ms.filter(s=>!isPlanned(s));
  const hours=done.reduce((a,s)=>a+s.hours,0);
  const sum=k=>done.reduce((a,s)=>a+(s.bd[k]||0),0);
  const prem={eve:sum('eve'),night:sum('night'),sat:sum('sat'),sun:sum('sun')};
  const ot=Math.max(0,hours-TARGET)*BASE_RATE;
  const premTotal=prem.eve+prem.night+prem.sat+prem.sun;
  return{ms,hours,prem,ot,premTotal,total:BASE_SALARY+ot+premTotal}}

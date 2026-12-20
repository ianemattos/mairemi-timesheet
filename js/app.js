// Omairemi app: screens, data loading, Supabase calls.
const SUPABASE_URL='https://rrvvnohfbwdhuejppacx.supabase.co';
const SUPABASE_KEY='sb_publishable_GLAggxHuBpYNm8MTIIiU_A_XhKgd-EB';
// Demo mode: ?demo = Iane's view, ?demo=mika = Mika's view. Sample data in memory; nothing is saved.
const DEMO=new URLSearchParams(location.search).get('demo'),IS_DEMO=DEMO!==null;
const TOKEN=IS_DEMO?(DEMO==='mika'?'demo':null):new URLSearchParams(location.search).get('v');
const IS_VIEWER=!!TOKEN;
const sb=IS_DEMO?demoClient(DEMO==='mika'?'Mika':'Iane'):supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:!IS_VIEWER,autoRefreshToken:!IS_VIEWER}});


const fmtH=n=>n.toFixed(1).replace('.',',');
const fmtEur=n=>n.toLocaleString('fi-FI',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],WDL=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const isoDisp=iso=>{const[y,m,d]=iso.split('-');return `${d}.${m}.${y}`};
const fmtDate=iso=>`${WD[new Date(iso+'T00:00').getDay()]} ${isoDisp(iso)}`;
const clock=d=>`${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const monthName=m=>{const[y,mo]=m.split('-');return new Date(y,mo-1).toLocaleString('en-GB',{month:'long',year:'numeric'})};
function digits(v,kind){const d=v.replace(/\D/g,'');if(kind==='date'){const x=d.slice(0,8);let o=x.slice(0,2);if(x.length>2)o+='.'+x.slice(2,4);if(x.length>4)o+='.'+x.slice(4,8);return o}const t=d.slice(0,4);return t.length>2?t.slice(0,2)+':'+t.slice(2):t}
function fullYear(y){return y.length===2?'20'+y:y}
function parseDate(s){const m=/^(\d{2})\.(\d{2})\.(\d{2}|\d{4})$/.exec(s.trim());if(!m)return null;const iso=`${fullYear(m[3])}-${m[2]}-${m[1]}`;const d=new Date(iso+'T00:00');return(!isNaN(d)&&localDate(d)===iso)?iso:null}
function parseTime(s){const m=/^(\d{2}):(\d{2})$/.exec(s.trim());return(m&&+m[1]<24&&+m[2]<60)?`${m[1]}:${m[2]}`:null}
// Contract rule: start rounds down, end rounds up, to 15 minutes

let me=IS_VIEWER?'Mika':'Iane',requests=[],forWho='Mika',editId=null,shifts=[],paid={},pd=null,activeStart=null,month=localDate(new Date()).slice(0,7),busy=false,view='overview',selDay=null,mode='cal',calUrl=null,receipts=[],rEditId=null,rEditPhoto=null,rMeals=new Set(['Snack']),rFor='Maire & Remi';

const rowToShift=r=>{const e=+r.eve_bonus,n=+r.night_bonus,s=+r.sat_bonus,u=+r.sun_bonus;
  return{id:r.id,household:r.household||'',kind:r.kind,date:r.work_date,start:r.start_time?String(r.start_time).slice(0,5):'-',end:r.end_time?String(r.end_time).slice(0,5):'-',notes:r.notes||'',hours:+r.total_hours,extra:e+n+s+u,tags:r.tags||[],bd:{eve:e,night:n,sat:s,sun:u}}};
const sortKey=s=>new Date(s.date+'T'+(s.start!=='-'?s.start:'00:00'));
const tagCls=t=>t==='Wknd/Hol'?'Wknd':t;
const tagLbl=t=>t==='Wknd'?'Wknd/Hol':t;
const tagsOf=s=>(s.tags&&s.tags.length)?s.tags:['Day'];
const tagsHtml=(tags,pl)=>(pl?'<span class="chip soon">Planned</span>':'')+tags.map(t=>`<span class="tag tag-${esc(tagCls(t))}">${esc(tagLbl(t))}</span>`).join('');
const PRI=['Night','Wknd','Eve','Sick','Day'];
const primary=ts=>{const c=ts.map(tagCls);return PRI.find(p=>c.includes(p))||'Day'};
function setSync(m){const el=document.getElementById('syncmsg');el.innerText=m;el.style.display=m?'block':'none'}

async function loadAll(){
  const q=IS_VIEWER?[sb.rpc('viewer_shifts',{p_token:TOKEN}),sb.rpc('viewer_paid_months',{p_token:TOKEN}),sb.rpc('viewer_payment_details',{p_token:TOKEN}),sb.rpc('viewer_requests',{p_token:TOKEN})]
    :[sb.from('shifts').select('*'),sb.from('paid_months').select('*'),sb.from('payment_details').select('*').maybeSingle(),sb.from('shift_requests').select('*').order('work_date')];
  q.push(IS_VIEWER?sb.rpc('viewer_receipts',{p_token:TOKEN}):sb.from('receipts').select('*').order('receipt_date').order('receipt_time'));
  q.push(IS_VIEWER?sb.rpc('viewer_away',{p_token:TOKEN}):sb.from('away_days').select('*'));
  const[a,b,c,rq,rc,aw]=await Promise.all(q);
  away=(aw&&!aw.error&&Array.isArray(aw.data))?aw.data:[];
  receipts=(rc&&!rc.error&&Array.isArray(rc.data))?rc.data.map(r=>({...r,amount:+r.amount,iane_amount:r.iane_amount==null?null:+r.iane_amount,receipt_time:String(r.receipt_time||'').slice(0,5)})).sort((x,y)=>(x.receipt_date+x.receipt_time).localeCompare(y.receipt_date+y.receipt_time)):[];
  requests=(rq&&!rq.error&&Array.isArray(rq.data))?rq.data.map(r=>({...r,start_time:String(r.start_time).slice(0,5),end_time:String(r.end_time).slice(0,5)})):[];
  if(a.error){setSync('Could not load data. Check your internet connection.');return false}
  if(b.error||c.error)setSync('Payments data: '+(b.error||c.error).message);else setSync('');
  shifts=a.data.map(rowToShift).sort((x,y)=>sortKey(y)-sortKey(x));
  paid={};(b.data||[]).forEach(r=>paid[r.month+':'+r.kind]=r.paid_at);
  pd=IS_VIEWER?((c.data&&c.data[0])||null):(c.data||null);
  renderAll();return true}
async function loadActive(){
  if(IS_VIEWER)return;
  const{data,error}=await sb.from('active_shift').select('started_at').maybeSingle();
  if(!error){activeStart=data?data.started_at:null;renderActive()}}
async function loadCal(){
  const{data,error}=await sb.rpc('calendar_token',IS_VIEWER?{p_token:TOKEN}:{});
  if(error||!data){document.getElementById('cal-open').classList.add('hidden');document.getElementById('cal-open2').classList.add('hidden');document.getElementById('cal-copy').classList.add('hidden');return}
  calUrl=`${SUPABASE_URL}/rest/v1/rpc/calendar_feed?p_token=${data}&apikey=${SUPABASE_KEY}`;
  const web=calUrl.replace('https://','webcal://');
  const href=IS_VIEWER?'https://calendar.google.com/calendar/r?cid='+encodeURIComponent(web):web;
  ['cal-open','cal-open2'].forEach(id=>{const a=document.getElementById(id);a.href=href;if(IS_VIEWER){a.target='_blank';a.innerText='Add to Google Calendar'}})}
function copyCal(b){if(calUrl)copy(calUrl,b)}

// ---- calculation ----

async function addShift(dateStr,s,e,notes,id,who){
  const p=buildPayload(dateStr,s,e,notes,who);if(!p){alert('Invalid shift times.');return 'invalid'}
  const{error}=id?await sb.from('shifts').update(p).eq('id',id):await sb.from('shifts').insert(p);
  if(error){alert('Could not save the shift: '+error.message);return 'error'}
  await loadAll();return 'ok'}

// ---- slide to start / end ----
function initSlider(){
  const track=document.getElementById('slider'),knob=document.getElementById('knob');let drag=false,x0=0,max=0;
  const pos=x=>knob.style.left=(5+Math.max(0,Math.min(max,x)))+'px';
  knob.addEventListener('pointerdown',e=>{drag=true;x0=e.clientX;max=track.clientWidth-54;knob.setPointerCapture(e.pointerId);knob.style.transition='none'});
  knob.addEventListener('pointermove',e=>{if(drag)pos(e.clientX-x0)});
  knob.addEventListener('pointerup',async e=>{if(!drag)return;drag=false;knob.style.transition='left .2s';const x=e.clientX-x0;pos(0);if(x>max*.85)await toggleShift()});
  knob.addEventListener('pointercancel',()=>{drag=false;pos(0)})}
async function toggleShift(){
  if(IS_VIEWER||busy)return;busy=true;
  try{
    if(activeStart){
      const start=new Date(activeStart),end=new Date();
      const r=await addShift(localDate(start),clock(start),clock(end),'Live shift timer',null,lastFor());
      if(r!=='error'&&r!=='invalid'){
        const{error}=await sb.from('active_shift').delete().eq('singleton',true);
        if(error){alert('The shift was saved, but the timer could not be cleared. Reload the page.');return}
        activeStart=null;renderActive()}
    }else{
      const iso=new Date().toISOString();
      const{error}=await sb.from('active_shift').upsert({singleton:true,started_at:iso});
      if(error){alert('Could not start the shift. Check your internet connection.');return}
      activeStart=iso;renderActive()}
  }finally{busy=false}}
function renderActive(){
  const live=document.getElementById('live'),t=document.getElementById('slider'),l=document.getElementById('slider-lbl');
  if(activeStart){live.classList.remove('hidden');live.innerText='Shift running since '+clock(new Date(activeStart));t.classList.add('end');l.innerText='Slide to end'}
  else{live.classList.add('hidden');t.classList.remove('end');l.innerText='Slide to start'}}

// ---- actions ----
function leftAction(){(IS_VIEWER||view==='shifts')?openSheet():logSick()}
function lastFor(){const s=shifts.find(x=>x.household);return s?s.household:'Mika'}
function setFor(w){forWho=w;document.querySelectorAll('.forbtn').forEach(b=>b.classList.toggle('on',b.dataset.w===w))}
function editShift(id){const s=shifts.find(x=>x.id===id);if(!s||s.kind==='sick')return;editId=id;setPlan(false);document.getElementById('plan-field').classList.add('hidden');
  document.getElementById('for-field').classList.remove('hidden');document.getElementById('sheet-hint').innerText='Start rounds down and end rounds up to 15 min.';document.getElementById('sheet-save').innerText='Save shift';setFor(s.household||lastFor());
  document.getElementById('sheet-title').innerText='Edit shift';
  document.getElementById('i-date').value=isoDisp(s.date);document.getElementById('i-start').value=s.start;document.getElementById('i-end').value=s.end;
  document.getElementById('i-notes').value=s.notes==='Live shift timer'?'':s.notes;document.getElementById('sheet').classList.add('open')}
function openSheet(){editId=null;setFor(lastFor());document.getElementById('sheet-title').innerText='Add shift';['i-start','i-end','i-notes'].forEach(i=>document.getElementById(i).value='');const d=(selDay&&selDay.startsWith(month))?selDay:localDate(new Date());document.getElementById('i-date').value=isoDisp(d);
  document.getElementById('for-field').classList.toggle('hidden',IS_VIEWER);document.getElementById('plan-field').classList.toggle('hidden',IS_VIEWER);setPlan(false);
  document.getElementById('sheet-title').innerText=IS_VIEWER?'Request shift':'Add shift';
  document.getElementById('sheet-hint').innerText=IS_VIEWER?'Iane will confirm your request.':'Start rounds down and end rounds up to 15 min.';
  document.getElementById('sheet-save').innerText=IS_VIEWER?'Send request':'Save shift';
  document.getElementById('sheet').classList.add('open')}
function closeSheet(){editId=null;document.getElementById('sheet').classList.remove('open')}
// ---- away days: Vacation (employers see it) or Day off (Iane only); pay unchanged, not in the calendar feed ----
let away=[],aKind='vacation';
const AWAY_NAME={vacation:'Vacation',dayoff:'Day off'};
function awayOn(iso){return away.find(a=>a.start_date<=iso&&iso<=a.end_date)||null}
function setAKind(k){aKind=k;document.querySelectorAll('.akbtn').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
  document.getElementById('a-hint').innerText=k==='vacation'?'Mika and Annina see vacation days. Pay does not change.':'Only you see days off, so Mika and Annina can still request shifts.'}
function openASheet(){setAKind('vacation');document.getElementById('a-from').value=isoDisp(selDay||localDate(new Date()));document.getElementById('a-to').value='';document.getElementById('asheet').classList.add('open')}
function closeASheet(){document.getElementById('asheet').classList.remove('open')}
async function saveAway(){if(busy)return;
  const f=parseDate(document.getElementById('a-from').value),t=parseDate(document.getElementById('a-to').value)||f;
  if(!f){alert('From must look like 27.12.2026.');return}
  if(t<f){alert('To must be on or after From.');return}
  if(away.some(a=>a.start_date<=t&&f<=a.end_date)){alert('Some of these days are already marked away. Remove that first.');return}
  busy=true;try{const{error}=await sb.from('away_days').insert({start_date:f,end_date:t,kind:aKind});if(error){alert('Could not save: '+error.message);return}
    closeASheet();await loadAll()}finally{busy=false}}
async function deleteAway(id){if(busy||!confirm('Remove these away days?'))return;
  busy=true;try{const{error}=await sb.from('away_days').delete().eq('id',id);if(error){alert('Could not remove: '+error.message);return}await loadAll()}finally{busy=false}}
// ---- batch planning (Iane only): same times on chosen weekdays between two dates ----
let planOn=false,planOff=new Set();
function setPlan(on){planOn=on;planOff=new Set();
  document.querySelectorAll('.planbtn').forEach(b=>b.classList.toggle('on',(b.dataset.p==='1')===on));
  document.getElementById('plan-box').classList.toggle('hidden',!on);document.getElementById('p-prev').classList.toggle('hidden',!on);
  document.getElementById('one-date').classList.toggle('hidden',on);
  if(on&&!document.getElementById('p-from').value){const d=parseDate(document.getElementById('i-date').value)||localDate(new Date());document.getElementById('p-from').value=isoDisp(d);}
  renderPlan()}
function planDays(){
  const f=parseDate(document.getElementById('p-from').value),t=parseDate(document.getElementById('p-to').value);
  const s=parseTime(document.getElementById('i-start').value),e=parseTime(document.getElementById('i-end').value);
  if(!f||!t)return{msg:'Enter From and To dates, like 05.01.2027.'};
  if(t<f)return{msg:'To must be on or after From.'};
  if(!s||!e)return{msg:'Enter start and end, like 08:00.'};
  const on=new Set([...document.querySelectorAll('.dbtn.on')].map(b=>+b.dataset.d));
  const taken=new Set(shifts.map(x=>x.date)),out=[];
  for(let d=new Date(f+'T00:00');localDate(d)<=t;d.setDate(d.getDate()+1)){
    if(out.length>=93)return{msg:'Pick at most 3 months at a time.'};
    if(!on.has(d.getDay()))continue;const ds=localDate(d);
    const aw=awayOn(ds),skip=FI_HOLIDAYS.includes(ds)?'Holiday':taken.has(ds)?'Has a shift':aw?AWAY_NAME[aw.kind]:'';
    const p=skip?null:buildPayload(ds,s,e,document.getElementById('i-notes').value,forWho);
    if(!skip&&!p)return{msg:'Invalid shift times.'};
    out.push({ds,skip,p,day:WD[d.getDay()]})}
  if(!out.length)return{msg:'No days match. Check the dates and days.'};
  return{list:out}}
function renderPlan(){if(!planOn)return;const box=document.getElementById('p-prev'),btn=document.getElementById('sheet-save');const r=planDays();
  if(r.msg){box.innerHTML=`<div class="hint">${esc(r.msg)}</div>`;btn.innerText='Add shifts';return}
  let n=0,sum=0;
  box.innerHTML=`<div class="field"><label>Preview</label></div>`+r.list.map(x=>{
    if(x.skip)return `<div class="kv" style="opacity:.5"><span>${x.day} ${isoDisp(x.ds)}</span><span>Skipped: ${x.skip}</span></div>`;
    const on=!planOff.has(x.ds),pay=x.p.total_hours*BASE_RATE+x.p.eve_bonus+x.p.night_bonus+x.p.sat_bonus+x.p.sun_bonus;if(on){n++;sum+=pay}
    return `<label class="kv" style="cursor:pointer;${on?'':'opacity:.5'}"><span><input type="checkbox" ${on?'checked':''} onchange="togglePlanDay('${x.ds}')" style="margin-right:8px">${x.day} ${isoDisp(x.ds)} · ${x.p.start_time}–${x.p.end_time}</span><b>${fmtEur(pay)}</b></label>`}).join('')
    +`<div class="hint">Pay shown before the monthly 1 240,00 € floor. Planned shifts count once they have happened.</div>`;
  btn.innerText=n?`Add ${n} shift${n>1?'s':''}`:'Add shifts'}
function togglePlanDay(ds){planOff.has(ds)?planOff.delete(ds):planOff.add(ds);renderPlan()}
async function savePlan(){const r=planDays();if(r.msg){alert(r.msg);return}
  const rows=r.list.filter(x=>!x.skip&&!planOff.has(x.ds)).map(x=>x.p);if(!rows.length){alert('No shifts selected.');return}
  busy=true;try{const{error}=await sb.from('shifts').insert(rows);if(error){alert('Could not save the shifts: '+error.message);return}
    await loadAll();closeSheet();['i-start','i-end','i-notes','p-to'].forEach(i=>document.getElementById(i).value='');selDay=rows[0].work_date;month=selDay.slice(0,7);renderAll()}finally{busy=false}}
async function logSick(){
  if(IS_VIEWER||busy)return;
  const today=new Date(),day=today.getDay();
  if(day===0||day===4||day===6){alert('Sick leave can only be logged for scheduled work days (Mon, Tue, Wed, Fri).');return}
  const ds=localDate(today);
  if(shifts.some(s=>s.date===ds&&s.tags.includes('Sick'))){alert('A sick day is already logged for today.');return}
  if(!confirm('Log today as a paid sick day? (3,0 hours)'))return;
  busy=true;try{
    const{error}=await sb.from('shifts').insert({kind:'sick',work_date:ds,notes:'Paid Sick Leave',total_hours:3.0,tags:['Sick']});
    if(error){alert('Could not save. Check your internet connection.');return}
    await loadAll()}finally{busy=false}}
async function saveManual(){
  if(busy)return;
  if(planOn&&!IS_VIEWER&&!editId){await savePlan();return}
  const d=parseDate(document.getElementById('i-date').value),s=parseTime(document.getElementById('i-start').value),e=parseTime(document.getElementById('i-end').value);
  if(!d){alert('Date must look like 10.11.2026.');return}
  if(!s||!e){alert('Start and end must look like 15:30 (24-hour).');return}
  const aw=editId?null:awayOn(d);if(aw&&!confirm(IS_VIEWER?'Iane is on vacation that day. Send the request anyway?':`This day is marked ${AWAY_NAME[aw.kind]}. Add the shift anyway?`))return;
  if(IS_VIEWER){busy=true;try{if(await requestShift(d,s,e,document.getElementById('i-notes').value)){closeSheet();['i-start','i-end','i-notes'].forEach(i=>document.getElementById(i).value='');selDay=d;month=d.slice(0,7);renderAll()}}finally{busy=false}return}
  busy=true;try{
    if(await addShift(d,s,e,document.getElementById('i-notes').value,editId,forWho)==='ok'){
      closeSheet();['i-start','i-end','i-notes'].forEach(i=>document.getElementById(i).value='');selDay=d;month=d.slice(0,7);renderAll()}
  }finally{busy=false}}
async function deleteShift(id){
  if(IS_VIEWER||busy||!confirm('Delete this shift?'))return;busy=true;
  try{const{error}=await sb.from('shifts').delete().eq('id',id);
    if(error){alert('Could not delete. Check your internet connection.');return}await loadAll()}finally{busy=false}}

// ---- requests ----
async function requestShift(d,st,en,note){
  const{error}=await sb.rpc('request_shift',{p_token:TOKEN,p_date:d,p_start:st,p_end:en,p_note:note||''});
  if(error){alert('Could not send the request: '+error.message);return false}
  await loadAll();return true}
async function acceptRequest(id){
  const r=requests.find(x=>x.id===id);if(!r||busy)return;busy=true;
  try{const res=await addShift(r.work_date,r.start_time,r.end_time,r.note,null,r.household);
    if(res!=='ok')return;
    const{error}=await sb.from('shift_requests').update({status:'accepted'}).eq('id',id);
    if(error){alert('Shift added, but the request could not be marked accepted: '+error.message);return}
    await loadAll()}finally{busy=false}}
async function declineRequest(id){
  if(busy||!confirm('Decline this request?'))return;busy=true;
  try{const{error}=await sb.from('shift_requests').update({status:'declined'}).eq('id',id);
    if(error){alert('Could not save: '+error.message);return}await loadAll()}finally{busy=false}}
async function cancelRequest(id){
  if(busy||!confirm('Cancel this request?'))return;busy=true;
  try{const{error}=await sb.rpc('cancel_request',{p_token:TOKEN,p_id:id});
    if(error){alert('Could not cancel: '+error.message);return}await loadAll()}finally{busy=false}}
const pendingReq=()=>requests.filter(r=>r.status==='requested');
const alertReq=()=>requests.filter(r=>r.status==='requested'||(!IS_VIEWER&&r.status==='cancelled'));
async function cancelShift(id){
  if(busy||!confirm('Cancel this shift? Iane will be told.'))return;busy=true;
  try{const{error}=await sb.rpc('cancel_shift',{p_token:TOKEN,p_id:id});
    if(error){alert('Could not cancel: '+error.message);return}await loadAll()}finally{busy=false}}
async function dismissReq(id){
  const{error}=await sb.from('shift_requests').update({status:'seen'}).eq('id',id);
  if(error){alert('Could not save: '+error.message);return}await loadAll()}

// ---- payments ----
async function markPaid(m){
  if(busy||paid[m+':salary'])return;
  if(!confirm('Mark '+monthName(m)+' salary as paid?'))return;busy=true;
  try{const{error}=IS_VIEWER?await sb.rpc('mark_paid',{p_token:TOKEN,p_month:m,p_kind:'salary'}):await sb.from('paid_months').upsert({month:m,kind:'salary'});
    if(error){alert('Could not save: '+error.message);return}await loadAll()}finally{busy=false}}
async function undoPaid(m){
  if(IS_VIEWER||busy||!confirm('Undo paid for '+monthName(m)+'?'))return;busy=true;
  try{const{data,error}=await sb.from('paid_months').delete().eq('month',m).eq('kind','salary').select();
    if(error){alert('Could not undo: '+error.message);return}
    if(!data||!data.length){alert('Nothing was removed. Check that you are logged in, then reload and try again.');return}
    await loadAll()}catch(e){alert('Undo failed: '+e.message)}finally{busy=false}}
async function savePD(){
  const{error}=await sb.from('payment_details').upsert({singleton:true,account_holder:document.getElementById('pd-name').value.trim(),iban:document.getElementById('pd-iban').value.trim(),mobilepay:document.getElementById('pd-mp').value.trim()});
  if(error){alert('Could not save: '+error.message);return}document.getElementById('pd-form').classList.add('hidden');await loadAll()}
function copy(text,btn){navigator.clipboard.writeText(text).then(()=>{const o=btn.innerText;btn.innerText='Copied';setTimeout(()=>btn.innerText=o,1200)}).catch(()=>prompt('Copy:',text))}

// ---- totals ----
const paidDate=k=>{const p=paid[k];return p?isoDisp(localDate(new Date(p))):''};

// ---- render ----
function allMonths(){return[...new Set([localDate(new Date()).slice(0,7),month,...shifts.map(s=>s.date.slice(0,7))])].sort().reverse()}
function renderMonthSelects(){
  const opts=allMonths().map(m=>{const[y,mo]=m.split('-');return `<option value="${m}"${m===month?' selected':''}>${new Date(y,mo-1).toLocaleString('en-GB',{month:'short'})}${m.slice(0,4)!==String(new Date().getFullYear())?' '+y:''}</option>`}).join('');
  document.querySelectorAll('select.msel').forEach(s=>s.innerHTML=opts)}
function onMonth(v){month=v;selDay=null;renderAll()}
function showView(v){view=v;document.querySelectorAll('.view').forEach(e=>e.classList.add('hidden'));document.getElementById('v-'+v).classList.remove('hidden');
  document.querySelectorAll('.nav').forEach(t=>t.classList.toggle('on',t.dataset.v===v));
  const bar=document.getElementById('actions');
  if(v!=='overview'&&v!=='shifts')bar.classList.add('hidden');else bar.classList.remove('hidden');
  document.getElementById('act-left').innerText=IS_VIEWER?'Request shift':(v==='shifts'?'Add shift':'Sick day');
  window.scrollTo(0,0)}
function setMode(m){mode=m;document.getElementById('seg-cal').classList.toggle('on',m==='cal');document.getElementById('seg-list').classList.toggle('on',m==='list');
  document.getElementById('shifts-cal').classList.toggle('hidden',m!=='cal');document.getElementById('shifts-list').classList.toggle('hidden',m!=='list')}
function pickDay(d){selDay=d;renderShifts()}

function shiftRow(s,withDel){
  const d=new Date(s.date+'T00:00');
  return `<div class="glass row" onclick="pickDay('${s.date}');showView('shifts')"><div class="dchip"><b>${pad2(d.getDate())}</b><span>${WD[d.getDay()]}</span></div>
    <div><div class="t">${s.kind==='sick'?'Sick day':esc(s.start)+' – '+esc(s.end)}${s.household?`<span class="fw"> · ${esc(s.household)}</span>`:''}</div><div class="tg">${tagsHtml(tagsOf(s),isPlanned(s))}</div></div>
    <div class="r"><b>${fmtH(s.hours)} h</b><div>+${fmtEur(s.extra)}</div></div></div>`}

function renderOverview(){
  const T=totals(month),isPaid=!!paid[month+':salary'];
  document.querySelectorAll('.mtitle').forEach(e=>{if(e.closest('#v-overview'))e.innerText=monthName(month)});
  document.getElementById('ov-sub').innerText=IS_VIEWER?'Read-only view for '+me:'Your shifts and pay';
  const card=(l,v,s,c)=>`<div class="glass"><div class="lbl">${l}</div><div class="big"${c?` style="color:${c}"`:''}>${v}</div><div class="lbl" style="font-weight:400">${s}</div></div>`;
  document.getElementById('stats4').innerHTML=card('Total payout',fmtEur(T.total),'base + premiums')+card('Hours',fmtH(T.hours)+' h','of 80 h contract')+card('Overtime',fmtH(Math.max(0,T.hours-TARGET))+' h','over 80 h')+card('Premiums','+'+fmtEur(T.premTotal),'evening, night, weekend','#2F6B57');
  document.getElementById('h-amt').innerText=fmtEur(T.total);
  document.getElementById('h-bar').style.width=Math.min(100,T.hours/TARGET*100)+'%';
  document.getElementById('h-w').innerText=fmtH(T.hours)+' h worked';
  const mini=(l,v,c)=>`<div class="glass"><div class="lbl" style="font-size:11px">${l}</div><div class="v"${c?` style="color:${c}"`:''}>${v}</div></div>`;
  document.getElementById('mini3').innerHTML=mini('Overtime',fmtH(Math.max(0,T.hours-TARGET))+' h')+mini('Premiums','+'+fmtEur(T.premTotal),'#2F6B57')+mini('Left',fmtH(Math.max(0,TARGET-T.hours))+' h');
  document.getElementById('ov-count').innerText=T.ms.length+' this month';
  document.getElementById('ov-rows').innerHTML=T.ms.length?T.ms.map(s=>shiftRow(s)).join(''):'<div class="glass card" style="text-align:center;color:var(--muted)">No shifts this month.</div>';
  document.getElementById('ledger').innerHTML=T.ms.length?T.ms.map(s=>`<tr><td style="font-weight:600">${fmtDate(s.date)}</td><td class="tab-n">${s.kind==='sick'?'Sick day':esc(s.start)+' – '+esc(s.end)}</td><td style="font-weight:700">${fmtH(s.hours)} h</td><td>${esc(s.household)||'-'}</td><td><div style="display:flex;gap:6px">${tagsHtml(tagsOf(s),isPlanned(s))}</div></td><td style="text-align:right;font-weight:600;color:var(--acc)">+${fmtEur(s.extra)}</td></tr>`).join(''):'<tr><td colspan="6" style="text-align:center;color:var(--muted)">No shifts this month.</td></tr>';
  document.getElementById('prem').innerHTML=[['Guaranteed base',BASE_SALARY],['Overtime over 80 h',T.ot],['Evening +15 %',T.prem.eve],['Night +40 %',T.prem.night],['Saturday +20 %',T.prem.sat],['Sunday / holiday +100 %',T.prem.sun]].map(r=>`<div class="kv"><span>${r[0]}</span><b>${fmtEur(r[1])}</b></div>`).join('');
  let pc=`<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-size:13px;font-weight:700">Payment</span><span class="chip ${isPaid?'ok':'open'}">${isPaid?'PAID':'OPEN'}</span></div>`;
  if(isPaid)pc+=`<div class="sub" style="margin-top:12px">Paid ${paidDate(month+':salary')}</div>`+(IS_VIEWER?'':`<button class="link red" style="margin-top:8px" onclick="undoPaid('${month}')">Undo paid</button>`);
  else if(IS_VIEWER&&me==='Mika')pc+=`<button class="chk" onclick="markPaid('${month}')"><i></i>Mark as paid</button>`;
  else pc+=`<div class="sub" style="margin-top:12px">${IS_VIEWER?'Not paid yet.':'Waiting for Mika to mark it paid.'}</div>`;
  document.getElementById('paycard').innerHTML=pc}

function renderShifts(){
  const T=totals(month);
  document.querySelectorAll('#v-shifts .mtitle').forEach(e=>e.innerText=monthName(month));
  const[y,mo]=month.split('-').map(Number);const first=new Date(y,mo-1,1),days=new Date(y,mo,0).getDate();
  const lead=(first.getDay()+6)%7,today=localDate(new Date()),prevDays=new Date(y,mo-1,0).getDate();
  if(!selDay||!selDay.startsWith(month))selDay=today.startsWith(month)?today:(T.ms[0]?T.ms[0].date:month+'-01');
  const by={},rby={};T.ms.forEach(s=>(by[s.date]=by[s.date]||[]).push(s));
  pendingReq().filter(r=>r.work_date.startsWith(month)).forEach(r=>(rby[r.work_date]=rby[r.work_date]||[]).push(r));
  document.getElementById('cal-hd').innerHTML=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<div>${d}</div>`).join('');
  let h='';for(let i=0;i<lead;i++)h+=`<div class="cd out"><div class="dn">${prevDays-lead+1+i}</div></div>`;
  for(let d=1;d<=days;d++){const iso=`${month}-${pad2(d)}`,list=by[iso]||[];
    const rl=rby[iso]||[];
    const items=[...list.map(s=>({t:s.kind==='sick'?'Sick day':s.start,e:s.kind==='sick'?'':s.end,who:s.household,h:s.hours,cls:'hp-'+primary(tagsOf(s)),plan:isPlanned(s),req:false})),
      ...rl.map(r=>({t:r.start_time,e:r.end_time,who:r.household,h:null,cls:'hp-Req',plan:false,req:true}))];
    const pill=i=>`<div class="hp ${i.cls}${i.plan?' plan':''}"><span>${i.t}${i.e?`<span class="d"> – ${i.e}</span>`:''}</span>${i.who||i.req?`<span class="t2"><span class="nf">${esc(i.who||'')}${i.req?' · requested':''}</span><span class="ni">${esc((i.who||'?')[0])}${i.req?'?':''}</span>${i.h!=null?`<span class="hh"> · ${fmtH(i.h)} h</span>`:''}</span>`:''}</div>`;
    const aw=awayOn(iso);if(aw&&!items.length)items.push({t:AWAY_NAME[aw.kind],e:'',cls:'hp-Away'});
    h+=`<div class="cd${items.length?' has':''}${aw?' away':''}${iso===today?' today':''}${iso===selDay?' sel':''}" onclick="pickDay('${iso}')"><div class="dn">${d}</div>${items.slice(0,2).map(pill).join('')}${items.length>2?`<div class="hmore">+${items.length-2}</div>`:''}</div>`}
  const tail=(7-((lead+days)%7))%7;for(let i=1;i<=tail;i++)h+=`<div class="cd out"><div class="dn">${i}</div></div>`;
  document.getElementById('calg').innerHTML=h;
  const dl=by[selDay]||[],dd=new Date(selDay+'T00:00');
  let dc=`<div class="d1">${WDL[dd.getDay()]}</div><div class="d2">${isoDisp(selDay)}</div>`;
  dc+=dl.length?dl.map(s=>`<div class="dshift"><div class="tm">${s.kind==='sick'?'Sick day':esc(s.start)+' – '+esc(s.end)}</div><div class="sub">${fmtH(s.hours)} h</div>${s.household?`<div class="sub" style="margin-top:12px">For</div><div style="font-size:14px;font-weight:600;margin-top:2px">${esc(s.household)}</div>`:''}<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">${tagsHtml(tagsOf(s),isPlanned(s))}</div>
    ${s.notes&&s.kind!=='sick'?`<div class="sub" style="margin-top:12px">Note</div><div style="font-size:14px;font-weight:600;margin-top:2px">${esc(s.notes)}</div>`:''}
    <div class="sub" style="margin-top:12px">Premium</div><div style="font-size:14px;font-weight:700;margin-top:2px">+${fmtEur(s.extra)}</div>
    ${IS_VIEWER?(s.household===me&&s.start!=='-'&&new Date(s.date+'T'+s.start)>new Date()?`<button class="link red" style="margin-top:10px" onclick="cancelShift('${esc(s.id)}')">Cancel shift</button>`:''):`<div style="display:flex;gap:16px;margin-top:10px">${s.kind==='sick'?'':`<button class="link" onclick="editShift('${esc(s.id)}')">Edit</button>`}<button class="link red" onclick="deleteShift('${esc(s.id)}')">Delete</button></div>`}</div>`).join(''):`<div class="dshift sub">No shift on this day.</div>`;
  const dr=pendingReq().filter(r=>r.work_date===selDay);
  dc+=dr.map(r=>`<div class="dshift"><div class="tm">${esc(r.start_time)} – ${esc(r.end_time)}</div><div class="sub"><span class="chip open">Requested</span> ${esc(r.household)}${r.note?' · '+esc(r.note):''}</div>${IS_VIEWER?(r.household===me?`<button class="link red" style="margin-top:8px" onclick="cancelRequest('${r.id}')">Cancel request</button>`:''):`<div style="display:flex;gap:16px;margin-top:8px"><button class="link" onclick="acceptRequest('${r.id}')">Accept</button><button class="link red" onclick="declineRequest('${r.id}')">Decline</button></div>`}</div>`).join('');
  if(!dl.length&&dr.length)dc=dc.replace('<div class="dshift sub">No shift on this day.</div>','');
  const sa=awayOn(selDay);
  if(sa)dc+=`<div class="dshift"><div class="tm">${AWAY_NAME[sa.kind]}</div><div class="sub">${isoDisp(sa.start_date)} – ${isoDisp(sa.end_date)}</div>${IS_VIEWER?'':`<button class="link red" style="margin-top:8px" onclick="deleteAway('${esc(sa.id)}')">Remove</button>`}</div>`;
  else if(!IS_VIEWER)dc+=`<button class="link" style="margin-top:10px" onclick="openASheet()">Mark away</button>`;
  document.getElementById('daycard').innerHTML=dc;
  renderRequests();
  document.getElementById('monthcard').innerHTML=`<div style="font-size:13px;font-weight:700;margin-bottom:6px">${new Date(y,mo-1).toLocaleString('en-GB',{month:'long'})}</div><div class="kv"><span>Shifts</span><b>${T.ms.length}</b></div><div class="kv"><span>Hours</span><b>${fmtH(T.hours)} h</b></div><div class="kv"><span>Premiums</span><b>+${fmtEur(T.premTotal)}</b></div>`;
  document.getElementById('shifts-list').innerHTML=T.ms.length?T.ms.map(s=>shiftRow(s)).join(''):'<div class="glass card" style="text-align:center;color:var(--muted)">No shifts this month.</div>'}

function renderRequests(){
  const el=document.getElementById('reqcard'),pend=pendingReq();
  const mine=IS_VIEWER?requests.filter(r=>r.household===me&&r.status==='declined'&&r.work_date>=localDate(new Date())):[];
  const al=alertReq();
  const rows=IS_VIEWER?[...pend,...mine]:al;
  document.querySelectorAll('.nbadge').forEach(b=>{if(!IS_VIEWER&&al.length){b.innerText=al.length+' new';b.classList.remove('hidden')}else b.classList.add('hidden')});
  if(!rows.length){el.classList.add('hidden');return}
  el.classList.remove('hidden');
  el.innerHTML=`<div style="font-size:15px;font-weight:700;margin-bottom:4px">Requests</div>`+rows.map(r=>{
    const chip=r.status==='requested'?'<span class="chip open">Requested</span>':r.status==='accepted'?'<span class="chip ok">Accepted</span>':r.status==='cancelled'?'<span class="chip dec">Cancelled</span>':'<span class="chip dec">Declined</span>';
    const act=r.status==='cancelled'?(IS_VIEWER?'':`<button class="pbtn" onclick="dismissReq('${r.id}')">OK</button>`):r.status!=='requested'?'':IS_VIEWER?(r.household===me?`<button class="link red" onclick="cancelRequest('${r.id}')">Cancel</button>`:''):`<button class="pbtn" onclick="acceptRequest('${r.id}')">Accept</button><button class="link red" onclick="declineRequest('${r.id}')">Decline</button>`;
    return `<div class="reqrow"><div class="n"><b>${esc(r.household)} · ${fmtDate(r.work_date)}</b><div>${esc(r.start_time)} – ${esc(r.end_time)}${r.note?' · '+esc(r.note):''}</div></div>${chip}${act}</div>`}).join('')}

const openR=()=>receipts.filter(r=>!r.paid_at);
const rSum=a=>a.reduce((t,r)=>t+r.amount,0);
const setRFor=w=>{rFor=w;document.querySelectorAll('.rforbtn').forEach(b=>b.classList.toggle('on',b.dataset.w===w));document.getElementById('r-iane-f').classList.toggle('hidden',w!=='Split')};
const MEALS=['Coffee','Lunch','Dinner','Snack'];
const paintMeals=()=>document.querySelectorAll('.rmealbtn').forEach(b=>b.classList.toggle('on',rMeals.has(b.dataset.w)));
const toggleMeal=w=>{if(rMeals.has(w)){if(rMeals.size>1)rMeals.delete(w)}else rMeals.add(w);paintMeals()};
const setMeals=a=>{rMeals=new Set(a);paintMeals()};
const mealStr=()=>MEALS.filter(m=>rMeals.has(m)).map((m,i)=>i?m.toLowerCase():m).join(' + ');
const parseMeals=s=>MEALS.filter(m=>String(s).toLowerCase().includes(m.toLowerCase()));
const fmtN=n=>n.toLocaleString('fi-FI',{minimumFractionDigits:2,maximumFractionDigits:2});
const forText=r=>r.for_who==='Split'?`Iane ${fmtN(r.iane_amount)}, Maire & Remi ${fmtN(r.amount-r.iane_amount)}`:r.for_who;
const rv=id=>document.getElementById(id).value;
function suggestMeal(t){const h=+t.slice(0,2)+(+t.slice(3,5))/60;return h>=10.5&&h<14?['Lunch']:h>=14&&h<17?['Snack']:h>=17?['Dinner']:['Coffee']}
const rHead='<div class="rth"><div>#</div><div>Date</div><div>Place</div><div>Category</div><div>For</div><div style="text-align:right">Total</div></div>';
function rRow(r,n,canEdit){
  const photo=r.photo_path?`<button class="link" onclick="event.stopPropagation();showPhoto('${esc(r.photo_path)}')">Photo</button>`:'';
  const dt=new Date(r.receipt_date+'T00:00'),dshort=`${WD[dt.getDay()]} ${r.receipt_date.slice(8)}.${r.receipt_date.slice(5,7)}.`;
  const forHtml=r.for_who==='Split'?`Iane ${fmtN(r.iane_amount)}<br>Maire &amp; Remi ${fmtN(r.amount-r.iane_amount)}`:esc(r.for_who);
  return `<div class="rtr"${canEdit?` style="cursor:pointer" onclick="openRSheet('${r.id}')"`:''}><div class="rn">${n}</div>
    <div class="rd rdesk">${dshort}<small>${esc(r.receipt_time)}</small></div>
    <div class="rp"><b>${esc(r.place)}</b>${r.note?`<small class="ri">${esc(r.note)}</small>`:''}<small class="rmob">${dshort} ${esc(r.receipt_time)} · ${esc(r.meal)} · ${esc(forText(r))}</small></div>
    <div class="rm rdesk">${esc(r.meal)}</div><div class="rf rdesk">${forHtml}</div>
    <div class="ra">${fmtEur(r.amount)}${photo}</div></div>`}
function mpNote(list){
  const days={};list.forEach(r=>(days[r.receipt_date]=days[r.receipt_date]||[]).push(r));
  return Object.keys(days).sort().map(d=>{
    const g={};days[d].forEach(r=>{const ms=r.meal.toLowerCase().split(' + ');const add=(w,a)=>{g[w]=g[w]||new Set();a.forEach(m=>g[w].add(m))};
      if(r.for_who==='Split'){const c=ms.filter(m=>m==='coffee'),o=ms.filter(m=>m!=='coffee');add('Iane',c.length?c:ms);add('Mairemi',o.length?o:ms)}else add(r.for_who==='Iane'?'Iane':'Mairemi',ms)});
    const parts=['Mairemi','Iane'].filter(w=>g[w]).map(w=>{const m=g[w];if(w==='Iane'&&m.has('lunch')&&m.has('snack'))m.delete('snack');return w+' '+[...m].join('+')});
    return `${WD[new Date(d+'T00:00').getDay()]} ${d.slice(8)}.${d.slice(5,7)} ${parts.join(', ')}`}).join('; ')}
function copyNote(b){copy(mpNote(openR()),b)}
function renderReceipts(){
  const o=openR(),t=rSum(o);
  document.getElementById('r-sub').innerText=IS_VIEWER?'Food and small items Iane buys for the children.':'Log of what you bought, until it is paid.';
  document.getElementById('r-total').innerText=fmtEur(t);document.getElementById('r-count').innerText=o.length?o.length+(o.length===1?' receipt':' receipts')+', not paid yet':'Nothing open';
  document.getElementById('r-list').innerHTML=o.length?'<div class="rt">'+rHead+o.map((r,i)=>rRow(r,i+1,!IS_VIEWER)).join('')+'</div>':'<div style="color:var(--muted);font-size:13px;padding:14px 0">No open receipts.</div>';
  let act='';
  if(!IS_VIEWER&&o.length)act+=`<button class="pbtn" onclick="copyNote(this)">Copy MobilePay note</button>`;
  if(o.some(r=>r.photo_path))act+=`<button class="pbtn" onclick="photosZip()">Photos (zip)</button>`;
  if(IS_VIEWER&&me==='Mika'&&o.length)act+=`<button class="pbtn" onclick="markReceiptsPaid()">Mark paid</button>`;
  document.getElementById('r-actions').innerHTML=act;
  // reminders (Iane only)
  const h=document.getElementById('r-hint');let msg='';
  if(!IS_VIEWER){const today=localDate(new Date()),dt=new Date();const last=o.length?o[o.length-1].receipt_date:null;
    const lastDay=new Date(dt.getFullYear(),dt.getMonth()+1,0).getDate()===dt.getDate();
    if(t>=50)msg='The open total is over 50 €. Time to request it by MobilePay.';
    else if(lastDay&&o.length)msg='Month end: remember to submit the receipts.';
    else if(!last||(new Date(today+'T00:00')-new Date(last+'T00:00'))/864e5>=3)msg='Nothing logged for 3 days. Add receipts if you have any.'}
  h.innerText=msg;h.classList.toggle('hidden',!msg);
  // archive
  const batches={};receipts.filter(r=>r.paid_at).forEach(r=>(batches[r.paid_at]=batches[r.paid_at]||[]).push(r));
  const keys=Object.keys(batches).sort().reverse(),ar=document.getElementById('r-arch');
  ar.classList.toggle('hidden',!keys.length);
  ar.innerHTML=keys.length?`<div style="font-size:15px;font-weight:700;margin-bottom:6px">Paid</div>`+keys.map(k=>{const b=batches[k];
    return `<details style="padding:8px 0;border-top:1px solid var(--line)"><summary style="cursor:pointer;font-size:14px;font-weight:600">Paid ${isoDisp(localDate(new Date(k)))} · ${b.length} ${b.length===1?"receipt":"receipts"} · ${fmtEur(rSum(b))}</summary><div class="rt">${rHead}${b.map((r,i)=>rRow(r,i+1,false)).join('')}</div><div>${IS_VIEWER?'':`<button class="link red" style="margin-top:6px" onclick="undoReceiptsPaid('${k}')">Undo</button>`}</div></details>`}).join(''):''}
async function markReceiptsPaid(){
  const o=openR();if(busy||!IS_VIEWER||!o.length||!confirm('Mark '+o.length+' receipts ('+fmtEur(rSum(o))+') as paid?'))return;busy=true;
  try{const{error}=await sb.rpc('mark_receipts_paid',{p_token:TOKEN});if(error){alert('Could not save: '+error.message);return}await loadAll()}finally{busy=false}}
async function undoReceiptsPaid(k){
  if(IS_VIEWER||busy||!confirm('Move this paid batch back to the open log?'))return;busy=true;
  try{const{data,error}=await sb.from('receipts').update({paid_at:null}).eq('paid_at',k).select();
    if(error){alert('Could not undo: '+error.message);return}
    if(!data||!data.length){alert('Nothing was changed. Reload and try again.');return}await loadAll()}finally{busy=false}}
function parseLog(text){
  const out=[];
  text.split(/\r?\n/).forEach(line=>{
    const c=line.split(/\t|\|/).map(x=>x.trim());while(c.length&&c[0]==='')c.shift();while(c.length&&c[c.length-1]==='')c.pop();
    if(c.length<9||!/^\d+$/.test(c[0]))return;
    const d=parseDate(c[1]),tm=c[3].replace(/^(\d):/,'0$1:'),amt=parseFloat(c[5].replace(/[^\d,.]/g,'').replace(',','.'));
    if(!d||!/^\d{2}:\d{2}$/.test(tm)||!isFinite(amt))return;
    const meals=MEALS.filter(m=>c[7].toLowerCase().includes(m.toLowerCase()));
    const ft=c[8],isI=/iane/i.test(ft),isM=/maire|remi/i.test(ft);let who='Maire & Remi',ia=null;
    if(isI&&isM){const m=/iane\D*?(\d+[.,]\d{2})/i.exec(ft);if(m){who='Split';ia=parseFloat(m[1].replace(',','.'))}}else if(isI)who='Iane';
    out.push({receipt_date:d,receipt_time:tm,place:c[4],meal:(meals.length?meals:['Snack']).map((m,i)=>i?m.toLowerCase():m).join(' + '),for_who:who,amount:amt,iane_amount:ia,note:c[6]||null})});
  return out}
function openISheet(){document.getElementById('i-log').value='';document.getElementById('isheet').classList.add('open')}
function closeISheet(){document.getElementById('isheet').classList.remove('open')}
async function importLog(){
  if(busy)return;const rows=parseLog(document.getElementById('i-log').value);
  if(!rows.length){alert('No receipts found. Paste the table with its rows (number, date, day, time, place, total, items, category, for).');return}
  const key=r=>[r.receipt_date,r.receipt_time,r.place.toLowerCase(),(+r.amount).toFixed(2)].join('|');
  const have=new Set(receipts.map(key)),fresh=rows.filter(r=>!have.has(key(r))),skipped=rows.length-fresh.length;
  if(!fresh.length){alert('All '+rows.length+' receipts are already in the app.');return}
  if(!confirm('Add '+fresh.length+' receipts ('+fmtEur(rSum(fresh))+')'+(skipped?', '+skipped+' already in the app':'')+'?'))return;
  busy=true;
  try{const{error}=await sb.from('receipts').insert(fresh);if(error){alert('Could not import: '+error.message);return}closeISheet();await loadAll()}finally{busy=false}}
function openRSheet(id){
  const r=id?receipts.find(x=>x.id===id):null;rEditId=r?r.id:null;rEditPhoto=r?r.photo_path:null;
  document.getElementById('rsheet-title').innerText=r?'Edit receipt':'Add receipt';
  const now=new Date(),tm=pad2(now.getHours())+':'+pad2(now.getMinutes());
  document.getElementById('r-date').value=isoDisp(r?r.receipt_date:localDate(now));
  document.getElementById('r-time').value=r?r.receipt_time:tm;
  document.getElementById('r-place').value=r?r.place:'';
  document.getElementById('r-amount').value=r?String(r.amount).replace('.',','):'';
  document.getElementById('r-note').value=r&&r.note?r.note:'';
  document.getElementById('r-photo').value='';
  document.getElementById('r-photo-hint').innerText=r&&r.photo_path?'A photo is attached. Choose a new one to replace it.':'';
  document.getElementById('r-iane').value=r&&r.iane_amount!=null?String(r.iane_amount).replace('.',','):'';setRFor(r?r.for_who:'Maire & Remi');setMeals(r?parseMeals(r.meal):suggestMeal(tm));
  document.getElementById('r-del').classList.toggle('hidden',!r);
  document.getElementById('rsheet').classList.add('open')}
function closeRSheet(){rEditId=null;document.getElementById('rsheet').classList.remove('open')}
async function saveReceipt(){
  if(busy)return;
  const d=parseDate(rv('r-date')),t=rv('r-time'),place=rv('r-place').trim(),amt=parseFloat(rv('r-amount').replace(',','.')),note=rv('r-note').trim(),f=document.getElementById('r-photo').files[0];
  if(!d){alert('Check the date.');return}
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)){alert('Check the time (24 h, hh:mm).');return}
  if(!place){alert('Add a place.');return}
  if(!isFinite(amt)||amt<=0){alert('Check the amount.');return}
  const iane=rFor==='Split'?parseFloat(rv('r-iane').replace(',','.')):null;
  if(rFor==='Split'&&(!isFinite(iane)||iane<=0||iane>=amt)){alert("Check Iane's share. It must be less than the total.");return}
  busy=true;
  try{const id=rEditId||crypto.randomUUID();let path=rEditPhoto;
    if(f){const ext=((f.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,''))||'jpg';const np=id+'-'+Date.now()+'.'+ext;
      const up=await sb.storage.from('receipts').upload(np,f,{contentType:f.type||'image/jpeg'});
      if(up.error){alert('Photo upload failed: '+up.error.message);return}path=np}
    const row={receipt_date:d,receipt_time:t,place,meal:mealStr(),for_who:rFor,amount:amt,iane_amount:iane,note:note||null,photo_path:path||null};
    const{error}=rEditId?await sb.from('receipts').update(row).eq('id',id):await sb.from('receipts').insert({id,...row});
    if(error){alert('Could not save: '+error.message);return}
    if(f&&rEditPhoto)sb.storage.from('receipts').remove([rEditPhoto]);
    closeRSheet();await loadAll()}catch(e){alert('Save failed: '+e.message)}finally{busy=false}}
async function deleteReceipt(){
  if(busy||!rEditId||!confirm('Delete this receipt?'))return;busy=true;
  try{const{error}=await sb.from('receipts').delete().eq('id',rEditId);if(error){alert('Could not delete: '+error.message);return}
    if(rEditPhoto)sb.storage.from('receipts').remove([rEditPhoto]);closeRSheet();await loadAll()}finally{busy=false}}
async function showPhoto(p){
  document.getElementById('lb-img').src=sb.storage.from('receipts').getPublicUrl(p).data.publicUrl;document.getElementById('lb').classList.add('open')}
async function photosZip(){
  const list=openR().map((r,i)=>({r,n:i+1})).filter(x=>x.r.photo_path);
  if(busy)return;if(!list.length){alert('No photos in the open log.');return}
  if(!window.JSZip){alert('Zip library did not load. Check your connection and reload.');return}
  busy=true;setSync('Preparing zip...');
  try{const zip=new JSZip();
    for(const{r,n}of list){const resp=await fetch(sb.storage.from('receipts').getPublicUrl(r.photo_path).data.publicUrl);if(!resp.ok)throw new Error('Photo '+n+' could not be loaded');const data=await resp.blob();
      const ext=r.photo_path.split('.').pop();zip.file(`${n}_${r.receipt_date}_${r.receipt_time.replace(':','')}_${r.place.replace(/[^A-Za-z0-9ÅÄÖåäö]+/g,'-')}.${ext}`,data)}
    const blob=await zip.generateAsync({type:'blob'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='receipts.zip';document.body.appendChild(a);a.click();a.remove();
    setSync('')}catch(e){setSync('');alert('Zip failed: '+(e.message||e))}finally{busy=false}}

function renderPayments(){
  document.getElementById('pay-months').innerHTML=allMonths().map(m=>{
    const T=totals(m),isPaid=!!paid[m+':salary'];
    let act;
    if(isPaid)act=`<span class="chip ok">Paid ${paidDate(m+':salary')}</span>`+(IS_VIEWER?'':`<div><button class="link red" onclick="undoPaid('${m}')">Undo</button></div>`);
    else act=(IS_VIEWER&&me==='Mika')?`<button class="pbtn" onclick="markPaid('${m}')">Mark paid</button>`:`<span class="chip open">Open</span>`;
    return `<div class="glass card"><div class="mhead"><div><b>${monthName(m)}</b> <span class="chip ${isPaid?'ok':'open'}" style="margin-left:8px">${isPaid?'All paid':'Open'}</span></div><span class="tot">${fmtEur(T.total)}</span></div>
      <div class="mrow"><div class="n"><b>Salary</b><div>Through payroll</div></div><span class="a">${fmtEur(T.total)}</span><div class="s">${act}</div></div>
</div>`}).join('');
  const oR=openR(),rAct=(IS_VIEWER&&me==='Mika'&&oR.length)?`<button class="pbtn" onclick="markReceiptsPaid()">Mark paid</button>`:(oR.length?'<span class="chip open">Open</span>':'<span class="chip ok">All paid</span>');
  document.getElementById('pay-months').insertAdjacentHTML('afterbegin',`<div class="glass card"><div class="mrow" style="border-top:none;padding:0"><div class="n"><b>Receipts</b><div>${oR.length?oR.length+' open, by MobilePay':'Nothing open'}</div></div><span class="a">${fmtEur(rSum(oR))}</span><div class="s">${rAct}</div></div></div>`);
  const rows=[['Account holder',pd&&pd.account_holder],['IBAN',pd&&pd.iban],['MobilePay',pd&&pd.mobilepay]].filter(r=>r[1]);
  document.getElementById('pd-rows').innerHTML=rows.length?rows.map(r=>`<div class="copyr"><div style="flex:1;min-width:0"><div class="k">${r[0]}</div><div class="v">${esc(r[1])}</div></div><button class="copy" onclick="copy(${JSON.stringify(String(r[1])).replace(/"/g,'&quot;')},this)">Copy</button></div>`).join(''):'<div class="sub" style="padding:14px 0;text-align:center">No payment details yet.</div>';
  if(pd){document.getElementById('pd-name').value=pd.account_holder||'';document.getElementById('pd-iban').value=pd.iban||'';document.getElementById('pd-mp').value=pd.mobilepay||''}}

function renderAll(){renderMonthSelects();renderOverview();renderShifts();renderPayments();renderReceipts()}

function plain(s){return String(s).replace(/[  ]/g,' ')}
function reportPdf(){
  const{jsPDF}=window.jspdf;const doc=new jsPDF({unit:'mm',format:'a4'});const T=totals(month);
  const[y,mo]=month.split('-');const label=new Date(y,mo-1).toLocaleString('en-GB',{month:'long',year:'numeric'});
  const L=15,R=195,G=[78,110,90],INK=[38,52,44],MUT=[107,122,112],LINE=[225,225,215];
  const col=c=>doc.setTextColor(...c);
  const PILL={Day:[[59,125,216],[218,230,248]],Eve:[[217,138,28],[251,232,205]],Night:[[52,69,107],[205,210,222]],Wknd:[[201,96,122],[246,218,224]],Sick:[[42,157,143],[212,236,233]]};
  // header
  doc.setFont('helvetica','bold');doc.setFontSize(8);col(G);doc.text('MONTHLY REPORT',L,22);
  doc.setFontSize(22);col(INK);doc.text(label,L,32);
  doc.setFontSize(12);doc.text('Omairemi',R,24,{align:'right'});
  doc.setFont('helvetica','normal');doc.setFontSize(9);col(MUT);doc.text('Nanny: Iane',R,29,{align:'right'});
  const now=new Date();doc.text('Created '+isoDisp(localDate(now)),R,34,{align:'right'});
  doc.setDrawColor(...G);doc.setLineWidth(.8);doc.line(L,39,R,39);
  // stat cards
  const prem=T.prem.eve+T.prem.night+T.prem.sat+T.prem.sun;
  const cards=[['TOTAL PAYOUT',plain(fmtEur(T.total))],['HOURS',fmtH(T.hours)+' h / 80 h'],['PREMIUMS',plain(fmtEur(prem+T.ot))]];
  const cw=(R-L-8)/3;doc.setLineWidth(.25);doc.setDrawColor(...LINE);
  cards.forEach((c,i)=>{const x=L+i*(cw+4);doc.roundedRect(x,45,cw,20,3,3);doc.setFont('helvetica','bold');doc.setFontSize(7);col(MUT);doc.text(c[0],x+4,52);doc.setFontSize(13);col(INK);doc.text(c[1],x+4,60)});
  // shifts table
  let yy=78;doc.setFont('helvetica','bold');doc.setFontSize(10);col(INK);doc.text('Shifts',L,yy);yy+=6;
  const hdr=()=>{doc.setFontSize(7);col(MUT);[['DATE',L],['TIME',55],['HOURS',80],['TAGS',98],['NOTE',130]].forEach(h=>doc.text(h[0],h[1],yy));doc.text('PREMIUM',R,yy,{align:'right'});yy+=2;doc.setDrawColor(...INK);doc.setLineWidth(.4);doc.line(L,yy,R,yy);yy+=6};
  hdr();
  [...T.ms].filter(s=>!isPlanned(s)).sort((a,b)=>sortKey(b)-sortKey(a)).forEach(s=>{
    if(yy>245){doc.addPage();yy=20;hdr()}
    doc.setFontSize(8.5);doc.setFont('helvetica','bold');col(INK);doc.text(fmtDate(s.date),L,yy);
    doc.setFont('helvetica','normal');doc.text(s.kind==='sick'?'Sick day':s.start+' - '+s.end,55,yy);
    doc.setFont('helvetica','bold');doc.text(fmtH(s.hours)+' h',80,yy);
    let px=98;((s.tags&&s.tags.length)?s.tags:['Day']).forEach(t=>{const k=tagCls(t),c=PILL[k]||PILL.Day,lb=tagLbl(t);doc.setFontSize(6.5);const w=doc.getTextWidth(lb)+4.5;
      doc.setFillColor(...c[1]);doc.roundedRect(px,yy-3.4,w,4.6,2.3,2.3,'F');doc.setTextColor(...c[0]);doc.text(lb,px+2.25,yy-.2);px+=w+1.5});
    doc.setFont('helvetica','normal');doc.setFontSize(8.5);col(MUT);doc.text(s.kind==='sick'?'-':((s.household?s.household+(s.notes?' - ':''):'')+(s.notes||'')||'-').slice(0,28),130,yy);
    doc.setFont('helvetica','bold');col(INK);doc.text(plain('+'+fmtEur(s.extra)),R,yy,{align:'right'});
    yy+=2.5;doc.setDrawColor(...LINE);doc.setLineWidth(.2);doc.line(L,yy,R,yy);yy+=5.5});
  if(!T.ms.length){doc.setFont('helvetica','normal');col(MUT);doc.text('No shifts this month.',L,yy)}
  // bottom block
  yy=yy+14;if(yy>235){doc.addPage();yy=20}
  doc.setFont('helvetica','bold');doc.setFontSize(10);col(INK);doc.text('Salary breakdown',L,yy);
  const rows=[['Guaranteed base (80 h)',fmtEur(BASE_SALARY)],['Overtime',fmtEur(T.ot)],['Evening +15 %',fmtEur(T.prem.eve)],['Night +40 %',fmtEur(T.prem.night)],['Saturday +20 %',fmtEur(T.prem.sat)],['Sunday / holiday +100 %',fmtEur(T.prem.sun)]];
  let ry=yy+7;doc.setFontSize(8.5);
  rows.forEach(r=>{doc.setFont('helvetica','normal');col(MUT);doc.text(r[0],L,ry);doc.setFont('helvetica','bold');col(INK);doc.text(plain(r[1]),L+78,ry,{align:'right'});ry+=2;doc.setDrawColor(...LINE);doc.line(L,ry,L+78,ry);ry+=5});
  doc.setDrawColor(...INK);doc.setLineWidth(.4);doc.line(L,ry-3,L+78,ry-3);
  doc.setFontSize(9);doc.text('Salary total',L,ry+2);doc.text(plain(fmtEur(T.total)),L+78,ry+2,{align:'right'});
  const px2=L+100;doc.setFontSize(10);doc.text('Payment status',px2,yy);
  doc.setFontSize(8.5);doc.setFont('helvetica','normal');col(MUT);doc.text('Salary',px2,yy+7);
  doc.setFont('helvetica','bold');col(INK);doc.text(paid[month+':salary']?'Paid':'Open',R,yy+7,{align:'right'});
  doc.setDrawColor(...LINE);doc.setLineWidth(.2);doc.line(px2,yy+9,R,yy+9);
  // footer
  doc.setDrawColor(...INK);doc.setLineWidth(.4);doc.line(L,274,R,274);
  doc.setFont('helvetica','bold');doc.setFontSize(7.5);doc.text('Pay to',L,279);
  doc.setFont('helvetica','normal');col(MUT);
  const pt=[pd&&pd.account_holder,pd&&pd.iban&&('IBAN '+pd.iban),pd&&pd.mobilepay&&('MobilePay '+pd.mobilepay)].filter(Boolean).join('  -  ');
  if(pt)doc.text(pt,L,283);
  const n=doc.getNumberOfPages();for(let i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(7.5);col(MUT);doc.text(`Page ${i} / ${n}`,R,279,{align:'right'})}
  doc.save(`mairemi-report-${month}.pdf`)}



// ---- startup ----
async function doLogin(){
  const email=document.getElementById('le').value.trim(),password=document.getElementById('lp').value,err=document.getElementById('err');err.innerText='';
  if(!email||!password){err.innerText='Enter email and password.';return}
  const{error}=await sb.auth.signInWithPassword({email,password});
  if(error){err.innerText='Wrong email or password.';return}
  document.body.classList.remove('needs-login');await startApp()}
async function logout(){await sb.auth.signOut();location.reload()}
function setRole(){
  document.querySelectorAll('.who-av').forEach(e=>e.innerText=me[0]);
  document.querySelectorAll('.who-nm').forEach(e=>e.innerText=me);
  if(IS_VIEWER){document.querySelectorAll('.iane-only').forEach(e=>e.classList.add('iane-hide'));document.getElementById('slider').classList.add('hidden');document.getElementById('act-left').style.flex='1'}
  else{document.querySelectorAll('.who').forEach(e=>{e.style.cursor='pointer';e.title='Log out';e.onclick=()=>{if(confirm('Log out?'))logout()}})}
  showView('overview')}
async function startApp(){
  document.body.classList.remove('locked');setRole();
  document.getElementById('i-date').value=isoDisp(localDate(new Date()));
  await Promise.all([loadAll(),loadActive(),loadCal()])}
async function boot(){
  [['i-date','date'],['i-start','time'],['i-end','time'],['r-date','date'],['r-time','time'],['p-from','date'],['p-to','date'],['a-from','date'],['a-to','date']].forEach(([id,k])=>{const el=document.getElementById(id);
    el.addEventListener('input',e=>{const t=e.target,pos=t.selectionStart;const before=t.value.slice(0,pos).replace(/\D/g,'').length;
      t.value=digits(t.value,k);let n=0,np=t.value.length;if(before===0)np=0;else for(let i=0;i<t.value.length;i++){if(/\d/.test(t.value[i]))n++;if(n===before){np=i+1;break}}
      t.setSelectionRange(np,np)});
    el.addEventListener('focus',e=>setTimeout(()=>e.target.select(),0))});
  ['i-start','i-end','r-time'].forEach(id=>document.getElementById(id).addEventListener('blur',e=>{
    const d=e.target.value.replace(/\D/g,'');if(!d)return;
    const hh=d.length<=2?d.padStart(2,'0'):d.length===3?'0'+d[0]:d.slice(0,2),mm=d.length<=2?'00':d.slice(-2);
    if(+hh<24&&+mm<60)e.target.value=hh+':'+mm}));
  document.getElementById('i-date').addEventListener('blur',e=>{const d=parseDate(e.target.value);if(d)e.target.value=isoDisp(d)});
  document.getElementById('lp').addEventListener('keydown',e=>{if(e.key==='Enter')doLogin()});
  initSlider();
  if(IS_DEMO)document.body.insertAdjacentHTML('afterbegin',`<div style="background:#2f3b33;color:#fff;font:600 13px/1.3 -apple-system,system-ui,sans-serif;text-align:center;padding:8px 12px">Demo with sample data · nothing is saved · <a style="color:#fff" href="?demo${IS_VIEWER?'':'=mika'}">Switch to ${IS_VIEWER?"Iane's":"Mika's"} view</a></div>`);
  if(IS_DEMO){ // demo shows roles, not real names (display only; data keeps its keys)
    const N={Iane:'Employee',Mika:'Employer',Annina:'Employer 2'},re=/\b(Iane|Mika|Annina)\b/g,fix=s=>s.replace(re,m=>N[m]);
    const walk=n=>{if(n.nodeType===3){const p=n.parentNode;if(p&&p.classList&&p.classList.contains('who-av')){if(n.nodeValue!=='E')n.nodeValue='E';return}
        const v=fix(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}
      else if(n.nodeType===1&&!/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.tagName))n.childNodes.forEach(walk)};
    walk(document.body);
    new MutationObserver(ms=>ms.forEach(m=>{m.addedNodes.forEach(walk);if(m.type==='characterData')walk(m.target)})).observe(document.body,{childList:true,subtree:true,characterData:true});
    const c=window.confirm.bind(window),a=window.alert.bind(window);window.confirm=m=>c(fix(String(m)));window.alert=m=>a(fix(String(m)))}
  if(IS_VIEWER){const w=await sb.rpc('viewer_who',{p_token:TOKEN});if(w.data)me=w.data;document.body.classList.remove('locked');setRole();await loadAll();loadCal();setInterval(loadAll,60000)}
  else{const{data}=await sb.auth.getSession();if(data.session)await startApp();else document.body.classList.add('needs-login')}
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible'||document.body.classList.contains('locked'))return;loadAll();loadActive()})}
['p-from','p-to','i-start','i-end'].forEach(id=>document.getElementById(id).addEventListener('input',()=>{planOff=new Set();renderPlan()}));
['i-start','i-end'].forEach(id=>document.getElementById(id).addEventListener('blur',()=>setTimeout(renderPlan,0)));
document.querySelectorAll('.dbtn').forEach(b=>b.addEventListener('click',()=>{b.classList.toggle('on');renderPlan()}));
boot();

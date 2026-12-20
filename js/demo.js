// Demo mode (?demo, ?demo=mika): in-memory stand-in for Supabase with sample data. Nothing is saved.
function demoClient(who){
  let db=null,n=1;const photos={},clone=x=>JSON.parse(JSON.stringify(x)),nid=()=>'demo-'+(n++),now=()=>new Date().toISOString();
  const ok=data=>({data,error:null});
  function seed(){ // built on first use, relative to today, so the demo always shows this month and last month
    const t=new Date(),ld=localDate,mk=(y,m,d)=>new Date(y,m,d);
    const shifts=[],add=(d,s,e,h)=>{const p=buildPayload(ld(d),s,e,'',h);if(p)shifts.push({id:nid(),...p})};
    for(let k=-1;k<=0;k++){const y=t.getFullYear(),m=t.getMonth()+k,last=new Date(y,m+1,0).getDate();let i=0;
      for(let d=1;d<=last;d++){const dt=mk(y,m,d);if(k===0&&dt>t)break;const w=dt.getDay(),h=(i++%2)?'Annina':'Mika';
        if(w===1||w===3)add(dt,'12:00','18:30',h);else if(w===5)add(dt,'08:00','14:00',h);else if(w===6&&d>7&&d<=14)add(dt,'18:00','23:00','Annina')}
      const sd=[...Array(last).keys()].map(d=>mk(y,m,d+1)).find(d=>d.getDay()===2&&d.getDate()>15&&(k<0||d<=t));
      if(sd)shifts.push({id:nid(),kind:'sick',household:null,work_date:ld(sd),start_time:null,end_time:null,notes:'Paid Sick Leave',total_hours:3,eve_bonus:0,night_bonus:0,sat_bonus:0,sun_bonus:0,tags:['Sick']})}
    const fut=mk(t.getFullYear(),t.getMonth(),t.getDate()+3);add(fut,'09:00','15:00','Mika');
    const prev=ld(mk(t.getFullYear(),t.getMonth()-1,1)).slice(0,7),paidAt=mk(t.getFullYear(),t.getMonth(),1,10).toISOString();
    const day=k=>ld(mk(t.getFullYear(),t.getMonth(),t.getDate()+k));
    const rc=(d,tm,place,meal,f,a,ia,paid)=>({id:nid(),receipt_date:d,receipt_time:tm,place,meal,for_who:f,amount:a,iane_amount:ia,note:null,photo_path:null,paid_at:paid||null});
    const pm=k=>ld(mk(t.getFullYear(),t.getMonth()-1,k));
    return{shifts,active_shift:[],away_days:[{id:nid(),start_date:day(10),end_date:day(20),kind:'vacation'},{id:nid(),start_date:day(7),end_date:day(7),kind:'dayoff'}],paid_months:[{month:prev,kind:'salary',paid_at:paidAt}],
      payment_details:[{singleton:true,account_holder:'Iane (demo)',iban:'FI00 0000 0000 0000 00',mobilepay:'+358 40 000 0000'}],
      shift_requests:[{id:nid(),household:'Annina',work_date:day(5),start_time:'17:00',end_time:'21:00',note:'Dinner out',status:'requested'}],
      receipts:[rc(pm(6),'11:20','K-Market','Snack','Maire & Remi',6.40,null,paidAt),rc(pm(13),'12:05','Café Regatta','Lunch + coffee','Split',18.90,4.50,paidAt),rc(pm(20),'15:40','R-Kioski','Snack','Maire & Remi',3.80,null,paidAt),
        rc(day(-6),'12:10','Lidl','Lunch','Maire & Remi',9.75,null),rc(day(-2),'15:30','K-Market','Snack','Maire & Remi',4.20,null)]}}
  const D=()=>db||(db=seed());
  function from(table){
    let op='select',payload=null,single=false;const f=[];
    const run=()=>{const rows=D()[table],m=r=>f.every(([k,v])=>r[k]===v);
      if(op==='select'){const d=rows.filter(m);return ok(single?(clone(d[0])||null):clone(d))}
      if(op==='insert'){[].concat(payload).forEach(p=>rows.push({...(table==='shifts'?{household:null,start_time:null,end_time:null,eve_bonus:0,night_bonus:0,sat_bonus:0,sun_bonus:0,notes:null}:{}),...clone(p),id:p.id||nid()}));return ok(null)}
      if(op==='update'){const d=rows.filter(m);d.forEach(r=>Object.assign(r,clone(payload)));return ok(clone(d))}
      if(op==='delete'){const d=rows.filter(m);D()[table]=rows.filter(r=>!m(r));return ok(clone(d))}
      if(op==='upsert'){const p=clone(payload);if(table==='paid_months'){D()[table]=rows.filter(r=>!(r.month===p.month&&r.kind===p.kind));D()[table].push({paid_at:now(),...p})}else D()[table]=[p];return ok(null)}};
    const b={select(){return b},order(){return b},maybeSingle(){single=true;return b},eq(k,v){f.push([k,v]);return b},
      insert(p){op='insert';payload=p;return b},update(p){op='update';payload=p;return b},upsert(p){op='upsert';payload=p;return b},delete(){op='delete';return b},
      then(res,rej){return Promise.resolve().then(run).then(res,rej)}};
    return b}
  const rpcs={viewer_shifts:()=>from('shifts'),viewer_paid_months:()=>from('paid_months'),viewer_payment_details:()=>from('payment_details'),
    viewer_requests:()=>from('shift_requests'),viewer_receipts:()=>from('receipts'),viewer_away:()=>ok(clone(D().away_days.filter(r=>r.kind==='vacation'))),viewer_who:()=>ok(who),calendar_token:()=>ok(null),
    request_shift:a=>{D().shift_requests.push({id:nid(),household:who,work_date:a.p_date,start_time:a.p_start,end_time:a.p_end,note:a.p_note||null,status:'requested'});return ok(null)},
    cancel_request:a=>{const r=D().shift_requests.find(x=>x.id===a.p_id);if(r)r.status='cancelled';return ok(null)},
    cancel_shift:a=>{const s=D().shifts.find(x=>x.id===a.p_id);if(s){D().shifts=D().shifts.filter(x=>x!==s);D().shift_requests.push({id:nid(),household:who,work_date:s.work_date,start_time:String(s.start_time).slice(0,5),end_time:String(s.end_time).slice(0,5),note:null,status:'cancelled'})}return ok(null)},
    mark_paid:a=>{D().paid_months.push({month:a.p_month,kind:a.p_kind,paid_at:now()});return ok(null)},
    mark_receipts_paid:()=>{const p=now();D().receipts.forEach(r=>{if(!r.paid_at)r.paid_at=p});return ok(null)}};
  const ph='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#eee"/><text x="200" y="155" font-size="22" text-anchor="middle" font-family="sans-serif" fill="#888">Demo photo</text></svg>');
  return{from,rpc:async(name,a)=>rpcs[name]?rpcs[name](a||{}):ok(null),
    auth:{getSession:async()=>ok({session:{demo:true}}),signInWithPassword:async()=>ok(null),signOut:async()=>ok(null)},
    storage:{from:()=>({upload:async(p,file)=>{photos[p]=URL.createObjectURL(file);return ok({path:p})},remove:async()=>ok(null),getPublicUrl:p=>({data:{publicUrl:photos[p]||ph}})})}}}

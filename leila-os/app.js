const KEY='leilaOS_v1';
const seed={tasks:[],dates:[],outings:[]};
const $=id=>document.getElementById(id);
const uid=()=>Math.random().toString(36).slice(2)+Date.now().toString(36).slice(-5);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let db;try{db=JSON.parse(localStorage.getItem(KEY))||structuredClone(seed)}catch{db=structuredClone(seed)}
if(!Array.isArray(db.tasks))db.tasks=[];if(!Array.isArray(db.dates))db.dates=[];if(!Array.isArray(db.outings))db.outings=[];
let weekOffset=0,taskFilter='open';

const save=()=>{localStorage.setItem(KEY,JSON.stringify(db));render()};
const isoDate=d=>{const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');return y+'-'+m+'-'+day};
const parseDate=s=>{if(!s)return null;const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const mondayOf=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()),n=(x.getDay()+6)%7;x.setDate(x.getDate()-n);return x};
const fmtDay=d=>d.toLocaleDateString('es-AR',{weekday:'short',day:'numeric',month:'short'}).replace('.','');
const fmtDate=s=>{const d=parseDate(s);return d?d.toLocaleDateString('es-AR',{weekday:'short',day:'numeric',month:'short'}):'Sin fecha'};
const today=()=>isoDate(new Date());
function flash(m){toast.textContent=m;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),1300)}

document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id===b.dataset.v));document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b));scrollTo({top:0,behavior:'smooth'})});

function render(){renderHome();renderWeek();renderTasks();renderDates();renderOutings()}

function openTasks(){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='tasks'));document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x.dataset.v==='tasks'))}
function openWeek(){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id==='week'));document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x.dataset.v==='week'))}

function focusTask(){
  const t=today(),open=db.tasks.filter(x=>!x.done);
  const dated=open.filter(x=>x.date&&x.date<=t).sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.priority||2)-(b.priority||2));
  if(dated.length)return dated[0];
  const todayish=open.filter(x=>x.date===t).sort((a,b)=>(a.priority||2)-(b.priority||2));
  if(todayish.length)return todayish[0];
  return open.slice().sort((a,b)=>(a.priority||2)-(b.priority||2)||Boolean(b.date)-Boolean(a.date))[0]||null
}
function relatedTo(t){
  if(!t)return[];
  if(t.outingId)return db.tasks.filter(x=>!x.done&&x.id!==t.id&&x.outingId===t.outingId);
  if(t.context==='auto'||t.context==='afuera'){
    return db.tasks.filter(x=>!x.done&&x.id!==t.id&&(x.context==='auto'||x.context==='afuera')&&(x.date===t.date||!x.date||!t.date)).slice(0,4)
  }
  return[]
}
function renderHome(){
  const f=focusTask(),rel=relatedTo(f),t=today(),todayCount=db.tasks.filter(x=>!x.done&&x.date===t).length,nextDates=db.dates.filter(x=>x.date>=t).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
  let focusHtml=f?'<div class="focus-card card"><div class="eyebrow">Arrancá por acá</div><h2>'+esc(f.title)+'</h2><div class="row"><span class="pill '+(f.context==='auto'?'auto':'')+'">'+esc(f.category||'Personal')+'</span>'+(f.date?'<span class="pill today">'+esc(fmtDate(f.date))+'</span>':'')+(f.context?'<span class="small">'+esc(f.context)+'</span>':'')+(f.zone?'<span class="small">· '+esc(f.zone)+'</span>':'')+'</div><div class="actions" style="justify-content:flex-start"><button onclick="toggleTask(\''+f.id+'\')">✓ Hecho</button><button class="ghost" onclick="moveTomorrow(\''+f.id+'\')">Mañana</button><button class="ghost" onclick="editTask(\''+f.id+'\')">Editar</button></div>'+
    (rel.length?'<div class="linked"><div class="eyebrow">'+(f.outingId?'En esta misma salida':'Podés aprovechar la salida')+'</div>'+rel.map(x=>'<div class="linked-item"><div><b>'+esc(x.title)+'</b><div class="small">'+esc(x.zone||x.category||'')+'</div></div><button class="ghost" onclick="toggleTask(\''+x.id+'\')">✓</button></div>').join('')+'</div>':'')+'</div>':
    '<div class="focus-card card empty"><div class="eyebrow">Arrancá por acá</div>No tenés actividades pendientes. Podés cargar una con “+ Actividad”.</div>';
  home.innerHTML='<div class="hero"><div><h1>Hoy</h1><p>Una prioridad, sin perder de vista qué conviene combinar.</p></div></div>'+focusHtml+
    '<h2>Panorama</h2><div class="grid"><div class="card metric"><span class="small">Para hoy</span><b>'+todayCount+'</b></div><div class="card metric"><span class="small">Pendientes</span><b>'+db.tasks.filter(x=>!x.done).length+'</b></div><div class="card metric"><span class="small">Próximas fechas</span><b>'+nextDates.length+'</b></div></div>'+
    (nextDates.length?'<h2>Próximamente</h2><div class="date-list">'+nextDates.map(d=>dateCard(d,false)).join('')+'</div>':'')
}

function taskCard(t,days=[]){
  const outing=db.outings.find(o=>o.id===t.outingId);
  const opts=days.length?'<select onchange="moveTask(\''+t.id+'\',this.value)"><option value="">Sin día</option>'+days.map(d=>'<option value="'+isoDate(d)+'" '+(t.date===isoDate(d)?'selected':'')+'>'+fmtDay(d)+'</option>').join('')+'</select>':'';
  return '<div class="task-card '+(t.done?'done':'')+'"><div class="space"><div><b>'+esc(t.title)+'</b><div class="small">'+esc(t.category||'Personal')+(t.zone?' · '+esc(t.zone):'')+(outing?' · '+esc(outing.title):'')+'</div></div><input type="checkbox" '+(t.done?'checked':'')+' onchange="toggleTask(\''+t.id+'\')"></div><div class="row">'+(t.context?'<span class="pill '+(t.context==='auto'?'auto':'')+'">'+esc(t.context)+'</span>':'')+opts+'<button class="ghost" onclick="editTask(\''+t.id+'\')">Editar</button></div></div>'
}
function renderWeek(){
  const base=mondayOf(addDays(new Date(),weekOffset*7)),days=[0,1,2,3,4,5,6].map(i=>addDays(base,i)),t=today();
  const undated=db.tasks.filter(x=>!x.date&&!x.done),byDay=d=>db.tasks.filter(x=>x.date===isoDate(d)&&!x.done);
  week.innerHTML='<div class="hero"><div><h1>Semana</h1><p>“Esto lunes, esto martes”. Lo que todavía no decidiste queda en Sin día.</p></div><button onclick="openTask()">+ Actividad</button></div><div class="week-toolbar"><button class="ghost" onclick="weekOffset--;renderWeek()">←</button><button class="ghost" onclick="weekOffset=0;renderWeek()">Esta semana</button><b>'+fmtDay(days[0])+' — '+fmtDay(days[6])+'</b><button class="ghost" onclick="weekOffset++;renderWeek()">→</button></div><div class="week-board"><div class="week-col undated"><h3>Sin día</h3>'+((undated.map(x=>taskCard(x,days)).join(''))||'<div class="small">Nada sin ubicar.</div>')+'</div>'+days.map(d=>'<div class="week-col '+(isoDate(d)===t?'today-col':'')+'"><h3>'+fmtDay(d)+'</h3>'+((byDay(d).map(x=>taskCard(x,days)).join(''))||'<div class="small">Libre.</div>')+'</div>').join('')+'</div>'
}

function renderTasks(){
  const open=db.tasks.filter(x=>!x.done),done=db.tasks.filter(x=>x.done),all=taskFilter==='open'?open:taskFilter==='done'?done:db.tasks;
  tasks.innerHTML='<div class="hero"><div><h1>Actividades</h1><p>Todo lo que hay que hacer, con contexto y zona.</p></div><button onclick="openTask()">+ Actividad</button></div><div class="filters"><button class="'+(taskFilter==='open'?'active':'ghost')+'" onclick="taskFilter=\'open\';renderTasks()">Pendientes</button><button class="'+(taskFilter==='all'?'active':'ghost')+'" onclick="taskFilter=\'all\';renderTasks()">Todas</button><button class="'+(taskFilter==='done'?'active':'ghost')+'" onclick="taskFilter=\'done\';renderTasks()">Hechas</button></div><div class="task-list">'+(all.length?all.slice().sort((a,b)=>(a.done-b.done)||((a.date||'9999').localeCompare(b.date||'9999'))||(a.priority||2)-(b.priority||2))).map(x=>'<div class="card">'+taskCard(x)+'</div>').join(''):'<div class="card empty">No hay actividades en esta vista.</div>')+'</div>'
}

function dateCard(d,edit=true){
  const dt=parseDate(d.date),day=dt?dt.getDate():'—',mon=dt?dt.toLocaleDateString('es-AR',{month:'short'}):'';
  return '<div class="card date-row"><div class="date-badge"><b>'+day+'</b><span>'+esc(mon)+'</span></div><div><span class="pill">'+esc(d.type||'Fecha')+'</span><h3 style="margin:5px 0 2px">'+esc(d.title)+'</h3><div class="small">'+(d.time?esc(d.time)+' · ':'')+esc(d.place||'')+'</div></div>'+(edit?'<button class="ghost" onclick="editDate(\''+d.id+'\')">Editar</button>':'')+'</div>'
}
function renderDates(){
  const arr=db.dates.slice().sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||(a.time||'').localeCompare(b.time||''));
  dates.innerHTML='<div class="hero"><div><h1>Fechas importantes</h1><p>Turnos, exámenes, vencimientos y eventos.</p></div><button onclick="openDate()">+ Fecha</button></div><div class="date-list">'+(arr.length?arr.map(d=>dateCard(d,true)).join(''):'<div class="card empty">Todavía no hay fechas cargadas.</div>')+'</div>'
}

function renderOutings(){
  const arr=db.outings.slice().sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
  outings.innerHTML='<div class="hero"><div><h1>Salidas</h1><p>Agrupá cosas que conviene hacer en la misma vuelta.</p></div><button onclick="openOuting()">+ Salida</button></div><div class="outing-list">'+(arr.length?arr.map(o=>{const ts=db.tasks.filter(t=>t.outingId===o.id&&!t.done);return '<div class="card"><div class="space"><div><span class="pill auto">'+esc(o.transport||'Salida')+'</span><h3 style="margin:5px 0">'+esc(o.title)+'</h3><div class="small">'+(o.date?esc(fmtDate(o.date)):'Sin día')+'</div></div><button class="ghost" onclick="editOuting(\''+o.id+'\')">Editar</button></div><div class="outing-tasks">'+(ts.length?ts.map(t=>'<div class="outing-task"><input type="checkbox" onchange="toggleTask(\''+t.id+'\')"><div><b>'+esc(t.title)+'</b><div class="small">'+esc(t.zone||t.category||'')+'</div></div></div>').join(''):'<div class="small">Todavía no vinculaste actividades.</div>')+'</div><div class="actions" style="justify-content:flex-start"><button class="ghost" onclick="openTask(\'\',\''+o.id+'\')">+ Actividad a esta salida</button></div></div>'}).join(''):'<div class="card empty">Creá una salida cuando quieras encadenar varias actividades.</div>')+'</div>'
}

function fillOutings(selected=''){touting.innerHTML='<option value="">Ninguna</option>'+db.outings.map(o=>'<option value="'+o.id+'" '+(o.id===selected?'selected':'')+'>'+esc(o.title)+'</option>').join('')}
function openTask(id='',outingId=''){tid.value=id;fillOutings(outingId);if(id){const t=db.tasks.find(x=>x.id===id);if(!t)return;ttitle.value=t.title||'';tcat.value=t.category||'Personal';tprio.value=t.priority||2;tdate.value=t.date||'';tcontext.value=t.context||'';tzone.value=t.zone||'';touting.value=t.outingId||'';tnotes.value=t.notes||''}else{ttitle.value='';tcat.value='Personal';tprio.value='2';tdate.value='';tcontext.value=outingId?(db.outings.find(o=>o.id===outingId)?.transport==='Auto'?'auto':'afuera'):'';tzone.value='';touting.value=outingId||'';tnotes.value=''}taskDlg.showModal()}
function editTask(id){openTask(id)}
function saveTask(){if(!ttitle.value.trim())return flash('Falta la actividad');const t={id:tid.value||uid(),title:ttitle.value.trim(),category:tcat.value,priority:+tprio.value||2,date:tdate.value,context:tcontext.value,zone:tzone.value.trim(),outingId:touting.value,notes:tnotes.value.trim(),done:false},i=db.tasks.findIndex(x=>x.id===t.id);if(i>=0){t.done=db.tasks[i].done;db.tasks[i]=t}else db.tasks.push(t);taskDlg.close();save();flash('Actividad guardada')}
function toggleTask(id){const t=db.tasks.find(x=>x.id===id);if(t){t.done=!t.done;save()}}
function moveTask(id,date){const t=db.tasks.find(x=>x.id===id);if(t){t.date=date;save()}}
function moveTomorrow(id){const t=db.tasks.find(x=>x.id===id);if(t){t.date=isoDate(addDays(new Date(),1));save();flash('Pasado a mañana')}}

function openDate(id=''){did.value=id;if(id){const d=db.dates.find(x=>x.id===id);if(!d)return;dtitle.value=d.title||'';dtype.value=d.type||'Otro';ddate.value=d.date||'';dtime.value=d.time||'';dplace.value=d.place||'';dnotes.value=d.notes||''}else{dtitle.value='';dtype.value='Turno';ddate.value='';dtime.value='';dplace.value='';dnotes.value=''}dateDlg.showModal()}
function editDate(id){openDate(id)}
function saveDate(){if(!dtitle.value.trim()||!ddate.value)return flash('Falta título o fecha');const d={id:did.value||uid(),title:dtitle.value.trim(),type:dtype.value,date:ddate.value,time:dtime.value,place:dplace.value.trim(),notes:dnotes.value.trim()},i=db.dates.findIndex(x=>x.id===d.id);i>=0?db.dates[i]=d:db.dates.push(d);dateDlg.close();save();flash('Fecha guardada')}

function openOuting(id=''){oid.value=id;if(id){const o=db.outings.find(x=>x.id===id);if(!o)return;otitle.value=o.title||'';odate.value=o.date||'';otransport.value=o.transport||'Auto';onotes.value=o.notes||''}else{otitle.value='';odate.value='';otransport.value='Auto';onotes.value=''}outingDlg.showModal()}
function editOuting(id){openOuting(id)}
function saveOuting(){if(!otitle.value.trim())return flash('Falta nombre de la salida');const o={id:oid.value||uid(),title:otitle.value.trim(),date:odate.value,transport:otransport.value,notes:onotes.value.trim()},i=db.outings.findIndex(x=>x.id===o.id);i>=0?db.outings[i]=o:db.outings.push(o);outingDlg.close();save();flash('Salida guardada')}

function exportData(){const a=document.createElement('a'),b=new Blob([JSON.stringify(db,null,2)],{type:'application/json'});a.href=URL.createObjectURL(b);a.download='leila-os-backup-'+today()+'.json';a.click();URL.revokeObjectURL(a.href)}
importFile.onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const x=JSON.parse(r.result);db={tasks:Array.isArray(x.tasks)?x.tasks:[],dates:Array.isArray(x.dates)?x.dates:[],outings:Array.isArray(x.outings)?x.outings:[]};localStorage.setItem(KEY,JSON.stringify(db));backupDlg.close();render();flash('Backup importado')}catch{alert('Backup inválido')}};r.readAsText(f)};
render();
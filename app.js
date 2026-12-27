const KEY='mission2027_v1';
const subjects=['Mathematics','Reasoning','General Science','GK / GS','Revision & Practice'];
const creatorItems=['Idea selected','Script written','Shot recorded','Editing completed','Short uploaded'];
const gymItems=['Workout completed','No unnecessary Instagram scrolling','Wake up on time','7+ hours sleep'];
const safe=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function loadDb(){const raw=localStorage.getItem(KEY);try{const o=JSON.parse(raw||'{}');if(o&&typeof o==='object')return o;}catch(e){}localStorage.setItem(KEY+'_corrupt',raw);localStorage.removeItem(KEY);return {};}
let db=loadDb(), timer=null, elapsed=0, timerStartAt=null;
const $=id=>document.getElementById(id);
const today=()=>new Date().toLocaleDateString('en-CA');
const dateKey=()=> $('dateOverride')?.value || today();
function record(d=dateKey()){if(!db[d])db[d]={minutes:{},creator:{},gym:{},meta:{}};return db[d]}
function save(){localStorage.setItem(KEY,JSON.stringify(db));render()}
function mins(){return subjects.reduce((a,s)=>a+(+record().minutes[s]||0),0)}
function fmt(m){return `${Math.floor(m/60)}h ${m%60}m`}
function pct(){let r=record(),items=[...subjects.map(s=>(+r.minutes[s]||0)>0),...creatorItems.map(x=>!!r.creator[x]),...gymItems.map(x=>!!r.gym[x])];return Math.round(items.filter(Boolean).length/items.length*100)}
function checkboxList(target,items,group){let r=record();$(target).innerHTML=items.map((x,i)=>`<div class="habit"><input type="checkbox" id="${group}_${i}" ${r[group][x]?'checked':''}><label for="${group}_${i}">${safe(x)}</label></div>`).join('');items.forEach((x,i)=>$(group+'_'+i).addEventListener('change',e=>{record()[group][x]=e.target.checked;save()}))}
function render(){
 let r=record(),p=pct(),n=mins();$('todayLabel').textContent=new Date(dateKey()+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
 $('doneCount').textContent=`${[...subjects.filter(s=>(+r.minutes[s]||0)>0),...creatorItems.filter(x=>r.creator[x]),...gymItems.filter(x=>r.gym[x])].length}/${subjects.length+creatorItems.length+gymItems.length}`;
 $('progressText').textContent=p+'%';$('progressRing').style.setProperty('--p',p+'%');$('studyTotal').textContent=$('studyTotal2').textContent=fmt(n);
 $('uploadStatus').textContent=r.creator['Short uploaded']?'Uploaded':'Not yet';$('gymStatus').textContent=r.gym['Workout completed']?'Done':(r.meta.workoutType==='Rest day'?'Rest day':'Pending');
 $('sleepStatus').textContent=r.meta.sleepHours? r.meta.sleepHours+'h':'—';
 // restore home list without creating a separate saved group
 let homeItems=[...creatorItems,...gymItems];$('homeHabits').innerHTML=homeItems.map((x,i)=>`<div class="habit"><input type="checkbox" id="home_${i}" ${(creatorItems.includes(x)?r.creator[x]:r.gym[x])?'checked':''}><label for="home_${i}">${safe(x)}</label><span class="tag">${creatorItems.includes(x)?'Creator':'Personal'}</span></div>`).join('');
 homeItems.forEach((x,i)=>$('home_'+i).addEventListener('change',e=>{(creatorItems.includes(x)?record().creator:record().gym)[x]=e.target.checked;save()}));
 $('dailyNote').value=r.meta.note||'';
 $('subjectInputs').innerHTML=subjects.map((s,i)=>`<div class="subject"><div>${s}<small>Minutes studied today</small></div><input type="number" min="0" id="m_${i}" value="${r.minutes[s]||0}"></div>`).join('');
 $('lectures').value=r.meta.lectures||'';$('questions').value=r.meta.questions||'';$('mock').value=r.meta.mock||'';
 $('creatorHabits').innerHTML=creatorItems.map((x,i)=>`<div class="habit"><input type="checkbox" id="c_${i}" ${r.creator[x]?'checked':''}><label for="c_${i}">${safe(x)}</label></div>`).join('');
 creatorItems.forEach((x,i)=>$('c_'+i).addEventListener('change',e=>{record().creator[x]=e.target.checked;save()}));
 $('videoIdea').value=r.meta.videoIdea||'';$('videoLink').value=r.meta.videoLink||'';
 $('gymHabits').innerHTML=gymItems.map((x,i)=>`<div class="habit"><input type="checkbox" id="g_${i}" ${r.gym[x]?'checked':''}><label for="g_${i}">${safe(x)}</label></div>`).join('');
 gymItems.forEach((x,i)=>$('g_'+i).addEventListener('change',e=>{record().gym[x]=e.target.checked;save()}));
 $('workoutType').value=r.meta.workoutType||'Push';$('workoutMinutes').value=r.meta.workoutMinutes||'';$('sleepHours').value=r.meta.sleepHours||'';
 renderReports();
}
function score(k){let r=db[k]||{},n=subjects.filter(s=>+r.minutes?.[s]>0).length+Object.values(r.creator||{}).filter(Boolean).length+Object.values(r.gym||{}).filter(Boolean).length;return[n,r.total||subjects.length+creatorItems.length+gymItems.length]}
function renderReports(){
 let days=[];for(let i=6;i>=0;i--){let d=new Date();d.setDate(d.getDate()-i);let k=d.toLocaleDateString('en-CA');days.push([k,subjects.reduce((a,s)=>a+(+(db[k]?.minutes?.[s]||0)),0)])}
 let max=Math.max(60,...days.map(x=>x[1]));$('weeklyBars').innerHTML=days.map(([d,m])=>`<div class="barcol"><div class="bar" style="height:${Math.max(3,m/max*90)}px"></div>${new Date(d+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short'})}<br>${(m/60).toFixed(1)}h</div>`).join('');
 let v=$('monthPick').value||today().slice(0,7);$('monthPick').value=v;let [y,mo]=v.split('-').map(Number),first=new Date(y,mo-1,1),count=new Date(y,mo,0).getDate(),offset=(first.getDay()+6)%7,arr=['M','T','W','T','F','S','S'].map(x=>`<div class="day">${x}</div>`);for(let i=0;i<offset;i++)arr.push('<div></div>');
 for(let d=1;d<=count;d++){let k=`${y}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`,r=db[k],total=r?score(k)[0]:0,cls=total>=score(k)[1]?'done':total?'partial':'';arr.push(`<div class="day ${cls} ${k===today()?'today':''}">${d}</div>`)}$('calendar').innerHTML=arr.join('');
}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.section').forEach(x=>x.classList.toggle('active',x.id===b.dataset.tab))}));
$('dailyNote').addEventListener('input',e=>{record().meta.note=e.target.value;localStorage.setItem(KEY,JSON.stringify(db))});
$('saveStudy').onclick=()=>{subjects.forEach((s,i)=>record().minutes[s]=Math.max(0,+$('m_'+i).value||0));Object.assign(record().meta,{lectures:+$('lectures').value||0,questions:+$('questions').value||0,mock:$('mock').value});save();alert('Study record saved!')};
$('saveCreator').onclick=()=>{Object.assign(record().meta,{videoIdea:$('videoIdea').value,videoLink:$('videoLink').value});save();alert('Creator record saved!')};
$('saveGym').onclick=()=>{Object.assign(record().meta,{workoutType:$('workoutType').value,workoutMinutes:+$('workoutMinutes').value||0,sleepHours:+$('sleepHours').value||0});save();alert('Gym & habit record saved!')};
$('timerStart').onclick=()=>{if(timer)return;timerStartAt=Date.now()-elapsed*1000;timer=setInterval(()=>{elapsed=Math.floor((Date.now()-timerStartAt)/1000);$('timerDisplay').textContent=new Date(elapsed*1000).toISOString().slice(11,19)},500)};
$('timerStop').onclick=()=>{if(!timer)return;clearInterval(timer);timer=null;let s=$('timerSubject').value;record().minutes[s]=(+(record().minutes[s]||0))+Math.floor(elapsed/60);elapsed=0;$('timerDisplay').textContent='00:00:00';save();alert('Timer time added to '+s)};
$('monthPick').addEventListener('change',renderReports);
$('exportData').onclick=()=>{let blob=new Blob([JSON.stringify(db,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='mission-2027-backup.json';a.click();URL.revokeObjectURL(a.href)};
$('importBtn').onclick=()=>$('importFile').click();
$('importFile').onchange=async e=>{try{let obj=JSON.parse(await e.target.files[0].text());if(!obj||typeof obj!=='object')throw Error();db={...db,...obj};save();alert('Backup imported!')}catch(err){alert('Invalid backup file.')}};
$('clearDay').onclick=()=>{if(confirm('Clear all saved data for today? This cannot be undone unless you exported a backup.')){delete db[today()];save()}};
$('greeting').textContent=new Date().getHours()<12?'Good morning. Let’s build momentum.':new Date().getHours()<18?'Stay focused. One block at a time.':'Finish today strong.';
render();

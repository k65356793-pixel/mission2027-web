const $q=(h,id)=>$(id).innerHTML=h, esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const put=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){alert('Storage full. Export a backup.')}mirror()};
const lines=v=>[...new Set(v.split('\n').map(x=>x.trim()).filter(Boolean))];
const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const dayKey=n=>{let d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')};
function cfg(){db._cfg||={creator:[...creatorItems],gym:[...gymItems],week:{},rem:[{t:'06:00',m:'Study block shuru karo',on:false},{t:'21:00',m:'Aaj ka record bharo',on:false}]};return db._cfg}
function applyCfg(){let c=cfg();if(!c.creator.includes('Short uploaded'))c.creator.push('Short uploaded');if(!c.gym.includes('Workout completed'))c.gym.unshift('Workout completed');creatorItems.splice(0,99,...c.creator);gymItems.splice(0,99,...c.gym)}
function idb(fn){let q=indexedDB.open('m2027',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>fn(q.result.transaction('s','readwrite').objectStore('s'))}
function mirror(){idb(s=>s.put(JSON.stringify(db),'db'))}
save=function(){let r=record();r.total=subjects.length+creatorItems.length+gymItems.length;put();render()};
/* timer */
const TK=KEY+'_timer';let T=JSON.parse(localStorage.getItem(TK)||'null');
const secs=()=>T?Math.floor((T.acc+(T.at?Date.now()-T.at:0))/1000):0;
function tick(){$('timerDisplay').textContent=new Date(secs()*1000).toISOString().slice(11,19);$('timerStart').textContent=!T?'Start':T.at?'Pause':'Resume';$('timerSubject').disabled=!!T;if(T)$('timerSubject').value=T.s}
const keepT=()=>{localStorage.setItem(TK,JSON.stringify(T));tick()};
$('timerStart').onclick=()=>{if(!T)T={s:$('timerSubject').value,d:today(),acc:0,at:Date.now()};else if(T.at){T.acc+=Date.now()-T.at;T.at=0}else T.at=Date.now();keepT()};
$('timerStop').onclick=()=>{if(!T)return;let r=record(T.d),s=T.s;r.secs||={};let x=(r.secs[s]||0)+secs();r.minutes[s]=(+r.minutes[s]||0)+Math.floor(x/60);r.secs[s]=x%60;T=null;keepT();save()};
setInterval(tick,500);
/* syllabus */
const SYL={'Mathematics':'Number System\nBODMAS\nDecimals & Fractions\nLCM & HCF\nRatio & Proportion\nPercentage\nMensuration\nTime & Work\nTime & Distance\nSI & CI\nProfit & Loss\nAlgebra\nGeometry & Trigonometry\nStatistics','Reasoning':'Analogies\nSeries\nCoding-Decoding\nMathematical Operations\nRelationships\nSyllogism\nJumbling\nVenn Diagram\nData Interpretation\nDirections\nStatement & Conclusion','General Science':'Physics\nChemistry\nLife Sciences','GK / GS':'Current Affairs\nScience & Technology\nSports\nCulture\nPersonalities\nEconomics\nPolitics'};
const syl=()=>db._syl||=Object.fromEntries(Object.entries(SYL).map(([k,v])=>[k,v.split('\n')]));
const card=(tab,h)=>$(tab).insertAdjacentHTML('beforeend',`<div class="card">${h}</div>`);
card('study','<h2>Syllabus tracker</h2><div id="sylBox"></div><div class="field"><label>Edit chapters</label><select id="sylSub"></select><textarea id="sylText" rows="5"></textarea></div><button id="sylSave">Save chapters</button>');
card('study','<h2>Mock test history</h2><div class="grid">'+[['mScore','Score'],['mMax','Total marks'],['mRight','Correct'],['mTried','Attempted']].map(([i,l])=>`<div class="field"><label>${l}</label><input type="number" min="0" id="${i}"></div>`).join('')+'</div><button class="primary" id="mAdd">Add test</button><div id="mockBox"></div>');
card('creator','<h2>30-day upload plan</h2><div id="planBox"></div>');
card('gym','<h2>Workout history</h2><div id="gymBox"></div>');
card('reports','<h2>Auto reports</h2><div id="autoRep"></div>');
card('reports','<h2>Habit heatmap (selected month)</h2><div style="overflow-x:auto" id="heat"></div>');
card('plan','<h2>Daily routine</h2><p class="note">One item per line.</p><div class="field"><label>Creator</label><textarea id="rC" rows="5"></textarea></div><div class="field"><label>Personal</label><textarea id="rG" rows="5"></textarea></div><h3>Weekly routine</h3>'+WD.map((d,i)=>`<div class="field"><label>${d} (one task per line)</label><textarea id="w${i}" rows="2"></textarea></div>`).join('')+'<button class="primary" id="rSave">Save routines</button>');
card('plan','<h2>Reminders</h2><p class="note">Works while the app is open or recently in background. For must-not-miss times, also set a phone alarm.</p><div id="remBox"></div><div class="btnrow"><button id="remAdd">Add reminder</button><button class="primary" id="remAllow">Allow notifications</button></div>');
$('exportData').insertAdjacentHTML('afterend','<button id="shareData">Backup to Drive (share)</button>');
$('sylSub').innerHTML=subjects.slice(0,4).map(s=>`<option>${s}</option>`).join('');
$('sylSub').onchange=()=>$('sylText').value=(syl()[$('sylSub').value]||[]).join('\n');
$('sylSave').onclick=()=>{syl()[$('sylSub').value]=lines($('sylText').value);save()};
$('mAdd').onclick=()=>{let [score,max,right,tried]=['mScore','mMax','mRight','mTried'].map(i=>+$(i).value);if(!(max>0&&score<=max&&right<=tried))return alert('Check marks: score ≤ total, correct ≤ attempted.');(db._mocks||=[]).push({d:today(),score,max,right,tried});['mScore','mMax','mRight','mTried'].forEach(i=>$(i).value='');save()};
$('rSave').onclick=()=>{let c=cfg();c.creator=lines($('rC').value);c.gym=lines($('rG').value).filter(x=>!c.creator.includes(x));WD.forEach((d,i)=>c.week[i]=lines($('w'+i).value));applyCfg();save();alert('Routines saved. Old records are kept.')};
$('remAdd').onclick=()=>{cfg().rem.push({t:'18:00',m:'Reminder',on:true});save()};
$('remAllow').onclick=async()=>{if(!('Notification'in window))return alert('This browser has no notification support.');alert('Notification permission: '+await Notification.requestPermission())};
$('shareData').onclick=async()=>{let f=new File([JSON.stringify(db)],`mission-2027-${today()}.txt`,{type:'text/plain'});if(navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]})}catch(e){}else alert('Sharing not supported here. Use Export backup.')};
$('importFile').accept='.json,.txt';
$('importFile').onchange=async e=>{try{let o=JSON.parse(await e.target.files[0].text());if(!o||typeof o!=='object'||Array.isArray(o))throw 0;const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);if(Object.entries(o).some(([k,v])=>/^\d{4}-\d\d-\d\d$/.test(k)&&!(obj(v)&&obj(v.minutes)&&obj(v.creator)&&obj(v.gym))))throw 0;if(!confirm('Import? Matching dates and lists will be replaced by the backup.'))return;db={...db,...o};applyCfg();put();render();alert('Backup imported!')}catch(x){alert('Invalid backup file.')}e.target.value=''};
const dates=()=>Object.keys(db).filter(k=>/^\d{4}-/.test(k)).sort().reverse();
function report(from){let m=0,up=0,g=0,done=0,tot=0;for(let i=from;i<=0;i++){let k=dayKey(i),r=db[k];let [a,b]=score(k);done+=a;tot+=b;if(!r)continue;m+=subjects.reduce((x,s)=>x+(+r.minutes?.[s]||0),0);up+=r.creator?.['Short uploaded']?1:0;g+=r.gym?.['Workout completed']?1:0}return `Study ${fmt(m)} · Habits ${Math.round(done/tot*100)}% · Uploads ${up} · Gym ${g}`}
function extra(){let c=cfg(),S=syl(),r=record(),w=c.week[new Date().getDay()]||[];
w.forEach((x,i)=>{$('homeHabits').insertAdjacentHTML('beforeend',`<div class="habit"><input type="checkbox" id="wk${i}" ${r.week?.[x]?'checked':''}><label for="wk${i}">${esc(x)}</label><span class="tag">Weekly</span></div>`);$('wk'+i).onchange=e=>{(record().week||={})[x]=e.target.checked;save()}});
db._done||={};$q(Object.entries(S).map(([s,ch],i)=>{let n=ch.filter(x=>db._done[s+'|'+x]).length;return `<details data-i="${i}"><summary class="habit">${s} · ${n}/${ch.length} (${ch.length?Math.round(n/ch.length*100):0}%)</summary>${ch.map(x=>`<label class="habit"><input type="checkbox" data-k="${esc(s+'|'+x)}" ${db._done[s+'|'+x]?'checked':''}>${esc(x)}</label>`).join('')}</details>`}).join(''),'sylBox');
$('sylBox').querySelectorAll('input').forEach(b=>b.onchange=()=>{let open=[...$('sylBox').querySelectorAll('details[open]')].map(d=>d.dataset.i);if(b.checked)db._done[b.dataset.k]=today();else delete db._done[b.dataset.k];save();open.forEach(i=>$('sylBox').children[i].open=true)});
$('sylSub').onchange();
let M=db._mocks||[],pts=M.map((m,i)=>`${M.length>1?i/(M.length-1)*290+5:150},${85-Math.max(0,m.score/m.max)*80}`);
$q((M.length?`<svg viewBox="0 0 300 90" width="100%"><polyline fill="none" stroke="#37d69a" stroke-width="2" points="${pts.join(' ')}"/>${pts.map(p=>`<circle r="3" fill="#37d69a" cx="${p.split(',')[0]}" cy="${p.split(',')[1]}"/>`).join('')}</svg>`:'<p class="note">No tests yet.</p>')+M.map((m,i)=>`<div class="row"><span>${m.d} · ${+m.score}/${+m.max} · Accuracy ${m.tried?Math.round(m.right/m.tried*100):0}%</span><button class="danger" data-i="${i}">✕</button></div>`).reverse().join(''),'mockBox');
$('mockBox').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(confirm('Delete this test?')){M.splice(b.dataset.i,1);save()}});
db._plan||={};$q([...Array(30)].map((_,i)=>{let k=dayKey(i);return `<div class="field"><label>${k}${db[k]?.creator?.['Short uploaded']?' ✅':''}</label><input type="text" data-k="${k}" value="${esc(db._plan[k]||'')}" placeholder="Video idea"></div>`}).join(''),'planBox');
$('planBox').querySelectorAll('input').forEach(x=>x.oninput=()=>{db._plan[x.dataset.k]=x.value;put()});
let wk=0;for(let i=-6;i<=0;i++)wk+=db[dayKey(i)]?.gym?.['Workout completed']?1:0;
$q(`<p class="green">Last 7 days: ${wk}/6 workouts</p>`+dates().filter(k=>db[k].gym?.['Workout completed']||db[k].meta?.workoutMinutes).map(k=>`<div class="row"><span>${k}</span><span class="muted">${esc(db[k].meta.workoutType||'Workout')} · ${+db[k].meta.workoutMinutes||0} min</span></div>`).join(''),'gymBox');
$q(`<h3>Today</h3><p>${report(0)}</p><h3>Last 7 days</h3><p>${report(-6)}</p>`,'autoRep');heat()}
function heat(){let v=$('monthPick').value,[y,m]=v.split('-').map(Number),n=new Date(y,m,0).getDate();$q('<table style="font-size:10px;border-spacing:2px">'+[...creatorItems,...gymItems].map(h=>`<tr><td style="white-space:nowrap">${esc(h)}</td>${[...Array(n)].map((_,i)=>{let r=db[`${v}-${String(i+1).padStart(2,'0')}`],on=r?.creator?.[h]||r?.gym?.[h];return `<td title="${i+1}" style="min-width:12px;height:12px;background:${on?'#37d69a':'#263448'}"></td>`}).join('')}</tr>`).join('')+'</table>','heat')}
$('monthPick').addEventListener('change',heat);
const base=render;render=function(){base();extra();$('remBox').innerHTML=cfg().rem.map((x,i)=>`<div class="row" data-i="${i}"><input type="checkbox" ${x.on?'checked':''}><input type="time" value="${esc(x.t)}"><input type="text" value="${esc(x.m)}"><button class="danger">✕</button></div>`).join('');
[...$('remBox').children].forEach(el=>{let i=el.dataset.i,[on,t,m]=el.querySelectorAll('input'),x=cfg().rem[i];el.onchange=()=>{Object.assign(x,{on:on.checked,t:t.value,m:m.value,last:''});put()};el.querySelector('button').onclick=()=>{cfg().rem.splice(i,1);save()}});
$('rC').value=creatorItems.join('\n');$('rG').value=gymItems.join('\n');WD.forEach((d,i)=>$('w'+i).value=(cfg().week[i]||[]).join('\n'))};
let shown=today();
setInterval(()=>{let now=new Date().toTimeString().slice(0,5);if(shown!==today()){shown=today();render()}cfg().rem.forEach(x=>{if(x.on&&x.t===now&&x.last!==today()){x.last=today();put();if(window.Notification?.permission==='granted')navigator.serviceWorker?.ready.then(s=>s.showNotification('MISSION 2027',{body:x.m,icon:'icon.png'}));else alert(x.m)}})},20000);
function start(){applyCfg();render();tick()}
if(!localStorage.getItem(KEY))idb(s=>{let q=s.get('db');q.onsuccess=()=>{if(q.result)db=JSON.parse(q.result);start()}});else start();
navigator.storage?.persist?.();
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');

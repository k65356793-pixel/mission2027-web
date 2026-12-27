(()=>{
const AK=KEY+'_ai',conf=()=>{try{return JSON.parse(localStorage.getItem(AK))||{}}catch(e){return{}}};
$('homeHabits').closest('.card').insertAdjacentHTML('beforebegin','<div class="card"><h2>🤖 AI Assistant</h2><textarea id="aiIn" rows="3" placeholder="Bhai aaj maths percentage, reasoning series padhni hai aur shaam 6 baje gym"></textarea><div class="btnrow"><button class="primary" id="aiGo">Bana do</button><button id="aiMic">🎤 Bolo</button><button id="aiUndo" hidden>Undo</button></div><p class="note" id="aiOut" style="white-space:pre-wrap"></p><details><summary class="note">AI settings</summary><div class="field"><label>Gemini API key (sirf is device par)</label><input type="password" id="aiKey" style="width:100%"></div><div class="field"><label>Model</label><input type="text" id="aiModel"></div><button id="aiSaveKey">Save</button></details></div><div class="card"><h2>Aaj ke tasks</h2><div id="taskBox"></div></div>');
$('aiKey').value=conf().key||'';$('aiModel').value=conf().model||'gemini-3.5-flash-lite';
$('aiSaveKey').onclick=()=>{localStorage.setItem(AK,JSON.stringify({key:$('aiKey').value.trim(),model:$('aiModel').value.trim()}));$('aiOut').textContent='Settings saved.'};
function draw(){let t=record().tasks||[];$('taskBox').innerHTML=t.length?t.map((x,i)=>`<div class="habit" data-i="${i}"><input type="checkbox" ${x.done?'checked':''}><label>${esc(x.t)}</label><button class="danger">✕</button></div>`).join(''):'<p class="note">Abhi koi task nahi.</p>';
[...$('taskBox').querySelectorAll('.habit')].forEach(el=>{let i=+el.dataset.i;el.querySelector('input').onchange=e=>{record().tasks[i].done=e.target.checked;save()};el.querySelector('button').onclick=()=>{record().tasks.splice(i,1);save()}})}
const prev=render;render=function(){prev();draw()};
const isDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d);
const list=a=>Array.isArray(a)?a:[];
let undo=null;
function apply(o){undo=JSON.stringify(db);let n=[0,0,0];
list(o.tasks).forEach(x=>{if(!x?.title)return;let r=record(isDate(x.date)?x.date:today());r.tasks||=[];if(!r.tasks.some(y=>y.t===x.title)){r.tasks.push({t:String(x.title),done:false});n[0]++}});
list(o.uploads).forEach(x=>{if(isDate(x?.date)&&x.idea){(db._plan||={})[x.date]=String(x.idea);n[1]++}});
list(o.reminders).forEach(x=>{if(/^\d\d:\d\d$/.test(x?.time)){cfg().rem.push({t:x.time,m:String(x.text||'Reminder'),on:true});n[2]++}});
save();$('aiUndo').hidden=false;return `✅ ${n[0]} tasks, ${n[1]} video plans, ${n[2]} reminders ban gaye.`}
$('aiUndo').onclick=()=>{if(!undo)return;db=JSON.parse(undo);undo=null;applyCfg();put();render();$('aiUndo').hidden=true;$('aiOut').textContent='Undo ho gaya.'};
async function ask(text){let c=conf();
const sys=`Tum MISSION 2027 app ke assistant ho (user: RRB Group D aspirant, YouTuber, gym). Aaj ${today()} (${WD[new Date().getDay()]}), time ${new Date().toTimeString().slice(0,5)}. User ki baat se Hinglish mein kaam ke chhote tasks banao. Plan ya gym routine maange to khud detail banao (time slot, sets x reps title mein). Sirf JSON do: {"reply":"short jawab","tasks":[{"date":"YYYY-MM-DD","title":""}],"uploads":[{"date":"","idea":""}],"reminders":[{"time":"HH:MM","text":""}]}. Reminder tabhi jab user maange. Aaj ke existing tasks: ${JSON.stringify((record().tasks||[]).map(x=>x.t))}`;
let res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(c.model||'gemini-3.5-flash-lite')}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':c.key},body:JSON.stringify({systemInstruction:{parts:[{text:sys}]},contents:[{parts:[{text}]}],generationConfig:{responseMimeType:'application/json'}})});
let j=await res.json();if(!res.ok)throw Error(j.error?.message||res.status);
return JSON.parse(j.candidates[0].content.parts.map(p=>p.text||'').join('').replace(/```json|```/g,''))}
$('aiGo').onclick=async()=>{let text=$('aiIn').value.trim();if(!text)return;$('aiGo').disabled=true;$('aiOut').textContent='Soch raha hoon…';
try{if(!conf().key){let m=apply({tasks:text.split(/\n|,| aur | and |;/i).map(s=>({title:s.trim()})).filter(x=>x.title)});$('aiOut').textContent=m+'\n(Basic mode: smart plan ke liye AI settings mein key daalo.)'}else{let o=await ask(text),m=apply(o);$('aiOut').textContent=(o.reply||'')+'\n'+m}$('aiIn').value=''}
catch(e){$('aiOut').textContent='AI error: '+e.message}$('aiGo').disabled=false};
$('aiMic').onclick=()=>{let R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return alert('Is browser mein voice input nahi hai. Keyboard ka mic use karo.');let r=new R();r.lang='hi-IN';r.onresult=e=>$('aiIn').value+=($('aiIn').value?' ':'')+e.results[0][0].transcript;r.onerror=e=>$('aiOut').textContent='Mic error: '+e.error;r.start();$('aiOut').textContent='Boliye…'};
draw();
window.aiApply=apply;
})();

const $=s=>document.querySelector(s),paths={
Dashboard:'M3 3h7v8H3z M14 3h7v5h-7z M3 15h7v6H3z M14 12h7v9h-7z',
Roadmap:'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15m6-12v15',
Revision:'M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1',
Notes:'M5 3h14v13l-5 5H5z M14 21v-5h5M9 8h6M9 12h4',
Activity:'M4 20v-7m7 7V4m7 16V9',
search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
fire:'M12 2c0 6-8 8-7 14 1 8 15 7 14-2 0-2-1-4-3-6 0 3-2 4-2 4 1-4 0-7-2-10Z',
date:'M3 6h18v15H3z M7 3v5m10-5v5M3 11h18',
play:'M6 4v16l13-8Z',book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
gear:'M12 9a3 3 0 1 0 .01 0M9 4l1-2h4l1 2 3 2 2 .2 2 4-2 2v2l1 2-2 4-3-.5-2 2h-4l-2-2-3 .5-2-4 1-2v-2l-2-2 2-4 2-.2Z',
timer:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M9 2h6m-3 8v4l3 2',
reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',close:'M6 6l12 12M6 18 18 6'}
const icon=(k,s=19)=>'<svg aria-hidden="true" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>',names=Object.keys(paths).slice(0,5),modal=$('dialog'),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let db,core,key,student,ids,active,topics,stages,course
let tab=0,query='',filter='All',stage=0,notice
const activeProfileKey='learnpath:activeProfile'
const greeting=$('#greeting')
const quotes=[
  'One page today makes the next one easier.',
  'A good question is progress, too.',
  'Start with ten minutes. Let curiosity take it from there.',
  'You can start small and still aim high.',
  'Every expert once had to look this up.',
  'Give one idea your full attention today.',
  'A mistake shows you exactly what to practise next.',
  'The best pace is the one you can come back to.',
  'What feels tricky today can feel familiar tomorrow.',
  'Learn one thing well enough to teach it.'
]
let greetingTimer
function nextQuote(){
  let index=0
  try{
    index=Number(localStorage.getItem('learnpath:quote'))||0
    localStorage.setItem('learnpath:quote',(index+1)%quotes.length)
  }catch{index=Math.floor(Math.random()*quotes.length)}
  return quotes[index]||quotes[0]
}
const thought=nextQuote()
$('#loginQuote').textContent=thought
function showGreeting(){
  const hour=new Date().getHours()
  const period=hour<5||hour>=17?'evening':hour<12?'morning':'afternoon'
  greeting.className=period
  $('#salute span').textContent='Good '+period+','
  $('#thought').textContent=thought
  greeting.showModal()
  greetingTimer=setTimeout(closeGreeting,5200)
}
function closeGreeting(){
  clearTimeout(greetingTimer)
  greeting.close()
}
$('#login').onsubmit=e=>{
  e.preventDefault()
  openProfile($('#student').value)
}
function openProfile(name,restore=false){
  student=name.trim().replace(/\s+/g,' ').normalize()
  if(!student)return
  key='learnpath:profile:'+student.toLowerCase()
  try{
    core=JSON.parse(localStorage.getItem(key))
    if(restore && !core)return
    core ??= {subjects:[],current:0}
    if(!Array.isArray(core.subjects))throw new Error('Invalid profile')
  }catch{return toast('Cannot open this profile. Check browser storage.')}
  core.name=student
  if(!restore){
    if(!save())return
    try{localStorage.setItem(activeProfileKey,student)}
    catch{toast('Could not remember this profile.')}
  }
  const initials=student.split(' ').slice(0,2).map(word=>Array.from(word)[0]).join('').toUpperCase()
  document.querySelectorAll('.avatar').forEach(el=>el.textContent=initials)
  document.querySelectorAll('bdi').forEach(el=>el.textContent=student)
  if(core.subjects.length)switchCourse(core.current||1)
  else{
    document.body.className='first'
    $('#first .primary').focus()
  }
  showGreeting()
}
function profile(){
  popup('Student profile',`<h2>${esc(student)}</h2>
    <button onclick="switchProfile()">Switch profile</button>
    <button onclick="$('#file').click()">Restore backup</button>
    <input hidden type=file accept=".json" id=file onchange="restore(this.files[0])">
    <small id=error role=alert></small>`)
  const previous=localStorage.getItem('learnpath1')
  if(previous && JSON.parse(previous)?.subjects?.length){
    const button=document.createElement('button')
    button.textContent='Import previous custom subjects'
    button.onclick=()=>restore(new Blob([previous]))
    modal.append(button)
  }
}
function selectCourse(k){
active=k;core.current=k
let x=core.subjects[k-1]
course=x.name
db=x.progress
stages=x.units.map(u=>esc(u.name))
topics=x.units.flatMap((u,j)=>u.parts.map(p=>[j+1,esc(p),esc(practice(p)), 'Syllabus']))
ids=topics.map((_,i)=>i)
}

function toast(s){clearTimeout(notice);$('#toast').textContent=s;notice=setTimeout(()=>$('#toast').textContent='',2900)}
function save(){try{localStorage.setItem(key,JSON.stringify(core));return true}catch{toast('Storage full or unavailable. Export a backup before leaving.');return false}}
const day=(n=0)=>{let d=new Date();d.setDate(d.getDate()+n);return d},date=(n=0)=>day(n).toLocaleDateString('sv-SE'),count=(n=0)=>Object.values(db.done).filter(x=>x===date(n)).length,done=i=>!!db.done[i],group=s=>ids.filter(i=>topics[i][0]===s),pct=(n,m)=>+(100*n/m).toFixed(2)+'%',bar=(n,m)=>`<div class=progress><i style="display:block;width:${Math.min(100,n/m*100)}%"></i></div>`
function row(i){let [s,title,task,src]=topics[i];return `<div class=row><input aria-label="Complete ${title}" type=checkbox ${done(i)?'checked':''} onchange="tick(${i})"><button class=title onclick="detail(${i})">${title}<small>Step ${i+1} &nbsp; · &nbsp; ${stages[s-1]}${db.notes[i]?' &nbsp; · &nbsp; Note':''}</small></button><button title="Save for revision" aria-label="Save for revision" aria-pressed="${!!db.saved[i]}" class="${db.saved[i]?'saved':''}" onclick="bookmark(${i})">${icon('Revision',18)}</button></div>`}
function tick(i){if(done(i))delete db.done[i];else db.done[i]=date();save();render()}
function bookmark(i){if(db.saved[i])delete db.saved[i];else db.saved[i]=true;save();render();toast(db.saved[i]?'Saved for revision':'Removed from revision')}
function popup(label,body){modal.innerHTML=`<div class="flex between"><b class=label>${label}</b><button aria-label="Close" onclick="modal.close()">${icon('close')}</button></div>`+body;if(!modal.open)modal.showModal()}
function detail(i){let [s,title,task,src]=topics[i]
popup('Step '+(i+1)+' / '+ids.length,`<h2>${title}</h2><small>${stages[s-1]} · ${src}</small><div class=block><b>Practice task</b><p>${task}</p></div><label>My notes<textarea placeholder="Write what you learned…"></textarea></label><small>Notes save automatically on this browser.</small><div class="flex between block"><button onclick="bookmark(${i});detail(${i})">${icon('Revision')}${db.saved[i]?'Saved':'Save for revision'}</button><button class=primary onclick="modal.close();tick(${i})">${done(i)?'Mark pending':'Mark complete'}</button></div>`)
let a=$('textarea');a.value=db.notes[i]||'';a.oninput=()=>{db.notes[i]=a.value;save()}}
modal.onclose=()=>render()
function week(){return `<div class=week>${Array.from({length:7},(_,i)=>i-6).map(n=>`<div class="${n===0?'today':''} ${count(n)?'hit':''}">${day(n).toLocaleDateString('en',{weekday:'short'}).slice(0,2)}<b title="${count(n)} completed">${count(n)?'✓':day(n).getDate()}</b></div>`).join('')}</div>`}
function goal(){return `<section class=card><div class="flex between"><h2>Daily goal</h2><button class=link onclick=settings()>Edit goal</button></div><div class=block><b>${count()} of ${db.goal}</b> topics today${bar(count(),db.goal)}</div>${week()}</section>`}
function timer(){return `<section class=card><h2 class=flex>${icon('timer')} Focus timer</h2><div class="flex between block"><b class=clock></b><div class=flex><button class=primary id=start onclick="startTimer()"></button><button aria-label="Reset timer" onclick="resetTimer()">${icon('reset')}</button></div></div><small>${db.sessions[date()]||0} focus minutes today</small></section>`}
function dashboard(){
let n=ids.filter(done).length,i=ids.find(j=>!done(j)),s=topics[i]?.[0]||stages.length,all=group(s),a=all.filter(done).length,p=pct(n,ids.length)
return `<div class="intro flex between"><div><h1>Welcome, <bdi>${esc(student)}</bdi>!</h1><p>Here’s your ${esc(course)} learning overview.</p></div><div class="date flex">${icon('date')}${day().toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric',year:'numeric'})}</div></div>
<div class=grid><section class="card hero"><div class="label flex">${icon('book',17)} ${n===ids.length?'Roadmap complete':n?'Continue learning':'Start learning'}</div><h2>${stages[s-1]}</h2><p>${n===ids.length?'All '+ids.length+' steps completed':'Stage '+s+' of '+stages.length+' &nbsp; · &nbsp; '+all.length+' topics'}</p><button class=primary onclick="${n===ids.length?'go(1)':'detail('+i+')'}">${icon('play',16)} ${n===ids.length?'Review roadmap':n?'Continue topic':'Start first topic'}</button></section>
<section class="card overview"><h2>Overall progress</h2><div class=ring style="--p:${p}"><b>${p}</b><small>Completed</small></div><p class=center><strong>${n} of ${ids.length}</strong> topics completed</p></section>
<section class=card><div class="flex between"><h2>Current stage</h2><button class=link onclick="go(1)">View roadmap</button></div><div class="flex block"><span class=icon>${icon('code',23)}</span><div><strong>${stages[s-1]}</strong><small>Stage ${s} of ${stages.length}</small></div><span class=tag style="margin-left:auto">${a}/${all.length} done</span></div>${bar(a,all.length)}${all.map(row).join('')}</section>
<div class=stack>${goal()}${timer()}</div></div>`}
function go(t){tab=t;query='';filter='All';stage=0;render();scrollTo(0,0)}
function searchAll(){go(1);$('#q').focus()}
function list(){let items=ids.filter(i=>(!stage||topics[i][0]===stage)&&topics[i].join(' ').toLowerCase().includes(query.toLowerCase())&&(filter==='All'||(filter==='Completed')===done(i)))
$('#results').innerHTML=items.length?stages.map((s,j)=>{let g=items.filter(i=>topics[i][0]===j+1),a=group(j+1);return g.length?`<details class=card data-id="${j}" ${stage||query||filter!=='All'||opened.has(j)?'open':''}><summary>${j+1}. ${s}<small>${a.filter(done).length} / ${a.length} complete</small></summary>${g.map(row).join('')}</details>`:''}).join(''):'<p class=empty>No matching topics. Try another search or filter.</p>'
document.querySelectorAll('details').forEach(e=>e.ontoggle=()=>{if(!stage&&!query&&filter==='All')e.open?opened.add(+e.dataset.id):opened.delete(+e.dataset.id)})}
let opened=new Set([0])
function render(){
if(!db)return
document.body.className='studying'
let k=count()?0:1,st=0;while(count(-k++))st++
$('#page').textContent=names[tab];$('.search').innerHTML=icon('search')+'<span>Search topics...</span><kbd>/</kbd>';$('#streak').innerHTML=icon('fire')+st+' day streak'
$('nav').innerHTML=names.map((s,i)=>`<button class="${tab===i?'active':''}" onclick="go(${i})">${icon(s)}${s}</button>`).join('')
$('footer button').innerHTML=icon('gear')+'Settings'
let html=`<div class="flex between intro"><h1>${['','Learning roadmap','Revision list','My notes','Study activity'][tab]}</h1><button onclick=settings()>${icon('gear')} Settings</button></div>`
if(!tab)html=dashboard()
if(tab===1)html+=`<input id=q type=search placeholder="Search all ${ids.length} topics and tasks" oninput="query=this.value;list()"><div class="flex wrap"><select aria-label="Stage" onchange="stage=+this.value;list()"><option value=0>All stages</option>${stages.map((s,i)=>`<option value="${i+1}" ${stage===i+1?'selected':''}>${s}</option>`).join('')}</select><select aria-label="Status" onchange="filter=this.value;list()">${['All','Pending','Completed'].map(s=>`<option ${filter===s?'selected':''}>${s}</option>`).join('')}</select></div><div class="stack block" id=results></div>`
if(tab===2||tab===3){let x=ids.filter(i=>tab===2?db.saved[i]:db.notes[i]?.trim());html+='<section class=card>'+(x.length?x.map(i=>row(i)+(tab===3?'<p class=note>'+esc(db.notes[i])+'</p>':'')).join(''):`<div class=empty>${tab===2?'Use the bookmark beside a topic to save it here.':'Open a topic and add a note to see it here.'}<button style="margin:18px auto" class=primary onclick="go(1)">Browse topics</button></div>`)+'</section>'}
if(tab===4)html+=`<div class=grid><section class=card><h2>Last 7 days</h2>${Array.from({length:7},(_,i)=>-i).map(i=>`<div class="flex between block"><b>${day(i).toLocaleDateString('en',{weekday:'short',day:'numeric',month:'short'})}</b><span>${count(i)} topics · ${db.sessions[date(i)]||0} min</span></div>${bar(count(i),db.goal)}`).join('')}</section><div class=stack>${goal()}${timer()}</div></div>`
$('#view').innerHTML=subjectBar()+html;if(tab===1){$('#q').value=query;list()}clock()}
function settings(){popup('Study preferences',`<h2>Settings</h2><form><label>Daily topic goal<input name=g type=number min=1 max=253 required value=${db.goal}></label><label>Focus session in minutes<input name=m type=number min=1 max=120 required value=${db.minutes}></label><button class=primary>Save settings</button></form><h3 class=block>Backup & restore</h3><p>All subjects, progress and notes stay in this browser. Export a backup before changing devices or clearing browser data.</p><div class="flex block"><button onclick="backup()">Export backup</button><button onclick="$('#file').click()">Restore backup</button><input hidden type=file accept=".json" id=file onchange="restore(this.files[0])"></div><small id=error></small>`);$('dialog form').onsubmit=e=>{e.preventDefault();let f=e.target;db.goal=+f.g.value;if(db.minutes!==+f.m.value){db.minutes=+f.m.value;resetTimer()}save();modal.close()}}
function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(core)],{type:'application/json'}));a.download='Learnpath-'+date()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
let left=0,end=0
function resetTimer(){left=db.minutes*60;end=0;clock()}
function startTimer(){end=end?0:Date.now()+left*1000;clock()}
function clock(){if(end){left=Math.ceil((end-Date.now())/1000);if(left<=0){db.sessions[date()]=(db.sessions[date()]||0)+db.minutes;save();resetTimer();render();toast('Focus session complete');return}}
let time=[Math.floor(left/60),left%60].map(x=>String(x).padStart(2,'0')).join(':');document.title=(end?time+' · ':'')+'Learnpath | '+course;if($('.clock')){$('.clock').textContent=time;$('#start').textContent=end?'Pause':left===db.minutes*60?'Start':'Resume'}}
document.onkeydown=e=>{if(db&&!greeting.open&&e.key==='/'&&!modal.open&&!/INPUT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();searchAll()}}
setInterval(()=>{if(end)clock()},500)

function switchProfile(){
  try{localStorage.removeItem(activeProfileKey)}
  catch{return toast('Cannot switch profiles. Check browser storage.')}
  location.reload()
}

try{
  const remembered=localStorage.getItem(activeProfileKey)
  if(remembered)openProfile(remembered,true)
}catch{toast('Could not reopen your profile. Enter your name to continue.')}

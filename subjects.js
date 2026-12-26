function subjectBar(){
let all=core.subjects
let total=0,completed=0
let opts=all.map((x,i)=>{
let n=x.units.reduce((a,u)=>a+u.parts.length,0),c=Object.keys(x.progress.done).length
total+=n;completed+=c
if(tab===0)return `<div class="tile-wrap"><button class="subject-tile" aria-pressed="${active===i+1}" title="${esc(x.name)}" onclick="if(active!==${i+1})switchCourse(${i+1})">
  <span class="tile-name">${icon(c===n?'Revision':'book',17)}<strong>${esc(x.name)}</strong></span>
  <span class="tile-stats"><span>${c}/${n} topics</span><b>${pct(c,n)}</b></span>
  ${bar(c,n)}
</button><button class="tile-remove" aria-label="Remove ${esc(x.name)}" title="Remove subject" onclick="removeSubject(${i+1})">${icon("close",15)}</button></div>`
return `<option value="${i+1}" ${active===i+1?'selected':''}>${esc(x.name)} · ${pct(c,n)}</option>`
}).join('')
if(tab===0)return `<section class="subject-shelf" aria-label="My subjects">
  <div class="flex courses"><h2>My subjects</h2><button class="primary add" onclick="newCourse()">＋ Add subject</button>
  ${all.length>1?`<small>All subjects · <b>${completed}/${total} topics · ${pct(completed,total)}</b></small>`:''}</div>
  <div class="subject-grid">${opts}</div>
</section>`
return `<div class="flex courses"><select aria-label="Switch subject" onchange="switchCourse(+this.value)">${opts}</select><button class="primary add" onclick="newCourse()">＋ Add subject</button>${all.length>1?`<small>All subjects &nbsp; <b>${completed}/${total} topics · ${pct(completed,total)}</b></small>`:''}</div>`
}
function removeSubject(k){
  const subject=core.subjects[k-1]
  if(!subject)return
  if(!confirm('Remove "'+subject.name+'"? This permanently deletes its syllabus, progress, notes and focus history.'))return
  const previous=core
  const subjects=core.subjects.filter((_,i)=>i!==k-1)
  core={...core,subjects,current:k<active?active-1:Math.min(active,subjects.length)}
  if(!save()){
    core=previous
    return
  }
  if(!subjects.length){
    end=0;db=null;active=0
    $('#view').replaceChildren()
    document.title='Learnpath | Study planner'
    document.body.className='first'
    $('#first .primary').focus()
    return
  }
  if(k===active)switchCourse(core.current)
  else{active=core.current;render()}
  toast('Subject removed')
}
function switchCourse(k){selectCourse(k);save();resetTimer();opened=new Set([Math.max(0,(topics[ids.find(i=>!done(i))]?.[0]||1)-1)]);go(0)}
function practice(p){
if(p.endsWith('worked example'))return 'Ek solved example dekho. Phir bina dekhe uske steps dobara likho.'
if(p.endsWith('self-test'))return 'Bina notes dekhe 3 questions solve karo. Galtiyon ko notes mein likho.'
return p+' ko apne words mein samjhao. Ek example likho aur 2 practice questions khud solve karo.'
}
const breakdown={
'algebra':'Variables and expressions|Simplification|Linear equations|Factorisation|Quadratic equations',
'calculus':'Functions and graphs|Limits|Continuity|Derivatives|Applications of derivatives|Indefinite integrals|Definite integrals',
'matrices':'Types and dimensions|Addition and scalar multiplication|Matrix multiplication|Transpose|Inverse and rank',
'determinants':'Minors and cofactors|Expansion|Properties|Solving linear systems',
'integration':'Antiderivatives|Standard integrals|Substitution|Integration by parts|Partial fractions|Definite integrals',
'differentiation':'First principles|Power rule|Product and quotient rules|Chain rule|Implicit differentiation',
'trigonometry':'Degrees and radians|Trigonometric ratios|Standard angles|Identities|Graphs and equations',
'probability':'Sample space and events|Addition rule|Conditional probability|Independent events|Bayes theorem',
'statistics':'Data and frequency tables|Mean, median and mode|Variance and standard deviation|Correlation',
'linear algebra':'Vectors|Matrix operations|Linear systems|Basis and dimension|Eigenvalues and eigenvectors',
'geometry':'Points and angles|Triangles|Circles|Area and perimeter|Volume',
'limits':'Left and right limits|Direct substitution|Factorisation|Rationalisation|Standard limits',
'kinematics':'Displacement and velocity|Acceleration|Motion graphs|Equations of motion|Projectile motion',
'mechanics':'Motion|Newton’s laws|Work and energy|Momentum|Rotation',
'thermodynamics':'Systems and state variables|Heat and work|First law|Second law|Entropy'
}
function parseSyllabus(s,expand){
let groups=[],unit=null
const clean=t=>t.trim().replace(/^(?:[-*•▪]+|\(?\d+(?:\.\d+)*[.)])\s*/,'').trim()
function add(t){t=clean(t);if(!t)return;if(!unit){unit={name:'',parts:[]};groups.push(unit)}unit.parts.push(t)}
let lines=s.replace(/\r/g,'').replace(/\s+(?=(?:unit|chapter|module|section)\s*(?:\d+|[ivx]+)\b)/gi,'\n').split('\n')
for(let raw of lines){
let t=clean(raw);if(!t)continue
let m=t.match(/^((?:unit|chapter|module|section)\s*[-–]?\s*(?:\d+|[ivx]+)\b)\s*[:.\-–—]*\s*(.*)/i)
if(m)t=m[2]
let colon=t.search(/[:：]/)
if(m||colon>0&&colon<85){
let h=colon>0?t.slice(0,colon).trim():''
unit={name:[m?.[1],h].filter(Boolean).join(' · '),parts:[]};groups.push(unit)
if(colon>0)t=t.slice(colon+1)
if(!t)continue
}
let buffer='',depth=0
for(let i=0;i<t.length;i++){
let c=t[i]
if('([{'.includes(c))depth++
if(')]}'.includes(c))depth=Math.max(0,depth-1)
if(!depth&&(';,•▪|।'.includes(c)||c==='.'&&/\s/.test(t[i+1]||''))){add(buffer);buffer=''}else buffer+=c
}
add(buffer)
}
let result=[]
for(let g of groups){
if(!g.parts.length&&g.name.includes(' · '))g.parts.push(g.name.split(' · ').at(-1))
if(!g.parts.length)continue
let parts=[]
for(let p of g.parts){
let sub=expand&&Object.hasOwn(breakdown,p.toLowerCase())&&breakdown[p.toLowerCase()]
if(sub)parts.push(...sub.split('|').map(x=>p+' — '+x))
else if(expand&&g.parts.length===1)parts.push(p+' — key concepts',p+' — worked example',p+' — self-test')
else parts.push(p)
}
let size=Math.ceil(parts.length/Math.ceil(parts.length/8));for(let j=0;j<parts.length;j+=size)result.push({name:(g.name||'Study block '+(result.length+1))+(parts.length>8?' / Part '+(j/size+1):''),parts:parts.slice(j,j+size)})
}
return result
}
let draft
function newCourse(){draft={name:'',text:'',expand:true};entry()}
function entry(){
popup('New subject',`<h2>Add subject</h2><form id=subjectForm><label>Subject name<input required maxlength=70 placeholder="e.g. Maths" id=subname></label><label>Paste your syllabus<textarea required maxlength=40000 id=syll placeholder="Unit 1: Matrices, Determinants&#10;Unit 2: Limits, Differentiation, Integration"></textarea></label><small>Separate topics with commas or new lines. Use Unit or Chapter headings to group them.</small><label class="flex block"><input type=checkbox id=expand>Break down common chapters and add practice steps for single topics</label><p class=warning role=alert></p><button class=primary>Preview study plan</button></form>`)
$('#subname').value=draft.name;$('#syll').value=draft.text;$('#expand').checked=draft.expand
$('#subjectForm').onsubmit=e=>{
e.preventDefault();draft={name:$('#subname').value.trim(),text:$('#syll').value.trim(),expand:$('#expand').checked}
let warn=s=>$('.warning').textContent=s
if(!draft.name)return warn('Enter a subject name.')
if(core.subjects.map(x=>x.name).some(x=>x.toLowerCase()===draft.name.toLowerCase()))return warn('This subject already exists. Choose a different name.')
let units=parseSyllabus(draft.text,draft.expand)
if(!units.length)return warn('Add at least one topic under your heading.')
previewPlan(units)}
modal.scrollTop=0
}
function previewPlan(units){
popup('Review your plan',`<h2>${esc(draft.name)}</h2><p>One topic per line. Edit, add or remove lines before saving.</p><div id=blocks></div><button class=link onclick="addBlock()">＋ Add stage</button><div class=sticky><strong id=totals></strong><p class=warning role=alert></p><div class="flex between"><button onclick="entry()">Back</button><button class=primary onclick="createCourse()">Create subject</button></div></div>`)
units.forEach(u=>addBlock(u,false));updateTotals();modal.scrollTop=0
}
function addBlock(u={name:'',parts:[]},focus=true){
let el=document.createElement('div');el.className='unit'
el.innerHTML='<div class=flex><input aria-label="Stage title" placeholder="Stage title"><button aria-label="Remove stage" onclick="this.closest(\'.unit\').remove();updateTotals()">Remove</button></div><textarea aria-label="Topics, one per line" placeholder="One topic per line"></textarea>'
$('#blocks').append(el);let a=el.querySelector('input');a.value=u.name;el.querySelector('textarea').value=u.parts.join('\n');el.oninput=updateTotals;if(focus){a.focus();updateTotals()}
}
function plan(){return Array.from(document.querySelectorAll('.unit'),(el,i)=>({name:el.querySelector('input').value.trim()||'Study block '+(i+1),parts:el.querySelector('textarea').value.split('\n').map(t=>t.trim()).filter(Boolean)})).filter(u=>u.parts.length)}
function updateTotals(){let a=plan();$('#totals').textContent=a.length+' stages · '+a.reduce((n,u)=>n+u.parts.length,0)+' topics'}
function createCourse(){
let units=plan();if(!units.length){$('.warning').textContent='Enter at least one topic.';return}
core.subjects.push({name:draft.name,units,progress:{done:{},saved:{},notes:{},sessions:{},goal:3,minutes:25}})
if(!save()){core.subjects.pop();$('.warning').textContent='Could not save. Check browser storage.';return}
modal.close();switchCourse(core.subjects.length);toast('Subject added')
}
async function restore(file){
try{
let x=JSON.parse(await file.text())
function check(p,n){
if(!Number.isInteger(p.goal)||p.goal<1||p.goal>253||!Number.isInteger(p.minutes)||p.minutes<1||p.minutes>120)throw 0
for(let k of ['done','saved','notes','sessions']){
if(Object.prototype.toString.call(p[k])!=='[object Object]')throw 0
for(let [i,v] of Object.entries(p[k]))if(k==='sessions'?!/^\d{4}-\d\d-\d\d$/.test(i)||!Number.isInteger(v):!/^\d+$/.test(i)||+i>=n||(k==='saved'?v!==true:typeof v!=='string'))throw 0
}}
if(!x.subjects?.length)throw 0
if(!Array.isArray(x.subjects)||!Number.isInteger(x.current)||x.current<0||x.current>x.subjects.length)throw 0
for(let s of x.subjects){
if(typeof s.name!=='string'||!Array.isArray(s.units)||!s.units.length)throw 0
let n=0;for(let u of s.units){if(typeof u.name!=='string'||!Array.isArray(u.parts)||!u.parts.length||u.parts.some(t=>typeof t!=='string'))throw 0;n+=u.parts.length}check(s.progress,n)}
if(confirm('Replace saved study data with this backup?')){localStorage.setItem(key,JSON.stringify({name:student,subjects:x.subjects,current:x.current||1}));location.reload()}
}catch{$('#error').textContent='Choose a valid Learnpath backup and check available storage.'}}

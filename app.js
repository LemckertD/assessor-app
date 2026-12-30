
'use strict';
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const APP_VERSION='0.2.39',STORAGE='assessor-profchecks-v1';
const SYSTEMS=['t23','t24','agnis','hw'];
const EXAM_TYPES=['Profcheck','Eindtoets','Recurrency'];
const examKind=c=>EXAM_TYPES.includes(c?.examType)?c.examType:'Profcheck';
const MIN_MARSH_DOCKINGS=2,MAX_MARSH_DOCKINGS=100;
const dockingLabel=i=>'Docking '+(Number(i)+1)+(Number(i)>=MIN_MARSH_DOCKINGS?' (optioneel)':'');
const GENERAL=[
'Luistert pro-actief uit en stelt hierin prioriteiten (OPS1/2, Baan, DTRS, VHF).',
'Stelt zich professioneel en klantgericht op.',
'Heeft een pro-actieve houding. Denkt mee en anticipeert.',
'Weet zich snel, efficiënt en veilig te verplaatsen in de manoeuvring area.',
'Is op de hoogte van werkzaamheden met operationele consequenties.'
];
const DOCK_CRITERIA=[
'Maakt de VOP vrij van FOD, GSE en personen.',
'Controleert of de passagiersbrug in de parkeerpositie staat en vergrendelt deze.',
'Gebruikt rustmomenten tijdens het zwaaien.',
'Past de marshallingsigns toe volgens EASA-SERA.',
'Houdt indien nodig rekening met de positie ten opzichte van de vlieger.',
'Geeft op het juiste moment chocks-on volgens EASA-SERA.',
'Houdt tijdens het voorrijden het vliegtuig en de omgeving in de gaten en zorgt dat de afstand tussen het Follow-me voertuig en het vliegtuig niet te groot wordt.',
'Denkt om de eigen veiligheid (positioneren voertuig).',
'Houdt voor en tijdens de docking de veiligheid op de VOP in de gaten. Blijft niet gefocust op het nosewheel maar let ook op de rest van de VOP, en laat dit duidelijk zien.'
];
const VDGS_CRITERIA=[
['Voorbereiding docking',[
'Weet om welk vliegtuigtype en maatschappij het gaat.','Weet op welke stopstreep het vliegtuig moet komen te staan.','Controleert de werking van de noodstop (incl. display).','Is zich ervan bewust dat de VDGS-bediener tijdens het inrijden van het vliegtuig bij het VDGS systeem moet blijven staan totdat de blokken zijn gelegd.','Maakt de VOP vrij van FOD, obstakels, afhandelingsmaterieel en personen.','Controleert of de aviobrug in de parkeerpositie staat en weet dat als de groene parkeerlamp niet brandt het vliegtuig niet gedocked mag worden. Herkent de parkeerstand aan de groene lamp(en) en weet hoe te handelen als de brug niet in parkeerstand staat.','Weet, indien van toepassing, de zwarte draaiknop om te draaien voor het vergrendelen van de aviobrug. Begrijpt waarom de rode lamp gaat branden.','Houdt voor en tijdens het parkeerproces de veiligheid op de VOP in de gaten en weet hoe te handelen als de veiligheid in het geding komt.']],
['Activeren VDGS',[
'Weet hoe een keuze gemaakt moet worden voor het vliegtuigtype en kan getoonde CDM informatie interpreteren.','Controleert of het juiste vliegtuigtype op de display verschijnt en kan de code hiervan interpreteren.','AGNIS PAPA – Weet hoe het systeem aangezet moet worden en op welk moment.','AGNIS PAPA – Controleert of de lampen op de display werken (incl. noodstop).']],
['Controle inrijden vliegtuig',[
'Houdt de hand bij de rode noodstopknop en geeft tijdens het gehele parkeerproces prioriteit aan het vliegtuig.','Kan uitleggen wat de piloot ziet op de display als het vliegtuig recht over de inrijlijn oprijdt.','Kan uitleggen wat de piloot ziet op de display als het vliegtuig teveel aan de linkerkant van de inrijlijn de VOP oprijdt.','Kan uitleggen wat de piloot ziet op de display als het vliegtuig teveel aan de rechterkant van de inrijlijn de VOP oprijdt.','Kan uitleggen wat de piloot ziet op de display op het moment dat het vliegtuig de VOP bij de juiste stopindicatie stopt en weet welke marges er zijn.','AGNIS PAPA – Kan aantonen wat de piloot ziet op de AGNIS display als het vliegtuig recht over de inrijlijn oprijdt.','AGNIS PAPA – Kan aantonen wat de piloot ziet op de AGNIS display als het vliegtuig teveel aan de linkerkant / rechterkant van de inrijlijn de VOP oprijdt.','AGNIS PAPA – Kan aantonen wat de piloot ziet op de PAPA display op het moment dat het vliegtuig op de VOP bij de juiste stopindicatie stopt.']],
['Chocks-on teken',['Controleert of alle wielblokken gelegd zijn en drukt op het juiste moment de chocks-on knop in.','AGNIS PAPA – Geeft het chocks-on teken met de handen volgens SERA-EASA.']],
['Ontgrendeling aviobrug / einde parkeerproces',['Weet wanneer de zwarte draaiknop omgedraaid kan worden voor het ontgrendelen van de aviobrug. Begrijpt waarom de rode lamp uitgaat.']],
['Storingen',['Weet hoe te handelen bij (ver)storingen: ERR# / TOO FAR / onjuiste aircraft-type / rood kruis op VDGS-kast.']]
];
const SCORE=['Niet beoordeeld','Onvoldoende','Voldoende','Goed'];
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const MAX_DOCK_PHOTO_LENGTH=100000;
const validDockPhoto=v=>v===undefined||v===''||(typeof v==='string'&&v.length<=MAX_DOCK_PHOTO_LENGTH&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v));
const blankMove=()=>({gate:'',stop:'',type:'',registration:'',airline:'',feedback:'',score:0,system:'',databaseVersion:0});
const blankCase=(examType='Profcheck')=>({id:uid(),examType,candidate:'',company:'',date:today(),assessor1:db.settings.assessor||'',assessor2:'',general:[0,0,0,0,0],feedback:'',marsh:[null,null],vdgs:{t23:null,t24:null,agnis:null,hw:null},initials:['','',''],signatures:[null,null,null],draft:null,finalizedAt:'',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const string=(x,max=2000)=>typeof x==='string'&&x.length<=max;
const mark=x=>Number.isInteger(x)&&x>=0&&x<=3;
const dateOK=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
function validMove(x,saved=false,system=''){
 return obj(x)&&['gate','stop','type','registration','airline','feedback','system'].every(k=>string(x[k],k==='feedback'?5000:200))&&validDockPhoto(x.photo)&&mark(x.score)&&Number.isSafeInteger(x.databaseVersion)&&x.databaseVersion>=0&&(!saved||(vdgsValidGate(x.gate)&&x.stop.trim()&&x.type.trim()&&x.score>0&&(!system||x.system===system)));
}

const SIGN_ROLES=['Kandidaat','Assessor 1','Assessor 2'],SIGN_W=1000,SIGN_H=360,SIGN_LIMIT=3000;
function validSignature(s){
 if(s===null)return true;
 return Array.isArray(s)&&s.length>0&&s.length<=SIGN_LIMIT&&s.every(st=>Array.isArray(st)&&st.length>0&&st.length<=SIGN_LIMIT&&st.every(p=>Array.isArray(p)&&p.length===2&&Number.isInteger(p[0])&&Number.isInteger(p[1])&&p[0]>=0&&p[0]<=SIGN_W&&p[1]>=0&&p[1]<=SIGN_H))&&s.reduce((n,st)=>n+st.length,0)<=SIGN_LIMIT;
}
const signatureAt=(c,i)=>c.signatures?.[i]||null;
function signaturePreview(s){
 if(!s||!validSignature(s))return '';
 const pts=s.flat(),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x=Math.min(...xs)-12,y=Math.min(...ys)-12,w=Math.max(...xs)-x+12,h=Math.max(...ys)-y+12;
 return '<svg class="signature-preview" role="img" aria-label="Handgeschreven paraaf" viewBox="'+[x,y,w,h].join(' ')+'" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#142342" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">'+s.map(st=>st.length===1?'<circle cx="'+st[0][0]+'" cy="'+st[0][1]+'" r="3.5" fill="#142342" stroke="none"/>':'<polyline points="'+st.map(p=>p.join(',')).join(' ')+'"/>').join('')+'</g></svg>';
}
function signatureCards(c,locked){
 return '<div class="signature-cards">'+SIGN_ROLES.map((role,i)=>{
  const s=signatureAt(c,i),legacy=c.initials[i];
  return '<div class="signature-card"><strong>'+role+'</strong><div class="signature-paper">'+(s?signaturePreview(s):legacy?'<span class="signature-legacy">'+esc(legacy)+'</span>':'<span class="signature-empty">Nog niet getekend</span>')+'</div>'+(locked?'':'<div class="signature-actions"><button type="button" data-signature="'+i+'">'+(s?'Paraaf wijzigen':'Paraaf zetten')+'</button>'+(s||legacy?'<button type="button" data-clear-signature="'+i+'">Wissen</button>':'')+'</div>')+'</div>';
 }).join('')+'</div>';
}
function signaturePrint(c){
 return '<div class="signature-print"><b>Parafen</b><div class="signature-print-grid">'+SIGN_ROLES.map((role,i)=>'<div><strong>'+role+'</strong><div class="signature-paper">'+(signatureAt(c,i)?signaturePreview(signatureAt(c,i)):esc(c.initials[i])||'—')+'</div></div>').join('')+'</div></div>';
}
function storeSignature(c,i,s){
 if(current()!==c||c.finalizedAt||(s!==null&&!signaturesReady(c))||!validSignature(s))return false;
 const old=c.signatures,initial=c.initials[i],updated=c.updatedAt;
 c.signatures=old?[...old]:[null,null,null];c.signatures[i]=s;c.initials[i]='';
 if(save(c))return true;
 c.updatedAt=updated;c.initials[i]=initial;if(old===undefined)delete c.signatures;else c.signatures=old;return false;
}
function openSignature(c,i){
 if(!c||c.finalizedAt||!signaturesReady(c)||!Number.isInteger(i)||i<0||i>2)return;
 $('#signatureDialog')?.remove();
 const dialog=document.createElement('dialog');dialog.id='signatureDialog';dialog.setAttribute('aria-labelledby','signatureTitle');
 dialog.innerHTML='<h2 id="signatureTitle">Paraaf – '+SIGN_ROLES[i]+'</h2><p class="muted">Teken met je vinger, stylus of muis.</p><canvas id="signaturePad" width="1000" height="360" aria-label="Teken hier je paraaf"></canvas><div class="signature-actions"><button type="button" id="signatureUndo">Ongedaan maken</button><button type="button" id="signatureReset">Opnieuw</button></div><p id="signatureStatus" role="status" class="muted"></p><div class="signature-actions"><button type="button" id="signatureCancel">Annuleren</button><button type="button" class="primary" id="signatureSave">Paraaf opslaan</button></div>';
 document.body.append(dialog);const canvas=dialog.querySelector('canvas'),ctx=canvas.getContext('2d'),status=dialog.querySelector('#signatureStatus'),saveBtn=dialog.querySelector('#signatureSave'),undoBtn=dialog.querySelector('#signatureUndo'),resetBtn=dialog.querySelector('#signatureReset');
 if(!ctx){dialog.remove();alert('Het tekenveld is niet beschikbaar op dit toestel.');return}
 let strokes=JSON.parse(JSON.stringify(signatureAt(c,i)||[])),pointer=null,count=strokes.reduce((n,st)=>n+st.length,0);
 function paint(){
  ctx.clearRect(0,0,SIGN_W,SIGN_H);ctx.strokeStyle=ctx.fillStyle='#142342';ctx.lineWidth=7;ctx.lineCap=ctx.lineJoin='round';
  for(const st of strokes){ctx.beginPath();if(st.length===1){ctx.arc(st[0][0],st[0][1],3.5,0,Math.PI*2);ctx.fill()}else{ctx.moveTo(...st[0]);for(const p of st.slice(1))ctx.lineTo(...p);ctx.stroke()}}
  saveBtn.disabled=undoBtn.disabled=resetBtn.disabled=!strokes.length||pointer!==null;
 }
 function point(e){const r=canvas.getBoundingClientRect();return [Math.round(Math.max(0,Math.min(SIGN_W,(e.clientX-r.left)*SIGN_W/r.width))),Math.round(Math.max(0,Math.min(SIGN_H,(e.clientY-r.top)*SIGN_H/r.height)))];}
 function add(e){if(count>=SIGN_LIMIT){status.textContent='Tekenlimiet bereikt. Kies opnieuw of sla de paraaf op.';return}const st=strokes.at(-1),p=point(e),last=st.at(-1);if(last&&Math.hypot(p[0]-last[0],p[1]-last[1])<2)return;st.push(p);count++;}
 canvas.addEventListener('pointerdown',e=>{if(pointer!==null||e.button!==0||count>=SIGN_LIMIT)return;e.preventDefault();pointer=e.pointerId;strokes.push([]);canvas.setPointerCapture(e.pointerId);add(e);paint()});
 canvas.addEventListener('pointermove',e=>{if(e.pointerId!==pointer)return;e.preventDefault();for(const p of e.getCoalescedEvents?.()||[e])add(p);add(e);paint()});
 function end(e,append){if(e.pointerId!==pointer)return;if(append)add(e);pointer=null;paint()}
 canvas.addEventListener('pointerup',e=>end(e,true));canvas.addEventListener('pointercancel',e=>end(e,false));canvas.addEventListener('lostpointercapture',e=>end(e,false));
 undoBtn.onclick=()=>{if(pointer!==null)return;count-=strokes.pop()?.length||0;status.textContent='';paint()};
 resetBtn.onclick=()=>{if(pointer!==null)return;strokes=[];count=0;status.textContent='';paint()};
 dialog.querySelector('#signatureCancel').onclick=()=>dialog.close();
 saveBtn.onclick=()=>{if(pointer!==null||!strokes.length)return;if(!storeSignature(c,i,strokes)){status.textContent=storageError||'Paraaf niet opgeslagen.';return}dialog.close();render()};
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.showModal();paint();
}

function validDraft(c,d){
 return obj(d)&&['marsh','vdgs'].includes(d.kind)&&((d.kind==='marsh'&&Number.isInteger(d.slot)&&d.slot>=0&&d.slot<=c.marsh.length&&d.slot<MAX_MARSH_DOCKINGS)||(d.kind==='vdgs'&&['',...SYSTEMS].includes(d.slot)))&&validMove(d.move);
}
function validCase(c){
 const keys=['id','candidate','company','date','assessor1','assessor2','feedback','finalizedAt','createdAt','updatedAt'];
 return obj(c)&&(c.examType===undefined||EXAM_TYPES.includes(c.examType))&&keys.every(k=>string(c[k],k==='feedback'?5000:200))&&c.id&&(c.date===''||dateOK(c.date))&&Array.isArray(c.general)&&c.general.length===5&&c.general.every(mark)&&Array.isArray(c.marsh)&&c.marsh.length>=MIN_MARSH_DOCKINGS&&c.marsh.length<=MAX_MARSH_DOCKINGS&&c.marsh.every((x,i)=>(i<MIN_MARSH_DOCKINGS&&x===null)||validMove(x,true))&&obj(c.vdgs)&&SYSTEMS.every(k=>c.vdgs[k]===null||validMove(c.vdgs[k],true,k))&&Array.isArray(c.initials)&&c.initials.length===3&&c.initials.every(x=>string(x,80))&&(c.signatures===undefined||(Array.isArray(c.signatures)&&c.signatures.length===3&&c.signatures.every(validSignature)))&&(c.draft===null||validDraft(c,c.draft))&&(c.parkedDraft===undefined||c.parkedDraft===null||(validDraft(c,c.parkedDraft)&&c.draft&&c.draft.kind!==c.parkedDraft.kind))&&(!c.finalizedAt||(scores(c).complete&&!c.draft&&metadataOK(c)));
}
function validateDB(x){
 if(!obj(x)||x.appId!=='assessor-app'||x.schemaVersion!==1||!Array.isArray(x.cases)||x.cases.length>5000||!x.cases.every(validCase)||new Set(x.cases.map(c=>c.id)).size!==x.cases.length||!obj(x.settings)||!string(x.settings.assessor,200)||!obj(x.vdgsOverrides)||Object.keys(cleanVDGSMap(x.vdgsOverrides)).length!==Object.keys(x.vdgsOverrides).length)throw Error('Ongeldige Assessor App-back-up.');
 return {appId:'assessor-app',schemaVersion:1,cases:x.cases.map(c=>c.examType===undefined?{...c,examType:'Profcheck'}:c),settings:{assessor:x.settings.assessor},vdgsOverrides:cleanVDGSMap(x.vdgsOverrides)};
}
let storageBlocked=false,storageError='';
function loadDB(){
 const empty={appId:'assessor-app',schemaVersion:1,cases:[],settings:{assessor:''},vdgsOverrides:{}};
 try{const raw=localStorage.getItem(STORAGE);if(raw)return validateDB(JSON.parse(raw));
 // Only reference overrides may migrate from the previous technical prototype.
 const prev=JSON.parse(localStorage.getItem('assessor-data-v1')||'null');empty.vdgsOverrides=cleanVDGSMap(prev?.vdgsOverrides);
 }catch(e){storageBlocked=true;storageError='Lokale opslag kan niet worden gelezen. Exporteer of controleer de bestaande gegevens voordat je verdergaat.'}
 return empty;
}
let db=loadDB(),page='Home',activeId='',moduleView='overview',filter='',resultFilter='all',notice='',lookupTimer=null;
function persist(){
 if(storageBlocked)return false;
 try{localStorage.setItem(STORAGE,JSON.stringify(db));storageError='';return true}catch(e){storageError='Opslaan mislukt. Houd de app open en maak een JSON-back-up.';return false}
}
function save(c){if(c)c.updatedAt=new Date().toISOString();const ok=persist();const el=$('#saveStatus');if(el)el.textContent=ok?'Lokaal opgeslagen':storageError;const err=$('#storageError');if(err){err.hidden=!storageError;err.textContent=storageError}if(c)syncSignatureVisibility(c);return ok}
function current(){return db.cases.find(c=>c.id===activeId)}
function metadataOK(c){return !!(c.candidate.trim()&&dateOK(c.date)&&c.assessor1.trim()&&c.assessor2.trim())}
function signaturesReady(c){return !!(c&&metadataOK(c)&&scores(c).complete&&!c.draft&&!c.parkedDraft)}
function syncSignatureVisibility(c){const section=$('#examSignatures');if(section&&current()===c){section.hidden=!signaturesReady(c);const hint=$('#signatureHint');if(hint)hint.hidden=!section.hidden}}
function scores(c){
 const m=[...c.general,...c.marsh.slice(0,MIN_MARSH_DOCKINGS).map(x=>x?.score||0)],v=SYSTEMS.map(k=>c.vdgs[k]?.score||0);
 const calc=(a,threshold)=>{const count=a.filter(x=>x>0).length,total=a.reduce((n,x)=>n+x,0),complete=count===a.length;return {count,total,max:a.length*3,needed:a.length,complete,pass:complete&&total>=threshold}};
 const marsh=calc(m,13),vdgs=calc(v,7);return {marsh,vdgs,complete:marsh.complete&&vdgs.complete,pass:marsh.pass&&vdgs.pass}
}
// One unfinished docking per type; the second draft is optional for older backups.
function draftFor(c,kind){return c.draft?.kind===kind?c.draft:c.parkedDraft?.kind===kind?c.parkedDraft:null}
function selectDraft(c,kind){
 if(c.parkedDraft?.kind===kind){[c.draft,c.parkedDraft]=[c.parkedDraft,c.draft]}
 return c.draft?.kind===kind?c.draft:null;
}
function clearActiveDraft(c){c.draft=c.parkedDraft||null;delete c.parkedDraft}
function examTabs(c){
 const active=moduleView==='editor'?c.draft?.kind:moduleView;
 const g=c.general.filter(n=>n>0).length,m=c.marsh.slice(0,MIN_MARSH_DOCKINGS).filter(x=>x?.score>0).length,v=SYSTEMS.filter(k=>c.vdgs[k]?.score>0).length;
 const extra=c.marsh.slice(MIN_MARSH_DOCKINGS).filter(x=>x?.score>0).length;
 const tabs=[['general','Algemeen',g,c.general.length],['marsh','Marshalling',m,MIN_MARSH_DOCKINGS],['vdgs','VDGS',v,SYSTEMS.length]];
 const selected=tabs.find(([kind])=>kind===active);
 const progress=selected?'<div class="exam-progress"><div class="exam-progress-heading"><span>'+selected[1]+'</span><strong>'+selected[2]+' van '+selected[3]+' beoordeeld</strong></div><div class="exam-progress-track" role="progressbar" aria-label="'+selected[1]+' beoordeeld" aria-valuemin="0" aria-valuemax="'+selected[3]+'" aria-valuenow="'+selected[2]+'"><i style="width:'+100*selected[2]/selected[3]+'%"></i></div></div>':'';
 return '<div class="exam-tabs" role="group" aria-label="Examenonderdelen">'+tabs.map(([kind,label,n,total])=>{
 const draft=kind!=='general'&&draftFor(c,kind),detail=kind==='marsh'&&extra?' · +'+extra:'',complete=n===total&&!draft;
 return '<button type="button" class="exam-tab" data-module="'+kind+'" data-progress="'+(complete?'complete':'outstanding')+'" aria-pressed="'+(active===kind)+'" aria-label="'+label+', '+n+' van '+total+' verplicht beoordeeld'+(detail?', '+extra+' extra':'')+(draft?', concept bewaard':'')+(complete?', volledig ingevuld':', nog niet volledig ingevuld')+'"><strong>'+label+'</strong><span>'+n+'/'+total+detail+' <b aria-hidden="true">'+(complete?'✓':'')+'</b>'+(draft?' <i class="exam-draft-dot" aria-hidden="true"></i>':'')+'</span></button>';
 }).join('')+'</div>'+progress;
}
function draftNotice(c,kind){
 const d=draftFor(c,kind);return !d||c.finalizedAt?'':'<section class="exam-draft"><p>Concept '+(kind==='marsh'?esc(dockingLabel(d.slot)):d.slot?esc(vdgsLabel(d.slot)):'VDGS')+' bewaard'+(d.move.gate?' · '+esc(d.move.gate):'')+'.</p><button class="wide" data-resume-draft="'+kind+'">Concept verder invullen</button></section>';
}
function resultLabel(r){return !r.complete?'In behandeling':r.pass?'Geslaagd':'Gezakt'}
function resultClass(r){return !r.complete?'pending':r.pass?'passed':'failed'}
function overall(c){const r=scores(c);return c.finalizedAt?(r.pass?'Geslaagd':'Gezakt'):'In behandeling'}
function tile(n,t){return `<div class="tile"><b>${esc(n)}</b>${esc(t)}</div>`}
function pill(r){return `<span class="assessor-pill ${resultClass(r)}">${resultLabel(r)}</span>`}
function overviewCard(title,r,threshold,action){return `<section class="assessment-card"><div class="assessor-row"><h2>${esc(title)}</h2>${pill(r)}</div><div class="assessor-score"><strong>${r.total}</strong><span> / ${r.max} punten</span></div><div class="progressbar"><i style="width:${100*r.count/r.needed}%"></i></div><p class="muted">${r.count} / ${r.needed} beoordelingen · Geslaagd vanaf ${threshold}</p><button class="wide" data-module="${action}">Open ${esc(title)}</button></section>`}
function heading(c){return `<section><button type="button" class="assessor-back" data-module="overview">← Overzicht</button><div class="assessor-row"><h2>${esc(c.candidate||'Nieuw examen')}</h2><span class="muted">${esc(examKind(c))} · ${esc(c.date)}</span></div><p id="saveStatus" class="muted" aria-live="polite">${storageError?esc(storageError):'Lokaal opgeslagen'}</p>${c.finalizedAt?'<p class="muted">Afgerond · alleen-lezen</p>':''}</section>`}
function markButtons(val,attr,disabled=false){return `<div class="assessor-marks" role="group" aria-label="Beoordeling">${[1,2,3].map(n=>`<button type="button" class="mark mark-${n}" ${attr}="${n}" aria-pressed="${n===val}" ${disabled?'disabled':''}><b>${n}</b><span>${SCORE[n]}</span></button>`).join('')}</div>`}
function scale(){return `<details class="criteria"><summary>Toetsingscriteria / puntentelling</summary><p><b>1 · Onvoldoende</b> — Wel uitgevoerd, maar op een niveau dat niet voldoet aan de standaard.</p><p><b>2 · Voldoende</b> — Uitgevoerd op het niveau dat voldoet aan de standaard.</p><p><b>3 · Goed</b> — Uitgevoerd op een niveau dat hoger is dan de standaard.</p></details>`}

function movementCard(title,m,kind,slot,locked){const selectable=kind==='vdgs'&&!locked;return `<section class="assessment-card movement-card${selectable?' vdgs-selectable':''}" ${selectable?'data-vdgs-card data-edit-kind="vdgs" data-edit-slot="'+esc(slot)+'"':''}><div class="assessor-row"><h2>${esc(title)}</h2>${m?`<span class="assessor-pill ${m.score===1?'failed':'passed'}">${m.score} · ${SCORE[m.score]}</span>`:'<span class="assessor-pill outstanding">Openstaand</span>'}</div>${m?`<p><b class="flight-gate">${esc(m.gate)}</b> · ${esc(displayType(recordType(m)))} · Stopstreep ${esc(m.stop)}</p>${m.airline||m.registration?`<p class="muted">${esc([m.airline,m.registration].filter(Boolean).join(' · '))}</p>`:''}${m.feedback?`<p class="assessor-feedback">${esc(m.feedback)}</p>`:''}`:''}${selectable?`<button type="button" class="wide${m?'':' assessment-add'}" data-edit-kind="vdgs" data-edit-slot="${esc(slot)}" aria-label="${m?'Bewerk':'Beoordeel'} ${esc(title)}">${m?'Bewerken':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-5"/></svg>Beoordelen'}</button>`:!locked&&kind==='marsh'?`<button class="wide${m?'':' assessment-add'}" data-edit-kind="${kind}" data-edit-slot="${esc(slot)}">${m?'Bewerken':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="5" width="14" height="16" rx="2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-5"/></svg>Beoordeling toevoegen'}</button>`:''}${!locked&&kind==='marsh'&&slot>=MIN_MARSH_DOCKINGS&&m?`<button class="wide" style="margin-top:8px" data-remove-optional="${slot}">Extra docking verwijderen</button>`:''}</section>`}
const BANNER_STORAGE='assessor-app-banner-v1';
const bannerDefaults=()=>({image:'',title:defaultBanner.title,subtitle:defaultBanner.subtitle,height:defaultBanner.height,shade:defaultBanner.shade,x:50,y:50,zoom:100,fit:'cover',showText:true});
function validBanner(raw){
 const n=bannerDefaults(),o=raw&&typeof raw==='object'?raw:{};
 for(const k of ['title','subtitle'])if(typeof o[k]==='string')n[k]=o[k].slice(0,100);
 for(const [k,min,max] of [['height',140,320],['shade',0,80],['x',0,100],['y',0,100],['zoom',100,300]])if(typeof o[k]==='number'&&Number.isFinite(o[k]))n[k]=Math.max(min,Math.min(max,Math.round(o[k])));
 if(typeof o.image==='string'&&o.image.length<=1500000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(o.image))n.image=o.image;
 if(o.fit==='contain')n.fit='contain';
 if(typeof o.showText==='boolean')n.showText=o.showText;
 return n;
}
function loadBanner(){try{return validBanner(JSON.parse(localStorage.getItem(BANNER_STORAGE)||'null'))}catch{return bannerDefaults()}}
let savedBanner=loadBanner(),bannerDraft=null;
function banner(b=savedBanner){
 return `<div class="customhero assessor-banner ${b.showText?'':'banner-no-text'}" style="height:${b.height}px;--shade:${b.shade/100};color:${defaultBanner.color}"><img alt="Bannerafbeelding" draggable="false" src="${esc(b.image||defaultBanner.image)}" style="object-fit:${b.fit};object-position:${b.x}% ${b.y}%;transform:scale(${b.zoom/100});transform-origin:${b.x}% ${b.y}%"><div class="bannertext" style="text-align:left;--bannerfont:23px" ${b.showText?'':'hidden'}><strong>${esc(b.title)}</strong><small>${esc(b.subtitle)}</small></div></div>`;
}
function bannerEditor(){
 const b=bannerDraft||savedBanner;
 const range=(key,label,min,max,suffix='%',step=1)=>`<label class="banner-range">${label}<output id="bannerVal-${key}">${b[key]}${suffix}</output><input type="range" min="${min}" max="${max}" step="${step}" value="${b[key]}" data-banner-key="${key}" aria-label="${label}"></label>`;
 return `<button class="assessor-back" data-page="Beheer">‹ Beheer</button><h2>Banner maken</h2><div id="bannerLive">${banner(b)}</div><section id="bannerform"><p class="muted">Sleep de foto in het voorbeeld of gebruik de schuifregelaars.</p><label>Foto kiezen<input type="file" id="bannerFile" accept="image/*"></label><label>Weergave<select data-banner-key="fit"><option value="cover" ${b.fit==='cover'?'selected':''}>Vullen / bijsnijden</option><option value="contain" ${b.fit==='contain'?'selected':''}>Volledige foto</option></select></label>${range('zoom','Zoom',100,300)}${range('x','Horizontale positie',0,100)}${range('y','Verticale positie',0,100)}${range('height','Bannerhoogte',140,320,' px')}${range('shade','Verduistering',0,80)}<label><input type="checkbox" data-banner-key="showText" ${b.showText?'checked':''}> Tekst weergeven</label><label>Hoofdtitel<input maxlength="100" data-banner-key="title" value="${esc(b.title)}"></label><label>Subtitel<input maxlength="100" data-banner-key="subtitle" value="${esc(b.subtitle)}"></label><p id="bannerMessage" class="muted" role="status">Je foto blijft op dit apparaat.</p><button class="primary wide" type="button" id="bannerSave">Banner opslaan</button><button class="wide" type="button" id="bannerReset">Standaardbanner terugzetten</button></section>`;
}
function refreshBannerPreview(){
 const box=$('#bannerLive .assessor-banner'),b=bannerDraft;if(!box||!b)return;
 const img=box.querySelector('img'),t=box.querySelector('.bannertext'),src=b.image||defaultBanner.image;
 if(img.getAttribute('src')!==src)img.src=src;
 box.style.height=b.height+'px';box.style.setProperty('--shade',b.shade/100);
 box.classList.toggle('banner-no-text',!b.showText);
 img.style.objectFit=b.fit;img.style.objectPosition=b.x+'% '+b.y+'%';img.style.transform='scale('+b.zoom/100+')';img.style.transformOrigin=b.x+'% '+b.y+'%';
 t.hidden=!b.showText;t.querySelector('strong').textContent=b.title;t.querySelector('small').textContent=b.subtitle;
 for(const k of ['x','y','height','shade','zoom']){$('#bannerVal-'+k).textContent=b[k]+(k==='height'?' px':'%');const input=$('[data-banner-key="'+k+'"]');input.value=b[k]}
}
async function resizeBannerPhoto(file){
 if(!file||(!file.type.startsWith('image/')&&file.type))throw Error('Kies een afbeeldingsbestand.');
 const url=URL.createObjectURL(file);
 try{
  const im=new Image();im.src=url;await im.decode();
  if(!im.naturalWidth||!im.naturalHeight)throw Error('Deze afbeelding kan niet worden geopend.');
  const c=document.createElement('canvas'),s=Math.min(1,1800/Math.max(im.naturalWidth,im.naturalHeight));
  c.width=Math.max(1,Math.round(im.naturalWidth*s));c.height=Math.max(1,Math.round(im.naturalHeight*s));
  const ctx=c.getContext('2d');ctx.fillStyle='#010f25';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);
  let data=c.toDataURL('image/jpeg',.84);
  for(const q of [.72,.56,.4]){if(data.length<=1500000)break;data=c.toDataURL('image/jpeg',q)}
  if(data.length>1500000||!data.startsWith('data:image/jpeg;base64,'))throw Error('Deze foto is te groot. Kies een kleinere foto.');
  return data;
 }finally{URL.revokeObjectURL(url)}
}
function bannerTravel(w,h,iw,ih,fit,zoom){
 const s=(fit==='contain'?Math.min:Math.max)(w/iw,h/ih)*zoom/100;
 return [w-iw*s,h-ih*s];
}
function initBannerEditor(){
 const form=$('#bannerform'),preview=$('#bannerLive .assessor-banner'),msg=$('#bannerMessage'),saveButton=$('#bannerSave');
 if(!form||!preview)return;
 let upload=0,drag=null;
 const change=e=>{
  const t=e.target,k=t.dataset.bannerKey;if(!k||!bannerDraft)return;
  bannerDraft[k]=t.type==='checkbox'?t.checked:t.type==='range'?Number(t.value):t.value;
  if(k==='fit'&&t.value==='contain'){bannerDraft.zoom=100;bannerDraft.x=50;bannerDraft.y=50}
  refreshBannerPreview();
 };
 form.addEventListener('input',change);
 form.addEventListener('change',async e=>{
  if(e.target.id!=='bannerFile'){change(e);return}
  const file=e.target.files[0];if(!file)return;
  const token=++upload;saveButton.disabled=true;msg.textContent='Foto wordt ingeladen…';
  try{const data=await resizeBannerPhoto(file);if(token!==upload||!form.isConnected)return;Object.assign(bannerDraft,{image:data,x:50,y:50,zoom:100});refreshBannerPreview();msg.textContent='Foto geladen. Pas de uitsnede aan.'}
  catch{if(token===upload&&form.isConnected)msg.textContent='Foto kon niet worden geopend. Probeer JPG, PNG of WebP.'}
  finally{if(token===upload&&form.isConnected){saveButton.disabled=false;e.target.value=''}}
 });
 preview.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag)return;
  const img=preview.querySelector('img'),b=bannerDraft;if(!img.naturalWidth)return;
  const [tx,ty]=bannerTravel(preview.clientWidth,preview.clientHeight,img.naturalWidth,img.naturalHeight,b.fit,b.zoom);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,bx:b.x,by:b.y,tx,ty};preview.setPointerCapture(e.pointerId);
 });
 preview.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const calc=(start,delta,travel)=>Math.abs(travel)<1?start:Math.max(0,Math.min(100,Math.round(start+100*delta/travel)));
  bannerDraft.x=calc(drag.bx,e.clientX-drag.x,drag.tx);bannerDraft.y=calc(drag.by,e.clientY-drag.y,drag.ty);refreshBannerPreview();
 });
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])preview.addEventListener(evt,e=>{if(drag?.id===e.pointerId)drag=null});
 saveButton.addEventListener('click',()=>{
  try{const next=validBanner(bannerDraft);localStorage.setItem(BANNER_STORAGE,JSON.stringify(next));savedBanner=next;bannerDraft=null;notice='Banner opgeslagen.';go('Home')}
  catch{msg.textContent='Opslaan mislukt: onvoldoende of geblokkeerde browseropslag. Je huidige banner blijft behouden.'}
 });
 $('#bannerReset').addEventListener('click',()=>{bannerDraft=bannerDefaults();render()});
}
function caseRow(c){const r=scores(c),n=r.marsh.count+r.vdgs.count;return `<button class="recentrow case-row" data-open="${esc(c.id)}"><span class="case-content"><b>${esc(c.candidate||'Naam nog niet ingevuld')}</b><small>${esc(examKind(c))} · ${esc(c.date)}</small><span class="progressbar"><i style="width:${100*n/11}%"></i></span><small>${n} van 11 verplichte beoordelingen · Hervatten</small></span><span class="assessor-chevron">›</span></button>`}
function home(){const open=db.cases.filter(c=>!c.finalizedAt).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)),latest=db.cases.filter(c=>c.finalizedAt).sort((a,b)=>b.finalizedAt.localeCompare(a.finalizedAt))[0];return `${banner()}<div class="homewelcome"><div class="welcometext"><strong>${db.settings.assessor?'Welkom, '+esc(db.settings.assessor):'Welkom assessor'}</strong></div></div><button class="primary quickbanner" data-new>${paddles()}<strong>Start Examen</strong><span class="assessor-chevron">›</span></button><section><h2>Lopende examens</h2>${open.map(caseRow).join('')||'<p class="muted">Geen lopende examens.</p>'}</section>${latest?`<section><h2>Laatst afgeronde examen</h2><button class="recentrow case-row" data-open="${esc(latest.id)}"><span class="case-content"><b>${esc(latest.candidate||'Naam nog niet ingevuld')}</b><small>${esc(examKind(latest))} · ${esc(latest.date)}</small><small>Bekijken, bewerken of exporteren</small></span><span class="assessor-pill ${scores(latest).pass?'passed':'failed'}">${overall(latest)}</span><span class="assessor-chevron">›</span></button></section>`:''}`}

const DOC_SECTIONS={vdgs:'VDGS-systemen',frequencies:'Frequentielijst',instructions:'Werkinstructies'};
let docSection='',docSearch='',docSystem='',docReturn=null,docURLs=[],docLoad=0,docSelected='',docReadFiles=[],docPDFLoading=null,docPDF=null,docRenderTask=null,docPageNumber=1,docRenderGeneration=0;
function docIcon(k){
 const paths={book:'M2 4h5a5 5 0 0 1 5 5v12a5 5 0 0 0-5-5H2z M22 4h-5a5 5 0 0 0-5 5v12a5 5 0 0 1 5-5h5z',vdgs:'M3 4h18v13H3z M8 21h8 M12 17v4',frequencies:'M4 9h16v12H4z M5 9l13-6 M8 13h8 M8 17h1 M12 17h4',instructions:'M8 3h8v4H8z M8 5H5v16h14V5h-3 M8 11h8 M8 15h8 M8 18h5'};
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
}
function docResumeButton(){
 return docReturn&&db.cases.some(c=>c.id===docReturn.id)?'<button class="assessor-back" data-doc-resume>← Verder met examen</button>':'';
}
function documentationPage(){
 const resume=docResumeButton();
 if(!docSection)return resume+'<section><h2>Documentatie</h2><div class="doc-menu">'+Object.entries(DOC_SECTIONS).map(([k,label])=>'<button class="doc-card" data-doc-section="'+k+'">'+docIcon(k)+'<strong>'+esc(label)+'</strong><span aria-hidden="true">›</span></button>').join('')+'</div></section>';
 const back=resume+'<button class="assessor-back" data-doc-section="home">← Documentatie</button>';
 if(docSection==='vdgs')return back+'<section><h2>VDGS-systemen</h2><p id="vdgsSyncStatus" role="status">'+esc(vdgsSync.info())+'</p><button class="wide" data-sync>Database synchroniseren</button><label>VOP zoeken<input id="docSearch" type="search" placeholder="Bijv. F7" value="'+esc(docSearch)+'" autocomplete="off"></label><label>Systeem<select id="docSystem"><option value="">Alle systemen</option>'+Object.entries(vdgsTypes).map(([k,v])=>'<option value="'+k+'" '+(docSystem===k?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label><div id="vdgsList" aria-live="polite">'+vdgsList(docSearch,docSystem)+'</div><p class="muted">Controleer de actualiteit bij operationeel gebruik.</p></section>';
 return back+'<section class="doc-reader"><h2>'+esc(DOC_SECTIONS[docSection])+'</h2><div id="docFiles">Document laden…</div></section>';
}
function clearDocURLs(){docLoad++;docRenderGeneration++;docRenderTask?.cancel();docRenderTask=null;docPDF=null;if(docPDFLoading){docPDFLoading.destroy().catch(()=>{});docPDFLoading=null}for(const url of docURLs)URL.revokeObjectURL(url);docURLs=[]}
function openDocDB(){return new Promise((resolve,reject)=>{
 const req=indexedDB.open('assessor-documentatie-v1',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('pdfs',{keyPath:'id'});
 req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error('Lokale documentopslag is geblokkeerd.'));
 req.onsuccess=()=>resolve(req.result);
})}
async function docTransaction(mode,action){
 const storage=await openDocDB();
 try{return await new Promise((resolve,reject)=>{
  const tx=storage.transaction('pdfs',mode),req=action(tx.objectStore('pdfs'));
  tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Opslag geannuleerd.'));
 })}finally{storage.close()}
}

const DOC_FILE_CATEGORIES=['frequencies','instructions'];
const docsSorted=(files,category)=>files.filter(f=>f.category===category).sort((a,b)=>a.name.localeCompare(b.name,'nl')||b.addedAt-a.addedAt);
function documentManagementHTML(){
 return '<section><h2>Documenten beheren</h2><p class="muted">PDF’s blijven op dit apparaat. Bewaar de originele bestanden; ze vallen buiten de examenback-up.</p>'+DOC_FILE_CATEGORIES.map(k=>'<details class="doc-management"><summary>'+esc(DOC_SECTIONS[k])+'</summary><label>PDF toevoegen<input type="file" data-doc-upload="'+k+'" accept=".pdf,application/pdf" multiple></label><p id="docStatus-'+k+'" class="muted" role="status"></p><div id="docManage-'+k+'">Documenten laden…</div></details>').join('')+'</section>';
}
async function loadDocManagement(){
 const holders=DOC_FILE_CATEGORIES.map(k=>[k,$('#docManage-'+k)]).filter(([,h])=>h);
 if(!holders.length)return;
 try{
  const files=await docTransaction('readonly',s=>s.getAll());
  for(const [category,holder] of holders){
   if(!holder.isConnected)continue;
   const list=docsSorted(files,category);
   holder.innerHTML=list.length?list.map(f=>'<div class="doc-file"><strong>'+esc(f.name)+'</strong><small>Toegevoegd: '+esc(new Date(f.addedAt).toLocaleDateString('nl-NL'))+'</small><button type="button" class="doc-remove" data-doc-remove="'+esc(f.id)+'" data-doc-category="'+category+'">Verwijderen</button></div>').join(''):'<p class="muted">Nog geen documenten toegevoegd.</p>';
  }
 }catch{for(const [,holder] of holders)if(holder.isConnected)holder.textContent='Lokale documentopslag is niet beschikbaar.'}
}
async function loadDocFiles(){
 const holder=$('#docFiles');if(!holder)return;
 clearDocURLs();const token=docLoad,category=docSection;
 try{
  const files=docsSorted(await docTransaction('readonly',s=>s.getAll()),category);
  if(token!==docLoad||!holder.isConnected)return;
  docReadFiles=files;
  if(!files.length){holder.innerHTML='<p class="muted">Nog geen document toegevoegd.</p><button class="wide" data-page="Beheer">Document toevoegen via Instellingen</button>';return}
  showDocFile(files.find(f=>f.id===docSelected)?.id||files[0].id);
 }catch{if(token===docLoad&&holder.isConnected)holder.textContent='Lokale documentopslag is niet beschikbaar.'}
}
async function showDocFile(id){
 const holder=$('#docFiles'),file=docReadFiles.find(f=>f.id===id);
 if(!holder||!file)return;
 clearDocURLs();docSelected=id;docPageNumber=1;
 const token=docLoad,url=URL.createObjectURL(file.blob);docURLs.push(url);
 const select=docReadFiles.length>1?'<label>Document<select id="docSelect">'+docReadFiles.map(f=>'<option value="'+esc(f.id)+'" '+(f.id===id?'selected':'')+'>'+esc(f.name)+'</option>').join('')+'</select></label>':'';
 holder.innerHTML=select+'<div class="doc-preview-tools"><p id="docPreviewStatus" role="status">PDF laden…</p><a class="doc-open" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Open PDF</a></div><div class="doc-canvas-wrap" id="docCanvasWrap" hidden><canvas id="docCanvas" aria-label="'+esc(file.name)+'"></canvas></div><div id="docPageControls" class="doc-page-controls" hidden><button type="button" data-doc-page="-1" aria-label="Vorige pagina">‹</button><span id="docPageIndicator"></span><button type="button" data-doc-page="1" aria-label="Volgende pagina">›</button></div>';
 try{
  const pdfjs=await import('./pdfjs/pdf.min.mjs');
  if(token!==docLoad||!holder.isConnected)return;
  pdfjs.GlobalWorkerOptions.workerSrc=new URL('./pdfjs/pdf.worker.min.mjs',location.href).href;
  const bytes=new Uint8Array(await file.blob.arrayBuffer());
  if(token!==docLoad||!holder.isConnected)return;
  const loading=pdfjs.getDocument({data:bytes,useWasm:false,isEvalSupported:false,enableXfa:false,useSystemFonts:true});
  docPDFLoading=loading;
  const pdf=await loading.promise;
  if(token!==docLoad||!holder.isConnected)return;
  docPDF=pdf;await paintDocPage();
 }catch{if(token===docLoad&&holder.isConnected){$('#docPreviewStatus').textContent='Voorbeeld niet beschikbaar. Open het originele PDF-bestand.';$('#docCanvasWrap').hidden=true}}
}
async function paintDocPage(){
 if(!docPDF||!$('#docCanvas'))return;
 const token=docLoad,generation=++docRenderGeneration,pdf=docPDF,number=docPageNumber,status=$('#docPreviewStatus'),wrap=$('#docCanvasWrap'),canvas=$('#docCanvas'),controls=$('#docPageControls');
 docRenderTask?.cancel();docRenderTask=null;
 if(status)status.textContent='Pagina laden…';
 try{
  const p=await pdf.getPage(number);if(token!==docLoad||generation!==docRenderGeneration||!canvas.isConnected)return;
  const size=p.getViewport({scale:1}),scale=Math.min(3,3000/Math.max(size.width,size.height)),viewport=p.getViewport({scale});
  canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
  const task=p.render({canvasContext:canvas.getContext('2d'),viewport});docRenderTask=task;
  await task.promise;if(token!==docLoad||generation!==docRenderGeneration||!canvas.isConnected)return;
  docRenderTask=null;wrap.hidden=false;status.textContent='';status.hidden=true;
  controls.hidden=pdf.numPages<=1;$('#docPageIndicator').textContent=number+' / '+pdf.numPages;
  controls.querySelector('[data-doc-page="-1"]').disabled=number<=1;controls.querySelector('[data-doc-page="1"]').disabled=number>=pdf.numPages;
 }catch{if(token===docLoad&&generation===docRenderGeneration&&canvas.isConnected){status.hidden=false;status.textContent='Pagina kon niet worden weergegeven. Open de originele PDF.';wrap.hidden=true}}
}
function changeDocPage(delta){if(!docPDF||docRenderTask)return;const next=docPageNumber+delta;if(next>=1&&next<=docPDF.numPages){docPageNumber=next;paintDocPage()}}
async function addDocFiles(input){
 const category=input.dataset.docUpload,status=$('#docStatus-'+category),files=[...input.files];if(!DOC_FILE_CATEGORIES.includes(category)||!files.length)return;
 input.disabled=true;let done=0,failed=0;
 try{for(const file of files){
  try{
   if(file.size>25*1024*1024||!file.name.toLowerCase().endsWith('.pdf')||await file.slice(0,5).text()!=='%PDF-')throw Error('Geen geldige PDF of te groot.');
   await docTransaction('readwrite',s=>s.put({id:uid(),category,name:file.name,addedAt:Date.now(),blob:new Blob([file],{type:'application/pdf'})}));done++;
  }catch{failed++}
 }}finally{
  input.value='';input.disabled=false;
  if(status?.isConnected)status.textContent=(done?done+' PDF-bestand(en) lokaal opgeslagen. ':'')+(failed?failed+' bestand(en) niet opgeslagen. Kies geldige PDF’s van maximaal 25 MB en controleer de vrije opslagruimte.':'');
  if(page==='Beheer')loadDocManagement();else if(page==='Documentation'&&docSection===category)loadDocFiles();
 }
}
async function removeDocFile(id,category){
 if(!DOC_FILE_CATEGORIES.includes(category)||!confirm('Dit document van dit apparaat verwijderen?'))return;
 const status=$('#docStatus-'+category);
 try{await docTransaction('readwrite',s=>s.delete(id));if(status?.isConnected)status.textContent='Document verwijderd.';if(page==='Beheer')loadDocManagement();else if(page==='Documentation'&&docSection===category)loadDocFiles()}
 catch{if(status?.isConnected)status.textContent='Verwijderen is niet gelukt.'}
}
function resumeDocumentedExam(){
 const r=docReturn;docReturn=null;if(!r||!db.cases.some(c=>c.id===r.id)){go('Home');return}
 clearDocURLs();activeId=r.id;moduleView=r.module;page='Case';render();window.scrollTo(0,r.scroll);
}

function listPage(){return `<button class="assessor-back" data-page="Home">← Start</button><section><h2>Alle examens</h2><label>Zoeken<input id="caseSearch" placeholder="Naam kandidaat, assessor of datum" value="${esc(filter)}"></label><label>Resultaat<select id="resultFilter"><option value="all">Alle examens</option><option value="open" ${resultFilter==='open'?'selected':''}>In behandeling</option><option value="pass" ${resultFilter==='pass'?'selected':''}>Geslaagd</option><option value="fail" ${resultFilter==='fail'?'selected':''}>Gezakt</option></select></label><div id="caseList">${caseList()}</div></section>`}
function caseList(){const q=filter.toLowerCase();return db.cases.filter(c=>[c.candidate,c.date,c.assessor1,c.assessor2,examKind(c)].join(' ').toLowerCase().includes(q)&&(resultFilter==='all'||(resultFilter==='open'?!c.finalizedAt:!!c.finalizedAt&&(resultFilter==='pass')===scores(c).pass))).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)).map(caseRow).join('')||'<p class="muted">Geen examens gevonden.</p>'}
function field(name,title,c,required=false,type='text'){return `<label>${title}${required?' *':''}<input data-meta="${name}" type="${type}" value="${esc(c[name])}" ${name==='date'?'':'maxlength="200"'} ${required?'required':''} ${c.finalizedAt?'disabled':''}></label>`}
function completion(n,total,draft=false){return n===total&&!draft?'complete':n||draft?'partial':'outstanding'}
function statusPill(n,total,draft=false){const state=completion(n,total,draft);return '<span class="assessor-pill exam-state '+state+'">'+(state==='complete'?'Afgerond':state==='partial'?'In behandeling':'Openstaand')+'</span>'}
function itemRow(c,kind,slot,label,m){const d=draftFor(c,kind),pending=d&&d.slot===slot,locked=!!c.finalizedAt;return `<div class="exam-item"><div class="exam-item-label"><strong>${esc(label)}</strong><small class="${pending?'draft-state':m?'done-state':'open-state'}">${pending?'Concept bewaard':m?'Afgetekend':'Openstaand'}${m?.gate?' · '+esc(m.gate):''}</small></div>${locked?'':`<button type="button" class="assessment-add" data-edit-kind="${kind}" data-edit-slot="${esc(slot)}" aria-label="${pending?'Hervat':m?'Bewerk':'Beoordeel'} ${esc(label)}">${pending?'Hervatten':m?'Bewerken':'Beoordelen'}</button>`}</div>`}
function overview(c){
 const r=scores(c),locked=!!c.finalizedAt,g=c.general.filter(n=>n>0).length,m=c.marsh.slice(0,MIN_MARSH_DOCKINGS).filter(x=>x?.score>0).length,v=r.vdgs.count,md=draftFor(c,'marsh'),vd=draftFor(c,'vdgs'),total=g+m+v,ready=signaturesReady(c);
 return `<section class="exam-intro"><button type="button" class="assessor-back" data-page="Home">← Start</button><div class="assessor-row"><h2>${esc(examKind(c))}</h2><span class="assessor-pill ${locked?(r.pass?'passed':'failed'):'pending'}">${overall(c)}</span></div><p id="saveStatus" class="muted" aria-live="polite">${storageError?esc(storageError):'Lokaal opgeslagen'}</p>${locked?'<button class="wide assessment-add" data-reopen>Examen heropenen / bewerken</button>':''}<div class="quick">${field('candidate','Naam kandidaat',c,true)}${field('date','Datum',c,true,'date')}${field('assessor1','Assessor 1',c,true)}${field('assessor2','Assessor 2',c,true)}</div><div class="exam-progress"><div class="exam-progress-heading"><span>Verplichte beoordelingen</span><strong>${total}/11</strong></div><div class="exam-progress-track" role="progressbar" aria-label="Verplichte beoordelingen" aria-valuemin="0" aria-valuemax="11" aria-valuenow="${total}"><i style="width:${100*total/11}%"></i></div></div></section>
 <section class="assessment-card exam-module" data-state="${completion(g,c.general.length)}"><div class="assessor-row"><h2>Algemeen</h2>${statusPill(g,c.general.length)}</div><p class="muted">${g} van ${c.general.length} criteria beoordeeld</p><button class="wide assessment-add" data-module="general">${locked?'Beoordeling bekijken':g===c.general.length?'Bewerken':'Beoordelen'}</button></section>
 <section class="assessment-card exam-module" data-state="${completion(m,MIN_MARSH_DOCKINGS,!!md)}"><div class="assessor-row"><h2>Marshalling</h2>${statusPill(m,MIN_MARSH_DOCKINGS,!!md)}</div><p class="muted">${m} van ${MIN_MARSH_DOCKINGS} verplichte dockings · ${r.marsh.total}/21 punten inclusief Algemeen</p>${draftNotice(c,'marsh')}${c.marsh.map((x,i)=>itemRow(c,'marsh',i,dockingLabel(i),x)).join('')}${!locked&&c.marsh.length<MAX_MARSH_DOCKINGS?'<button class="wide" data-edit-kind="marsh" data-edit-slot="'+c.marsh.length+'">+ Extra docking toevoegen</button>':''}<button class="wide" data-module="marsh">Alle dockings en criteria bekijken</button></section>
 <section class="assessment-card exam-module" data-state="${completion(v,SYSTEMS.length,!!vd)}"><div class="assessor-row"><h2>VDGS</h2>${statusPill(v,SYSTEMS.length,!!vd)}</div><p class="muted">${v} van ${SYSTEMS.length} systemen · ${r.vdgs.total}/12 punten</p>${draftNotice(c,'vdgs')}${SYSTEMS.map(k=>itemRow(c,'vdgs',k,vdgsLabel(k),c.vdgs[k])).join('')}<button class="wide" data-module="vdgs">VDGS-criteria bekijken</button></section>
 <section class="assessment-card exam-module"><div class="assessor-row"><h2>Ondertekening</h2><span class="assessor-pill pending">Optioneel</span></div><p id="signatureHint" class="muted" ${ready?'hidden':''}>Beschikbaar zodra alle verplichte beoordelingen en gegevens zijn ingevuld en concepten zijn afgerond.</p><div id="examSignatures" ${ready?'':'hidden'}>${signatureCards(c,locked)}</div></section>
 <section><div class="actions">${locked?'':'<button class="primary" data-finalize>'+esc(examKind(c))+' afronden</button>'}<button class="primary" data-original-pdf>Originele PDF exporteren</button><button data-print>Afdrukken (overzicht)</button><button class="exam-delete" data-delete-case>${locked?'Examen verwijderen':'Concept verwijderen'}</button></div><p class="muted">Originele PDF: alleen de drie oorspronkelijke pagina's.${examKind(c)!=='Profcheck'?' Voor dit examentype worden de bestaande Profcheck-sjablonen gebruikt; de originele formuliertitels blijven ongewijzigd.':''} Extra dockings en volledige feedback zijn beschikbaar via Afdrukken (overzicht) en de back-up.</p><p class="muted" id="finalizeHint">${locked?'Afgerond op '+esc(c.finalizedAt.slice(0,10)):'Afronden kan wanneer alle 11 verplichte beoordelingen en de verplichte algemene velden zijn ingevuld.'}</p></section>`
}
function generalPage(c){const r=scores(c).marsh,locked=!!c.finalizedAt;return heading(c)+`<section class="general-assessment"><h2>Algemene criteria</h2>${GENERAL.map((t,i)=>`<article><p><b>${i+1}.</b> ${esc(t)}</p>${markButtons(c.general[i],`data-general="${i}" data-score`,locked)}</article>`).join('')}${scale()}<label>Algemene feedback<textarea data-general-feedback rows="4" maxlength="5000" ${locked?'disabled':''}>${esc(c.feedback)}</textarea></label><button class="wide assessment-add" data-module="overview">Terug naar examenoverzicht</button></section>`}
function marshPage(c){const r=scores(c).marsh,locked=!!c.finalizedAt;return heading(c)+draftNotice(c,'marsh')+`<section><details class="criteria"><summary>Dockingcriteria (9)</summary><ul>${DOCK_CRITERIA.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details></section>${c.marsh.map((m,i)=>movementCard(dockingLabel(i),m,'marsh',i,locked)).join('')}${!locked&&c.marsh.length<MAX_MARSH_DOCKINGS?`<section><button class="primary wide" data-edit-kind="marsh" data-edit-slot="${c.marsh.length}">+ Extra docking toevoegen</button><p class="muted">Minimaal 2 dockings verplicht. Extra dockings tellen niet mee voor de eindscore.</p></section>`:c.marsh.length>MIN_MARSH_DOCKINGS?'<p class="muted">Extra dockings tellen niet mee voor de eindscore.</p>':''}`}
function vdgsPage(c){const r=scores(c).vdgs,locked=!!c.finalizedAt;let letter=0;return heading(c)+draftNotice(c,'vdgs')+`<section><h2>Vier verplichte VDGS-systemen</h2><details class="criteria"><summary>Officiële toetsingscriteria A–X</summary>${VDGS_CRITERIA.map(([h,a])=>`<h3>${esc(h)}</h3><ol type="A" start="${letter+1}">${a.map(t=>{letter++;return `<li>${esc(t)}</li>`}).join('')}</ol>`).join('')}</details>${scale()}</section>${SYSTEMS.map(k=>movementCard(vdgsLabel(k),c.vdgs[k],'vdgs',k,locked)).join('')}`}
function allMoves(){return db.cases.flatMap(c=>[...c.marsh,...Object.values(c.vdgs)]).filter(Boolean)}
function knownAirline(k,date=''){const verified=aircraftReference.operator(k,date);if(verified)return verified;const m=allMoves().filter(m=>regKey(m.registration)===k&&canonicalAirline(m.airline)).at(-1);return canonicalAirline(m?.airline)||lookupAirline(k)}
function options(arr){return arr.map(v=>`<option value="${esc(v)}"></option>`).join('')}
function systemForDraft(c){const d=c.draft;if(d.kind!=='vdgs')return '';const old=d.slot&&c.vdgs[d.slot];return old&&old.gate===vdgsGate(d.move.gate)?old.system:vdgsForGate(d.move.gate)}
function editor(c){const d=c.draft,m=d.move,system=systemForDraft(c),label=d.kind==='marsh'?dockingLabel(d.slot):d.slot?'VDGS-beoordeling · '+vdgsLabel(d.slot):'VDGS-beoordeling';return heading(c)+`<section><h2>${esc(label)}</h2><form id="parking"><label>VOP *<input name="gate" required list="gates" maxlength="8" value="${esc(m.gate)}" placeholder="Bijv. C5" autocapitalize="characters"></label><datalist id="gates">${options(stands())}</datalist>${d.kind==='vdgs'?`<div class="assessor-system"><small>Herkend VDGS-systeem</small><strong id="recognizedSystem">${esc(vdgsLabel(system))}</strong><p id="systemWarning" class="muted"></p></div>`:''}<div class="quick"><label>Stopstreep *<input name="stop" required maxlength="200" value="${esc(m.stop)}" placeholder="Stopstreep"></label><label>Vliegtuigtype *<input name="type" required list="types" maxlength="200" value="${esc(displayType(recordType(m)))}" placeholder="Bijv. 73H"></label></div><datalist id="types">${options([...new Set(aircraftDB.flatMap(t=>[shortLabel(t),t[0],...t[5].split(',').filter(Boolean)]))])}</datalist><p class="air-specs" id="typeinfo">${esc(specs(recordType(m)))}</p><div class="quick"><label>Registratie (optioneel)<input name="registration" maxlength="20" value="${esc(m.registration)}" placeholder="PH-..." autocapitalize="characters"></label><label>Maatschappij (optioneel)<input name="airline" maxlength="200" value="${esc(m.airline)}" list="airlines"></label></div><datalist id="airlines">${options([...new Set(allMoves().map(x=>x.airline).filter(Boolean))].sort())}</datalist><p id="localmatch" class="muted" aria-live="polite"></p><p><a id="aircraftPhoto" ${m.registration?'href="https://www.planespotters.net/search?q='+encodeURIComponent(m.registration)+'"':'hidden'} target="_blank" rel="noopener noreferrer">Vliegtuigfoto zoeken</a></p><label>Beoordeling *</label>${markButtons(m.score,'data-draft-score')}<label>Feedback<textarea name="feedback" rows="4" maxlength="5000">${esc(m.feedback)}</textarea></label><p class="assessor-error" id="formError" aria-live="polite"></p><button class="primary wide" type="submit">Beoordeling opslaan</button></form><div class="actions"><button data-return-draft>Terug (concept bewaren)</button><button data-discard-draft>Concept wissen</button></div></section>`}
function paintEditor(){const c=current(),f=$('#parking');if(!c?.draft||!f)return;const d=c.draft;if(d.kind==='vdgs'){const sys=systemForDraft(c),el=$('#recognizedSystem'),warn=$('#systemWarning');if(el){el.textContent=vdgsLabel(sys);el.style.color=vdgsColors[sys]}if(warn)warn.textContent=!d.move.gate?'Kies een VOP.':!SYSTEMS.includes(sys)?'Geen toetsbaar VDGS-systeem bekend voor deze VOP. Controleer de centrale lijst.':d.slot&&sys!==d.slot?'Deze VOP hoort bij een ander systeem. Kies de juiste VOP.':!d.slot&&c.vdgs[sys]?'Dit systeem is al beoordeeld. Open de bestaande beoordeling om deze te wijzigen.':''}const info=$('#typeinfo');if(info)info.textContent=specs(registrationVariant(f.elements.registration.value,f.elements.type.value));const link=$('#aircraftPhoto');if(link){link.hidden=!f.elements.registration.value.trim();link.href='https://www.planespotters.net/search?q='+encodeURIComponent(f.elements.registration.value.trim())}}
function readDraft(f){const c=current();if(!c?.draft||c.finalizedAt)return;const m=c.draft.move;for(const k of ['gate','stop','type','registration','airline','feedback'])m[k]=f.elements[k].value.slice(0,k==='feedback'?5000:200);m.gate=vdgsGate(m.gate);save(c);paintEditor()}
function recognition(f){if(!f.isConnected||f!==$('#parking')||!current()?.draft)return;const raw=f.elements.registration.value,k=regKey(raw);if(f.dataset.lastLookup===k)return;f.dataset.lastLookup=k;if(!k){readDraft(f);return}const a=lookupAircraft(k),airline=knownAirline(k,current()?.date||'');if(!f.elements.type.value&&a){f.elements.type.value=displayType(registrationVariant(k,a[2]||a[1]));f.dataset.typeFromRegistration='1'}if(!f.elements.airline.value&&airline){f.elements.airline.value=airline;f.dataset.airlineFromRegistration='1'}$('#localmatch').textContent=(a||airline)?[a?'Type: Mictronics':'Type zelf invullen',airline?'Maatschappij: database (controleer)':'Maatschappij zelf invullen'].join(' · '):'Onbekende registratie · zelf invullen of online zoeken';readDraft(f);onlineAircraft.schedule(f)}
function startDraft(kind,slot){
 const c=current();if(!c||c.finalizedAt||!['marsh','vdgs'].includes(kind))return;
 if(kind==='marsh'){slot=Number(slot);if(!Number.isInteger(slot)||slot<0||slot>c.marsh.length||slot>=MAX_MARSH_DOCKINGS)return;}else if(!['',...SYSTEMS].includes(slot))return;
 const pending=draftFor(c,kind);
 // Reuse a legacy unassigned VDGS draft when its gate matches the selected system.
 if(kind==='vdgs'&&pending?.slot===''&&slot&&!c.vdgs[slot]&&(!pending.move.gate||vdgsForGate(vdgsGate(pending.move.gate))===slot))pending.slot=slot;
 if(pending&&pending.slot!==slot){
  if(!confirm('Er bestaat al een open conceptbeoordeling voor dit onderdeel. Dit concept vervangen? Opgeslagen beoordelingen blijven behouden.'))return;
 }
 if(pending){selectDraft(c,kind)}
 else if(c.draft){c.parkedDraft=c.draft;c.draft=null}
 if(!c.draft||c.draft.slot!==slot){const m=kind==='marsh'?c.marsh[slot]:slot?c.vdgs[slot]:null;c.draft={kind,slot,move:m?{...m}:blankMove()}}
 save(c);moduleView='editor';render();window.scrollTo(0,0);
}
function removeOptionalDocking(c,slot){if(!c||c.finalizedAt||!Number.isInteger(slot)||slot<MIN_MARSH_DOCKINGS||slot>=c.marsh.length)return;if(c.draft)return alert('Rond eerst de open conceptbeoordeling af of verwijder die.');if(!confirm(dockingLabel(slot)+' verwijderen?'))return;c.marsh.splice(slot,1);save(c);render()}
function commitDraft(f){const c=current();if(!c?.draft||c.finalizedAt)return;readDraft(f);let d=c.draft,m={...d.move,gate:vdgsGate(d.move.gate),stop:d.move.stop.trim(),type:d.move.type.trim(),registration:formatRegistration(d.move.registration),airline:canonicalAirline(d.move.airline)};const err=x=>{$('#formError').textContent=x};if(!vdgsValidGate(m.gate)||!m.stop||!m.type||!m.score)return err('Vul VOP, stopstreep, vliegtuigtype en beoordeling in.');if(d.kind==='vdgs'){const sys=systemForDraft(c);if(!SYSTEMS.includes(sys))return err('Deze VOP heeft geen bekend verplicht VDGS-systeem.');if(d.slot&&sys!==d.slot)return err('Kies een VOP die bij dit systeem hoort.');if(!d.slot&&c.vdgs[sys])return err('Dit systeem is al beoordeeld. Bewerk de bestaande beoordeling vanuit het VDGS-overzicht.');const old=d.slot&&c.vdgs[d.slot];m.system=sys;m.databaseVersion=old&&old.gate===m.gate?old.databaseVersion:vdgsSync.snapshot()?.version||0;c.vdgs[sys]=m}else{m.system='';m.databaseVersion=0;c.marsh[d.slot]=m}clearActiveDraft(c);save(c);moduleView='overview';render();window.scrollTo(0,0)}
function vdgsList(query='',system=''){const m=vdgsMap(),q=vdgsGate(query);return Object.keys(vdgsTypes).filter(k=>!system||system===k).map(k=>{const a=Object.keys(m).filter(g=>m[g]===k&&g.includes(q)).sort((a,b)=>a.localeCompare(b,'nl',{numeric:true}));return a.length?`<p class="doc-vdgs-group"><b style="color:${vdgsColors[k]}">${esc(vdgsLabel(k))} · ${a.length}</b><br><span>${esc(a.join(', '))}</span></p>`:''}).join('')||'<p class="muted">Geen VOP gevonden.</p>'}
function finishedExportHTML(){const cases=db.cases.filter(c=>c.finalizedAt).sort((a,b)=>b.date.localeCompare(a.date));return cases.length?`<details><summary>Afgeronde examens beheren</summary><label>Examen<select id="finishedExport"><option value="">Selecteer examen</option>${cases.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.date+' · '+examKind(c)+' · '+(c.candidate||'Naam niet ingevuld'))+'</option>').join('')}</select></label><button class="wide" data-export-finished>Originele PDF exporteren</button><button class="wide" data-print-finished>Afdrukken (overzicht)</button><button class="wide exam-delete" data-delete-finished>Examen verwijderen</button></details>`:''}
function settings(){return `<section><h2>Software-updates</h2><p>Geïnstalleerde versie: <b>v${APP_VERSION}</b></p><label><input type="checkbox" id="amhAuto" style="width:auto" checked> Automatisch controleren</label><p id="amhStatus" aria-live="polite"></p><div class="actions"><button id="amhCheck" type="button">Controleren op updates</button><button id="amhApply" type="button" hidden>Nu bijwerken</button></div></section>${originalPdf.settingsHTML()}${themeSettings()}<section><h2>Personalisatie</h2><button class="wide" data-page="Banner">Banner maken / bijsnijden</button><label>Naam assessor<input id="assessorSetting" value="${esc(db.settings.assessor)}" maxlength="200"></label><button data-save-settings>Opslaan</button></section><section><h2>VDGS-systemen</h2><p id="vdgsSyncStatus" aria-live="polite">${esc(vdgsSync.info())}</p><div class="actions"><button data-sync>Database synchroniseren</button><a href="${esc(vdgsSync.editUrl)}" target="_blank" rel="noopener noreferrer">Centrale lijst wijzigen (GitHub)</a></div></section>${documentManagementHTML()}<section><h2>Back-up</h2>${finishedExportHTML()}<p>Gegevens staan uitsluitend in de lokale browseropslag. Exporteer testgegevens regelmatig.</p><button data-export>JSON-back-up exporteren</button><label>Assessor-back-up herstellen<input id="importBackup" type="file" accept=".json,application/json"></label><p class="muted">Herstel vervangt bestaande examens; gebruik geen Marshalling Logbook-back-up.</p></section><section><h2>Gegevens en privacy</h2><p>Testversie: gebruik fictieve kandidaten. Niet beveiligd voor officiële persoonsgegevens. De optionele vliegtuigregistratie kan bij ontbrekende gegevens naar ADSBDB worden gestuurd. Raadpleeg de bronvermeldingen.</p><a href="DATABASE-BRON.txt" target="_blank" rel="noopener">Databronnen</a></section>`}
function render(){
 clearDocURLs();
 const nav=[['Home','Start','Home'],['Documentation','Documentatie','Documentation'],['Beheer','Instellingen','Beheer']];
 $('#nav').innerHTML=nav.map(([p,t,i])=>`<button data-page="${p}" class="${page===p||((page==='Case'||page==='Exams')&&p==='Home'||page==='Banner'&&p==='Beheer')?'active':''}" ${page===p?'aria-current="page"':''}>${p==='Documentation'?docIcon('book'):navIcon(i)}${t}</button>`).join('');
 let html;const c=current();
 if(page==='Case'&&c){html=moduleView==='general'?generalPage(c):moduleView==='marsh'?marshPage(c):moduleView==='vdgs'?vdgsPage(c):moduleView==='editor'&&c.draft?editor(c):overview(c)}
 else if(page==='Documentation')html=documentationPage();else if(page==='Exams')html=listPage();else if(page==='Beheer')html=settings();else if(page==='Banner')html=bannerEditor();else {page='Home';html=home()}
 $('#view').innerHTML=`<p id="storageError" class="assessor-error" ${storageError?'':'hidden'}>${esc(storageError)}</p>${notice?`<p class="toast">${esc(notice)}</p>`:''}${html}`;notice='';if(page==='Documentation'&&$('#docFiles'))loadDocFiles();if(page==='Beheer'){originalPdf.refreshSettings();loadDocManagement()}if(page==='Banner')initBannerEditor();if(page==='Case'&&moduleView==='editor'){const f=$('#parking');if(f)f.dataset.lastLookup=regKey(f.elements.registration.value);paintEditor()}
}
function go(p){if(p==='Docking'){openExamPicker();return}if(p==='Documentation'&&page!=='Documentation'){if(page==='Case'&&current()){const f=$('#parking');if(f)readDraft(f);docReturn={id:activeId,module:moduleView,scroll:window.scrollY}}else docReturn=null;docSection='';docSearch='';docSystem='';docSelected=''}else if(page==='Documentation'&&p!=='Documentation'){clearDocURLs();docReturn=null}if(p==='Banner')bannerDraft={...savedBanner};else if(page==='Banner')bannerDraft=null;page=p;filter='';resultFilter='all';render();window.scrollTo(0,0)}
function openExamPicker(){
 if(storageBlocked){alert(storageError);return}
 let dialog=$('#examPicker');
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='examPicker';dialog.setAttribute('aria-labelledby','examPickerTitle');
  dialog.innerHTML='<form method="dialog" class="exam-picker"><h2 id="examPickerTitle">Start Examen</h2><p class="muted">Kies het type examen.</p><div class="exam-options">'+EXAM_TYPES.map(type=>'<button type="button" class="exam-option" data-exam-type="'+type+'"><strong>'+type+'</strong><span aria-hidden="true">›</span></button>').join('')+'</div><p id="examPickerMessage" class="muted" role="status" hidden></p><button type="submit" class="wide exam-cancel">Annuleren</button></form>';
  document.body.append(dialog);
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 }
 const msg=$('#examPickerMessage');msg.hidden=true;msg.textContent='';
 if(!dialog.open)dialog.showModal();
}
function chooseExamType(type){
 if(!EXAM_TYPES.includes(type))return;
 $('#examPicker')?.close();newCase(type);
}
function newCase(type='Profcheck'){
 if(storageBlocked){alert(storageError);return}
 if(!EXAM_TYPES.includes(type))return;
 const c=blankCase(type),old=db.cases;db.cases=[...old,c];
 if(!save(c)){db.cases=old;alert(storageError);return}
 activeId=c.id;page='Case';moduleView='overview';render();window.scrollTo(0,0)
}
function deleteExam(c){
 if(!c||!db.cases.some(x=>x.id===c.id))return;
 if(storageBlocked){alert(storageError);return}
 const label=examKind(c)+' · '+(c.candidate||'Naam niet ingevuld')+' · '+c.date;
 if(!confirm((c.finalizedAt?'Afgerond examen':'Concept')+' definitief verwijderen?\n'+label+'\nAlle beoordelingen en parafen van dit examen worden lokaal gewist. Exporteer het eerst als je het wilt bewaren.'))return;
 const previous=db.cases;db.cases=previous.filter(x=>x.id!==c.id);
 if(!save()){db.cases=previous;alert(storageError);return}
 if(activeId===c.id){activeId='';moduleView='overview'}
 notice='Examen verwijderd.';if(page==='Case')go('Home');else render();
}
function finalize(c){if(!c||c.finalizedAt)return;if(c.draft)return alert('Rond eerst de open conceptbeoordeling af of verwijder die.');if(!metadataOK(c))return alert('Vul naam kandidaat, datum en beide assessoren in.');const r=scores(c);if(!r.complete)return alert('Nog niet alle 11 verplichte beoordelingen zijn ingevuld.');if(!confirm(examKind(c)+' afronden? Marshallen: '+resultLabel(r.marsh)+' ('+r.marsh.total+'/21). VDGS: '+resultLabel(r.vdgs)+' ('+r.vdgs.total+'/12).'))return;c.finalizedAt=new Date().toISOString();if(!save(c)){c.finalizedAt='';return alert(storageError)}notice=examKind(c)+' afgerond.';render()}
function exportDB(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...db,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'}));a.download='assessor-app-backup-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function printCase(c){const r=scores(c);const row=(l,m)=>`<tr><td>${esc(l)}</td><td>${esc(m?.gate||'')}</td><td>${esc(m?.stop||'')}</td><td>${esc(m?.type||'')}</td><td>${esc(m?.registration||'')} ${esc(m?.airline||'')}</td><td>${m?.score||'—'}</td><td>${esc(m?.feedback||'')}</td></tr>`;const table=rows=>`<table><thead><tr><th>Onderdeel</th><th>VOP</th><th>Stopstreep</th><th>Type</th><th>Registratie / maatschappij</th><th>Score</th><th>Feedback</th></tr></thead><tbody>${rows}</tbody></table>`;const meta=`<p>Kandidaat: ${esc(c.candidate)} · Datum: ${esc(c.date)}</p><p>Assessor 1: ${esc(c.assessor1)} · Assessor 2: ${esc(c.assessor2)}</p>`;const initials=signaturePrint(c);const area=document.createElement('div');area.id='printArea';area.innerHTML=`<section><h1>Checklist ${esc(examKind(c))} marshallen</h1>${meta}<p>Testexport · ${c.finalizedAt?'Afgerond':'Concept'} · gebaseerd op Dec ’22</p><table><thead><tr><th>Algemene criteria</th><th>Score</th></tr></thead><tbody>${GENERAL.map((x,i)=>`<tr><td>${esc(x)}</td><td>${c.general[i]||'—'}</td></tr>`).join('')}</tbody></table><p>Feedback: ${esc(c.feedback)}</p>${table(c.marsh.map((m,i)=>row(dockingLabel(i),m)).join(''))}${c.marsh.length>MIN_MARSH_DOCKINGS?'<p>Optionele dockings zijn extra beoordelingen en tellen niet mee voor de eindscore.</p>':''}<p><b>Totaal: ${r.marsh.total}/21 · ${resultLabel(r.marsh)} · norm >12</b></p>${initials}</section><section><h1>Checklist ${esc(examKind(c))} VDGS</h1>${meta}<p>Testexport · ${c.finalizedAt?'Afgerond':'Concept'} · gebaseerd op Dec ’22, pagina 2</p>${table(SYSTEMS.map(k=>row(vdgsLabel(k),c.vdgs[k])).join(''))}<p><b>Totaal: ${r.vdgs.total}/12 · ${resultLabel(r.vdgs)} · minimaal 7</b></p>${initials}</section>`;$('#printArea')?.remove();document.body.append(area);window.print()}
document.addEventListener('click',e=>{const b=e.target.closest('button')||e.target.closest('[data-vdgs-card]');if(!b)return;const d=b.dataset,c=current();
 if('docResume'in d){resumeDocumentedExam();return}if('docSection'in d&&page==='Documentation'){clearDocURLs();docSection=Object.hasOwn(DOC_SECTIONS,d.docSection)?d.docSection:'';docSelected='';render();window.scrollTo(0,0);return}if(d.docRemove&&page==='Beheer'){removeDocFile(d.docRemove,d.docCategory);return}if(d.docPage&&page==='Documentation'){changeDocPage(Number(d.docPage));return}
 if('signature'in d&&c){openSignature(c,Number(d.signature));return}
 if('clearSignature'in d&&c&&!c.finalizedAt){const i=Number(d.clearSignature);if(Number.isInteger(i)&&i>=0&&i<3&&confirm('Paraaf van '+SIGN_ROLES[i]+' wissen?')){if(storeSignature(c,i,null))render();else alert(storageError||'Paraaf niet verwijderd.')}return}
 if(d.examType){chooseExamType(d.examType);return}if(d.page){go(d.page);return}if('new'in d){openExamPicker();return}if(d.open){activeId=d.open;page='Case';moduleView='overview';render();window.scrollTo(0,0);return}
 if(d.module&&c){const f=$('#parking');if(f&&moduleView==='editor')readDraft(f);moduleView=d.module;render();window.scrollTo(0,0);return}
 if('removeOptional'in d&&c){removeOptionalDocking(c,Number(d.removeOptional));return}
 if(d.editKind&&c){startDraft(d.editKind,d.editSlot);return}
 if('resumeDraft'in d&&c?.draft&&!c.finalizedAt){if(!selectDraft(c,d.resumeDraft||c.draft.kind))return;save(c);moduleView='editor';render();window.scrollTo(0,0);return}
 if('returnDraft'in d&&c?.draft){moduleView='overview';render();window.scrollTo(0,0);return}
 if('discardDraft'in d&&c?.draft&&!c.finalizedAt&&confirm('Alleen deze onafgeronde beoordeling wissen?')){moduleView='overview';clearActiveDraft(c);save(c);render();window.scrollTo(0,0);return}
 if('general'in d&&c&&!c.finalizedAt){c.general[Number(d.general)]=Number(d.score);save(c);render();return}
 if('draftScore'in d&&c?.draft&&!c.finalizedAt){c.draft.move.score=Number(d.draftScore);save(c);for(const n of document.querySelectorAll('[data-draft-score]'))n.setAttribute('aria-pressed',String(n.dataset.draftScore===d.draftScore));return}
 if('finalize'in d){finalize(c);return}if('reopen'in d&&c?.finalizedAt&&confirm('Dit afgeronde examen ('+examKind(c)+') heropenen voor wijzigingen?'+(c.signatures?.some(Boolean)?' Handgeschreven parafen worden verwijderd; laat betrokkenen opnieuw tekenen.':''))){const old=c.finalizedAt,oldS=c.signatures;c.finalizedAt='';if(c.signatures?.some(Boolean))c.signatures=[null,null,null];if(!save(c)){c.finalizedAt=old;c.signatures=oldS;alert(storageError);return}render();return}
 if('deleteCase'in d&&c&&page==='Case'){deleteExam(c);return}
 if('exportFinished'in d||'printFinished'in d||'deleteFinished'in d){const selected=db.cases.find(x=>x.finalizedAt&&x.id===$('#finishedExport')?.value);if(!selected)return alert('Selecteer eerst een afgerond examen.');if('deleteFinished'in d)deleteExam(selected);else if('exportFinished'in d)originalPdf.download(selected,scores(selected),SYSTEMS,vdgsLabel);else printCase(selected);return}
 if('originalPdf'in d&&c){originalPdf.download(c,scores(c),SYSTEMS,vdgsLabel);return}if('print'in d&&c){printCase(c);return}if('export'in d){exportDB();return}
 if('saveSettings'in d){db.settings.assessor=$('#assessorSetting').value.trim();save();notice='Instellingen opgeslagen.';render();return}
 if('sync'in d){vdgsSync.refresh(true);return}
});
document.addEventListener('input',e=>{const t=e.target,c=current();
 if(t.id==='docSearch'){docSearch=t.value;$('#vdgsList').innerHTML=vdgsList(docSearch,docSystem);return}
 if(t.id==='caseSearch'){filter=t.value;$('#caseList').innerHTML=caseList();return}
 if(c&&!c.finalizedAt){if(t.dataset.meta){if(t.dataset.meta==='date'&&t.value&&!dateOK(t.value))return;c[t.dataset.meta]=t.value;save(c);return}if('initial'in t.dataset){c.initials[Number(t.dataset.initial)]=t.value;save(c);return}if('generalFeedback'in t.dataset){c.feedback=t.value;save(c);return}if(t.form?.id==='parking'){const f=t.form;if(t.name==='registration'){const k=regKey(t.value),previous=f.dataset.enteredRegistration??f.dataset.lastLookup??'';if(previous&&previous!==k){if(f.dataset.typeFromRegistration==='1'||f.dataset.lastLookup===previous)f.elements.type.value='';if(f.dataset.airlineFromRegistration==='1'||f.dataset.lastLookup===previous)f.elements.airline.value='';}f.dataset.enteredRegistration=k;clearTimeout(lookupTimer);lookupTimer=setTimeout(()=>recognition(f),300)}else if(t.name==='type'||t.name==='airline'){f.dataset[t.name+'FromRegistration']='0';}readDraft(f);return}}
});
document.addEventListener('change',async e=>{const t=e.target;if(t.dataset.docUpload&&page==='Beheer'){await addDocFiles(t);return}if(t.id==='docSelect'){showDocFile(t.value);return}if(t.id==='docSystem'){docSystem=t.value;$('#vdgsList').innerHTML=vdgsList(docSearch,docSystem);return}if(t.id==='resultFilter'){resultFilter=t.value;$('#caseList').innerHTML=caseList()}if(t.id==='importBackup'&&t.files[0]){try{const next=validateDB(JSON.parse(await t.files[0].text()));if(!confirm('Alle huidige examens vervangen door deze Assessor App-back-up ('+next.cases.length+' examens)?'))return;const old=db;db=next;if(!persist()){db=old;throw Error(storageError)}notice='Back-up hersteld.';render()}catch(e){alert(e.message||'Back-up niet geldig.')}finally{t.value=''}}});
document.addEventListener('focusout',e=>{if(e.target.form?.id==='parking'&&e.target.name==='registration'){clearTimeout(lookupTimer);e.target.value=formatRegistration(e.target.value);recognition(e.target.form);readDraft(e.target.form)}});
document.addEventListener('submit',e=>{if(e.target.id==='parking'){e.preventDefault();commitDraft(e.target)}});
document.addEventListener('assessor-aircraft-filled',e=>{if(e.target=== $('#parking'))readDraft(e.target)});
document.addEventListener('vdgs-sync',()=>{const el=$('#vdgsSyncStatus');if(el)el.textContent=vdgsSync.info();const list=$('#vdgsList');if(list)list.innerHTML=vdgsList(docSearch,docSystem);paintEditor()});
window.addEventListener('afterprint',()=>$('#printArea')?.remove());
document.addEventListener('aircraft-reference-sync',()=>{if($('#parking'))paintEditor();else if(!['Documentation','Beheer'].includes(page))render()});
render();vdgsSync.start();aircraftReference.start();

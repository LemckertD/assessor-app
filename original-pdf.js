/* Private, local template import and exact-layout export. No template bytes or candidate data are sent to a server. */
const originalPdf=(()=>{
  const SPECS={
    marsh:{sha:'c0c2f07b5e7362b43db06aa1c0ce7b896bcde6e6be2fddcf89fc8f53234d9765',title:'Marshallen',pages:1,width:595.32,height:841.92},
    vdgs:{sha:'50940631c9e65856f16f85ff27e1b9d662a903ba8c36fcf6feb79547bbe3cf91',title:'VDGS',pages:2,width:841.92,height:595.32}
  };
  const DB='assessor-original-pdf-v1',STORE='templates';
  function openDb(){
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open(DB,1);
      req.onupgradeneeded=()=>{req.result.createObjectStore(STORE)};
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error||Error('Lokale PDF-opslag is niet beschikbaar.'));
      req.onblocked=()=>reject(Error('Sluit andere geopende versies van de app en probeer opnieuw.'));
    });
  }
  async function getTemplates(){
    const db=await openDb();
    try{return await new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readonly'),store=tx.objectStore(STORE),out={};
      for(const key of Object.keys(SPECS)){const r=store.get(key);r.onsuccess=()=>{if(r.result)out[key]=new Uint8Array(r.result)}}
      tx.oncomplete=()=>resolve(out);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
    })}finally{db.close()}
  }
  async function putTemplates(entries){
    const db=await openDb();
    try{await new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite'),store=tx.objectStore(STORE);
      for(const [key,value] of Object.entries(entries))store.put(value,key);
      tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
    })}finally{db.close()}
  }
  async function clearTemplates(){
    const db=await openDb();
    try{await new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).clear();
      tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
    })}finally{db.close()}
  }
  async function sha256(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')}
  async function validateTemplate(key,bytes){
    const s=SPECS[key];if(!bytes||await sha256(bytes)!==s.sha)throw Error('Het PDF-sjabloon '+s.title+' is niet het oorspronkelijke Dec22-bestand.');
    if(!globalThis.PDFLib)throw Error('De PDF-module is niet beschikbaar. Werk de app bij.');
    const doc=await PDFLib.PDFDocument.load(bytes);
    if(doc.getPageCount()!==s.pages||doc.getPages().some(p=>Math.abs(p.getWidth()-s.width)>.1||Math.abs(p.getHeight()-s.height)>.1||p.getRotation().angle!==0))throw Error('Het sjabloon heeft een onjuiste pagina-indeling.');
    return doc;
  }
  async function importTemplates(files){
    if(!files.length)return;
    const entries={};
    for(const f of files){
      if(f.size>2*1024*1024)throw Error('Kies de oorspronkelijke PDF-bestanden (max. 2 MB per bestand).');
      const bytes=new Uint8Array(await f.arrayBuffer()),hash=await sha256(bytes);
      const key=Object.keys(SPECS).find(k=>SPECS[k].sha===hash);
      if(!key)throw Error('Dit is niet een van de twee oorspronkelijke Dec22-sjablonen: '+f.name);
      await validateTemplate(key,bytes);entries[key]=bytes;
    }
    await putTemplates(entries);
  }
  function settingsHTML(){return `<section id="originalPdfSettings"><h2>Originele PDF-formulieren</h2><p class="muted">Importeer de twee oorspronkelijke Dec22-PDF's eenmalig op dit toestel. Ze blijven lokaal en worden niet opgenomen in de openbare app.</p><p id="originalPdfStatus" aria-live="polite">Sjablonen controleren…</p><label>PDF-sjablonen toevoegen<input id="originalPdfFiles" type="file" accept=".pdf,application/pdf" multiple></label><button type="button" class="wide" id="removeOriginalPdf">Lokale sjablonen verwijderen</button><p class="muted">Bij gebruik op een nieuw toestel of na het wissen van browsergegevens moet je de sjablonen opnieuw importeren.</p></section>`;}
  let templateBusy=false;
  async function refreshSettings(message=''){
    const section=document.getElementById('originalPdfSettings');if(!section)return;
    const status=section.querySelector('#originalPdfStatus'),input=section.querySelector('#originalPdfFiles'),remove=section.querySelector('#removeOriginalPdf');
    input.disabled=templateBusy;remove.disabled=true;
    if(templateBusy){status.textContent='Sjablonen verwerken…';return}
    try{const t=await getTemplates();if(!section.isConnected||templateBusy)return;status.textContent=(message?message+' · ':'')+'Marshallen: '+(t.marsh?'beschikbaar':'ontbreekt')+' · VDGS: '+(t.vdgs?'beschikbaar':'ontbreekt');remove.disabled=!t.marsh&&!t.vdgs;input.disabled=false}
    catch(e){if(section.isConnected)status.textContent=e.message||'Lokale PDF-opslag is niet beschikbaar.'}
  }
  async function handleImport(event){
    const input=event.target;if(input.id!=='originalPdfFiles'||templateBusy||!input.files?.length)return;
    const files=[...input.files];templateBusy=true;refreshSettings();let message='';
    try{await importTemplates(files);message='Sjablonen opgeslagen.'}catch(e){message=e.message||'Importeren mislukt.'}
    finally{templateBusy=false;input.value='';refreshSettings(message)}
  }
  async function handleRemove(event){
    if(!event.target.closest('#removeOriginalPdf')||templateBusy||!confirm('De twee lokale PDF-sjablonen verwijderen? Je profchecks blijven behouden.'))return;
    templateBusy=true;refreshSettings();let message='';
    try{await clearTemplates();message='Sjablonen verwijderd.'}catch(e){message=e.message||'Verwijderen mislukt.'}
    finally{templateBusy=false;refreshSettings(message)}
  }
  /* Coordinates are in PDF points measured from the top left of the original pages. Only the supplied fields are painted on top. */
  async function build(templates,c,r,systems,systemLabel){
    const {PDFDocument,StandardFonts,rgb}=PDFLib;
    const sourceM=await validateTemplate('marsh',templates.marsh),sourceV=await validateTemplate('vdgs',templates.vdgs);
    const out=await PDFDocument.create();
    for(const page of await out.copyPages(sourceM,[0]))out.addPage(page);
    for(const page of await out.copyPages(sourceV,[0,1]))out.addPage(page);
    const [marsh,vdgsCriteria,vdgs]=out.getPages();
    const font=await out.embedFont(StandardFonts.Helvetica),bold=await out.embedFont(StandardFonts.HelveticaBold);
    const ink=rgb(.06,.12,.22),black=rgb(.07,.07,.07);
    let metaOverflow=false,generalOverflow=false;
    const extra=new Map();
    const safeText=(s,f=font)=>{
      let result='';
      for(const ch of String(s??'').replace(/\r\n?/g,'\n').replace(/\t/g,' ')){
        if(ch==='\n'){result+='\n';continue}
        try{f.encodeText(ch);result+=ch}catch{
          let fallback=ch.normalize('NFKD').replace(/\p{M}/gu,'');
          try{f.encodeText(fallback);result+=fallback}catch{result+='?'}
        }
      }return result;
    };
    const width=(s,size,f=font)=>f.widthOfTextAtSize(s,size);
    const text=(p,s,x,top,size=9,f=font,color=ink)=>{if(s)p.drawText(s,{x,y:p.getHeight()-top-size,size,font:f,color});};
    function one(p,value,x0,y0,x1,y1,{size=9,min=6.5,center=false,f=font}={}){
      let s=safeText(value,f).replace(/\n+/g,' ');if(!s)return false;
      const available=x1-x0-5;let z=size;
      while(z>min&&width(s,z,f)>available)z=Math.max(min,z-.5);
      const overflow=width(s,z,f)>available;
      if(overflow){const chars=[...s];while(chars.length&&width(chars.join('')+'...',z,f)>available)chars.pop();s=chars.join('')+'...'}
      text(p,s,center?(x0+x1-width(s,z,f))/2:x0+3,(y0+y1-z)/2-.5,z,f);
      return overflow;
    }
    function wrap(value,available,size,f=font){
      const lines=[];
      for(const paragraph of safeText(value,f).split('\n')){
        if(!paragraph){lines.push('');continue}
        let line='';
        for(const word of paragraph.split(/ +/)){
          if(!word)continue;
          if(line&&width(line+' '+word,size,f)<=available){line+=' '+word;continue}
          if(line){lines.push(line);line=''}
          if(width(word,size,f)<=available){line=word;continue}
          let part='';
          for(const ch of word){if(part&&width(part+ch,size,f)>available){lines.push(part);part=''}part+=ch}
          line=part;
        }
        lines.push(line);
      }return lines;
    }
    function box(p,value,x0,y0,x1,y1){
      if(!String(value??'').trim())return false;
      const size=8.5,leading=10.4,max=Math.floor((y1-y0)/leading),lines=wrap(value,x1-x0,size);
      const over=lines.length>max;
      const visible=over?[...lines.slice(0,Math.max(0,max-1)),'Zie bijlage voor volledige feedback.']:lines;
      visible.forEach((s,i)=>text(p,s,x0,y0+i*leading,size));
      return over;
    }
    function cross(p,x,y,d=5){
      p.drawLine({start:{x:x-d,y:p.getHeight()-(y-d)},end:{x:x+d,y:p.getHeight()-(y+d)},thickness:1.3,color:ink});
      p.drawLine({start:{x:x-d,y:p.getHeight()-(y+d)},end:{x:x+d,y:p.getHeight()-(y-d)},thickness:1.3,color:ink});
    }
    function mark(p,score,xs,y,d=5){if([1,2,3].includes(score))cross(p,xs[score-1],y,d)}
    function date(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||'')?s.split('-').reverse().join('-'):String(s||'')}
    const checkMeta=(p,v,x0,y0,x1,y1,o)=>{if(one(p,v,x0,y0,x1,y1,o))metaOverflow=true};

    function drawParaaf(p,i,x0,y0,x1,y1){
      const strokes=c.signatures?.[i];
      if(!strokes?.length){checkMeta(p,c.initials[i],x0,y0,x1,y1,{center:true});return}
      const points=strokes.flat(),xs=points.map(v=>v[0]),ys=points.map(v=>v[1]);
      const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
      const w=right-left+14,h=bottom-top+14,s=Math.min((x1-x0-6)/w,(y1-y0-4)/h,.5);
      const ox=(x0+x1-(right-left)*s)/2,oy=(y0+y1-(bottom-top)*s)/2;
      const pos=([x,y])=>({x:ox+(x-left)*s,y:p.getHeight()-(oy+(y-top)*s)}),thickness=Math.max(.35,Math.min(1.7,7*s));
      for(const stroke of strokes){const first=pos(stroke[0]);p.drawCircle({...first,size:thickness/2,color:ink});for(let j=1;j<stroke.length;j++){const start=pos(stroke[j-1]),end=pos(stroke[j]);p.drawLine({start,end,thickness,color:ink});}if(stroke.length>1)p.drawCircle({...pos(stroke.at(-1)),size:thickness/2,color:ink});}
    }
    checkMeta(marsh,c.candidate,151.5,64.3,310.1,77.8);
    checkMeta(marsh,date(c.date),151.5,78.2,310.1,91.7);
    checkMeta(marsh,c.assessor1,378.4,64.3,523,77.8);
    checkMeta(marsh,c.assessor2,378.4,78.2,523,91.7);
    [133,153.6,174.2,201.6,229].forEach((y,i)=>mark(marsh,c.general[i],[348.3,419,487.8],y));
    generalOverflow=box(marsh,c.feedback,77.7,257.7,517.8,295.6);
    function marshDock(m,i){
      if(!m)return;
      const y=[465.5,602.8][i],label='Docking '+(i+1);
      let overflow=false;
      for(const [j,key] of ['gate','stop','type'].entries())overflow=one(marsh,m[key],151.5,y+j*27.4,218.6,y+(j+1)*27.4,{center:true,size:9})||overflow;
      overflow=box(marsh,m.feedback,224.2,y+14,517.8,y+81)||overflow;
      mark(marsh,m.score,[185,330.5,481.4],y+95.5);
      if(overflow||m.registration||m.airline||m.photo)extra.set(label,{m,optional:false});
    }
    marshDock(c.marsh[0],0);marshDock(c.marsh[1],1);
    one(marsh,r.marsh.total,122.5,749.4,162.5,786.1,{center:true,size:12,f:bold});
    if(c.finalizedAt&&r.marsh.complete)cross(marsh,198.8,r.marsh.pass?767.4:780.3,3.8);
    [[218.6,310.1],[310.6,407],[407.5,523]].forEach(([x0,x1],i)=>drawParaaf(marsh,i,x0,764,x1,785.5));
    checkMeta(vdgsCriteria,date(c.date),159.6,44.6,420.8,66.3);
    checkMeta(vdgsCriteria,c.candidate,159.6,66.9,420.8,88.5);
    checkMeta(vdgsCriteria,[c.assessor1,c.assessor2].filter(Boolean).join(' / '),508.4,66.9,769.5,88.5);
    // The original company cell is deliberately left blank.
    const top=[76.1,187.7,289.3,390.7],markY=[159.2,265.8,367.4,473.2],bottom=[173.3,274.9,376.3,486.7];
    systems.forEach((k,i)=>{
      const m=c.vdgs[k];if(!m)return;let overflow=false;
      for(const [j,key] of ['gate','stop','type'].entries())overflow=one(vdgs,m[key],150.9,top[i]+j*13.9,312.8,top[i]+(j+1)*13.9,{center:true,size:9})||overflow;
      overflow=box(vdgs,m.feedback,319,top[i]+13.7,782.5,bottom[i]-2)||overflow;
      mark(vdgs,m.score,[112,193,274],markY[i]);
      if(overflow||m.registration||m.airline||m.photo)extra.set(systemLabel(k),{m,optional:false});
    });
    one(vdgs,r.vdgs.total,114.4,507.6,168.9,547.9,{center:true,size:12,f:bold});
    if(c.finalizedAt&&r.vdgs.complete)cross(vdgs,r.vdgs.pass?194.8:245.5,540.2,3.8);
    [[366.2,465.1],[529.9,620.5],[695.6,787.7]].forEach(([x0,x1],i)=>drawParaaf(vdgs,i,x0,507.6,x1,547.9));
    c.marsh.slice(2).forEach((m,i)=>{if(m)extra.set('Docking '+(i+3)+' (optioneel)',{m,optional:true})});
    // Append extra data separately so none of the original pages are resized, redrawn or covered.
    if(metaOverflow||generalOverflow||extra.size||!c.finalizedAt){
      let page,y;
      function newAppendix(){page=out.addPage([595.32,841.92]);y=42;text(page,'Bijlage - aanvullende gegevens',42,y,18,bold,black);y+=29;text(page,c.finalizedAt?'Assessor App | Aanvulling op oorspronkelijke formulieren':'Assessor App | CONCEPT - niet afgerond',42,y,10,bold,black);y+=24;}
      function room(h){if(y+h>795)newAppendix()}
      function paragraph(value,{size=10,f=font,gap=5}={}){for(const l of wrap(value,510,size,f)){room(size+4);text(page,l,42,y,size,f,black);y+=size+4}y+=gap}
      newAppendix();
      paragraph('Kandidaat: '+(c.candidate||'-')+' | Datum: '+(date(c.date)||'-'));
      paragraph('Assessor 1: '+(c.assessor1||'-')+' | Assessor 2: '+(c.assessor2||'-'));
      if(c.initials.some(Boolean))paragraph('Getypte parafen: '+c.initials.map(v=>v||'-').join(' / '));
      if(generalOverflow){room(36);paragraph('Algemene feedback',{size:12,f:bold});paragraph(c.feedback)}
      for(const [label,{m,optional}] of extra){
        room(75);paragraph(label,{size:13,f:bold});
        paragraph('VOP: '+(m.gate||'-')+' | Stopstreep: '+(m.stop||'-')+' | Vliegtuigtype: '+(m.type||'-'));
        if(m.registration||m.airline)paragraph('Registratie: '+(m.registration||'-')+' | Maatschappij: '+(m.airline||'-'));
        paragraph('Beoordeling: '+([1,2,3].includes(m.score)?['','1 - Onvoldoende','2 - Voldoende','3 - Goed'][m.score]:'Niet beoordeeld')+(optional?' (telt niet mee voor de eindscore)':''));
        if(m.feedback)paragraph('Feedback: '+m.feedback);
        if(m.photo){
          try{const im=await out.embedJpg(m.photo),s=Math.min(1,510/im.width,240/im.height);room(im.height*s+12);page.drawImage(im,{x:42,y:page.getHeight()-y-im.height*s,width:im.width*s,height:im.height*s});y+=im.height*s+12}
          catch{paragraph('Foto kon niet worden opgenomen in dit PDF-bestand.')}
        }
        y+=8;
      }
    }
    out.setTitle('Assessor App - Profcheck '+(c.finalizedAt?'afgerond':'concept'));
    out.setCreator('Assessor App');return out.save();
  }
  let exporting=false;
  async function download(c,r,systems,systemLabel){
    if(exporting)return;exporting=true;
    c=JSON.parse(JSON.stringify(c));r=JSON.parse(JSON.stringify(r));
    const button=document.querySelector('[data-original-pdf]');if(button){button.disabled=true;button.textContent='PDF voorbereiden…'}
    try{
      const templates=await getTemplates();
      if(!templates.marsh||!templates.vdgs)throw Error('Importeer eerst beide oorspronkelijke PDF-sjablonen via Beheer → Originele PDF-formulieren.');
      const bytes=await build(templates,c,r,systems,systemLabel);
      const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const a=document.createElement('a');
      a.href=url;a.download='Assessor-profcheck-'+(c.date||'concept')+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    }catch(e){alert(e.message||'PDF-export mislukt.')}
    finally{exporting=false;const b=document.querySelector('[data-original-pdf]');if(b){b.disabled=false;b.textContent='Originele PDF exporteren'}}
  }
  if(typeof document!=='undefined'){document.addEventListener('change',handleImport);document.addEventListener('click',handleRemove)}
  return {settingsHTML,refreshSettings,download,build,validateTemplate,importTemplates};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=originalPdf;

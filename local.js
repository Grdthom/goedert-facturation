// Version hébergée hors de Claude (GitHub Pages) : factures et réglages dans le
// stockage du navigateur, PDF par le menu de partage du téléphone.
{
const PRE='goedert:',copy=o=>o&&JSON.parse(JSON.stringify(o)),subs=new Set();
const get=p=>{const v=localStorage.getItem(PRE+p);return v===null?undefined:JSON.parse(v)};
const put=(p,d)=>{localStorage.setItem(PRE+p,JSON.stringify(d));fire()};
const keys=()=>Object.keys(localStorage).filter(k=>k.startsWith(PRE)).map(k=>k.slice(PRE.length));
const fire=()=>subs.forEach(f=>f());
const snap=p=>{const d=get(p);return{id:p.split('/').pop(),exists:d!==undefined,data:()=>copy(d),metadata:{fromCache:false,hasPendingWrites:false}}};
const sub=f=>{subs.add(f);queueMicrotask(f);return()=>subs.delete(f)};
addEventListener('storage',e=>{if(!e.key||e.key.startsWith(PRE))fire()});
const db={
 doc:p=>({id:p.split('/').pop(),path:p,get:async()=>snap(p),set:async d=>put(p,d),
  update:async d=>{const o=get(p);if(!o)throw{code:'invalid_argument'};put(p,{...o,...d})},
  delete:async()=>{localStorage.removeItem(PRE+p);fire()},
  acquire:async()=>({acquired:true}),onSnapshot:f=>sub(()=>f(snap(p)))}),
 collection:c=>({onSnapshot:f=>sub(()=>f({docs:keys().filter(k=>k.startsWith(c+'/')).map(snap),metadata:{fromCache:false}}))})};
const TYPES={pdf:'application/pdf',csv:'text/csv',json:'application/json'};
async function save({filename,data}){
 const file=new File([data],filename,{type:TYPES[filename.split('.').pop()]||'application/octet-stream'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){
  try{await navigator.share({files:[file]});return{status:'saved'}}
  catch(e){if(e.name==='AbortError')throw{code:'declined'}} // autre refus : téléchargement classique
 }
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=filename;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),60000);return{status:'saved'}}
window.claude={note:'Vos factures sont enregistrées sur cet appareil uniquement. Faites une sauvegarde dans Réglages.',use:async n=>n==='db'?db:n==='downloads'?{save}:null};
navigator.storage?.persist?.().catch(()=>{});

// Sauvegarde et restauration, dans Réglages
const box=document.createElement('section');
box.innerHTML=`<h2>Sauvegarde</h2><p class="note">Les factures restent dans ce navigateur, sur cet appareil. Effacer ses données les supprime : gardez une copie.</p>
<div class="acts"><button id="bk">Sauvegarder les factures</button><button id="rsb">Restaurer une sauvegarde</button><input type="file" id="rs" accept=".json,application/json" hidden></div><p class="note" id="bkmsg" role="status"></p>`;
document.getElementById('set').append(box);
const $=i=>document.getElementById(i),msg=t=>$('bkmsg').textContent=t;
$('bk').onclick=async()=>{const d=new Date(),n=[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
 try{await save({filename:`Sauvegarde Goedert ${n}.json`,data:JSON.stringify({app:'goedert',docs:Object.fromEntries(keys().map(k=>[k,get(k)]))})});msg('Sauvegarde créée.')}catch{msg('Sauvegarde annulée.')}};
$('rsb').onclick=()=>$('rs').click();
$('rs').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const j=JSON.parse(await f.text());if(j.app!=='goedert'||!j.docs)throw 0;let n=0,k=0;
  for(const[p,d]of Object.entries(j.docs)){if(!/^(factures|reglages)\/[A-Za-z0-9_-]+$/.test(p)||!d||typeof d!=='object')continue;
   if(get(p)!==undefined){k++;continue}localStorage.setItem(PRE+p,JSON.stringify(d));n++}
  fire();msg(`${n} élément(s) restauré(s)`+(k?`, ${k} déjà présent(s) et laissé(s) tels quels.`:'.'))}
 catch{msg('Ce fichier n’est pas une sauvegarde de l’application.')}};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}

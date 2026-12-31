// On-phone storage with the same interface the page uses for its database.
{
const K='gym-data',subs=[];let mem=null;
const load=()=>{if(!mem)mem=JSON.parse(localStorage.getItem(K)||'{}');return mem};
const save=d=>{try{localStorage.setItem(K,JSON.stringify(d))}catch{throw{code:'quota_exceeded'}}mem=d;subs.forEach(([c,f])=>f(snap(c)))};
const isO=x=>x&&typeof x==='object'&&!Array.isArray(x),mg=(a,b)=>{const o={...a};for(const k in b)o[k]=isO(b[k])?mg(isO(o[k])?o[k]:{},b[k]):b[k];return o};
const snap=c=>({docs:Object.entries(load()).filter(([k])=>k.startsWith(c+'/')).map(([k,v])=>({id:k.slice(c.length+1),data:()=>v})),metadata:{fromCache:false}});
const col=c=>({orderBy(){return this},limit(){return this},onSnapshot(f){subs.push([c,f]);f(snap(c))}});
const doc=p=>({get:async()=>({exists:p in load(),metadata:{fromCache:false}}),set:async d=>save({...load(),[p]:d}),update:async d=>{if(!(p in load()))throw{code:'invalid_argument'};save({...load(),[p]:mg(load()[p],d)})}});
window.claude={use:async n=>n==='db'?{collection:col,doc}:null};
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
addEventListener('DOMContentLoaded',()=>{
 const $=i=>document.getElementById(i),say=(m)=>{$('bmsg').textContent=m};let pending=null;
 $('bsave').onclick=async()=>{const t=new Date(),n=`gym-log-${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}.json`,f=new File([JSON.stringify({app:'gym-log',data:load()})],n,{type:'application/json'});
  try{if(navigator.canShare?.({files:[f]}))await navigator.share({files:[f]});else{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}say('')}catch(e){if(e.name!=='AbortError')say('The backup could not be saved. Try again.')}};
 $('bload').onclick=()=>$('bfile').click();
 $('bfile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;$('bok').hidden=true;
  try{const j=JSON.parse(await f.text());if(j.app!=='gym-log'||!isO(j.data)||!Object.entries(j.data).every(([k,v])=>/^(exercises|days|settings)\/[\w-]+$/.test(k)&&isO(v)))throw 0;pending=j.data;const n=Object.keys(pending).filter(k=>k.startsWith('days/')).length;say(`This backup has ${n} day${n===1?'':'s'}. It will be combined with what is on this phone. Where the same set is in both, the backup wins.`);$('bok').hidden=false}catch{say('That file is not a gym log backup.')}};
 $('bok').onclick=()=>{try{save(mg(load(),pending));say('Backup restored.')}catch{say('There is not enough space to restore this backup.')}pending=null;$('bok').hidden=true};
});
}

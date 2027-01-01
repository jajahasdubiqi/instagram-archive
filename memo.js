// Memo mode: tap anything on the page to pin a numbered note. Notes stay in this browser only.
{
const KEY='igarc-memo';
const css=`
#mtog{font:inherit;text-transform:inherit;letter-spacing:inherit;color:var(--mut);background:none;padding:0;border:0;cursor:pointer}
#mtog:hover,body.memo #mtog{color:var(--ink)}
body.memo #mtog::before{content:"— "}
body.memo{cursor:crosshair}
body.memo #list:hover .r{opacity:1}
body.memo a,body.memo button,body.memo .n{cursor:crosshair}
.mpin{position:absolute;z-index:25;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:var(--ink);color:var(--bg);font:600 11px/22px "Noto Sans KR",sans-serif;text-align:center;pointer-events:auto;cursor:pointer;box-shadow:0 0 0 2px var(--bg)}
body:not(.memo) .mpin{display:none}
#mbox{position:absolute;z-index:31;display:flex;gap:6px;background:var(--bg);border:1px solid var(--ink);padding:6px;width:min(320px,90vw)}
#mbox input{flex:1;font:16px "Noto Sans KR",sans-serif;color:var(--ink);background:none;border:0;border-bottom:1px solid var(--mut);min-height:32px;padding:0 2px}
#mbox button,#mpanel button{font:14px "Noto Sans KR",sans-serif;color:var(--ink);background:none;border:0;cursor:pointer;min-height:32px;padding:0 4px}
#mpanel{position:fixed;right:20px;bottom:20px;z-index:30;width:min(380px,calc(100vw - 40px));max-height:min(60vh,520px);display:none;flex-direction:column;background:var(--bg);border:1px solid var(--ink);font:14px/1.4 "Noto Sans KR",sans-serif}
body.memo #mpanel{display:flex}
#mpanel header{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--line,#ccc)}
#mpanel header span{color:var(--mut)}
#mlist{overflow:auto;padding:4px 12px;flex:1}
#mlist .it{display:grid;grid-template-columns:26px minmax(0,1fr) auto;gap:2px 8px;padding:8px 0;border-bottom:1px solid var(--line,#ddd)}
#mlist .it:last-child{border-bottom:0}
#mlist .no{font-weight:600}
#mlist .wh{color:var(--mut);font-size:12px;grid-column:2;overflow-wrap:anywhere}
#mlist .tx{grid-column:2;overflow-wrap:anywhere}
#mlist .ac{grid-column:3;grid-row:1/3;display:flex;flex-direction:column;align-items:flex-end}
#mlist .ac button{color:var(--mut);min-height:26px}
#mlist .emp{color:var(--mut);padding:10px 0}
#mpanel footer{display:flex;gap:12px;padding:6px 12px;border-top:1px solid var(--line,#ccc)}
#mpanel .min #mlist,#mpanel.min footer{display:none}
#mpanel.min #mlist{display:none}
#mhint{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:32;background:var(--ink);color:var(--bg);font:13px "Noto Sans KR",sans-serif;padding:6px 12px;display:none}
@media(max-width:860px){#mpanel{right:10px;left:10px;bottom:56px;width:auto;max-height:45vh}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const mk=(t,a={},h='')=>{const e=document.createElement(t);Object.assign(e,a);if(h)e.innerHTML=h;return e};
const tog=mk('button',{id:'mtog',type:'button',textContent:'Memo'});
const panel=mk('section',{id:'mpanel'},`<header><b>Memo</b><span id="mcount"></span><button type="button" id="mmin">Hide list</button></header><div id="mlist"></div><footer><button type="button" id="mcopy">Copy all</button><button type="button" id="mclear">Clear</button><button type="button" id="mexit">Done</button></footer>`);
const hint=mk('div',{id:'mhint'});
const cnt=document.getElementById('count');if(cnt)cnt.before(tog);else document.body.append(tog);
document.body.append(panel,hint);
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let notes=[];try{notes=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){notes=[]}
const upd=()=>{tog.textContent=notes.length?'Memo ('+notes.length+')':'Memo'};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(notes))}catch(e){}};
const viewName=()=>document.body.classList.contains('system')?'System':'Index'+(document.getElementById('crumb')&&!document.getElementById('crumb').hidden?' ('+document.getElementById('crumb').querySelector('b')?.textContent+')':'');
const vkey=()=>document.body.classList.contains('system')?'system':'index';
function describe(el){
  const r=el.closest('a.r');if(r)return 'Post '+(r.querySelector('.a')?.textContent||'')+' · '+r.getAttribute('href');
  const n=el.closest('.n');if(n)return 'Tree box “'+(n.querySelector('text')?.textContent||'')+'”';
  const t=(el.innerText||el.textContent||'').trim().replace(/\s+/g,' ');
  const tag=el.tagName.toLowerCase()+(el.id?'#'+el.id:'')+(el.classList.length&&typeof el.className==='string'?'.'+[...el.classList].join('.'):'');
  return t?`${tag} “${t.length>50?t.slice(0,49)+'…':t}”`:tag;
}
function flash(m){hint.textContent=m;hint.style.display='block';clearTimeout(flash.t);flash.t=setTimeout(()=>hint.style.display='none',1800)}
function pins(){
  document.querySelectorAll('.mpin').forEach(p=>p.remove());
  const k=vkey(),W=document.documentElement.clientWidth;
  notes.forEach((n,i)=>{if(n.v!==k)return;const p=mk('div',{className:'mpin',textContent:i+1,title:n.text});p.dataset.i=i;p.style.left=Math.min(n.x*W/n.w,W-14)+'px';p.style.top=n.y+'px';document.body.appendChild(p)});
}
function list(){
  $('mcount').textContent=notes.length?notes.length+(notes.length>1?' notes':' note'):'';
  $('mlist').innerHTML=notes.length?notes.map((n,i)=>`<div class="it" data-i="${i}"><span class="no">${i+1}</span><span class="wh">${esc(n.view)} · ${esc(n.target)}</span><span class="tx">${esc(n.text)}</span><span class="ac"><button type="button" data-a="edit">Edit</button><button type="button" data-a="del">Delete</button></span></div>`).join(''):'<p class="emp">Tap anything on the page to add a note.</p>';
  pins();upd();
}
function box(x,y,init,done){
  $('mbox')?.remove();
  const b=mk('form',{id:'mbox'},`<input type="text" placeholder="What to fix here" aria-label="Note"><button type="submit">Save</button><button type="button" data-x>Cancel</button>`);
  const W=document.documentElement.clientWidth;b.style.left=Math.max(8,Math.min(x+14,W-Math.min(320,W*.9)-8))+'px';b.style.top=(y+14)+'px';
  document.body.appendChild(b);const inp=b.querySelector('input');inp.value=init||'';inp.focus();
  b.addEventListener('submit',e=>{e.preventDefault();const v=inp.value.trim();b.remove();if(v)done(v)});
  b.querySelector('[data-x]').addEventListener('click',()=>b.remove());
  inp.addEventListener('keydown',e=>{if(e.key==='Escape')b.remove()});
}
const mine=el=>el.closest('#mpanel,#mbox,#mtog,#mhint');
function onClick(e){
  if(!document.body.classList.contains('memo'))return;
  const t=e.target;if(mine(t))return;
  e.preventDefault();e.stopPropagation();
  const pin=t.closest('.mpin');
  if(pin){const i=+pin.dataset.i;box(e.pageX,e.pageY,notes[i].text,v=>{notes[i].text=v;save();list()});return}
  const x=e.pageX,y=e.pageY,target=describe(t),view=viewName(),v=vkey(),w=document.documentElement.clientWidth;
  box(x,y,'',text=>{notes.push({x,y,w,v,view,target,text,at:Date.now()});save();list();flash('Note '+notes.length+' saved')});
}
document.addEventListener('click',onClick,true);
for(const ev of ['mousedown'])document.addEventListener(ev,e=>{if(document.body.classList.contains('memo')&&!mine(e.target)&&e.target.closest('a,button,input,.n'))e.preventDefault()},true);
function setMemo(on){document.body.classList.toggle('memo',on);if(on){list();flash('Memo on: tap anything to add a note')}else{$('mbox')?.remove()}}
tog.addEventListener('click',()=>setMemo(!document.body.classList.contains('memo')));
$('mexit').addEventListener('click',()=>setMemo(false));
$('mmin').addEventListener('click',()=>{const m=panel.classList.toggle('min');$('mmin').textContent=m?'Show list':'Hide list'});
$('mlist').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=+b.closest('.it').dataset.i;
  if(b.dataset.a==='del'){notes.splice(i,1);save();list()}
  else{const r=b.getBoundingClientRect();box(r.left+scrollX-300,r.top+scrollY,notes[i].text,v=>{notes[i].text=v;save();list()})}});
$('mcopy').addEventListener('click',async()=>{
  if(!notes.length){flash('No notes yet');return}
  const txt='Archive site fixes ('+location.href.split('#')[0]+')\n'+notes.map((n,i)=>`${i+1}. [${n.view}] ${n.target}\n   → ${n.text}`).join('\n');
  try{await navigator.clipboard.writeText(txt);flash('Copied '+notes.length+(notes.length>1?' notes':' note'))}
  catch(e){const ta=mk('textarea');ta.value=txt;ta.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}ta.remove();flash(ok?'Copied '+notes.length+' notes':'Couldn’t copy. Select the list and copy it by hand.')}
});
$('mclear').addEventListener('click',()=>{const b=$('mclear');if(b.dataset.s){notes=[];save();list();b.textContent='Clear';delete b.dataset.s}else{b.textContent='Tap again to clear all';b.dataset.s=1;setTimeout(()=>{b.textContent='Clear';delete b.dataset.s},3000)}});
addEventListener('hashchange',()=>setTimeout(pins,50));
new MutationObserver(()=>{if(document.body.classList.contains('memo'))pins()}).observe(document.body,{attributes:true,attributeFilter:['class']});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(pins,200)});
upd();
}

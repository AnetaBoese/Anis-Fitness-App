'use strict';
/* Meine Bowl – alle Daten liegen nur auf diesem Gerät (localStorage). */

// ---------- Helfer ----------
const $=s=>document.querySelector(s), KEY='meine-bowl-v1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=s=>{const n=parseFloat(String(s??'').replace(',','.'));return Number.isFinite(n)&&n>=0?n:0};
const fmt=(n,d=0)=>Number(n||0).toLocaleString('de-DE',{maximumFractionDigits:d});
const inp=n=>n?String(Math.round(n*100)/100).replace('.',','):'';
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const day=s=>{const[a,b,c]=s.split('-');return new Date(+a,b-1,+c)};
const add=(s,n)=>{const d=day(s);d.setDate(d.getDate()+n);return iso(d)};
const today=()=>iso(new Date()), wd=s=>(day(s).getDay()+6)%7;
const WD=['Mo','Di','Mi','Do','Fr','Sa','So'];
const short=s=>`${WD[wd(s)]} ${day(s).getDate()}.${day(s).getMonth()+1}.`;
const MEALS=['Frühstück','Mittag','Abend','Snack'];
const COL=['#f2785c','#7fa650','#b8264f','#e79a2f'];

// ---------- Startdaten ----------
const F=(id,n,k,p,c,f,fav,last,u)=>({id,n,k,p,c,f,fav,last,u,typ:1});
const EX=(n,lo=8,hi=12,step=2.5)=>({n,lo,hi,step});
function fresh(){return{v:1,setup:0,goal:{k:2000,p:80,s:10000},
 foods:[
  F('skyr','Skyr natur',65,11,4,.2,1,250),F('avo','Avocado',170,2,2,16,1,80),
  F('ei','Ei',155,13,1,11,1,58,{n:'Stück',g:58}),F('korn','Körniger Frischkäse',100,12.5,3,4,1,200),
  F('ingwer','Ingwer-Shot',45,.3,10,0,1,60,{n:'Shot',g:60}),
  F('hafer','Haferflocken',372,13.5,59,7,0,50),F('banane','Banane',93,1,20,.3,0,120),
  F('walnuss','Walnüsse',690,15,11,65,0,20),F('para','Paranüsse',675,14,4,67,0,5,{n:'Stück',g:5}),
  F('oel','Olivenöl',900,0,0,100,0,10,{n:'EL',g:12}),F('reis','Reis, gekocht',130,2.7,28,.3,0,180),
  F('quinoa','Quinoa, gekocht',120,4.4,19,1.9,0,180),F('kart','Kartoffeln, gekocht',75,2,15,.1,0,250),
  F('tofu','Tofu natur',140,14,2,8.5,0,150),F('lachs','Lachsfilet, roh',200,20,0,13,0,130),F('huhn','Hähnchenbrust ohne Haut, roh',110,23,0,2,0,150)],
 meals:[],log:{},steps:{},kg:{},wo:{},backup:'',
 ex:{hip:EX('Hip Thrust',8,12,5),press:EX('Beinpresse',8,12,5),rdl:EX('Rumänisches Kreuzheben'),split:EX('Bulgarian Split Squat'),abd:EX('Abduktoren',12,15,2.5),
  lat:EX('Latzug'),row:EX('Rudern am Kabel'),face:EX('Face Pulls',12,15),schulter:EX('Schulterdrücken'),biz:EX('Bizepscurls',8,12,1),triz:EX('Trizepsdrücken')},
 types:[{id:'pil',n:'Pilates',ex:[]},{id:'bein',n:'Beine & Po',ex:['hip','press','rdl','split','abd']},{id:'ruecken',n:'Oberkörper: Rücken',ex:['lat','row','face','schulter']},{id:'sauna',n:'Ruhetag & Sauna',ex:[],rest:1},{id:'arme',n:'Rücken & Arme',ex:['lat','row','biz','triz']},{id:'ruhe',n:'Ruhetag',ex:[],rest:1}],
 plan:['pil','bein','ruecken','sauna','bein','arme','ruhe']}}
let S;
const okData=o=>o&&o.v===1&&Array.isArray(o.foods)&&Array.isArray(o.types)&&Array.isArray(o.meals)&&Array.isArray(o.plan)&&o.plan.length===7&&['goal','log','steps','kg','wo','ex'].every(k=>o[k]&&typeof o[k]==='object');
try{const raw=localStorage.getItem(KEY);S=raw?JSON.parse(raw):fresh();if(!okData(S)){localStorage.setItem(KEY+'-defekt',raw);S=fresh()}}catch{S=fresh()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch{toast('Speichern nicht möglich: Speicher voll oder privater Modus');return false}}
let tab='heute',D=today(),seen=today(),week=0,exSel='';
let tt;function toast(t){const e=$('#toast');e.textContent=t;try{e.hidePopover();}catch{}try{e.showPopover()}catch{}clearTimeout(tt);tt=setTimeout(()=>{try{e.hidePopover()}catch{}},2600)}

// ---------- Rechnen ----------
const val=(e,k)=>e[k]*e.g/100;
const sum=(d)=>(S.log[d]||[]).reduce((a,e)=>{for(const k of'kpcf')a[k]+=val(e,k);return a},{k:0,p:0,c:0,f:0});
const food=id=>S.foods.find(f=>f.id===id);
const entry=(f,g,m)=>({id:uid(),fid:f.id,n:f.n,g,m,k:f.k,p:f.p,c:f.c,f:f.f});
const amount=(f,g)=>f&&f.u&&Math.abs(g/f.u.g-Math.round(g/f.u.g*2)/2)<.01?`${fmt(g/f.u.g,1)} ${f.u.n}`:`${fmt(g)} g`;
const nowMeal=()=>{const h=new Date().getHours();return h<11?0:h<15?1:h>=17&&h<22?2:3};
const type=id=>S.types.find(t=>t.id===id)||S.types[0];
const valid=s=>s&&s.r>0;
const e1=s=>s.w*(1+s.r/30);
function history(x,before){return Object.keys(S.wo).filter(d=>(!before||d<before)&&(S.wo[d].s?.[x]||[]).some(valid)).sort().map(d=>({d,s:S.wo[d].s[x].filter(valid)}))}
const best=s=>s.reduce((a,b)=>e1(b)>e1(a)?b:a);
function tip(x,last){const e=S.ex[x],w=Math.max(...last.s.map(s=>s.w)),t=last.s.filter(s=>s.w===w);
 if(!w)return `Ziel: ${e.lo}–${e.hi} Wiederholungen`;
 return t.length>1&&t.every(s=>s.r>=e.hi)?`Bereit zum Steigern: ${fmt(w+e.step,2)} kg probieren`:`Bleib bei ${fmt(w,2)} kg, Ziel ${e.lo}–${e.hi} Wiederholungen`}

// ---------- Schüssel ----------
function bowl(){
 const L=S.log[D]||[],tot=sum(D).k,scale=Math.max(S.goal.k,tot)||1,H=122;let y=150,out='';
 MEALS.forEach((n,i)=>{const k=L.filter(e=>e.m===i).reduce((a,e)=>a+val(e,'k'),0);if(!k)return;const h=k/scale*H;y-=h;out+=`<rect x="0" y="${y}" width="320" height="${h+1}" fill="${COL[i]}"/>`;if(h>17)out+=`<text x="160" y="${y+h/2+5}" text-anchor="middle" font-size="14" font-weight="700" fill="${i===2?'#fff':'#221a05'}">${n}</text>`});
 return `<svg id="bowl" viewBox="0 0 320 172" role="img" aria-label="${fmt(tot)} von ${fmt(S.goal.k)} Kilokalorien"><defs><clipPath id="cp"><path d="M22 28H298C296 96 246 150 160 150S24 96 22 28Z"/></clipPath></defs><path d="M110 150h100l-9 18H119Z" fill="#fff"/><path d="M10 20H310C308 106 252 160 160 160S12 106 10 20Z" fill="#fff"/><g clip-path="url(#cp)"><rect width="320" height="160" fill="#f1ead3"/>${out}</g><rect x="4" y="14" width="312" height="15" rx="7.5" fill="#fff" stroke="#e8d9a6"/></svg>`}

// ---------- Ansichten ----------
const ICON={heute:'<path d="M3 11h18a9 9 0 0 1-18 0ZM8 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4"/>',training:'<path d="M6.5 7v10M17.500 7v10M3.500 9.500v5M20.500 9.500v5M6.500 12h11"/>',verlauf:'<path d="M4 4v16h16M8 15l4-5 3 3 5-7"/>',mehr:'<path d="M4 7h16M4 12h16M4 17h16"/>'};
const NAME={heute:'Heute',training:'Training',verlauf:'Verlauf',mehr:'Mehr'};
function render(){
 $('#app').innerHTML={heute:vHeute,training:vTraining,verlauf:vVerlauf,mehr:vMehr}[tab]();
 $('#nav').innerHTML=Object.keys(NAME).map(k=>`<button data-a="tab" data-v="${k}" ${k===tab?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${NAME[k]}</button>`).join('')}
const dayNav=()=>`<div class="row"><button data-a="day" data-v="-1" aria-label="Tag zurück">‹</button><h2 class="g" style="text-align:center">${D===today()?'Heute':D===add(today(),-1)?'Gestern':short(D)}</h2><button data-a="day" data-v="1" aria-label="Tag vor" ${D>=today()?'disabled style="opacity:.25"':''}>›</button></div>`;

function vHeute(){
 const t=sum(D),left=S.goal.k-t.k,L=S.log[D]||[],fav=S.foods.filter(f=>f.fav),W=S.wo[D],ty=type(W?.t||S.plan[wd(D)]);
 return `<div class="top">${dayNav()}${bowl()}
 <div class="big"><b>${fmt(Math.abs(left))}</b>${left>=0?'kcal übrig':'kcal über dem Tagesziel'}</div>
 <p class="mut" style="text-align:center">${fmt(t.k)} von ${fmt(S.goal.k)} kcal gegessen</p>
 <div class="row" style="margin-top:14px"><b class="g">Protein</b><span class="num">${fmt(t.p)} von ${fmt(S.goal.p)} g</span></div><div class="bar"><i style="width:${Math.min(100,t.p/(S.goal.p||1)*100)}%"></i></div>
 <p class="mut" style="margin-top:8px">Kohlenhydrate ${fmt(t.c)} g, Fett ${fmt(t.f)} g</p></div>
 <section><div class="two"><button class="pri" data-a="scan">Barcode scannen</button><button data-a="search">Essen suchen</button></div></section>
 <section><h2>Schnell eintragen</h2><div class="quick">${S.meals.map(m=>`<button data-a="meal" data-v="${esc(m.id)}"><b>${esc(m.n)}</b><span class="mut">Mahlzeit, ${fmt(m.it.reduce((a,e)=>a+val(e,'k'),0))} kcal</span></button>`).join('')}${fav.map(f=>`<button data-a="gram" data-v="${esc(f.id)}"><b>${esc(f.n)}</b><span class="mut">zuletzt ${amount(f,f.last||100)}</span></button>`).join('')}</div></section>
 <section><h2>Gegessen</h2>${L.length?MEALS.map((n,i)=>{const M=L.filter(e=>e.m===i);return M.length?`<div class="row" style="margin-top:10px"><h3 class="g">${n}</h3><button class="quiet" data-a="saveMeal" data-v="${i}">Als Mahlzeit merken</button></div><div class="list">${M.map(e=>`<button class="item" data-a="edit" data-v="${esc(e.id)}"><span class="g">${esc(e.n)}<br><span class="mut">${amount(food(e.fid),e.g)}, ${fmt(val(e,'p'))} g Protein</span></span><b>${fmt(val(e,'k'))} kcal</b></button>`).join('')}</div>`:''}).join(''):'<p class="mut">Noch nichts eingetragen. Tippe oben auf ein Lebensmittel.</p>'}</section>
 <section><h2>Dein Tag</h2><button class="item" data-a="tab" data-v="training" style="border-block:1px solid var(--line)"><span class="g">Training<br><span class="mut">${esc(ty.n)}</span></span><b>${W?.done?'Erledigt':'Öffnen'}</b></button>
 <div class="two" style="margin-top:14px"><label>Schritte<input id="steps" inputmode="numeric" placeholder="Ziel ${fmt(S.goal.s)}" value="${S.steps[D]||''}" data-c="steps"></label><label>Gewicht (kg)<input id="kg" inputmode="decimal" placeholder="optional" value="${inp(S.kg[D])}" data-c="kg"></label></div></section>`}

function vTraining(){
 const W=S.wo[D]||{},ty=type(W.t||S.plan[wd(D)]),own=Object.keys(W.s||{}).filter(x=>!ty.ex.includes(x)&&S.ex[x]&&W.s[x].some(valid));
 return `<div class="top">${dayNav()}<h1 style="margin-top:10px">${esc(ty.n)}</h1><p style="margin-top:6px">${W.done?'Erledigt. Stark!':ty.ex.length?'Gewicht und Wiederholungen eintragen. Der Haken übernimmt die grauen Werte vom letzten Mal.':'Heute gibt es nichts zu loggen, nur abhaken.'}</p></div>
 <section><label>Etwas anderes trainiert?<select id="wtype" data-c="wtype">${S.types.map(t=>`<option value="${esc(t.id)}" ${t===ty?'selected':''}>${esc(t.n)}</option>`).join('')}</select></label></section>
 <section>${[...ty.ex,...own].filter(x=>S.ex[x]).map(x=>exCard(x,W)).join('')}
 <div style="display:grid;gap:10px;margin-top:18px"><button class="${W.done?'':'pri'} wide" data-a="done">${W.done?'Doch nicht erledigt':'Training erledigt'}</button><button class="wide" data-a="editType" data-v="${esc(ty.id)}">Übungen für „${esc(ty.n)}“ ändern</button></div></section>`}
function exCard(x,W){
 const e=S.ex[x],h=history(x,D),last=h[h.length-1],cur=W.s?.[x]||[],n=Math.max(3,cur.length,last?last.s.length:0);
 return `<div class="ex"><h3>${esc(e.n)}</h3>${last?`<p class="mut">${short(last.d)}: ${last.s.map(s=>`${fmt(s.w,2)} kg × ${s.r}`).join(', ')}</p><p class="tip">${tip(x,last)}</p>`:`<p class="mut">Erstes Mal: Gewicht so wählen, dass ${e.lo}–${e.hi} Wiederholungen schwer, aber sauber gehen.</p>`}
 <div class="set mut" aria-hidden="true"><span></span><span style="text-align:center">kg</span><span style="text-align:center">Wdh.</span><span></span></div>
 ${Array.from({length:n},(_,i)=>{const c=cur[i]||{},p=last&&(last.s[i]||last.s[last.s.length-1]);return `<div class="set"><span class="mut">${i+1}</span><input id="w-${esc(x)}-${i}" aria-label="${esc(e.n)} Satz ${i+1} Kilogramm" inputmode="decimal" data-c="set" data-x="${esc(x)}" data-i="${i}" data-k="w" value="${valid(c)&&!c.w?'0':inp(c.w)}" placeholder="${p?fmt(p.w,2):''}"><input id="r-${esc(x)}-${i}" aria-label="${esc(e.n)} Satz ${i+1} Wiederholungen" inputmode="numeric" data-c="set" data-x="${esc(x)}" data-i="${i}" data-k="r" value="${c.r||''}" placeholder="${p?p.r:e.lo}"><button class="${valid(c)?'ok':''}" data-a="tick" data-x="${esc(x)}" data-i="${i}" aria-pressed="${!!valid(c)}" aria-label="Satz ${i+1} abhaken">✓</button></div>`}).join('')}
 <button class="quiet" data-a="addSet" data-x="${esc(x)}" data-i="${n}">+ Satz</button></div>`}

function line(pts,unit){ // pts: [{d,v}]
 if(pts.length<2)return `<p class="mut">Ab zwei Einträgen siehst du hier eine Kurve.</p>`;
 const W=600,H=170,t=pts.map(p=>+day(p.d)),v=pts.map(p=>p.v);let a=Math.min(...v),b=Math.max(...v);const pad=Math.max((b-a)*.15,.5);a-=pad;b+=pad;
 const X=i=>14+(t[i]-t[0])/(t[t.length-1]-t[0])*(W-28),Y=x=>24+(b-x)/(b-a)*(H-56),n=v.length-1;
 return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Von ${fmt(v[0],1)} auf ${fmt(v[n],1)} ${unit}"><polyline points="${v.map((x,i)=>X(i)+','+Y(x)).join(' ')}" fill="none" stroke="var(--rasp)" stroke-width="4" stroke-linejoin="round"/>${v.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x)}" r="5" fill="var(--rasp)"/>`).join('')}<g fill="var(--ink)" font-size="24"><text x="4" y="${H-4}">${short(pts[0].d)}</text><text x="${W-4}" y="${H-4}" text-anchor="end">${short(pts[n].d)}</text></g></svg><p class="mut">${fmt(v[0],1)} → <b>${fmt(v[n],1)} ${unit}</b></p>`}
function vVerlauf(){
 const mon=add(today(),-wd(today())-7*week),ds=WD.map((_,i)=>add(mon,i)),T=ds.map(sum),on=ds.map((d,i)=>d<today()&&T[i].k>0),n=on.filter(Boolean).length;
 const av=k=>n?T.reduce((a,t,i)=>a+(on[i]?t[k]:0),0)/n:0,k=av('k'),p=av('p');
 const bars=(key,goal,cls)=>{const m=Math.max(goal,...T.map(t=>t[key]))*1.08||1;return `<div class="days"><span class="goal" style="bottom:calc(22px + (100% - 44px)*${goal/m})"></span>${T.map((t,i)=>`<div><span class="mut num" style="font-size:13px;position:relative;z-index:1;background:var(--bg)">${t[key]?fmt(t[key]):''}</span><i class="${cls}" style="height:calc((100% - 44px)*${t[key]/m});flex:none"></i><span style="line-height:22px">${WD[i]}</span></div>`).join('')}</div>`};
 const planned=ds.filter(d=>!type(S.plan[wd(d)]).rest).length,done=ds.filter(d=>S.wo[d]?.done&&!type(S.wo[d].t||S.plan[wd(d)]).rest).length;
 const end=ds[6],notes=[],flat=[];
 if(n){notes.push(`Im Schnitt ${fmt(k)} kcal und ${fmt(p)} g Protein an ${n} ${n===1?'Tag':'Tagen'}.`);if(p<S.goal.p*.9)notes.push(`Beim Protein fehlen dir im Schnitt ${fmt(S.goal.p-p)} g pro Tag.`);else notes.push('Dein Proteinziel hast du im Schnitt so gut wie erreicht.')}
 for(const x in S.ex){const h=history(x,add(end,1));if(!h.length||h[h.length-1].d<mon)continue;const b=h.map(q=>e1(best(q.s))),l=b.length;
  if(l>=4&&Math.max(...b.slice(-3))<=b[l-4]&&b[l-1]>0)flat.push(S.ex[x].n);
  else if(l>=2&&b[l-1]>Math.max(...b.slice(0,-1)))notes.push(`${S.ex[x].n}: neue Bestleistung mit ${fmt(best(h[l-1].s).w,2)} kg × ${best(h[l-1].s).r}.`)}
 if(flat.length)notes.push(`Seit 3 Einheiten ohne Steigerung: ${flat.join(', ')}.${n&&p<S.goal.p*.85?' Das niedrige Protein könnte mitspielen.':' Schau auf Schlaf, Pausen und saubere Wiederholungen.'}`);
 const kg=Object.keys(S.kg).sort(),byW={};kg.forEach(d=>(byW[add(d,-wd(d))]??=[]).push(S.kg[d]));const wk=Object.keys(byW).sort().slice(-12).map(d=>({d,v:byW[d].reduce((a,b)=>a+b)/byW[d].length}));
 const xs=Object.keys(S.ex).filter(x=>history(x).length);if(!xs.includes(exSel))exSel=xs[0]||'';
 const st=ds.map(d=>S.steps[d]).filter(Boolean);
 return `<div class="top"><div class="row"><button data-a="week" data-v="1" aria-label="Woche zurück">‹</button><h2 class="g" style="text-align:center">${week?`${short(mon)} bis ${short(end)}`:'Diese Woche'}</h2><button data-a="week" data-v="-1" aria-label="Woche vor" ${week?'':'disabled style="opacity:.25"'}>›</button></div>
 <div class="two" style="margin-top:12px"><div class="stat"><b>${n?fmt(k):'–'}</b>kcal pro Tag</div><div class="stat"><b>${n?fmt(p)+' g':'–'}</b>Protein pro Tag</div><div class="stat"><b>${done} von ${planned}</b>Trainings</div><div class="stat"><b>${st.length?fmt(st.reduce((a,b)=>a+b)/st.length):'–'}</b>Schritte pro Tag</div></div></div>
 <section><h2>Wochenrückblick</h2><div class="note">${notes.length?notes.map(x=>`<p>${esc(x)}</p>`).join(''):'<p>Sobald du einen ganzen Tag eingetragen hast, steht hier deine Auswertung.</p>'}</div><p class="mut" style="margin-top:8px">Der Schnitt zählt nur abgeschlossene Tage mit Einträgen, also nicht den heutigen.</p></section>
 <section><h2>Kalorien</h2>${bars('k',S.goal.k,'')}</section><section><h2>Protein</h2>${bars('p',S.goal.p,'p')}<p class="mut">Gestrichelt: dein Tagesziel</p></section>
 <section><h2>Kraft</h2>${xs.length?`<select id="exsel" aria-label="Übung" data-c="exsel">${xs.map(x=>`<option value="${esc(x)}" ${x===exSel?'selected':''}>${esc(S.ex[x].n)}</option>`).join('')}</select>${line(history(exSel).slice(-20).map(h=>({d:h.d,v:e1(best(h.s))})),'kg')}<p class="mut">Geschätztes Maximum für eine Wiederholung, berechnet aus deinem besten Satz. So sind 50 kg × 12 und 55 kg × 8 vergleichbar.</p>`:'<p class="mut">Logge dein erstes Training, dann erscheint hier deine Kraftkurve.</p>'}</section>
 <section><h2>Gewicht im Wochenschnitt</h2>${line(wk,'kg')}</section>`}

function vMehr(){
 return `<div class="top"><h1>Mehr</h1></div>
 <section><h2>Essen</h2><div class="list"><button class="item" data-a="foods"><span class="g">Meine Lebensmittel</span><b>${S.foods.length}</b></button><button class="item" data-a="recipe"><span class="g">Neues Rezept berechnen</span></button>${S.meals.map(m=>`<div class="row"><span class="g">${esc(m.n)}<br><span class="mut">gemerkte Mahlzeit</span></span><button class="quiet" data-a="delMeal" data-v="${esc(m.id)}">Löschen</button></div>`).join('')}</div></section>
 <section><h2>Trainingsplan</h2>${WD.map((w,i)=>`<div class="row" style="margin-bottom:8px"><b style="width:30px">${w}</b><select class="g" id="plan${i}" aria-label="Plan ${w}" data-c="plan" data-i="${i}">${S.types.map(t=>`<option value="${esc(t.id)}" ${S.plan[i]===t.id?'selected':''}>${esc(t.n)}</option>`).join('')}</select></div>`).join('')}<div class="list">${S.types.filter(t=>!t.rest).map(t=>`<button class="item" data-a="editType" data-v="${esc(t.id)}"><span class="g">${esc(t.n)}</span><span class="mut">${t.ex.length} Übungen</span></button>`).join('')}<button class="item" data-a="newType"><span class="g">+ Neues Training</span></button></div></section>
 <section><h2>Einstellungen</h2><div class="list"><button class="item" data-a="goals"><span class="g">Tagesziele</span><span class="mut">${fmt(S.goal.k)} kcal, ${fmt(S.goal.p)} g Protein</span></button></div></section>
 <section><h2>Backup</h2><p class="mut" style="margin-bottom:12px">Deine Einträge liegen nur auf diesem Gerät. Sichere sie alle zwei Wochen, z. B. in „Dateien“. ${S.backup?`Letztes Backup: ${short(S.backup)}`:'Noch kein Backup erstellt.'}</p><div class="two"><button class="pri" data-a="export">Backup sichern</button><button data-a="import">Backup laden</button></div><input type="file" id="file" accept=".json,application/json" class="hide" data-c="file"></section>
 <section><p class="mut">Produktdaten beim Scannen: Open Food Facts (ODbL). Barcode-Erkennung: zxing-wasm (MIT).</p></section>`}

// ---------- Eingabe-Fenster ----------
const dlg=$('#dlg');let cam=null,ctx={};
function open(html){stopCam();$('#sheet').innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function close(){if(dlg.open)dlg.close()}
const head=t=>`<div class="row"><h2 class="g">${t}</h2><button data-a="close">Schließen</button></div>`;
const fld=(id,l,v,m='decimal',x='')=>`<label>${l}<input id="${id}" ${m?`inputmode="${m}"`:''} value="${esc(v)}" ${x}></label>`;
dlg.addEventListener('close',()=>{stopCam();render()});
dlg.addEventListener('click',e=>{if(e.target===dlg)close()});

function gramSheet(f,e){ // e = bestehender Eintrag
 const base=e?{...f,id:e.fid,n:e.n,k:e.k,p:e.p,c:e.c,f:e.f}:f,g=e?e.g:f.last||100,u=f?.u||null;
 ctx={k:'gram',f:base,u,e,unit:!!u&&Math.abs(g/u.g-Math.round(g/u.g*2)/2)<.01,m:e?e.m:nowMeal()};
 open(`${head(esc(base.n))}
 ${u?`<div class="seg" id="useg"><button data-a="unit" data-v="1">${esc(u.n)}</button><button data-a="unit" data-v="0">Gramm</button></div>`:''}
 <label><span id="glab"></span><input class="gram" id="g" inputmode="decimal" value="${inp(ctx.unit?g/u.g:g)}"></label>
 <p id="gres" style="text-align:center;font-size:18px"></p>
 <div class="seg" id="mseg">${MEALS.map((m,i)=>`<button data-a="mealSel" data-v="${i}">${m}</button>`).join('')}</div>
 ${base.typ&&!e?`<p class="mut">Das sind typische Werte. Für genaue Zahlen einmal die Werte von deiner Packung eintragen.</p>`:''}
 <button class="pri wide" data-a="gramSave">${e?'Änderung speichern':'Eintragen'}</button>
 ${e?'<button class="wide" data-a="gramDel">Eintrag löschen</button>':`<button class="quiet" data-a="foodEdit" data-v="${esc(base.id)}">Nährwerte bearbeiten</button>`}`);
 gramUpd();const i=$('#g');i.focus();i.select()}
const gramVal=()=>num($('#g').value)*(ctx.unit?ctx.u.g:1);
function gramUpd(){const g=gramVal(),f=ctx.f;$('#glab').textContent=ctx.unit?`Anzahl (1 ${ctx.u.n} = ${fmt(ctx.u.g,1)} g)`:'Menge in Gramm';$('#gres').innerHTML=`<b>${fmt(f.k*g/100)} kcal</b>, ${fmt(f.p*g/100,1)} g Protein`;
 document.querySelectorAll('#useg button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.v==='1')===ctx.unit));document.querySelectorAll('#mseg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===ctx.m))}

function listHtml(q){q=q.trim().toLowerCase();const L=S.foods.filter(f=>f.n.toLowerCase().includes(q)).sort((a,b)=>(b.fav||0)-(a.fav||0)||a.n.localeCompare(b.n,'de'));
 return L.length?L.map(f=>`<button class="item" data-a="${ctx.pick}" data-v="${esc(f.id)}"><span class="g">${esc(f.n)}<br><span class="mut">${fmt(f.p,1)} g Protein pro 100 g</span></span><b>${fmt(f.k)} kcal</b></button>`).join(''):'<p class="mut" style="padding:14px 0">Nicht dabei. Scanne die Packung oder lege es neu an.</p>'}
function searchSheet(pick,title){ctx={k:'search',pick};open(`${head(title)}<input id="q" type="search" placeholder="Suchen" aria-label="Lebensmittel suchen" autocomplete="off"><div class="two"><button data-a="scan">Barcode scannen</button><button data-a="foodNew">Neu anlegen</button></div><div class="list" id="res">${listHtml('')}</div>`)}

function foodSheet(f,msg=''){
 ctx={k:'food',f};const isNew=!food(f.id);
 open(`${head(isNew?'Neues Lebensmittel':'Nährwerte bearbeiten')}${msg?`<p class="note">${esc(msg)}</p>`:''}
 ${fld('fn','Name',f.n||'','')}<p class="mut">Werte pro 100 g (oder 100 ml), wie auf der Packung:</p>
 <div class="two">${fld('fk','Kalorien (kcal)',inp(f.k))}${fld('fp','Protein (g)',inp(f.p))}${fld('fc','Kohlenhydrate (g)',inp(f.c))}${fld('ff','Fett (g)',inp(f.f))}</div>
 <p class="mut">Wenn du es stückweise isst (optional):</p><div class="two">${fld('un','Einheit',f.u?.n||'','','placeholder="z. B. Stück"')}${fld('ug','Gewicht davon (g)',inp(f.u?.g))}</div>
 <label class="row" style="font-size:16px"><input type="checkbox" id="fav" ${f.fav?'checked':''} style="width:24px;min-height:24px;margin:0;accent-color:var(--rasp)"> Als Schnellknopf auf „Heute“ zeigen</label>
 <button class="pri wide" data-a="foodSave">Speichern</button>${isNew?'':'<button class="wide" data-a="foodDel">Lebensmittel löschen</button>'}`)}
function foodSave(){
 const f=ctx.f,n=$('#fn').value.trim(),k=num($('#fk').value);if(!n)return toast('Bitte einen Namen eingeben');
 const p=num($('#fp').value),c=num($('#fc').value),fa=num($('#ff').value);
 if(k>950||p+c+fa>105)return toast('Das kann pro 100 g nicht stimmen. Bitte Werte prüfen.');
 if(!k&&p+c+fa>2)return toast('Die Kalorien fehlen noch');
 const ug=num($('#ug').value),un=$('#un').value.trim(),isNew=!food(f.id);
 const changed=k!==f.k||p!==f.p||c!==f.c||fa!==f.f;
 Object.assign(f,{n,k,p,c,f:fa,fav:$('#fav').checked?1:0,u:ug&&un?{n:un,g:ug}:undefined});if(changed)f.typ=0;f.last||=f.u?f.u.g:100;
 if(isNew)S.foods.push(f);save();if(isNew)gramSheet(f);else{close();toast('Gespeichert')}}

// Rezept
function recipeSheet(r){ctx={k:'recipe',r:r||{n:'',it:[],tot:'',por:''}};const R=ctx.r,s=R.it.reduce((a,i)=>a+i.g,0),k=R.it.reduce((a,i)=>a+i.k*i.g/100,0),p=R.it.reduce((a,i)=>a+i.p*i.g/100,0);
 open(`${head('Rezept berechnen')}${fld('rn','Name',R.n,'')}
 <div class="list">${R.it.map((i,x)=>`<div class="row"><span class="g">${esc(i.n)}<br><span class="mut">${fmt(i.g)} g, ${fmt(i.k*i.g/100)} kcal</span></span><button class="quiet" data-a="rDel" data-v="${x}">Entfernen</button></div>`).join('')||'<p class="mut" style="padding:12px 0">Noch keine Zutaten</p>'}</div>
 <label>Zutat<select id="rf">${S.foods.slice().sort((a,b)=>a.n.localeCompare(b.n,'de')).map(f=>`<option value="${esc(f.id)}">${esc(f.n)}</option>`).join('')}</select></label><div class="two" style="align-items:end">${fld('rg','Menge (g)','')}<button data-a="rAdd">Zutat dazu</button></div>
 <p><b>${fmt(k)} kcal</b>, ${fmt(p)} g Protein, ${fmt(s)} g Zutaten</p>
 <div class="two">${fld('rt','Gewicht fertig gekocht (g)',R.tot,'decimal',`placeholder="${fmt(s)}"`)}${fld('rp','Portionen',R.por,'decimal','placeholder="z. B. 4"')}</div>
 <p class="mut">Das fertige Gewicht macht es genauer, weil beim Kochen Wasser verdampft oder dazukommt.</p><button class="pri wide" data-a="rSave">Als Lebensmittel speichern</button>`)}
const rKeep=()=>Object.assign(ctx.r,{n:$('#rn').value,tot:$('#rt').value,por:$('#rp').value});

// Training bearbeiten
function typeSheet(t){ctx={k:'type',t};open(`${head('Übungen')}${fld('tn','Name',t.n,'')}<div class="list">${t.ex.filter(x=>S.ex[x]).map(x=>`<div class="row"><button class="item g" data-a="exEdit" data-v="${esc(x)}"><span class="g">${esc(S.ex[x].n)}<br><span class="mut">${S.ex[x].lo}–${S.ex[x].hi} Wdh., +${fmt(S.ex[x].step,2)} kg</span></span></button><button class="quiet" data-a="exOut" data-v="${esc(x)}">Entfernen</button></div>`).join('')}</div>
 <label>Vorhandene Übung<select id="exadd"><option value="">Auswählen</option>${Object.keys(S.ex).filter(x=>!t.ex.includes(x)).map(x=>`<option value="${esc(x)}">${esc(S.ex[x].n)}</option>`).join('')}</select></label>${fld('exnew','oder neue Übung','','','placeholder="z. B. Glute Kickbacks"')}
 <button data-a="exIn">Übung hinzufügen</button><button class="pri wide" data-a="typeSave">Fertig</button>`)}
function goalsSheet(first){ctx={k:'goals'};open(`${first?'<h2>Willkommen! Deine Tagesziele</h2><p class="mut">Du kannst sie später jederzeit unter „Mehr“ ändern.</p>':head('Tagesziele')}${fld('gk','Kalorien (kcal)',first?'':inp(S.goal.k),'numeric','placeholder="z. B. 2000"')}${fld('gp','Protein (g)',first?'':inp(S.goal.p),'numeric','placeholder="z. B. 80"')}${fld('gs','Schritte',inp(S.goal.s),'numeric')}<button class="pri wide" data-a="goalSave">Speichern</button>`)}

// ---------- Barcode ----------
function stopCam(){if(cam){cam.stop=true;cam.s?.getTracks().forEach(t=>t.stop());cam=null}}
let zx;function zxing(){return zx??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='scanner.js';s.onload=()=>{ZXingWASM.prepareZXingModule({overrides:{locateFile:p=>p.endsWith('.wasm')?new URL('scanner.wasm',location.href).href:p}});ok(ZXingWASM)};s.onerror=()=>{zx=null;no()};document.head.append(s)})}
const OPT={formats:['EAN13','EAN8','UPCA','UPCE'],maxNumberOfSymbols:1,tryHarder:true};
async function scanSheet(){
 open(`${head('Barcode scannen')}<video id="vid" playsinline muted></video><p id="smsg" role="status">Kamera startet …</p><label>Nummer unter dem Barcode<input id="code" inputmode="numeric" autocomplete="off"></label><div class="two"><button class="pri" data-a="codeGo">Nummer suchen</button><button data-a="snap">Foto vom Barcode</button></div><input type="file" id="snapf" accept="image/*" capture="environment" class="hide" data-c="snap">`);
 const c=cam={};
 try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280},height:{ideal:720}},audio:false});
  if(c.stop)return s.getTracks().forEach(t=>t.stop());c.s=s;const v=$('#vid');v.srcObject=s;await v.play();$('#smsg').textContent='Halte den Barcode ruhig vor die Kamera.';
  const Z=await zxing(),cv=document.createElement('canvas'),g=cv.getContext('2d',{willReadFrequently:true});
  while(!c.stop){if(v.videoWidth){cv.width=v.videoWidth;cv.height=v.videoHeight;g.drawImage(v,0,0);const r=await Z.readBarcodes(g.getImageData(0,0,cv.width,cv.height),OPT);if(!c.stop&&r[0]?.isValid){navigator.vibrate?.(60);return lookup(r[0].text)}}await new Promise(r=>setTimeout(r,180))}
 }catch(e){if(!c.stop&&$('#smsg')){$('#vid').classList.add('hide');$('#smsg').textContent='Die Kamera ist nicht verfügbar. Erlaube den Zugriff in den Einstellungen, mach ein Foto vom Barcode oder tippe die Nummer ein.'}}}
async function lookup(code){
 code=String(code).replace(/\D/g,'');if(code.length<8||code.length>14)return toast('Die Nummer hat 8 bis 13 Ziffern');
 stopCam();const norm=c=>String(c||'').replace(/^0+/,''),have=S.foods.find(f=>f.code&&norm(f.code)===norm(code));if(have)return gramSheet(have);
 open(`${head('Produkt wird gesucht')}<p role="status">Nummer ${code} …</p>`);const mark=ctx={k:'lookup'};
 const blank={id:uid(),n:'',code,fav:0},ab=new AbortController(),tm=setTimeout(()=>ab.abort(),9000);let msg,f=blank;
 try{const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,product_name_de,brands,nutriments`,{signal:ab.signal});
  if(!r.ok&&r.status!==404)throw 0;const j=await r.json(),p=j.product,N=p?.nutriments||{};
  if(j.status===1&&p){const x=k=>Math.round(num(N[k+'_100g'])*10)/10;f={...blank,n:[p.product_name_de||p.product_name,String(p.brands||'').split(',')[0]].filter(Boolean).join(', '),k:Math.round(x('energy-kcal')||x('energy-kj')/4.184),p:x('proteins'),c:x('carbohydrates'),f:x('fat')};
   msg=f.k?'Gefunden! Bitte kurz mit der Packung vergleichen, die Daten werden von Freiwilligen gepflegt.':'Produkt gefunden, aber ohne Nährwerte. Trag sie einmal von der Packung ein.'}
  else msg='Dieses Produkt kennt die Datenbank nicht. Trag die Werte einmal ein, danach erkennt die App den Barcode.';
 }catch{msg='Gerade kein Zugriff auf die Produktdatenbank. Du kannst die Werte von der Packung eintragen.'}
 clearTimeout(tm);if(dlg.open&&ctx===mark)foodSheet(f,msg)}

// ---------- Aktionen ----------
const wo=()=>{const w=S.wo[D]??={t:S.plan[wd(D)],s:{}};w.s??={};return w};
const setAt=(x,i)=>{const a=wo().s[x]??=[];while(a.length<=i)a.push({w:0,r:0});return a[i]};
const A={
 tab(v){tab=v;render();scrollTo(0,0)},day(v){const n=add(D,+v);if(n<=today())D=n;render()},week(v){week=Math.max(0,week+ +v);render()},close,
 scan:scanSheet,search(){searchSheet('gram','Was hast du gegessen?')},foods(){searchSheet('foodEdit','Meine Lebensmittel')},
 gram(v){gramSheet(food(v))},unit(v){const g=gramVal();ctx.unit=v==='1';$('#g').value=inp(ctx.unit?g/ctx.u.g:g);gramUpd()},mealSel(v){ctx.m=+v;gramUpd()},
 gramSave(){const g=gramVal();if(!g||g>5000)return toast('Bitte eine Menge eingeben');if(ctx.e){ctx.e.g=g;ctx.e.m=ctx.m}else(S.log[D]??=[]).push(entry(ctx.f,g,ctx.m));const f=food(ctx.f.id);if(f)f.last=g;save();close()},
 gramDel(){S.log[D]=S.log[D].filter(e=>e!==ctx.e);if(!S.log[D].length)delete S.log[D];save();close()},
 edit(v){const e=(S.log[D]||[]).find(e=>e.id===v);if(e)gramSheet(food(e.fid),e)},
 meal(v){const m=S.meals.find(m=>m.id===v);(S.log[D]??=[]).push(...m.it.map(e=>({...e,id:uid(),m:m.m})));save();render();toast(`${m.n} eingetragen`)},
 saveMeal(v){ctx={k:'meal',m:+v};open(`${head('Mahlzeit merken')}<p class="mut">Danach trägst du alles zusammen mit einem Tipp ein.</p>${fld('mn','Name','Mein '+MEALS[v],'')}<button class="pri wide" data-a="mealSave">Merken</button>`)},
 mealSave(){const n=$('#mn').value.trim();if(!n)return toast('Bitte einen Namen eingeben');S.meals.push({id:uid(),n,m:ctx.m,it:S.log[D].filter(e=>e.m===ctx.m).map(e=>({...e}))});save();close()},
 delMeal(v){S.meals=S.meals.filter(m=>m.id!==v);save();render()},
 foodNew(){foodSheet({id:uid(),n:ctx.k==='search'?$('#q').value.trim():'',fav:0})},foodEdit(v){foodSheet(food(v))},foodSave,
 foodDel(){S.foods=S.foods.filter(f=>f!==ctx.f);save();close();toast('Gelöscht. Alte Einträge bleiben erhalten.')},
 codeGo(){lookup($('#code').value)},snap(){$('#snapf').click()},
 recipe(){recipeSheet()},rAdd(){rKeep();const f=food($('#rf').value),g=num($('#rg').value);if(!f||!g)return toast('Bitte die Menge eingeben');ctx.r.it.push({n:f.n,g,k:f.k,p:f.p,c:f.c,f:f.f});recipeSheet(ctx.r)},rDel(v){rKeep();ctx.r.it.splice(+v,1);recipeSheet(ctx.r)},
 rSave(){rKeep();const R=ctx.r;if(!R.n.trim()||!R.it.length)return toast('Name und Zutaten fehlen noch');const s=R.it.reduce((a,i)=>a+i.g,0),t=num(R.tot)||s,q=num(R.por),f={id:uid(),n:R.n.trim(),fav:1,last:q?t/q:100,u:q?{n:'Portion',g:t/q}:undefined};for(const k of'kpcf')f[k]=R.it.reduce((a,i)=>a+i[k]*i.g,0)/t;S.foods.push(f);save();close();toast('Rezept gespeichert, du findest es unter „Heute“')},
 tick(_,b){const x=b.dataset.x,i=+b.dataset.i,s=setAt(x,i);if(valid(s)){s.r=0}else{const w=$(`[data-c=set][data-x="${CSS.escape(x)}"][data-i="${i}"][data-k=w]`),r=$(`[data-c=set][data-x="${CSS.escape(x)}"][data-i="${i}"][data-k=r]`);s.w=num(w.value||w.placeholder.replace(/\./g,''));s.r=Math.round(num(r.value||r.placeholder))}save();keep(render)},
 addSet(_,b){setAt(b.dataset.x,+b.dataset.i);save();keep(render)},
 done(){const w=wo();w.done=!w.done;save();render();if(w.done)scrollTo(0,0)},
 editType(v){typeSheet(S.types.find(t=>t.id===v))},newType(){const t={id:uid(),n:'Neues Training',ex:[]};S.types.push(t);save();typeSheet(t)},
 exOut(v){ctx.t.n=$('#tn').value.trim()||ctx.t.n;ctx.t.ex=ctx.t.ex.filter(x=>x!==v);save();typeSheet(ctx.t)},
 exIn(){const t=ctx.t,n=$('#exnew').value.trim();let x=$('#exadd').value;if(n){x=uid();S.ex[x]=EX(n)}if(!x)return toast('Wähle eine Übung oder gib eine neue ein');t.n=$('#tn').value.trim()||t.n;if(!t.ex.includes(x))t.ex.push(x);save();typeSheet(t)},
 typeSave(){if($('#exnew').value.trim()||$('#exadd').value)A.exIn();ctx.t.n=$('#tn').value.trim()||ctx.t.n;save();close()},
 exEdit(v){const t=ctx.t,e=S.ex[v];t.n=$('#tn').value.trim()||t.n;ctx={k:'ex',t,e};open(`${head('Übung bearbeiten')}${fld('xn','Name',e.n,'')}<div class="two">${fld('xl','Wiederholungen von',e.lo,'numeric')}${fld('xh','bis',e.hi,'numeric')}</div>${fld('xs','Steigerung (kg)',inp(e.step))}<button class="pri wide" data-a="exSave">Speichern</button>`)},
 exSave(){const e=ctx.e,lo=Math.round(num($('#xl').value)),hi=Math.round(num($('#xh').value));if(!lo||hi<lo)return toast('Bitte den Wiederholungsbereich prüfen');Object.assign(e,{n:$('#xn').value.trim()||e.n,lo,hi,step:num($('#xs').value)||2.5});save();typeSheet(ctx.t)},
 goals(){goalsSheet()},goalSave(){const k=num($('#gk').value),p=num($('#gp').value);if(k<1200||k>6000)return toast('Bitte ein Kalorienziel zwischen 1200 und 6000 eingeben');if(!p||p>400)return toast('Bitte ein Proteinziel eingeben');S.goal={k,p,s:num($('#gs').value)||10000};S.setup=1;save();close()},
 async export(){const name=`meine-bowl-${today()}.json`,file=new File([JSON.stringify(S)],name,{type:'application/json'});
  try{if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}S.backup=today();save();render()}catch(e){if(e.name!=='AbortError')toast('Backup hat nicht geklappt')}},
 import(){$('#file').click()},
 importGo(){S=ctx.o;S.setup=1;save();close();toast('Backup geladen')}
};
function keep(fn){const y=scrollY;fn();scrollTo(0,y)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b.dataset.v,b)});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='g')gramUpd();if(t.id==='q')$('#res').innerHTML=listHtml(t.value);
 if(t.dataset.c==='set'){const s=setAt(t.dataset.x,+t.dataset.i);s[t.dataset.k]=t.dataset.k==='r'?Math.round(num(t.value)):num(t.value);if(t.dataset.k==='r'&&s.r){const w=$(`#${CSS.escape(`w-${t.dataset.x}-${t.dataset.i}`)}`);if(!w.value&&w.placeholder){w.value=w.placeholder;s.w=num(w.value.replace(/\./g,''))}}const b=t.parentElement.querySelector('button');b.classList.toggle('ok',!!valid(s));b.setAttribute('aria-pressed',!!valid(s));save()}});
document.addEventListener('change',async e=>{const t=e.target,c=t.dataset.c;
 if(c==='steps'||c==='kg'){const v=c==='steps'?Math.round(num(t.value.replace(/\./g,''))):num(t.value);if(c==='kg'&&v&&(v<25||v>300)){t.value=inp(S.kg[D]);return toast('Bitte das Gewicht prüfen')}if(v)S[c][D]=v;else delete S[c][D];save()}
 if(c==='wtype'){wo().t=t.value;save();render()}
 if(c==='plan'){S.plan[+t.dataset.i]=t.value;save()}
 if(c==='exsel'){exSel=t.value;keep(render)}
 if(c==='snap'&&t.files[0]){const m=$('#smsg');m.textContent='Barcode wird gelesen …';try{const r=await(await zxing()).readBarcodes(t.files[0],OPT);if(r[0]?.isValid)lookup(r[0].text);else m.textContent='Kein Barcode erkannt. Geh näher ran oder tippe die Nummer ein.'}catch{m.textContent='Das Foto ließ sich nicht lesen. Tippe die Nummer ein.'}t.value=''}
 if(c==='file'&&t.files[0]){try{const o=JSON.parse(await t.files[0].text());if(!okData(o))throw 0;ctx={k:'imp',o};open(`${head('Backup laden?')}<p>Das Backup enthält ${Object.keys(o.log).length} Tage mit Essen und ${Object.keys(o.wo).length} Trainings. Es ersetzt alles, was gerade in der App steht.</p><button class="pri wide" data-a="importGo">Backup laden</button>`)}catch{toast('Das ist keine Backup-Datei dieser App')}t.value=''}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&dlg.open&&e.target.matches('input')){e.preventDefault();if(e.target.id==='code')return A.codeGo();if(e.target.id==='q')return e.target.blur();if(e.target.id==='rg')return A.rAdd();if(e.target.id==='exnew')return A.exIn();$('#sheet .pri')?.click()}});
// Nach Mitternacht automatisch auf den neuen Tag springen
document.addEventListener('visibilitychange',()=>{if(document.hidden)return stopCam();if(today()!==seen){if(D===seen)D=today();seen=today();if(!dlg.open)render()}});
render();
if(!S.setup)goalsSheet(true);
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});

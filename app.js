'use strict';
const APPV='2026-12-24.2';
/* Meine Bowl – alle Daten liegen nur auf diesem Gerät (localStorage). */

// ---------- Helfer ----------
const $=s=>document.querySelector(s), KEY='meine-bowl-v2';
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
const COL=['#ffae88','#a9c188','#b5446b','#ffd277'];

// ---------- Startdaten ----------
const F=(id,n,k,p,c,f,fav,last,u)=>({id,n,k,p,c,f,fav,last,u,typ:1});
const EX=(n,lo=8,hi=12,step=2.5)=>({n,lo,hi,step});
const BASE=()=>[{id:'cardio',n:'Cardio oder Kurs',ex:[]},{id:'ruhe',n:'Ruhetag',ex:[],rest:1}];
function fresh(){return{v:1,setup:0,name:'',goal:{k:2000,p:100,s:8000},restS:90,foods:[],meals:[],log:{},steps:{},kg:{},wo:{},backup:'',ex:{},types:[{id:'frei',n:'Training',ex:[]},...BASE()],plan:Array(7).fill('ruhe')}}
const slug=n=>n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const SMALL=/curl|seitheben|frontheben|face|butterfly|kickback|abdukt|addukt|waden|crunch|beinstreck|beinbeug/i;
function exId(n){const x=slug(n);S.ex[x]??=SMALL.test(n)?EX(n,10,15,2.5):EX(n,8,12,/kniebeuge|kreuzheben|beinpresse|hip thrust/i.test(n)?5:2.5);return x}
const TPL={
 po:{n:'Beine & Po Fokus',t:[['Beine & Po',['Hip Thrust','Beinpresse','Rumänisches Kreuzheben','Bulgarian Split Squat','Abduktoren']],['Oberkörper',['Latzug','Rudern am Kabel','Schulterdrücken','Face Pulls','Bizepscurls']]],p:['cardio',0,1,'ruhe',0,1,'ruhe']},
 gk:{n:'Ganzkörper, 3× pro Woche',t:[['Ganzkörper A',['Kniebeuge','Bankdrücken','Latzug','Rumänisches Kreuzheben','Seitheben']],['Ganzkörper B',['Beinpresse','Schulterdrücken','Rudern am Kabel','Hip Thrust','Bizepscurls']]],p:[0,'ruhe',1,'ruhe',0,'cardio','ruhe']},
 ou:{n:'Oberkörper/Unterkörper, 4×',t:[['Oberkörper',['Bankdrücken','Latzug','Schulterdrücken','Rudern am Kabel','Bizepscurls','Trizepsdrücken']],['Unterkörper',['Kniebeuge','Rumänisches Kreuzheben','Beinpresse','Beinbeuger sitzend','Wadenheben']]],p:[0,1,'ruhe',0,1,'cardio','ruhe']},
 ppl:{n:'Push/Pull/Beine, 6×',t:[['Push',['Bankdrücken','Schulterdrücken','Schrägbankdrücken','Seitheben','Trizepsdrücken']],['Pull',['Latzug','Rudern am Kabel','Face Pulls','Bizepscurls','Hammercurls']],['Beine',['Kniebeuge','Beinpresse','Rumänisches Kreuzheben','Beinbeuger sitzend','Wadenheben']]],p:[0,1,2,0,1,2,'ruhe']},
 frei:{n:'Ohne festen Plan',t:[['Training',[]]],p:['ruhe','ruhe','ruhe','ruhe','ruhe','ruhe','ruhe']}};
function applyTpl(k){const T=TPL[k];S.types=[...T.t.map(([n,l])=>({id:slug(n),n,ex:l.map(exId)})),...BASE()];S.plan=T.p.map(v=>typeof v==='number'?S.types[v].id:v)}
let S;
const okData=o=>o&&o.v===1&&Array.isArray(o.foods)&&Array.isArray(o.types)&&Array.isArray(o.meals)&&Array.isArray(o.plan)&&o.plan.length===7&&['goal','log','steps','kg','wo','ex'].every(k=>o[k]&&typeof o[k]==='object');
try{const raw=localStorage.getItem(KEY);S=raw?JSON.parse(raw):fresh();if(!okData(S)){localStorage.setItem(KEY+'-defekt',raw);S=fresh()}}catch{S=fresh()}
function fill(){S.water??={};S.pet??={n:''};if(S.starter)S.pet.first??=S.starter;S.goal.w??=2000;if(S.starter&&(!S.pet.n||S.pet.n==='Mochi'))S.pet.n=STARTERS[S.starter].n}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch{toast('Speichern nicht möglich: Speicher voll oder privater Modus');return false}}
let tab='heute',D=today(),seen=today(),week=0,exSel='';
let tt;function toast(t){const e=$('#toast');e.textContent=t;try{e.hidePopover();}catch{}try{e.showPopover()}catch{}clearTimeout(tt);tt=setTimeout(()=>{try{e.hidePopover()}catch{}},2600)}

// ---------- Rechnen ----------
const val=(e,k)=>e[k]*e.g/100;
const sum=(d)=>(S.log[d]||[]).reduce((a,e)=>{for(const k of'kpcf')a[k]+=val(e,k);return a},{k:0,p:0,c:0,f:0});
const own=id=>S.foods.find(f=>f.id===id),DBI=new Map(DB.map(f=>[f.id,f])),food=id=>own(id)||DBI.get(id);
const mine=f=>{let o=own(f.id);if(!o){o={...f};S.foods.push(o)}return o};
const per=f=>f.u&&!f.cat?`${fmt(f.k*f.u.g/100)} kcal pro ${esc(f.u.n)}`:`${fmt(f.k)} kcal pro 100 g`;
const entry=(f,g,m)=>({id:uid(),fid:f.id,n:f.n,g,m,k:f.k,p:f.p,c:f.c,f:f.f});
const amount=(f,g)=>f&&f.u&&Math.abs(g/f.u.g-Math.round(g/f.u.g*2)/2)<.01?`${fmt(g/f.u.g,1)} ${f.u.n}`:`${fmt(g)} g`;
const nowMeal=()=>{const h=new Date().getHours();return h<11?0:h<15?1:h>=17&&h<22?2:3};
const type=id=>S.types.find(t=>t.id===id)||S.types[0];
const valid=s=>s&&s.r>0&&!s.o; // o = eingetippt, aber noch nicht abgehakt
const e1=s=>s.w*(1+s.r/30);
function history(x,before){return Object.keys(S.wo).filter(d=>(!before||d<before)&&(S.wo[d].s?.[x]||[]).some(valid)).sort().map(d=>({d,s:S.wo[d].s[x].filter(valid)}))}
const best=s=>s.reduce((a,b)=>e1(b)>e1(a)?b:a);
function tip(x,last){const e=S.ex[x],w=Math.max(...last.s.map(s=>s.w)),t=last.s.filter(s=>s.w===w);
 if(!w)return `Ziel: ${e.lo}–${e.hi} Wiederholungen`;
 return t.length>1&&t.every(s=>s.r>=e.hi)?`Bereit zum Steigern: ${fmt(w+e.step,2)} kg probieren`:`Bleib bei ${fmt(w,2)} kg, Ziel ${e.lo}–${e.hi} Wiederholungen`}

// ---------- Zeichnungen (48 x 48) ----------
const ART={
 avo:'<path d="M24 3c6 0 8 7 11 14 3 6 6 10 6 15 0 8-7 14-17 14S7 40 7 32c0-5 3-9 6-15 3-7 5-14 11-14Z" fill="#5f7d42"/><path d="M24 7c4 0 6 6 8 12 3 6 5 9 5 13 0 6-5 10-13 10s-13-4-13-10c0-4 2-7 5-13 2-6 4-12 8-12Z" fill="#dfe9a6"/><circle cx="24" cy="31" r="7.500" fill="#8a5638"/><circle cx="21.500" cy="28.500" r="2" fill="#b98261"/>',
 ei:'<path d="M23 5c9-2 12 5 17 11 5 7 4 16-3 20-5 3-9 7-16 6C11 41 4 35 4 26S11 8 23 5Z" fill="#fff" stroke="#f3ddd4"/><circle cx="24" cy="24" r="9.500" fill="#ffb937"/><path d="M18 22c1-3 3-4 5-4" stroke="#ffe3a0" stroke-width="2.500" stroke-linecap="round" fill="none"/>',
 skyr:'<path d="M8 18h32l-4 23c0 2-2 3-4 3H16c-2 0-4-1-4-3Z" fill="#9fc0d8"/><path d="M10 29h28l-1.500 8h-25Z" fill="#fff" opacity=".75"/><path d="M5 18c0-5 6-5 8-8 3-5 8-1 9-5 3 2 3 5 7 5 5 0 5 4 9 4 3 0 5 1 5 4Z" fill="#fff" stroke="#e8dcdc"/><circle cx="32" cy="10" r="4" fill="#5d6fa6"/>',
 korn:'<path d="M6 22h36c0 13-7 21-18 21S6 35 6 22Z" fill="#f29bb2"/><g fill="#fff" stroke="#ecdcd8"><circle cx="13" cy="20" r="6"/><circle cx="22" cy="15" r="7"/><circle cx="32" cy="17" r="6.500"/><circle cx="37" cy="22" r="4"/><circle cx="20" cy="22" r="5"/><circle cx="28" cy="23" r="5"/></g><path d="M4 23h40v3H4Z" fill="#e27f9b"/>',
 ingwer:'<path d="M13 6h22l-3 35c0 2-2 3-4 3h-8c-2 0-4-1-4-3Z" fill="#fff" stroke="#ecd9cf"/><path d="M14.500 17h19l-2 23c0 1-1 2-2.500 2h-10c-1.500 0-2.500-1-2.500-2Z" fill="#ffc44d"/><circle cx="34" cy="11" r="9" fill="#ffe27a"/><circle cx="34" cy="11" r="6.500" fill="#fff3b5"/><path d="M34 5v12M28 11h12M30 7l8 8M38 7l-8 8" stroke="#ffd24d"/>',
 hafer:'<path d="M5 22h38c0 13-8 21-19 21S5 35 5 22Z" fill="#a9c188"/><g fill="#eccb98" stroke="#cfa368"><ellipse cx="14" cy="19" rx="7" ry="4" transform="rotate(-20 14 19)"/><ellipse cx="25" cy="15" rx="7" ry="4" transform="rotate(15 25 15)"/><ellipse cx="35" cy="19" rx="7" ry="4" transform="rotate(-12 35 19)"/><ellipse cx="23" cy="21" rx="7" ry="4"/></g>',
 banane:'<path d="M37 5c6 18-4 36-28 36-3 0-4-4-1-5C22 33 30 24 32 7Z" fill="#ffd55c"/><path d="M35 8c4 14-5 28-24 31" stroke="#eab13a" stroke-width="1.500" fill="none"/><path d="M32 8l1-5h4l1 4Z" fill="#8a5638"/>',
 lachs:'<path d="M6 31C6 17 20 9 35 8c5 0 8 4 7 9-2 14-13 23-28 23-5 0-8-4-8-9Z" fill="#ff9b7d"/><path d="M14 38c0-9 7-18 16-29M24 38c0-8 6-17 14-25M8 28c3-5 7-10 13-15" stroke="#ffd4c4" stroke-width="2.500" fill="none" stroke-linecap="round"/>',
 nuss:'<path d="M24 5c12 0 18 9 18 19S35 44 24 44 6 34 6 24 12 5 24 5Z" fill="#c98f5e"/><path d="M24 6v37M16 12c-6 5 2 8-3 13s3 8 2 13M32 12c6 5-2 8 3 13s-3 8-2 13" stroke="#8a5638" stroke-width="2.200" fill="none" stroke-linecap="round"/>',
 bowl:'<circle cx="17" cy="18" r="8" fill="#b5446b"/><circle cx="31" cy="17" r="9" fill="#a9c188"/><circle cx="31" cy="17" r="4" fill="#8a5638"/><path d="M4 21h40c0 14-8 22-20 22S4 35 4 21Z" fill="#fff" stroke="#f0d9d4"/><path d="M8 29h32" stroke="#ffae88" stroke-width="3"/>',
 apfel:'<path d="M24 14c-6-5-18-2-18 11 0 11 8 19 13 19 2 0 3-1 5-1s3 1 5 1c5 0 13-8 13-19 0-13-12-16-18-11Z" fill="#e2566a"/><path d="M24 14c0-4 1-7 4-10" stroke="#8a5638" stroke-width="2.500" fill="none" stroke-linecap="round"/><path d="M27 10c2-6 8-7 12-6-1 5-6 8-12 6Z" fill="#7fa650"/><path d="M12 23c1-4 3-5 6-6" stroke="#ffc2ca" stroke-width="3" stroke-linecap="round" fill="none"/>',
 erdbeere:'<path d="M24 44C14 40 5 27 8 18c2-6 9-7 16-4 7-3 14-2 16 4 3 9-6 22-16 26Z" fill="#e2566a"/><path d="M24 15c-5 3-10 2-13-2 4-1 6-3 9-4l4-5 4 5c3 1 5 3 9 4-3 4-8 5-13 2Z" fill="#7fa650"/><g fill="#ffe3a0"><ellipse cx="16" cy="23" rx="1.300" ry="2"/><ellipse cx="25" cy="22" rx="1.300" ry="2"/><ellipse cx="33" cy="24" rx="1.300" ry="2"/><ellipse cx="20" cy="31" rx="1.300" ry="2"/><ellipse cx="29" cy="32" rx="1.300" ry="2"/><ellipse cx="24" cy="38" rx="1.300" ry="2"/></g>',
 zitrus:'<circle cx="24" cy="25" r="19" fill="#ff9f45"/><circle cx="24" cy="25" r="15.500" fill="#ffe5bd"/><g fill="#ffb45f"><path d="M24 23 18 12q6-3 12 0Z"/><path d="M26 24 32 13q6 4 6 11Z"/><path d="M26 26h12q0 7-6 11Z"/><path d="M24 27l6 11q-6 3-12 0Z"/><path d="M22 26 16 37q-6-4-6-11Z"/><path d="M22 24H10q0-7 6-11Z"/></g>',
 pfirsich:'<circle cx="24" cy="27" r="17" fill="#ffae88"/><path d="M24 10c11 4 15 24 0 34 14 0 18-9 17-18-1-10-9-16-17-16Z" fill="#f2829c" opacity=".7"/><path d="M25 11c0-6 8-9 14-7-2 6-8 9-14 7Z" fill="#8faa6c"/>',
 melone:'<path d="M4 16h40c0 14-8 25-20 25S4 30 4 16Z" fill="#7fa650"/><path d="M7 16h34c0 12-7 21-17 21S7 28 7 16Z" fill="#fff4dc"/><path d="M9 16h30c0 10-6 18-15 18S9 26 9 16Z" fill="#f0657c"/><g fill="#43202f"><ellipse cx="17" cy="21" rx="1.200" ry="2"/><ellipse cx="24" cy="25" rx="1.200" ry="2"/><ellipse cx="31" cy="21" rx="1.200" ry="2"/></g>',
 tomate:'<circle cx="24" cy="27" r="17" fill="#e8584f"/><path d="M24 14l-4 5-1-5-7 1 5-5 7-1V4l3 5 7 1 4 5-7-1-2 5Z" fill="#587340"/><path d="M12 26c0-4 2-6 4-7" stroke="#ffb5ac" stroke-width="3" stroke-linecap="round" fill="none"/>',
 gruen:'<path d="M20 26h8l3 17H17Z" fill="#b9d08f"/><g fill="#7fa650"><circle cx="13" cy="21" r="9"/><circle cx="35" cy="21" r="9"/><circle cx="24" cy="14" r="10"/></g><circle cx="24" cy="24" r="9" fill="#93b865"/>',
 wurzel:'<path d="M32 15c5 5 1 11-5 16L9 44c-3 2-6-1-4-4l12-19c4-6 10-11 15-6Z" fill="#ff9147"/><path d="M16 27l5 4M23 20l4 4" stroke="#d96d28" stroke-width="2" stroke-linecap="round"/><path d="M31 16c-3-6 0-11 3-13 2 3 2 6 1 9 3-4 6-5 10-4-1 5-6 9-14 8Z" fill="#7fa650"/>',
 kase:'<path d="M4 27 34 9c6 2 10 8 10 16v15H4Z" fill="#ffd15c"/><path d="M4 27h40v13H4Z" fill="#ffc033"/><g fill="#e89f1c"><circle cx="14" cy="34" r="3.500"/><circle cx="32" cy="33" r="4"/><circle cx="30" cy="19" r="3"/></g>',
 milch:'<path d="M15 4h18v8l4 8v22c0 1-1 2-2 2H13c-1 0-2-1-2-2V20l4-8Z" fill="#fff" stroke="#e8dcdc"/><path d="M11 24h26v12H11Z" fill="#9fc0d8"/><path d="M15 4h18v5H15Z" fill="#f29bb2"/>',
 fleisch:'<path d="M30 7c10 0 14 8 12 16-2 9-11 15-19 13-4-1-8-5-8-11C15 15 21 7 30 7Z" fill="#d98a5b"/><path d="M19 31 10 40" stroke="#fff3e2" stroke-width="6" stroke-linecap="round"/><circle cx="8" cy="39" r="4" fill="#fff3e2"/><circle cx="11" cy="43" r="4" fill="#fff3e2"/><path d="M23 18c2-4 5-5 8-5" stroke="#f3bd97" stroke-width="3" stroke-linecap="round" fill="none"/>',
 korner:'<path d="M5 23h38c0 13-8 21-19 21S5 36 5 23Z" fill="#b5446b"/><path d="M7 23c0-9 7-14 17-14s17 5 17 14Z" fill="#fff" stroke="#f0dcc8"/><path d="M12 21q4-6 9-2t9-3 7 5" stroke="#ecc27a" stroke-width="2.500" fill="none" stroke-linecap="round"/>',
 brot:'<path d="M9 22C2 18 5 8 15 8h18c10 0 13 10 6 14v18c0 2-1 3-3 3H12c-2 0-3-1-3-3Z" fill="#c98547"/><path d="M13 21c-5-3-3-9 3-9h16c6 0 8 6 3 9v18H13Z" fill="#f7d9a8"/>',
 bohne:'<path d="M5 23h38c0 13-8 21-19 21S5 36 5 23Z" fill="#a9c188"/><g fill="#d99a6c" stroke="#b97747"><circle cx="13" cy="20" r="5"/><circle cx="23" cy="16" r="5"/><circle cx="33" cy="19" r="5"/><circle cx="18" cy="22" r="4.500"/><circle cx="28" cy="22" r="4.500"/></g><path d="M4 23h40v3H4Z" fill="#93b065"/>',
 suess:'<rect x="9" y="5" width="30" height="38" rx="4" fill="#7a452f"/><g fill="#96593e"><rect x="12" y="8" width="11" height="9" rx="2"/><rect x="25" y="8" width="11" height="9" rx="2"/><rect x="12" y="19" width="11" height="9" rx="2"/><rect x="25" y="19" width="11" height="9" rx="2"/></g><path d="M7 30l6-3 6 3 5-3 6 3 5-3 6 3v13c0 2-1 3-3 3H10c-2 0-3-1-3-3Z" fill="#f29bb2"/>',
 tasse:'<path d="M35 20h4c8 0 8 13-1 14h-4" stroke="#b5446b" stroke-width="4" fill="none"/><path d="M6 16h30v16c0 6-4 10-10 10H16C10 42 6 38 6 32Z" fill="#cf6288"/><ellipse cx="21" cy="16" rx="15" ry="4" fill="#8a5638"/><path d="M16 9c0-3 3-3 3-6M25 9c0-3 3-3 3-6" stroke="#d7a6b3" stroke-width="2.200" stroke-linecap="round" fill="none"/>',
 glas:'<path d="M23 14 31 3" stroke="#b5446b" stroke-width="2.500" stroke-linecap="round"/><path d="M10 12h28l-4 30c0 1-1 2-3 2H17c-2 0-3-1-3-2Z" fill="#fff" stroke="#ecd9cf"/><path d="M11.500 20h25L33 41H15Z" fill="#ffae88"/><circle cx="20" cy="28" r="2" fill="#fff" opacity=".7"/><circle cx="28" cy="33" r="2" fill="#fff" opacity=".7"/>',
 oel:'<path d="M20 3h8v8c0 3 7 6 7 13v17c0 2-1 3-3 3H16c-2 0-3-1-3-3V24c0-7 7-10 7-13Z" fill="#ffd15c"/><path d="M19 3h10v5H19Z" fill="#8a5638"/><path d="M13 27h22v10H13Z" fill="#fff"/><circle cx="24" cy="32" r="3.500" fill="#7fa650"/>',
 beere:'<path d="M24 13c2-6 6-9 11-9M30 14c0-5-5-9-10-9" stroke="#587340" stroke-width="2.500" fill="none" stroke-linecap="round"/><circle cx="17" cy="23" r="10" fill="#b5446b"/><circle cx="32" cy="25" r="10" fill="#cf6288"/><circle cx="23" cy="35" r="9" fill="#97284f"/><circle cx="13" cy="19" r="2.500" fill="#f3b1c4"/><circle cx="29" cy="20" r="2.500" fill="#ffd0dd"/>'};
const ARTR=[['avo',/avocado/],['erdbeere',/erdbeer/],['apfel',/apfel|birne/],['banane',/banan/],['melone',/melon/],['zitrus',/orange|mandarin|clementin|grapefruit|zitron|limett/],['ingwer',/ingwer|shot/],['pfirsich',/pfirsich|nektarin|aprikos|mango|papaya|kaki/],['tomate',/tomat|ketchup|paprika, rot/],['wurzel',/karott|möhre|süßkartoffel|kürbis/],
 ['skyr',/skyr|joghurt|quark|pudding/],['korn',/körnig|hüttenk/],['milch',/milch(,|$)|buttermilch|kefir|drink/],['kase',/käse|gouda|cheddar|mozzarella|feta|parmesan|emmentaler|camembert|halloumi|butter(,|$)/],['ei',/(^|\s)ei(er)?(\s|,|$)|rührei|eiklar|eigelb/],['lachs',/lachs|fisch|garnel|shrimp|forelle|kabeljau|hering|makrele/],['fleisch',/hähnchen|huhn|pute|rind|schwein|hack|lamm|schinken|salami|wurst|würst/],
 ['hafer',/hafer|müsli|granola|porridge|flakes/],['oel',/öl$|öl,|margarine/],['nuss',/nuss|nüss|mandel|cashew|pistaz|macadamia/],['suess',/schoko|keks|riegel|nutella/],['tasse',/kaffee|cappuccino|latte|tee(,|$)|kakao/],['bohne',/bohne|linsen|erbsen/],['brot',/brot|brötchen|toast|baguette/],['korner',/reis|nudel|quinoa|couscous|spaghetti|pasta/],['bowl',/bowl|salat|chili|suppe|curry|mein /]];
const CATART={Obst:'beere',Gemüse:'gruen','Milch & Ei':'milch','Fleisch & Fisch':'fleisch','Vegetarisch & Hülsenfrüchte':'bohne','Reis, Nudeln & Getreide':'korner','Brot & Gebäck':'brot','Nüsse, Öle & Aufstriche':'nuss','Süßes & Snacks':'suess','Getränke':'glas','Gerichte & Imbiss':'bowl','Saucen & Dressings':'tomate'};
const artKey=(n,cat)=>{n=String(n).toLowerCase();if(/salat$|salatmix|rucola/.test(n)&&cat==='Gemüse')return'gruen';for(const[k,r]of ARTR)if(r.test(n))return k;return CATART[cat]||'bowl'};
const art=(n,cat)=>`<svg class="art" viewBox="0 0 48 48" aria-hidden="true">${ART[artKey(n,cat)]}</svg>`;
const MOVE={kraft:'<g transform="rotate(-24 56 56)"><rect x="24" y="51" width="64" height="10" rx="5" fill="#fff"/><rect x="18" y="30" width="16" height="52" rx="8" fill="#b5446b"/><rect x="78" y="30" width="16" height="52" rx="8" fill="#b5446b"/><rect x="6" y="39" width="13" height="34" rx="6.500" fill="#ffae88"/><rect x="93" y="39" width="13" height="34" rx="6.500" fill="#ffae88"/></g>',
 bein:'<path d="M56 32C28 20 8 40 12 66c3 22 24 36 44 36s41-14 44-36c4-26-16-46-44-34Z" fill="#ffae88"/><path d="M56 32c20-8 38 2 43 18 5 26-15 48-43 52 18-16 22-46 0-70Z" fill="#f2829c" opacity=".7"/><path d="M56 33c-10 22-8 48 0 68" stroke="#d9617f" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M57 30C58 12 76 6 94 12 90 28 72 34 57 30Z" fill="#8faa6c"/>',
 pil:'<ellipse cx="56" cy="94" rx="48" ry="9" fill="#b5446b" opacity=".85"/><circle cx="56" cy="50" r="38" fill="#f7a5bb"/><path d="M30 34c5-9 14-14 23-14" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/>',
 ruhe:'<path d="M74 14C46 14 28 34 28 58s18 42 44 42c10 0 18-3 25-9C70 92 54 78 54 56c0-18 8-32 20-42Z" fill="#ffd277"/><path d="M22 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3ZM92 44l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#fff"/>'};
const move=(t,s)=>`<svg ${s?'class="mv" ':''}viewBox="0 0 112 112" aria-hidden="true">${MOVE[t.rest?'ruhe':/bein|po\b|glute/i.test(t.n)?'bein':t.ex.length?'kraft':'pil']}</svg>`;

// ---------- Schüssel ----------
function bowl(){
 const L=S.log[D]||[],tot=sum(D).k,scale=Math.max(S.goal.k,tot)||1,top=34,H=104,bot=138;let y=bot,out='';
 MEALS.forEach((n,i)=>{const k=L.filter(e=>e.m===i).reduce((a,e)=>a+val(e,'k'),0);if(!k)return;const h=k/scale*H;y-=h;out+=`<rect x="0" y="${y}" width="200" height="${h+.6}" fill="${COL[i]}"/>`});
 const pc=Math.round(tot/(S.goal.k||1)*100),shape='M14 34H186C186 96 148 138 100 138S14 96 14 34Z';
 return `<svg id="bowl" viewBox="0 0 200 160" role="img" aria-label="${pc} Prozent des Tagesziels"><defs><clipPath id="cp"><path d="${shape}"/></clipPath><linearGradient id="gl" x2="1"><stop stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#fff" stop-opacity=".4"/></linearGradient></defs>
 <ellipse cx="100" cy="152" rx="54" ry="4.5" fill="#8c2f4f" opacity=".12"/><path d="M74 137h52l-4 11H78Z" fill="#fff"/>
 <path d="${shape}" fill="url(#gl)"/><g clip-path="url(#cp)">${out}${tot?`<line x1="0" x2="200" y1="${y}" y2="${y}" stroke="#fff" stroke-width="1.5" opacity=".9"/>`:''}<path d="M30 44c3 34 18 60 40 76" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".45"/></g>
 <path d="${shape}" fill="none" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/><path d="M14 34H186" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
 <text x="100" y="${Math.min(y-8,26)<14?22:Math.min(y-8,26)}" text-anchor="middle" font-size="13" font-weight="700" fill="currentColor" opacity=".75">${pc} %</text></svg>`}

// ---------- Mochi, das Tierchen ----------
// Punkte gibt es fürs Dranbleiben, nie fürs Wenigessen.
function dayPts(d){const L=S.log[d]||[],t=sum(d),ms=new Set(L.map(e=>e.m)).size,W=S.wo[d],r=[];
 r.push(['Essen eingetragen',L.length?10:0,10],['3 Mahlzeiten eingetragen',ms>=3?10:0,10],['Proteinziel erreicht',t.p>=S.goal.p*.9?10:0,10],['Trinkziel erreicht',(S.water[d]||0)>=S.goal.w?10:0,10],['Training oder Ruhetag erledigt',W?.done?15:0,15],['Schrittziel erreicht',(S.steps[d]||0)>=S.goal.s?5:0,5]);return r}
const LV=[0,40,120,250,450,700,1000,1400,1900,2500,3200,4000];
function petXp(){const ds=new Set([...Object.keys(S.log),...Object.keys(S.wo),...Object.keys(S.water),...Object.keys(S.steps)]);let x=0;for(const d of ds)if(d<=today())x+=dayPts(d).reduce((a,p)=>a+p[1],0);return x}
function petLv(x){let l=0;while(l<LV.length-1&&x>=LV[l+1])l++;const nx=LV[l+1];return{l:l+1,from:LV[l],to:nx,pct:nx?Math.min(100,(x-LV[l])/(nx-LV[l])*100):100}}
const STARTERS={avy:{n:'Avy',t:'Avocado',c:['#557a2e','#a9d07a'],tint:'#eef3e2'},berry:{n:'Berry',t:'Beere',c:['#c93a63','#ff94b0'],tint:'#fbe7ec'},nami:{n:'Nami',t:'Wasser',c:['#2f74b8','#8cc4f2'],tint:'#e5f0fa'},bana:{n:'Bana',t:'Banane',c:['#956800','#f2c14e'],tint:'#fbf1d8'}};
function accent(){const s=STARTERS[S.starter]||STARTERS.berry,r=document.documentElement.style;r.setProperty('--rasp',`light-dark(${s.c[0]},${s.c[1]})`);r.setProperty('--onrasp',`light-dark(#fff,#1b1a1f)`)}
const CROWN='<svg class="crown" viewBox="0 0 60 30" aria-hidden="true"><path d="M4 26 8 6l12 10L30 2l10 14L52 6l4 20Z" fill="#ffd15c" stroke="#d49a12" stroke-width="2.500" stroke-linejoin="round"/><circle cx="30" cy="18" r="3.500" fill="#e2566a"/></svg>';
function petSvg(lv,happy,big){const k=S.starter||'berry',s=STARTERS[k];
 if(lv===1)return `<svg class="pet${big?' big':''}" viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="110" rx="30" ry="5" fill="#2c2a33" opacity=".1"/><g class="bob"><path d="M60 16C38 16 26 50 26 72c0 22 15 34 34 34s34-12 34-34C94 50 82 16 60 16Z" fill="#fffaf2" stroke="${s.c[0]}" stroke-width="2.500" opacity=".95"/><g fill="${s.c[1]}"><circle cx="46" cy="50" r="7"/><circle cx="72" cy="40" r="5"/><circle cx="74" cy="78" r="8"/><circle cx="44" cy="86" r="5"/></g><path d="M48 62l6 6 6-8 6 7" stroke="${s.c[0]}" stroke-width="2.200" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/></g></svg>`;
 const sc=Math.min(1,.7+lv*.03);
 return `<span class="pet petimg${big?' big':''}${lv>=6?' glow':''}" aria-hidden="true"><span class="idle"><span class="pa" style="transform:scale(${sc})">${petArt(k)}</span></span>${lv>=9?CROWN:''}</span>`}
// ---------- Accessoires & Album ----------
const ANC={avy:{e:[148,117,61,11],n:[150,152,118,8]},berry:{e:[98,145,57,10],n:[118,190,95,8]},nami:{e:[101,135,67,8],n:[112,178,92,6]},bana:{e:[136,127,57,3],n:[140,184,80,3]}};
const starPts=(cx,cy,r)=>Array.from({length:10},(_,i)=>{const a=Math.PI/5*i-Math.PI/2,q=i%2?r*.45:r;return (cx+q*Math.cos(a)).toFixed(1)+','+(cy+q*Math.sin(a)).toFixed(1)}).join(' ');
const ITEMS=[
 {id:'brille',n:'Sonnenbrille',art:'eine',ic:'🕶️',how:'aktive Tage',goal:7,v:t=>t.act},
 {id:'flasche',n:'Trinkflasche',art:'eine',ic:'💧',how:'Tage Trinkziel',goal:7,v:t=>t.water},
 {id:'hantel',n:'Mini-Hantel',art:'eine',ic:'🏋️',how:'Trainings erledigt',goal:10,v:t=>t.tr},
 {id:'medaille',n:'Rekord-Medaille',art:'eine',ic:'🏅',how:'Rekord ★ aufgestellt',goal:1,v:t=>t.pr},
 {id:'schal',n:'Winterschal',art:'einen',ic:'🧣',how:'Aktiver Tag im Dez. oder Jan.',goal:1,v:t=>t.winter}];
const DRAW={
 brille:(A)=>{const[x,y,d,r]=A.e;return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${d/58})"><path d="M-14 -4q14-8 28 0" stroke="#2c2a33" stroke-width="4" fill="none"/><rect x="-46" y="-13" width="34" height="25" rx="11" fill="#2c2a33"/><rect x="12" y="-13" width="34" height="25" rx="11" fill="#2c2a33"/><path d="M-39-5h9M19-5h9" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/></g>`},
 schal:(A)=>{const[x,y,w,r]=A.n,h=w/2;return `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M${h*.35} 2l-2 46h20l-2-46Z" fill="#c9455a"/><path d="M${h*.35+2} 48v6M${h*.35+8} 48v6M${h*.35+14} 48v6" stroke="#c9455a" stroke-width="3" stroke-linecap="round"/><rect x="${-h}" y="-11" width="${w}" height="22" rx="11" fill="#e2566a"/><path d="M${-h/2} -11v22M0 -11v22M${h/2} -11v22" stroke="#fff" stroke-width="5" opacity=".55"/></g>`},
 medaille:(A)=>{const[x,y]=A.n;return `<g transform="translate(${x} ${y})"><path d="M-14 0 0 30 14 0" stroke="#2f74b8" stroke-width="7" fill="none" stroke-linejoin="round"/><circle cy="40" r="14" fill="#ffd15c" stroke="#d49a12" stroke-width="3"/><polygon points="${starPts(0,40,8)}" fill="#fff4c9"/></g>`},
 flasche:()=>`<g transform="translate(28 244) rotate(-6)"><rect x="-6" y="-14" width="12" height="10" rx="2" fill="#2f74b8"/><rect x="-15" y="-6" width="30" height="66" rx="11" fill="#8cc4f2" stroke="#2f74b8" stroke-width="3"/><rect x="-13.500" y="20" width="27" height="14" fill="#fff" opacity=".7"/><path d="M-7 4v42" stroke="#fff" stroke-width="4" opacity=".6" stroke-linecap="round"/></g>`,
 hantel:()=>`<g transform="translate(248 300) rotate(-8)"><rect x="-34" y="-4" width="68" height="8" rx="4" fill="#8e8794"/><rect x="-46" y="-17" width="15" height="34" rx="5" fill="#2c2a33"/><rect x="31" y="-17" width="15" height="34" rx="5" fill="#2c2a33"/></g>`};
function petArt(k,only){const A=ANC[k],w=only?[only]:wearing(),o=['flasche','hantel','medaille','schal','brille'].filter(i=>w.includes(i)).map(i=>DRAW[i](A)).join('');
 return `<img src="pets/${k}.png" alt="">${o?`<svg class="acc" viewBox="0 0 320 320" aria-hidden="true">${o}</svg>`:''}`}
function stats(){const ds=[...new Set([...Object.keys(S.log),...Object.keys(S.wo),...Object.keys(S.water),...Object.keys(S.steps)])].filter(d=>d<=today());
 const act=ds.filter(d=>dayPts(d).reduce((a,p)=>a+p[1],0)>=20);let pr=0;const best={};
 for(const d of Object.keys(S.wo).sort())for(const [x,L] of Object.entries(S.wo[d].s||{})){const m=Math.max(0,...L.filter(valid).map(s=>s.w||0));if(m>0){if(best[x]!=null&&m>best[x])pr++;best[x]=Math.max(best[x]??0,m)}}
 return{act:act.length,water:ds.filter(d=>(S.water[d]||0)>=S.goal.w).length,tr:Object.values(S.wo).filter(w=>w.done&&w.t!=='ruhe').length,pr,winter:act.some(d=>/-(12|01)-/.test(d))?1:0}}
const owned=t=>ITEMS.filter(i=>i.v(t)>=i.goal).map(i=>i.id);
const wearing=()=>(S.pet.wear||[]).filter(i=>(S.pet.got||[]).includes('i:'+i));
const PETAT=[30,60,100];
function album(t){const first=S.pet.first||S.starter,others=Object.keys(STARTERS).filter(k=>k!==first);
 return [{k:first,at:0},...others.map((k,i)=>({k,at:PETAT[i]}))].map(p=>({...p,open:t.act>=p.at}))}
function newUnlock(){if(!S.starter||petLv(petXp()).l<2)return null;S.pet.got??=[];const t=stats();
 const it=owned(t).find(i=>!S.pet.got.includes('i:'+i));if(it)return{i:ITEMS.find(x=>x.id===it)};
 const p=album(t).find(p=>p.open&&p.at&&!S.pet.got.includes('p:'+p.k));return p?{p:p.k}:null}
function celebrateUnlock(u){celebrating=true;const k=S.starter,n=esc(S.pet.n);
 if(u.i){S.pet.got.push('i:'+u.i.id);S.pet.wear=[...new Set([...(S.pet.wear||[]),u.i.id])]}else S.pet.got.push('p:'+u.p);save();
 const s=STARTERS[u.p||k],stage=u.i?`<div class="born pa">${petArt(k,u.i.id)}</div>`:`<img class="born" src="pets/${u.p}.png" alt="">`;
 const conf=Array.from({length:22},(_,i)=>`<i style="left:${(i*37)%100}%;background:${[s.c[1],'#ffd15c','#ff8fab','#8cc4f2','#a9d07a'][i%5]};animation-delay:${(i%7)*.12}s;--x:${((i*53)%60)-30}px;--r:${(i*97)%360}deg"></i>`).join('');
 const el=document.createElement('div');el.id='cel';el.className='cel grow';el.setAttribute('role','dialog');el.setAttribute('aria-label','Freigeschaltet');
 el.innerHTML=`<div class="conf">${conf}</div><div class="stage" style="--c:${s.c[1]}"><div class="rays"></div>${stage}</div><p class="lv">Neu freigeschaltet</p>`+(u.i?`<h2 class="obh">Yay! ${n} hat jetzt ${u.i.art} ${u.i.n}!</h2><p class="mut">Du findest sie unter „Outfit“, wenn du auf ${n} tippst.</p>`:`<h2 class="obh">Ein neuer Begleiter! ${s.n} ist geschlüpft!</h2><p class="mut">${s.n} wartet jetzt in deinem Album. Tippe auf ${n}, um zu wechseln.</p>`)+`<button class="pri" data-a="celClose">Weiter</button>`;
 document.body.append(el);setTimeout(()=>el.querySelector('button').focus(),1700);navigator.vibrate?.([30,40,30])}
function outfitHtml(t){return `<h3>Outfit</h3><div class="items">${ITEMS.map(i=>{const got=(S.pet.got||[]).includes('i:'+i.id),on=wearing().includes(i.id),v=Math.min(i.v(t),i.goal);
 return got?`<button data-a="wear" data-v="${i.id}" aria-pressed="${on}"><span class="ic">${i.ic}</span><b>${i.n}</b><span class="mut">${on?'trägt es':'ablegen'}</span></button>`:`<div class="lock"><span class="ic">${i.ic}</span><b>${i.n}</b><span class="mut">${i.goal>1?`${v}/${i.goal} `:''}${i.how}</span><span class="bar"><i style="width:${v/i.goal*100}%"></i></span></div>`}).join('')}</div>`}
function albumHtml(t){return `<h3>Album</h3><div class="album">${album(t).map(p=>{const s=STARTERS[p.k],act=p.k===S.starter;
 return p.open?`<button data-a="usePet" data-v="${p.k}" aria-pressed="${act}" style="--t:${s.tint}"><img src="pets/${p.k}.png" alt=""><b>${act?esc(S.pet.n):s.n}</b><span class="mut">${act?'Dein Begleiter':'Wechseln'}</span></button>`:`<div class="lock" style="--t:${s.tint}"><img class="sil" src="pets/${p.k}.png" alt=""><b>???</b><span class="mut">${Math.min(t.act,p.at)}/${p.at} aktive Tage</span></div>`}).join('')}
 ${[150,200].map(n=>`<div class="lock"><span class="q">?</span><b>Geheim</b><span class="mut">ab ${n} aktiven Tagen</span></div>`).join('')}</div><p class="mut">Ein aktiver Tag ist ein Tag mit mindestens 20 Punkten. Du hast ${t.act}. Pausen sind erlaubt, es geht nichts verloren.</p>`}
function starterGrid(sel){return `<div class="starters">${Object.entries(STARTERS).map(([k,s])=>`<button data-a="pickStarter" data-v="${k}" aria-pressed="${sel===k}" style="--t:${s.tint};--c:${s.c[0]}"><img src="pets/${k}.png" alt="${s.n}"><b>${s.n}</b><span>${s.t}</span></button>`).join('')}</div>`}
function starterSheet(){ctx={k:'starter',sel:S.starter||''};open(`<h2 class="obh">Wähle deinen Begleiter!</h2><p class="mut">Er wächst mit dir, je länger du dabei bist. Deine Wahl bestimmt auch die Farbe der App.</p>${starterGrid(ctx.sel)}<button class="pri wide" data-a="starterGo">Auswählen</button>`)}
const STAGE=['Ei','Frisch geschlüpft','Neugierig','Neugierig','Stark','Stark','Glänzend','Glänzend','Champion','Champion mit Krone','Champion mit Krone','Legende'];
function water(){const ml=S.water[D]||0,g=S.goal.w,n=Math.max(8,Math.ceil(g/250));
 return `<div class="row wat"><svg class="mv" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5C17 15 10 22 10 30a14 14 0 0 0 28 0c0-8-7-15-14-25Z" fill="#7cc0e8"/><path d="M17 31c0 4 3 7 6 8" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg><span class="g">Wasser<br><span class="mut">${fmt(ml/1000,2)} von ${fmt(g/1000,1)} l</span><span class="cups">${Array.from({length:n},(_,i)=>`<i class="${i<ml/250-.01?'on':''}"></i>`).join('')}</span></span><button class="add" data-a="drink" data-v="-250" aria-label="Glas entfernen">−</button><button class="add" data-a="drink" data-v="250" aria-label="Glas Wasser hinzufügen">+</button></div>`}
// ---------- Mini-Film bei Level-Aufstieg ----------
let celebrating=false;
function checkLevel(){if(celebrating||dlg.open||!S.setup||!S.starter)return;const l=petLv(petXp()).l;if(S.pet.seen==null){S.pet.seen=l;save();return}if(l>S.pet.seen)return celebrate(S.pet.seen,l);const u=newUnlock();if(u)celebrateUnlock(u)}
const MSG={2:'ist geschlüpft!',3:'ist gewachsen!',4:'wird stärker!',5:'ist gewachsen!',6:'leuchtet jetzt!',7:'ist gewachsen!',8:'wird noch stärker!',9:'trägt jetzt eine Krone!',10:'ist ein echter Champion!',11:'ist gewachsen!',12:'ist eine Legende!'};
function celebrate(from,to,replay){celebrating=true;const s=STARTERS[S.starter],k=S.starter,hatch=from<2&&to>=2,n=esc(S.pet.n);
 if(!replay){S.pet.seen=to;save()}
 const conf=Array.from({length:28},(_,i)=>`<i style="left:${(i*37)%100}%;background:${[s.c[1],'#ffd15c','#ff8fab','#8cc4f2','#a9d07a'][i%5]};animation-delay:${2+(i%7)*.12}s;--x:${((i*53)%60)-30}px;--r:${(i*97)%360}deg"></i>`).join('');
 const egg=`<svg class="egg" viewBox="0 0 120 140" aria-hidden="true"><defs><clipPath id="ct"><path d="M0 0H120V70L104 62 90 74 76 60 60 72 44 58 30 72 16 60 0 70Z"/></clipPath><clipPath id="cb"><path d="M0 140H120V70L104 62 90 74 76 60 60 72 44 58 30 72 16 60 0 70Z"/></clipPath></defs>
  <g class="eb" clip-path="url(#cb)"><path d="M60 8C34 8 18 50 18 82c0 28 18 48 42 48s42-20 42-48C102 50 86 8 60 8Z" fill="#fffaf2" stroke="${s.c[0]}" stroke-width="3"/><g fill="${s.c[1]}"><circle cx="40" cy="96" r="8"/><circle cx="80" cy="104" r="6"/></g></g>
  <g class="et" clip-path="url(#ct)"><path d="M60 8C34 8 18 50 18 82c0 28 18 48 42 48s42-20 42-48C102 50 86 8 60 8Z" fill="#fffaf2" stroke="${s.c[0]}" stroke-width="3"/><g fill="${s.c[1]}"><circle cx="44" cy="40" r="8"/><circle cx="74" cy="30" r="6"/><circle cx="80" cy="56" r="7"/></g></g>
  <path class="crack" d="M16 60 30 72 44 58 60 72 76 60 90 74 104 62" stroke="${s.c[0]}" stroke-width="2.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
 const el=document.createElement('div');el.id='cel';el.className='cel '+(hatch?'hatch':'grow');el.setAttribute('role','dialog');el.setAttribute('aria-label','Level erreicht');
 el.innerHTML=`<div class="conf">${conf}</div><div class="stage" style="--c:${s.c[1]}"><div class="rays"></div>${hatch?egg:''}<img class="born" src="pets/${k}.png" alt="${n}"></div>
  <p class="lv">Level ${to} erreicht</p><h2 class="obh">Yay! ${n} ${MSG[to]||'ist gewachsen!'}</h2><p class="mut">${to===12?'Du bist richtig dran geblieben. Stark!':`Noch ${fmt(LV[to]-petXp())} Punkte bis Level ${to+1}.`}</p><button class="pri" data-a="celClose">Weiter</button>`;
 document.body.append(el);setTimeout(()=>el.querySelector('button').focus(),2600);navigator.vibrate?.([30,40,30])}
function petCard(){const x=petXp(),L=petLv(x),pts=dayPts(today()),got=pts.reduce((a,p)=>a+p[1],0),happy=got>0;
 return `<section><button class="petcard" data-a="pet">${petSvg(L.l,happy)}<span class="g"><b>${esc(S.pet.n)}</b><span class="mut">Level ${L.l}${L.l===1?' · schlüpft bald':''}</span><span class="bar"><i style="width:${L.pct}%"></i></span><span class="mut">Heute +${got} von 60 Punkten</span></span></button></section>`}
function petSheet(){const x=petXp(),L=petLv(x),pts=dayPts(today());ctx={k:'pet'};
 open(`${head(esc(S.pet.n))}<div style="text-align:center">${petSvg(L.l,true,1)}<p><b>Level ${L.l}</b> · ${STAGE[L.l-1]} · ${fmt(x)} Punkte${L.to?`<br><span class="mut">Noch ${fmt(L.to-x)} Punkte bis Level ${L.l+1}</span>`:''}</p></div>
 <h3>So wächst ${esc(S.pet.n)} heute</h3><div class="list">${pts.map(([n,g,m])=>`<div class="row" style="padding:10px 0"><span class="chk${g?' on':''}">${g?'✓':''}</span><span class="g">${n}</span><b class="num">+${m}</b></div>`).join('')}</div>
 <p class="mut">${esc(S.pet.n)} wächst, wenn du dranbleibst: eintragen, trinken, Protein, Bewegung. Weniger essen bringt keine Punkte, und ${esc(S.pet.n)} wird nie traurig, wenn du mal einen Tag aussetzt.</p>
 ${L.l>=2?outfitHtml(stats())+albumHtml(stats()):''}${fld('petn','Name',S.pet.n,'')}${L.l<=2?'<button data-a="starterAgain">Anderen Begleiter wählen</button>':''}<button class="pri wide" data-a="petSave">Speichern</button>${petLv(petXp()).l>=2?'<button data-a="replayHatch">Schlüpfen nochmal ansehen</button>':''}`)}

// ---------- Ansichten ----------
const ICON={heute:'<path d="M3 11h18a9 9 0 0 1-18 0ZM8 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4"/>',training:'<path d="M6.5 7v10M17.500 7v10M3.500 9.500v5M20.500 9.500v5M6.500 12h11"/>',verlauf:'<path d="M4 4v16h16M8 15l4-5 3 3 5-7"/>',mehr:'<path d="M4 7h16M4 12h16M4 17h16"/>'};
const NAME={heute:'Heute',training:'Training',verlauf:'Verlauf',mehr:'Mehr'};
function render(){
 $('#app').innerHTML={heute:vHeute,training:vTraining,verlauf:vVerlauf,mehr:vMehr}[tab]();
 const nb=Object.keys(NAME).map(k=>`<button data-a="tab" data-v="${k}" ${k===tab?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${NAME[k]}</button>`);nb.splice(2,0,'<button class="plus" data-a="search" aria-label="Essen eintragen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>');$('#nav').innerHTML=nb.join('');setTimeout(checkLevel,250)}
const dayNav=()=>`<div class="row"><button data-a="day" data-v="-1" aria-label="Tag zurück">‹</button><h2 class="g" style="text-align:center">${D===today()?'Heute':D===add(today(),-1)?'Gestern':short(D)}</h2><button data-a="day" data-v="1" aria-label="Tag vor" ${D>=today()?'disabled style="opacity:.25"':''}>›</button></div><div class="strip">${WD.map((w,i)=>{const d=add(D,i-wd(D)),on=S.log[d]?.length||S.wo[d]?.done;return `<button data-a="goto" data-v="${d}" class="${on?'on':''}" ${d===D?'aria-current="date"':''} ${d>today()?'disabled':''}>${w}<b>${day(d).getDate()}</b><i></i></button>`}).join('')}</div>`;

function vHeute(){
 const t=sum(D),left=S.goal.k-t.k,L=S.log[D]||[],fav=S.foods.filter(f=>f.fav),W=S.wo[D],ty=type(W?.t||S.plan[wd(D)]);
 const mac=(n,v,g)=>`<div><span>${n}</span><b>${fmt(v)}${g?`<small> / ${fmt(g)} g</small>`:' g'}</b>${g?`<div class="bar"><i style="width:${Math.min(100,v/(g||1)*100)}%"></i></div>`:''}</div>`;
 return `<div class="top">${dayNav()}
 <div class="sum">${bowl()}<div class="big"><b>${fmt(Math.abs(left))}</b>${left>=0?'kcal übrig':'kcal zu viel'}<span class="mut">${fmt(t.k)} von ${fmt(S.goal.k)} gegessen</span></div></div>
 <div class="mac">${mac('Protein',t.p,S.goal.p)}${mac('Carbs',t.c)}${mac('Fett',t.f)}</div></div>
 ${petCard()}
 ${fav.length||S.meals.length?`<section><h3 class="lbl">Favoriten</h3><div class="chips">${S.meals.map(m=>`<button data-a="meal" data-v="${esc(m.id)}">${art('bowl')}<span>${esc(m.n)}</span></button>`).join('')}${fav.map(f=>`<button data-a="gram" data-v="${esc(f.id)}">${art(f.n,f.cat)}<span>${esc(f.n)}</span></button>`).join('')}</div></section>`:''}
 <section>${MEALS.map((n,i)=>{const M=L.filter(e=>e.m===i),k=M.reduce((a,e)=>a+val(e,'k'),0);return `<div class="meal"><div class="row mh"><i class="dot" style="background:${COL[i]}"></i><h3 class="g">${n}</h3><span class="num mut">${M.length?fmt(k)+' kcal':''}</span><button class="add" data-a="addTo" data-v="${i}" aria-label="${n}: Essen hinzufügen">+</button></div>${M.length?`<div class="list">${M.map(e=>`<button class="item" data-a="edit" data-v="${esc(e.id)}">${art(e.n,food(e.fid)?.cat)}<span class="g">${esc(e.n)}<br><span class="mut">${amount(food(e.fid),e.g)} · ${fmt(val(e,'p'))} g Protein</span></span><b>${fmt(val(e,'k'))}</b></button>`).join('')}</div>${M.length>1?`<button class="quiet sm" data-a="saveMeal" data-v="${i}">Als Mahlzeit merken</button>`:''}`:''}</div>`}).join('')}</section>
 <section><h3 class="lbl">Dein Tag</h3><div class="list">${water()}<button class="item" data-a="tab" data-v="training">${move(ty,1)}<span class="g">${esc(ty.n)}<br><span class="mut">Training</span></span><b>${W?.done?'Erledigt ✓':'Öffnen ›'}</b></button>
 <div class="row day"><label class="g">Schritte<input id="steps" inputmode="numeric" placeholder="Ziel ${fmt(S.goal.s)}" value="${S.steps[D]||''}" data-c="steps"></label><label class="g">Gewicht (kg)<input id="kg" inputmode="decimal" placeholder="optional" value="${inp(S.kg[D])}" data-c="kg"></label></div></div></section>`}

function vTraining(){
 const W=S.wo[D]||{},ty=type(W.t||S.plan[wd(D)]),own=Object.keys(W.s||{}).filter(x=>!ty.ex.includes(x)&&S.ex[x]&&W.s[x].some(valid));
 const xs=(W.ex||[...ty.ex,...own]).filter(x=>S.ex[x]),fin=xs.filter(x=>(W.s?.[x]||[]).some(valid)).length;
 return `<div class="top tt">${dayNav()}<div class="row" style="margin-top:14px">${move(ty,1)}<div class="g"><h1>${esc(ty.n)}</h1><p class="mut">${W.done?'Erledigt. Stark!':xs.length?`${fin} von ${xs.length} Übungen${W.t0?` · <span id="wclock">${clock(W.t0)}</span>`:''}`:'Heute nur abhaken'}</p>${!W.done&&!W.t0&&!ty.rest&&D===today()?'<button class="startbtn" data-a="wStart">▶ Training starten</button>':''}</div></div>
 <label class="sel">Training<select id="wtype" data-c="wtype">${S.types.map(t=>`<option value="${esc(t.id)}" ${t===ty?'selected':''}>${esc(t.n)}</option>`).join('')}</select></label></div>
 <section>${W.done&&xs.length?summary(W,xs):''}${xs.map(x=>exCard(x,W)).join('')}${ty.rest?'':`<button class="addex wide" data-a="exPick">+ Übung für heute hinzufügen</button>${lastChips(ty,xs)}`}
 <div style="display:grid;gap:10px;margin-top:6px"><button class="${W.done?'':'pri'} wide" data-a="done">${W.done?'Doch nicht erledigt':'Training beenden'}</button><button class="quiet" data-a="editType" data-v="${esc(ty.id)}">Übungen ändern</button></div></section>`}
const clock=t0=>{const m=Math.max(0,Math.floor((Date.now()-t0)/6e4));return m<60?`läuft seit ${m} min`:`läuft seit ${Math.floor(m/60)} h ${m%60} min`};
setInterval(()=>{const e=$('#wclock'),w=S.wo[D];if(e&&w?.t0&&!w.done)e.textContent=clock(w.t0)},20000);
function lastChips(ty,xs){const seen=[];for(const d of Object.keys(S.wo).filter(d=>d<D&&S.wo[d].t===ty.id).sort().reverse().slice(0,8))for(const x of Object.keys(S.wo[d].s||{}))if(S.ex[x]&&!xs.includes(x)&&!seen.includes(x)&&S.wo[d].s[x].some(valid))seen.push(x);
 return seen.length?`<p class="lbl" style="margin-top:14px">Sonst bei ${esc(ty.n)} gemacht</p><div class="chips wrap">${seen.slice(0,10).map(x=>`<button data-a="exAddDay" data-v="${esc(x)}">+ ${esc(S.ex[x].n)}</button>`).join('')}</div>`:''}
const dayList=()=>{const w=wo(),ty=type(w.t);if(!w.ex){const own=Object.keys(w.s||{}).filter(x=>!ty.ex.includes(x)&&S.ex[x]);w.ex=[...ty.ex,...own]}return w.ex};
function exPickSheet(){ctx={k:'expick'};const have=dayList();
 const own=Object.keys(S.ex).filter(x=>!have.includes(x)).map(x=>[x,S.ex[x].n]),ownN=new Set(own.map(o=>o[1]).concat(have.map(x=>S.ex[x]?.n)));
 open(`${head('Übung hinzufügen')}<input id="exq" type="search" placeholder="Suchen, z. B. Kickbacks" aria-label="Übung suchen" autocomplete="off">
 <div id="exres">${own.length?`<p class="lbl">Deine Übungen</p><div class="list">${own.sort((p,q)=>p[1].localeCompare(q[1],'de')).map(([x,n])=>`<button class="item" data-a="exAddDay" data-v="${esc(x)}" data-n="${esc(n)}"><span class="g">${esc(n)}</span><b>+</b></button>`).join('')}</div>`:''}
 ${Object.entries(LIB).map(([g,l])=>{const f=l.filter(n=>!ownN.has(n));return f.length?`<p class="lbl" style="margin-top:12px">${g}</p><div class="list">${f.map(n=>`<button class="item" data-a="exAddDay" data-v="lib:${esc(n)}" data-n="${esc(n)}"><span class="g">${esc(n)}</span><b>+</b></button>`).join('')}</div>`:''}).join('')}</div>
 <div class="two" style="align-items:end">${fld('exown','Eigene Übung','','','placeholder="Name eingeben"')}<button data-a="exAddNew">Hinzufügen</button></div>
 <label class="row" style="font-size:15px;font-weight:500"><input type="checkbox" id="explan" style="width:24px;min-height:24px;margin:0;accent-color:var(--rasp)"> Auch fest in den Plan „${esc(type(wo().t).n)}“ übernehmen</label>`)}
function exCard(x,W){
 const e=S.ex[x],h=history(x,D),last=h[h.length-1],pb=h.length?Math.max(...h.flatMap(q=>q.s.map(e1))):0,cur=W.s?.[x]||[],n=Math.max(3,cur.length,last?last.s.length:0),okN=cur.filter(valid).length;
 return `<div class="ex${okN>=n?' fin':''}"><div class="row"><h3 class="g">${esc(e.n)}</h3><span class="mut num">${okN}/${n}</span><button class="xbtn" data-a="exDrop" data-v="${esc(x)}" aria-label="${esc(e.n)} heute weglassen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>${last?`<p class="mut">Zuletzt ${short(last.d)}: ${last.s.map(s=>`${fmt(s.w,2)}×${s.r}`).join(' · ')}</p><p class="tip">${tip(x,last)}</p>`:`<p class="mut">Neu: ${e.lo}–${e.hi} saubere Wiederholungen</p>`}
 <div class="set hd" aria-hidden="true"><span>Satz</span><span>kg</span><span>Wdh.</span><span></span></div>
 ${Array.from({length:n},(_,i)=>{const c=cur[i]||{},p=last&&(last.s[i]||last.s[last.s.length-1]);return `<div class="set${valid(c)?' on':''}${valid(c)&&pb&&e1(c)>pb+.01?' pr':''}"><span class="mut">${i+1}</span><input id="w-${esc(x)}-${i}" aria-label="${esc(e.n)} Satz ${i+1} Kilogramm" inputmode="decimal" data-c="set" data-x="${esc(x)}" data-i="${i}" data-k="w" value="${valid(c)&&!c.w?'0':inp(c.w)}" placeholder="${p?fmt(p.w,2):''}"><input id="r-${esc(x)}-${i}" aria-label="${esc(e.n)} Satz ${i+1} Wiederholungen" inputmode="numeric" data-c="set" data-x="${esc(x)}" data-i="${i}" data-k="r" value="${c.r||''}" placeholder="${p?p.r:e.lo}"><button class="${valid(c)?'ok':''}" data-a="tick" data-x="${esc(x)}" data-i="${i}" aria-pressed="${!!valid(c)}" aria-label="Satz ${i+1} abhaken">✓</button></div>`}).join('')}
 ${last&&!okN?`<button class="same" data-a="sameAll" data-v="${esc(x)}">Alles wie letztes Mal ✓</button>`:''}<div class="row"><button class="quiet sm" data-a="addSet" data-x="${esc(x)}" data-i="${n}">+ Satz</button><input class="note g" aria-label="Notiz zu ${esc(e.n)}" placeholder="Notiz, z. B. Sitz Stufe 4" value="${esc(e.note||'')}" data-c="note" data-x="${esc(x)}"></div></div>`}
function summary(W,xs){const s=xs.flatMap(x=>(W.s?.[x]||[]).filter(valid)),vol=s.reduce((a,b)=>a+b.w*b.r,0),pr=xs.filter(x=>{const h=history(x,D),pb=h.length?Math.max(...h.flatMap(q=>q.s.map(e1))):0;return pb&&(W.s?.[x]||[]).some(c=>valid(c)&&e1(c)>pb+.01)}).length,min=W.t0&&W.t1?Math.max(1,Math.round((W.t1-W.t0)/6e4)):0;
 return `<div class="sumcard"><h3>Training abgeschlossen</h3><div class="kpi"><button class="kdur" data-a="durEdit" aria-label="Dauer ändern"><b>${min?min+' min':'+ eintragen'}</b>Dauer</button><div><b>${s.length}</b>Sätze</div><div><b>${fmt(vol)} kg</b>bewegt</div><div><b>${pr}</b>${pr===1?'Rekord':'Rekorde'}</div></div></div>`}

// ---------- Pausentimer ----------
let rest={end:0,id:0};
function restStart(s){rest.end=Date.now()+s*1000;clearInterval(rest.id);rest.id=setInterval(restDraw,250);restDraw()}
function restDraw(){const b=$('#rest'),l=Math.ceil((rest.end-Date.now())/1000);if(l<=0||!rest.end){clearInterval(rest.id);if(rest.end&&l<=0){navigator.vibrate?.([200,100,200]);toast('Pause vorbei, nächster Satz!')}rest.end=0;b.classList.add('hide');return}
 b.classList.remove('hide');$('#restT').textContent=`${Math.floor(l/60)}:${String(l%60).padStart(2,'0')}`}

function line(pts,unit){ // pts: [{d,v}]
 if(pts.length<2)return `<p class="mut">Ab zwei Einträgen siehst du hier eine Kurve.</p>`;
 const W=600,H=170,t=pts.map(p=>+day(p.d)),v=pts.map(p=>p.v);let a=Math.min(...v),b=Math.max(...v);const pad=Math.max((b-a)*.15,.5);a-=pad;b+=pad;
 const X=i=>14+(t[i]-t[0])/(t[t.length-1]-t[0])*(W-28),Y=x=>24+(b-x)/(b-a)*(H-56),n=v.length-1;
 return `<div class="panel" style="margin:12px 0"><svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Von ${fmt(v[0],1)} auf ${fmt(v[n],1)} ${unit}"><polyline points="${v.map((x,i)=>X(i)+','+Y(x)).join(' ')}" fill="none" stroke="var(--rasp)" stroke-width="4" stroke-linejoin="round"/>${v.map((x,i)=>`<circle cx="${X(i)}" cy="${Y(x)}" r="5" fill="var(--rasp)"/>`).join('')}<g fill="var(--ink)" font-size="24"><text x="4" y="${H-4}">${short(pts[0].d)}</text><text x="${W-4}" y="${H-4}" text-anchor="end">${short(pts[n].d)}</text></g></svg><p class="mut">${fmt(v[0],1)} → <b>${fmt(v[n],1)} ${unit}</b></p></div>`}
function records(x){const b={};for(const h of history(x))for(const s of h.s)if(!b[s.r]||s.w>b[s.r].w)b[s.r]={w:s.w,d:h.d};const r=Object.keys(b).map(Number).sort((a,c)=>a-c).filter(r=>!Object.keys(b).some(q=>+q>r&&b[q].w>=b[r].w));
 return r.length?`<div class="panel rec"><h3>Bestleistungen</h3>${r.map(n=>`<div class="row"><span class="g">${n} ${n===1?'Wiederholung':'Wiederholungen'}</span><b class="num">${fmt(b[n].w,2)} kg</b><span class="mut num">${short(b[n].d)}</span></div>`).join('')}</div>`:''}
function vVerlauf(){
 const mon=add(today(),-wd(today())-7*week),ds=WD.map((_,i)=>add(mon,i)),T=ds.map(sum),on=ds.map((d,i)=>d<today()&&T[i].k>0),n=on.filter(Boolean).length;
 const av=k=>n?T.reduce((a,t,i)=>a+(on[i]?t[k]:0),0)/n:0,k=av('k'),p=av('p');
 const bars=(key,goal,cls)=>{const m=Math.max(goal,...T.map(t=>t[key]))*1.08||1;return `<div class="days panel" style="padding:0 14px"><span class="goal" style="bottom:calc(22px + (100% - 44px)*${goal/m})"></span>${T.map((t,i)=>`<div><span class="mut num" style="font-size:13px;position:relative;z-index:1;background:var(--bg)">${t[key]?fmt(t[key]):''}</span><i class="${cls}" style="height:calc((100% - 44px)*${t[key]/m});flex:none"></i><span style="line-height:22px">${WD[i]}</span></div>`).join('')}</div>`};
 const planned=ds.filter(d=>!type(S.plan[wd(d)]).rest).length,done=ds.filter(d=>S.wo[d]?.done&&!type(S.wo[d].t||S.plan[wd(d)]).rest).length;
 const end=ds[6],notes=[],flat=[];
 if(n){notes.push(`Im Schnitt ${fmt(k)} kcal und ${fmt(p)} g Protein an ${n} ${n===1?'Tag':'Tagen'}.`);const wd_=ds.filter(d=>d<today()&&S.water[d]),wa=wd_.length?wd_.reduce((a,d)=>a+S.water[d],0)/wd_.length:0;if(wa)notes.push(`Getrunken hast du im Schnitt ${fmt(wa/1000,1)} l pro Tag.`);if(p<S.goal.p*.9)notes.push(`Beim Protein fehlen dir im Schnitt ${fmt(S.goal.p-p)} g pro Tag.`);else notes.push('Dein Proteinziel hast du im Schnitt so gut wie erreicht.')}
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
 <section><h2>Kraft & Rekorde</h2>${xs.length?`<select id="exsel" aria-label="Übung" data-c="exsel">${xs.map(x=>`<option value="${esc(x)}" ${x===exSel?'selected':''}>${esc(S.ex[x].n)}</option>`).join('')}</select>${line(history(exSel).slice(-20).map(h=>({d:h.d,v:e1(best(h.s))})),'kg')}${records(exSel)}<p class="mut">Geschätztes Maximum für eine Wiederholung, berechnet aus deinem besten Satz. So sind 50 kg × 12 und 55 kg × 8 vergleichbar.</p>`:'<p class="mut">Logge dein erstes Training, dann erscheint hier deine Kraftkurve.</p>'}</section>
 <section><h2>Gewicht im Wochenschnitt</h2>${line(wk,'kg')}</section>`}

function vMehr(){
 return `<div class="top"><h1>${S.name?`Hallo, ${esc(S.name)}`:'Mehr'}</h1></div>
 <section><h2>Essen</h2><div class="list"><button class="item" data-a="foods"><span class="g">Meine Lebensmittel</span><b>${S.foods.length}</b></button><button class="item" data-a="recipe"><span class="g">Neues Rezept berechnen</span></button>${S.meals.map(m=>`<div class="row"><span class="g">${esc(m.n)}<br><span class="mut">gemerkte Mahlzeit</span></span><button class="quiet" data-a="delMeal" data-v="${esc(m.id)}">Löschen</button></div>`).join('')}</div></section>
 <section><h2>Trainingsplan</h2>${WD.map((w,i)=>`<div class="row" style="margin-bottom:8px"><b style="width:30px">${w}</b><select class="g" id="plan${i}" aria-label="Plan ${w}" data-c="plan" data-i="${i}">${S.types.map(t=>`<option value="${esc(t.id)}" ${S.plan[i]===t.id?'selected':''}>${esc(t.n)}</option>`).join('')}</select></div>`).join('')}<div class="list">${S.types.filter(t=>!t.rest).map(t=>`<div class="frow"><button class="item" data-a="editType" data-v="${esc(t.id)}"><span class="g">${esc(t.n)}</span><span class="mut">${t.ex.length} Übungen</span></button><button class="fav trash" data-a="typeDelRow" data-v="${esc(t.id)}" aria-label="${esc(t.n)} löschen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg></button></div>`).join('')}<button class="item" data-a="newType"><span class="g">+ Neues Training</span></button></div></section>
 <section><h2>Einstellungen</h2><div class="list"><button class="item" data-a="setup"><span class="g">Profil neu einrichten${S.name?`<br><span class="mut">${esc(S.name)}</span>`:''}</span><span class="mut">Ziele, Plan, Favoriten</span></button><button class="item" data-a="remind"><span class="g">Trinkerinnerung</span><span class="mut">über den Kalender</span></button><button class="item" data-a="goals"><span class="g">Tagesziele</span><span class="mut">${fmt(S.goal.k)} kcal, ${fmt(S.goal.p)} g Protein, ${fmt(S.goal.w/1000,1)} l</span></button></div></section>
 <section><h2>Backup</h2><p class="mut" style="margin-bottom:12px">Deine Einträge liegen nur auf diesem Gerät. Sichere sie alle zwei Wochen, z. B. in „Dateien“. ${S.backup?`Letztes Backup: ${short(S.backup)}`:'Noch kein Backup erstellt.'}</p><div class="two"><button class="pri" data-a="export">Backup sichern</button><button data-a="import">Backup laden</button></div><input type="file" id="file" accept=".json,application/json" class="hide" data-c="file"></section>
 <section><button class="quiet" data-a="resetAsk">Alles zurücksetzen</button></section>
 <section><p class="mut">Version ${APPV} · Produktdaten beim Scannen: Open Food Facts (ODbL). Barcode-Erkennung: zxing-wasm (MIT).</p></section>`}

// ---------- Eingabe-Fenster ----------
const dlg=$('#dlg');let cam=null,ctx={};
function open(html){stopCam();$('#sheet').innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function close(){if(dlg.open)dlg.close()}
const head=t=>`<div class="row"><h2 class="g">${t}</h2><button data-a="close">Schließen</button></div>`;
dlg.addEventListener('cancel',e=>{if(ob)e.preventDefault()});
const fld=(id,l,v,m='decimal',x='')=>`<label>${l}<input id="${id}" ${m?`inputmode="${m}"`:''} value="${esc(v)}" ${x}></label>`;
let pickMeal=null;
dlg.addEventListener('close',()=>{stopCam();pickMeal=null;render()});
dlg.addEventListener('click',e=>{if(e.target===dlg&&!ob)close()});

function gramSheet(f,e){ // e = bestehender Eintrag
 const base=e?{...f,id:e.fid,n:e.n,k:e.k,p:e.p,c:e.c,f:e.f}:f,u=f?.u||null,g=e?e.g:u&&(!base.cat||['ei','ingwer'].includes(base.id))?u.g:100;
 ctx={k:'gram',f:base,u,e,unit:!!u&&Math.abs(g/u.g-Math.round(g/u.g*2)/2)<.01,m:e?e.m:pickMeal??nowMeal()};
 open(`${head(esc(base.n))}
 ${u?`<div class="seg" id="useg"><button data-a="unit" data-v="1">${esc(u.n)}</button><button data-a="unit" data-v="0">Gramm</button></div>`:''}
 <label><span id="glab"></span><input class="gram" id="g" inputmode="decimal" value="${inp(ctx.unit?g/u.g:g)}"></label>
 ${!e&&base.lg&&base.lg!==g?`<button data-a="lastG" data-v="${base.lg}" style="justify-self:center">Wie zuletzt: ${amount(base,base.lg)}</button>`:''}
 <p id="gres" style="text-align:center;font-size:18px"></p>
 <div class="seg" id="mseg">${MEALS.map((m,i)=>`<button data-a="mealSel" data-v="${i}">${m}</button>`).join('')}</div>
 ${base.typ&&!e?`<p class="mut">Durchschnittswert: ${fmt(base.k)} kcal pro 100 g. Steht auf deiner Packung etwas anderes, kannst du es unter „Nährwerte bearbeiten“ anpassen.</p>`:''}
 <button class="pri wide" data-a="gramSave">${e?'Änderung speichern':'Eintragen'}</button>
 ${e?'<button class="wide" data-a="gramDel">Eintrag löschen</button>':`<div class="two"><button class="quiet" data-a="favT">${base.fav?'Aus Favoriten entfernen':'Zu Favoriten'}</button><button class="quiet" data-a="foodEdit" data-v="${esc(base.id)}">Nährwerte bearbeiten</button></div>`}`);
 gramUpd();const i=$('#g');i.focus();i.select()}
const gramVal=()=>num($('#g').value)*(ctx.unit?ctx.u.g:1);
function gramUpd(){const g=gramVal(),f=ctx.f;$('#glab').textContent=ctx.unit?`Anzahl (1 ${ctx.u.n} = ${fmt(ctx.u.g,1)} g)`:'Menge in Gramm';$('#gres').innerHTML=`<b>${fmt(f.k*g/100)} kcal</b>, ${fmt(f.p*g/100,1)} g Protein`;
 document.querySelectorAll('#useg button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.v==='1')===ctx.unit));document.querySelectorAll('#mseg button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===ctx.m))}

const CATS=['Zuletzt','Favoriten','Meine',...Object.keys(DBRAW)];
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
function recent(){const ids=[];for(const d of Object.keys(S.log).sort().reverse().slice(0,21))for(const e of[...S.log[d]].reverse())if(!ids.includes(e.fid)&&food(e.fid))ids.push(e.fid);return ids.slice(0,25).map(food)}
const allFoods=()=>[...S.foods,...DB.filter(f=>!own(f.id))];
function found(q){const w=plain(q).split(/\s+/).filter(Boolean);
 const score=f=>{const n=plain(f.n);return(n===w.join(' ')?0:n.startsWith(w[0])?1:n.split(/[\s,(-]+/).some(x=>x.startsWith(w[0]))?2:3)-(f.fav?.4:0)-(f.lg?.3:0)};
 return allFoods().filter(f=>w.every(x=>plain(f.n+' '+(f.cat||'')).includes(x))).map(f=>[score(f),f]).sort((a,b)=>a[0]-b[0]||a[1].n.localeCompare(b[1].n,'de')).map(x=>x[1])}
const foodRow=f=>`<div class="frow"><button class="item" data-a="${ctx.pick}" data-v="${esc(f.id)}">${art(f.n,f.cat)}<span class="g">${esc(f.n)}<br><span class="mut">${fmt(f.p,1)} g Protein</span></span><b>${fmt(f.k)} kcal</b></button>${ctx.pick==='gram'?`<button class="fav" data-a="favRow" data-v="${esc(f.id)}" aria-pressed="${!!own(f.id)?.fav}" aria-label="${own(f.id)?.fav?'Aus Favoriten entfernen':'Zu Favoriten'}"><svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg></button>`:''}</div>`;
function listUpd(){const q=$('#q').value.trim(),c=ctx.cat;
 const L=q?found(q).slice(0,80):c==='Zuletzt'?recent():c==='Favoriten'?S.foods.filter(f=>f.fav).sort((a,b)=>a.n.localeCompare(b.n,'de')):c==='Meine'?[...S.foods].sort((a,b)=>(b.fav||0)-(a.fav||0)||a.n.localeCompare(b.n,'de')):allFoods().filter(f=>f.cat===c||DBI.get(f.id)?.cat===c).sort((a,b)=>a.n.localeCompare(b.n,'de'));
 $('#res').innerHTML=(L.length?L.map(foodRow).join(''):`<p class="mut" style="padding:14px 0">${q?'Nicht in der Liste.':c==='Favoriten'?'Tippe bei einem Lebensmittel auf das Herz, dann landet es hier und auf deiner Startseite.':'Hier erscheint, was du zuletzt gegessen hast.'}</p>`);
 $('#more').innerHTML=q?`<button class="wide" data-a="online">„${esc(q)}“ online bei Marken suchen</button>${L.length?'':`<button class="wide" data-a="foodNew">„${esc(q)}“ selbst anlegen (Nährwerte eintippen)</button>`}`:'';
 document.querySelectorAll('#cats button').forEach(b=>b.setAttribute('aria-pressed',!q&&b.dataset.v===c))}
function searchSheet(pick,title){const r=pick==='rPick';ctx={k:'search',pick,cat:pick==='foodEdit'?'Meine':recent().length?'Zuletzt':'Obst'};
 open(`${head(title)}<input id="q" type="search" placeholder="z. B. Apfel, Reis, Lachs" aria-label="Lebensmittel suchen" autocomplete="off"><div class="cats" id="cats">${CATS.map(c=>`<button data-a="cat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>${r?'<button class="wide" data-a="foodNew">Neue Zutat anlegen</button>':'<div class="two"><button data-a="scan">Barcode scannen</button><button data-a="foodNew">Neu anlegen</button></div>'}<p class="mut">Werte pro 100 g</p><div class="list" id="res"></div><div id="more"></div>`);listUpd()}
async function onlineSearch(){
 const q=$('#q').value.trim(),mark=ctx,box=$('#more');if(!q||ctx.busy)return;ctx.busy=1;box.innerHTML='<p role="status">Suche läuft …</p>';
 const ab=new AbortController(),tm=setTimeout(()=>ab.abort(),15000);let html;
 try{const u=new URL('https://world.openfoodfacts.org/cgi/search.pl');u.search=new URLSearchParams({search_terms:q,search_simple:1,action:'process',json:1,page_size:30,cc:'de',lc:'de',fields:'code,product_name,product_name_de,brands,nutriments'});
  const r=await fetch(u,{signal:ab.signal});if(!r.ok)throw 0;const j=await r.json();mark.off=(j.products||[]).map(offFood).filter(f=>f.n&&f.k);
  html=mark.off.length?`<h3 style="margin-bottom:8px">Online gefunden</h3><div class="list">${mark.off.map((f,i)=>`<button class="item" data-a="offPick" data-v="${i}">${art(f.n)}<span class="g">${esc(f.n)}<br><span class="mut">${fmt(f.p,1)} g Protein</span></span><b>${fmt(f.k)} kcal</b></button>`).join('')}</div>`:'<p class="mut">Online auch nichts gefunden. Scanne die Packung oder lege es neu an.</p>'}
 catch{html='<p class="mut">Die Online-Suche ist gerade nicht erreichbar. Der Barcode-Scan klappt oft trotzdem.</p>'}
 clearTimeout(tm);mark.busy=0;if(ctx===mark&&$('#q')?.value.trim()===q)$('#more').innerHTML=html}
function offFood(p){const N=p.nutriments||{},x=k=>Math.round(num(N[k+'_100g'])*10)/10;return{n:[p.product_name_de||p.product_name,String(p.brands||'').split(',')[0]].filter(Boolean).join(', '),code:p.code,fav:0,k:Math.round(x('energy-kcal')||x('energy-kj')/4.184),p:x('proteins'),c:x('carbohydrates'),f:x('fat')}}

function foodSheet(f,msg='',ret){
 ctx={k:'food',f,ret};const isNew=!own(f.id);
 open(`${head(!food(f.id)?'Neues Lebensmittel':'Nährwerte bearbeiten')}${msg?`<p class="note">${esc(msg)}</p>`:''}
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
 const ug=num($('#ug').value),un=$('#un').value.trim(),isNew=!own(f.id);
 const changed=k!==f.k||p!==f.p||c!==f.c||fa!==f.f;
 Object.assign(f,{n,k,p,c,f:fa,fav:$('#fav').checked?1:0,u:ug&&un?{n:un,g:ug}:undefined});if(changed)f.typ=0;
 if(isNew)S.foods.push(f);save();if(isNew&&ctx.ret){draft.sel=f.id;recipeSheet(draft);toast('Gespeichert, jetzt die Menge eingeben')}else if(isNew)gramSheet(f);else{close();toast('Gespeichert')}}

// Rezept
let draft=null;
function recipeSheet(r){draft=r||draft||{n:'',it:[],tot:'',por:''};ctx={k:'recipe',r:draft};const sel=food(draft.sel);const R=ctx.r,s=R.it.reduce((a,i)=>a+i.g,0),k=R.it.reduce((a,i)=>a+i.k*i.g/100,0),p=R.it.reduce((a,i)=>a+i.p*i.g/100,0);
 open(`${head('Rezept berechnen')}${fld('rn','Name',R.n,'')}
 <div class="list">${R.it.map((i,x)=>`<div class="row"><span class="g">${esc(i.n)}<br><span class="mut">${fmt(i.g)} g, ${fmt(i.k*i.g/100)} kcal</span></span><button class="quiet" data-a="rDel" data-v="${x}">Entfernen</button></div>`).join('')||'<p class="mut" style="padding:12px 0">Noch keine Zutaten</p>'}</div>
 ${sel?`<div class="note"><div class="row">${art(sel.n,sel.cat)}<b class="g">${esc(sel.n)}</b><button class="quiet" data-a="rFind">Ändern</button></div><div class="two" style="align-items:end;margin-top:10px">${fld('rg','Menge (g)','')}<button data-a="rAdd">Zutat dazu</button></div></div>`:'<button data-a="rFind">+ Zutat suchen</button>'}
 <p><b>${fmt(k)} kcal</b>, ${fmt(p)} g Protein, ${fmt(s)} g Zutaten</p>
 <div class="two">${fld('rt','Gewicht fertig gekocht (g)',R.tot,'decimal',`placeholder="${fmt(s)}"`)}${fld('rp','Portionen',R.por,'decimal','placeholder="z. B. 4"')}</div>
 <p class="mut">Das fertige Gewicht macht es genauer, weil beim Kochen Wasser verdampft oder dazukommt.</p><button class="pri wide" data-a="rSave">Als Lebensmittel speichern</button>`)}
const rKeep=()=>Object.assign(ctx.r,{n:$('#rn').value,tot:$('#rt').value,por:$('#rp').value});

// Training bearbeiten
const LIB={'Beine & Po':['Kniebeuge','Goblet Squat','Hack Squat','Beinpresse','Hip Thrust','Glute Bridge','Rumänisches Kreuzheben','Kreuzheben','Bulgarian Split Squat','Ausfallschritte','Step-ups','Beinstrecker','Beinbeuger liegend','Beinbeuger sitzend','Abduktoren','Adduktoren','Kabel-Kickbacks','Wadenheben'],
 'Rücken':['Latzug','Latzug eng','Klimmzüge','Klimmzüge mit Unterstützung','Rudern am Kabel','Langhantelrudern','Kurzhantelrudern','T-Bar-Rudern','Rudermaschine','Face Pulls','Pull-over am Kabel','Hyperextensions'],
 'Brust & Schultern':['Bankdrücken','Schrägbankdrücken','Kurzhantel-Bankdrücken','Brustpresse','Butterfly','Liegestütze','Schulterdrücken','Kurzhantel-Schulterdrücken','Seitheben','Frontheben','Reverse Butterfly','Arnold Press'],
 'Arme':['Bizepscurls','Hammercurls','Kabelcurls','Konzentrationscurls','Trizepsdrücken','Trizeps über Kopf','French Press','Dips'],
 'Bauch':['Crunches','Plank (Sekunden als Wdh.)','Beinheben hängend','Russian Twist','Kabel-Crunch','Ab Wheel']};
function typeSheet(t){ctx={k:'type',t};open(`${head('Übungen')}${fld('tn','Name',t.n,'')}<div class="list">${t.ex.filter(x=>S.ex[x]).map(x=>`<div class="row"><button class="item g" data-a="exEdit" data-v="${esc(x)}"><span class="g">${esc(S.ex[x].n)}<br><span class="mut">${S.ex[x].lo}–${S.ex[x].hi} Wdh., +${fmt(S.ex[x].step,2)} kg</span></span></button><button class="quiet" data-a="exOut" data-v="${esc(x)}">Entfernen</button></div>`).join('')}</div>
 <label>Übung hinzufügen<select id="exadd"><option value="">Aus der Liste wählen</option><optgroup label="Meine Übungen">${Object.keys(S.ex).filter(x=>!t.ex.includes(x)).map(x=>`<option value="${esc(x)}">${esc(S.ex[x].n)}</option>`).join('')}</optgroup>${Object.entries(LIB).map(([g,l])=>`<optgroup label="${g}">${l.filter(n=>!Object.values(S.ex).some(e=>e.n===n)).map(n=>`<option value="lib:${esc(n)}">${esc(n)}</option>`).join('')}</optgroup>`).join('')}</select></label>${fld('exnew','oder neue Übung','','','placeholder="z. B. Glute Kickbacks"')}
 <button data-a="exIn">Übung hinzufügen</button><button class="pri wide" data-a="typeSave">Fertig</button>${t.rest?'':`<button class="quiet" id="tdel" data-a="typeDel" style="color:#c0392b">Training löschen</button>`}`)}
const POP=['skyr','avo','ei','hafer','db:Banane','db:Apfel','huhn','reis','db:Magerquark','korn','db:Vollkornbrot','db:Milch, 1,5 %','db:Naturjoghurt, 1,5 %','db:Erdbeeren','tofu','lachs','walnuss','db:Mandeln','db:Kaffee, schwarz','ingwer','db:Whey-Proteinpulver','db:Nudeln, gekocht','kart','db:Kichererbsen, Dose'];
const ACT=[['Kaum Bewegung','Büro, kaum Sport',1.2],['Leicht aktiv','1–3× Sport pro Woche',1.375],['Aktiv','3–5× Sport pro Woche',1.55],['Sehr aktiv','6–7× Sport oder körperliche Arbeit',1.725]];
const GOALS=[['ab','Abnehmen',-400],['halten','Gewicht halten',0],['auf','Muskeln aufbauen',250]];
let ob=null;
function suggest(d){const b=10*d.kg+6.25*d.cm-5*d.age+(d.sex==='m'?5:-161),k=Math.max(d.sex==='m'?1500:1200,Math.round((b*ACT[d.act][2]+GOALS.find(g=>g[0]===d.goal)[2])/50)*50);return{k,p:Math.round(d.kg*(d.goal==='halten'?1.6:1.8)/5)*5}}
function obSheet(){const d=ob,st=d.step,dots=`<div class="steps">${[0,1,2,3,4,5].map(i=>`<i class="${i<=st?'on':''}"></i>`).join('')}</div>`;let b='';
 if(st===0)b=`<h2 class="obh">Willkommen bei Meine Bowl</h2><p>Essen tracken, Training loggen, Fortschritt sehen. Alles bleibt nur auf diesem Handy, ohne Konto.</p>${fld('obname','Wie heißt du? (optional)',d.name,'','autocomplete="given-name"')}`;
 if(st===1)b=`<h2 class="obh">Über dich</h2><p class="mut">Damit schlägt die App passende Tagesziele vor.</p><div class="seg">${[['w','Weiblich'],['m','Männlich']].map(([v,l])=>`<button data-a="obSet" data-k="sex" data-v="${v}" aria-pressed="${d.sex===v}">${l}</button>`).join('')}</div>
 <div class="two">${fld('obage','Alter',d.age||'','numeric')}${fld('obcm','Größe (cm)',d.cm||'','numeric')}</div>${fld('obkg','Gewicht (kg)',d.kg?inp(d.kg):'','decimal')}
 <h3>Wie aktiv bist du?</h3><div class="opts">${ACT.map(([n,s],i)=>`<button data-a="obSet" data-k="act" data-v="${i}" aria-pressed="${d.act===i}"><b>${n}</b><span class="mut">${s}</span></button>`).join('')}</div>
 <h3>Dein Ziel</h3><div class="seg">${GOALS.map(([v,l])=>`<button data-a="obSet" data-k="goal" data-v="${v}" aria-pressed="${d.goal===v}">${l}</button>`).join('')}</div>`;
 if(st===2){const s=suggest(d);d.k??=s.k;d.p??=s.p;b=`<h2 class="obh">Deine Tagesziele</h2><div class="note"><p>Vorschlag: <b>${fmt(s.k)} kcal</b> und <b>${fmt(s.p)} g Protein</b> pro Tag.</p><p class="mut">Grob berechnet aus Alter, Größe, Gewicht und Aktivität. Passe es an, wenn du es besser weißt.</p></div>
 <div class="two">${fld('gk','Kalorien (kcal)',inp(d.k),'numeric')}${fld('gp','Protein (g)',inp(d.p),'numeric')}</div><div class="two">${fld('gs','Schritte pro Tag',inp(d.s||8000),'numeric')}${fld('gw','Wasser (ml)',inp(d.w||Math.round(d.kg*35/250)*250),'numeric')}</div>${d.age<18?'<p class="mut">Unter 18 ist die Berechnung ungenau. Am besten das Ziel mit Eltern, Ärztin oder Arzt absprechen.</p>':''}`}
 if(st===3)b=`<h2 class="obh">Dein Training</h2><p class="mut">Wähle eine Vorlage. Übungen und Tage kannst du danach jederzeit ändern.</p><div class="opts">${Object.entries(TPL).map(([k,t])=>`<button data-a="obSet" data-k="tpl" data-v="${k}" aria-pressed="${d.tpl===k}"><b>${t.n}</b><span class="mut">${t.t.map(x=>x[0]).join(' · ')}</span></button>`).join('')}</div>
 ${d.tpl?`<h3>An welchen Tagen?</h3>${(applyTpl(d.tpl),d.plan&&d.planTpl===d.tpl&&(S.plan=[...d.plan]),WD.map((w,i)=>`<div class="row" style="margin-top:6px"><b style="width:30px">${w}</b><select class="g" id="obp${i}" aria-label="Plan ${w}">${S.types.map(t=>`<option value="${esc(t.id)}" ${S.plan[i]===t.id?'selected':''}>${esc(t.n)}</option>`).join('')}</select></div>`).join(''))}`:''}`;
 if(st===5)b=`<h2 class="obh">Wähle deinen ersten Begleiter!</h2><p class="mut">Dein Fitness-Abenteuer beginnt jetzt. Er wächst mit dir, je länger du dabei bist.</p>${starterGrid(d.starter)}`;
 if(st===4)b=`<h2 class="obh">Was isst du oft?</h2><p class="mut">Tippe alles an, was du regelmäßig isst. Das landet als Favorit auf deiner Startseite. Weitere markierst du später in der Suche mit dem Herz.</p><div class="pick">${POP.filter(food).map(id=>{const f=food(id);return `<button data-a="obFav" data-v="${esc(id)}" aria-pressed="${d.fav.includes(id)}">${art(f.n,f.cat)}<span>${esc(f.n)}</span></button>`}).join('')}</div>`;
 open(`${dots}${b}<div class="two" style="margin-top:6px">${st?'<button data-a="obGo" data-v="-1">Zurück</button>':'<span></span>'}<button class="pri" data-a="obGo" data-v="1">${st===5?'Los geht’s':'Weiter'}</button></div>`)}
function obRead(){const d=ob,v=id=>$('#'+id)?.value;
 if(d.step===0)d.name=(v('obname')||'').trim().slice(0,30);
 if(d.step===1){d.age=Math.round(num(v('obage')));d.cm=Math.round(num(v('obcm')));d.kg=num(v('obkg'));if(!d.sex)return'Bitte wähle weiblich oder männlich';if(d.age<12||d.age>100)return'Bitte prüfe dein Alter';if(d.cm<120||d.cm>230)return'Bitte prüfe deine Größe';if(d.kg<35||d.kg>250)return'Bitte prüfe dein Gewicht';if(d.act==null)return'Bitte wähle, wie aktiv du bist';if(!d.goal)return'Bitte wähle dein Ziel';const s=JSON.stringify([d.sex,d.age,d.cm,d.kg,d.act,d.goal]);if(s!==d.sig){d.sig=s;d.k=d.p=undefined}}
 if(d.step===2){d.k=num(v('gk'));d.p=num(v('gp'));d.s=num(v('gs'))||8000;d.w=Math.min(6000,Math.max(500,num(v('gw'))||2000));if(d.k<1200||d.k>6000)return'Bitte ein Kalorienziel zwischen 1200 und 6000 eingeben';if(!d.p||d.p>400)return'Bitte ein Proteinziel eingeben'}
 if(d.step===5&&!d.starter)return'Bitte wähle deinen Begleiter';
 if(d.step===3){if(!d.tpl)return'Bitte wähle eine Vorlage';if($('#obp0')){d.plan=WD.map((_,i)=>v('obp'+i));d.planTpl=d.tpl}}}
function obFinish(){const d=ob,keep=S.setup;if(S.starter!==d.starter){S.starter=d.starter;S.pet.n=STARTERS[d.starter].n}accent();S.name=d.name;S.goal={k:d.k,p:d.p,s:d.s,w:d.w};if(!keep||d.tplNew!==false){applyTpl(d.tpl);S.plan=[...d.plan]}
 for(const id of d.fav){const f=food(id);if(f)mine(f).fav=1}S.setup=1;ob=null;save();close();tab='heute';render();toast(`${S.pet.n} freut sich auf dich!`)}
function startOb(){ob={starter:S.starter,step:0,name:S.setup?S.name:'',fav:S.setup?S.foods.filter(f=>f.fav).map(f=>f.id):[],act:null};obSheet()}
const REM={f:[6,7,8,9,10,11,12],t:[16,17,18,19,20,21,22,23],i:[[60,'Jede Stunde'],[90,'Alle 1,5 Stunden'],[120,'Alle 2 Stunden'],[180,'Alle 3 Stunden']]};
function remUrl(){return `reminders/wasser-${$('#rf').value}-${$('#rt').value}-${$('#ri').value}.ics`}
function remindSheet(){ctx={k:'rem'};const o=(v,l,s)=>`<option value="${v}" ${v===s?'selected':''}>${l}</option>`;
 open(`${head('Trinkerinnerung')}<p>Die Erinnerungen landen als wiederkehrende Termine in deinem Handy-Kalender. Der erinnert dich dann zuverlässig, auch wenn die App zu ist.</p>
 <div class="two"><label>Von<select id="rf" data-c="rem">${REM.f.map(h=>o(h,h+':00 Uhr',9)).join('')}</select></label><label>Bis<select id="rt" data-c="rem">${REM.t.map(h=>o(h,h+':00 Uhr',20)).join('')}</select></label></div>
 <label>Wie oft?<select id="ri" data-c="rem">${REM.i.map(([v,l])=>o(v,l,120)).join('')}</select></label>
 <a class="btnlink pri" id="remgo" href="reminders/wasser-9-20-120.ics" target="_blank" rel="noopener">Im Kalender hinzufügen</a>
 <div class="note"><p><b>So geht's weiter:</b> Es öffnet sich Safari mit einer Kalender-Vorschau. Tippe dort auf <b>„Alle hinzufügen“</b> und dann auf <b>„Fertig“</b>.</p><p class="mut">Auf Android öffnet sich die Datei mit deiner Kalender-App. Zum Abschalten löschst du die Termine „Wasser trinken“ im Kalender, jeweils mit „Alle zukünftigen Termine“.</p></div>`)}
function goalsSheet(first){ctx={k:'goals'};open(`${first?'<h2>Willkommen! Deine Tagesziele</h2><p class="mut">Du kannst sie später jederzeit unter „Mehr“ ändern.</p>':head('Tagesziele')}${fld('gk','Kalorien (kcal)',first?'':inp(S.goal.k),'numeric','placeholder="z. B. 2000"')}${fld('gp','Protein (g)',first?'':inp(S.goal.p),'numeric','placeholder="z. B. 80"')}${fld('gs','Schritte',inp(S.goal.s),'numeric')}${fld('gw','Wasser pro Tag (ml)',S.goal.w,'numeric')}${fld('gr','Pause zwischen Sätzen (Sekunden)',S.restS||90,'numeric')}<button class="pri wide" data-a="goalSave">Speichern</button>`)}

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
  if(!r.ok&&r.status!==404)throw 0;const j=await r.json(),p=j.product;
  if(j.status===1&&p){f={...blank,...offFood(p),id:blank.id,code};
   msg=f.k?'Gefunden! Bitte kurz mit der Packung vergleichen, die Daten werden von Freiwilligen gepflegt.':'Produkt gefunden, aber ohne Nährwerte. Trag sie einmal von der Packung ein.'}
  else msg='Dieses Produkt kennt die Datenbank nicht. Trag die Werte einmal ein, danach erkennt die App den Barcode.';
 }catch{msg='Gerade kein Zugriff auf die Produktdatenbank. Du kannst die Werte von der Packung eintragen.'}
 clearTimeout(tm);if(dlg.open&&ctx===mark)foodSheet(f,msg)}

// ---------- Aktionen ----------
const wo=()=>{const w=S.wo[D]??={t:S.plan[wd(D)],s:{}};w.s??={};return w};
const setAt=(x,i)=>{const a=wo().s[x]??=[];while(a.length<=i)a.push({w:0,r:0});return a[i]};
const A={
 tab(v){tab=v;render();scrollTo(0,0)},day(v){const n=add(D,+v);if(n<=today())D=n;render()},goto(v){D=v;render()},addTo(v){pickMeal=+v;searchSheet('gram',`${MEALS[v]}: Was hast du gegessen?`)},restAdd(v){if(rest.end){rest.end+=+v*1000;restDraw()}},restStop(){rest.end=0;restDraw()},
 obSet(v,b){const k=b.dataset.k;if(k==='tpl'&&ob.tpl!==v)ob.plan=null;ob[k]=k==='act'?+v:v;const y=dlg.scrollTop;if(ob.step===1)obRead();obSheet();dlg.scrollTop=y},
 obFav(v,b){const i=ob.fav.indexOf(v);i<0?ob.fav.push(v):ob.fav.splice(i,1);b.setAttribute('aria-pressed',i<0)},
 obGo(v){if(+v>0){const e=obRead();if(e)return toast(e);if(ob.step===5)return obFinish()}else obRead();ob.step=Math.max(0,ob.step+ +v);obSheet()},
 setup(){startOb()},resetAsk(){ctx={k:'reset'};open(`${head('Alles zurücksetzen?')}<p>Alle Einträge, Trainings, Rezepte und Einstellungen auf diesem Handy werden gelöscht. Das lässt sich nicht rückgängig machen. Sichere vorher ein Backup, wenn du etwas behalten willst.</p><button class="pri wide" data-a="resetGo">Alles löschen und neu starten</button>`)},
 resetGo(){S=fresh();fill();accent();save();close();tab='heute';D=today();render();startOb()},
 exPick(){exPickSheet()},
 exAddDay(v){let x=v;if(v.startsWith('lib:'))x=exId(v.slice(4));const l=dayList();if(!l.includes(x))l.push(x);if($('#explan')?.checked){const t=type(wo().t);if(!t.ex.includes(x))t.ex.push(x)}save();if(dlg.open)close();else keep(render);toast(`${S.ex[x].n} hinzugefügt`)},
 exAddNew(){const n=$('#exown').value.trim();if(!n)return toast('Bitte einen Namen eingeben');A.exAddDay('lib:'+n)},
 exDrop(v){const l=dayList(),w=wo(),had=(w.s?.[v]||[]).some(valid);if(had&&ctx.drop!==v){ctx.drop=v;return toast('Schon Sätze eingetragen. Zum Entfernen nochmal tippen.')}ctx.drop=null;w.ex=l.filter(x=>x!==v);if(w.s)delete w.s[v];save();keep(render)},
 sameAll(v){const h=history(v,D),last=h[h.length-1];if(!last)return;const w=wo();w.s??={};w.s[v]=last.s.map(s=>({w:s.w,r:s.r}));w.t0??=Date.now();save();keep(render);restStart(S.restS||90);toast('Sätze übernommen. Ändere einfach, was heute anders war.')},
 typeDel(){const t=ctx.t;if(ctx.delAsk!==t.id){ctx.delAsk=t.id;$('#tdel').textContent='Wirklich löschen? Nochmal tippen';return}S.types=S.types.filter(x=>x!==t);S.plan=S.plan.map(p=>p===t.id?'ruhe':p);save();close();toast(`„${t.n}“ gelöscht. Vergangene Trainings bleiben im Verlauf.`)},
 typeDelRow(v){const t=S.types.find(x=>x.id===v);if(!t)return;ctx={k:'tdel',t};open(`${head('Training löschen?')}<p><b>${esc(t.n)}</b> wird aus deinen Trainings entfernt. Tage, an denen es geplant war, werden zum Ruhetag. Vergangene Einheiten bleiben im Verlauf.</p><button class="pri wide" data-a="typeDelGo">Ja, löschen</button>`)},
 typeDelGo(){const t=ctx.t;S.types=S.types.filter(x=>x!==t);S.plan=S.plan.map(p=>p===t.id?'ruhe':p);save();close();toast(`„${t.n}“ gelöscht`)},
 wStart(){const w=wo();w.t0=Date.now();save();render();toast('Los geht’s! Die Uhr läuft.')},
 durEdit(){const w=wo(),m=w.t0&&w.t1?Math.round((w.t1-w.t0)/6e4):'';ctx={k:'dur'};open(`${head('Dauer des Trainings')}${fld('dmin','Minuten',m,'numeric','placeholder="z. B. 60"')}<button class="pri wide" data-a="durSave">Speichern</button>`)},
 durSave(){const m=Math.round(num($('#dmin').value));if(!m||m>600)return toast('Bitte Minuten zwischen 1 und 600 eingeben');const w=wo();w.t1||=Date.now();w.t0=w.t1-m*6e4;save();close()},
 wear(_,b){const v=b.dataset.v,w=new Set(S.pet.wear||[]);w.has(v)?w.delete(v):w.add(v);S.pet.wear=[...w];save();petSheet()},
 usePet(_,b){const k=b.dataset.v;if(k===S.starter)return;S.pet.names={...S.pet.names,[S.starter]:S.pet.n};S.pet.first??=S.starter;S.starter=k;S.pet.n=S.pet.names[k]||STARTERS[k].n;save();accent();petSheet();toast(`${S.pet.n} ist jetzt dein Begleiter!`)},
 celClose(){$('#cel')?.remove();celebrating=false;render()},
 replayHatch(){close();setTimeout(()=>celebrate(1,2,true),300)},
 pet(_,b){const p=b?.querySelector('.idle');if(p){p.classList.remove('hop');void p.offsetWidth;p.classList.add('hop');setTimeout(petSheet,380)}else petSheet()},starterAgain(){starterSheet()},
 pickStarter(v,b){if(ob){ob.starter=v}else ctx.sel=v;document.querySelectorAll('[data-a=pickStarter]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v));const s=STARTERS[v],r=document.documentElement.style;r.setProperty('--rasp',`light-dark(${s.c[0]},${s.c[1]})`)},
 starterGo(){if(!ctx.sel)return toast('Tippe auf einen Begleiter');S.starter=ctx.sel;S.pet.first=ctx.sel;S.pet.seen=petLv(petXp()).l;if(!S.pet.n||S.pet.n==='Mochi')S.pet.n=STARTERS[S.starter].n;save();accent();close();toast(`${S.pet.n} ist jetzt dein Begleiter!`)},petSave(){S.pet.n=($('#petn').value.trim()||STARTERS[S.starter]?.n||'Avy').slice(0,20);save();close()},
 drink(v){const before=S.water[D]||0,ml=Math.max(0,before+ +v);if(ml)S.water[D]=ml;else delete S.water[D];save();keep(render);if(before<S.goal.w&&ml>=S.goal.w)toast(`Trinkziel geschafft! ${S.pet.n} freut sich`)},
 favRow(v,b){const f=mine(food(v));f.fav=f.fav?0:1;save();b.setAttribute('aria-pressed',!!f.fav);b.setAttribute('aria-label',f.fav?'Aus Favoriten entfernen':'Zu Favoriten');if(ctx.cat==='Favoriten'&&!$('#q').value.trim())listUpd()},
 remind(){remindSheet()},
 week(v){week=Math.max(0,week+ +v);render()},close,
 scan:scanSheet,search(){searchSheet('gram','Was hast du gegessen?')},foods(){searchSheet('foodEdit','Meine Lebensmittel')},
 gram(v){gramSheet(food(v))},lastG(v){const g=+v;$('#g').value=inp(ctx.unit?g/ctx.u.g:g);gramUpd()},favT(b,el){const f=mine(ctx.f);f.fav=f.fav?0:1;ctx.f=f;save();el.textContent=f.fav?'Aus Favoriten entfernen':'Zu Favoriten';toast(f.fav?'Liegt jetzt bei deinen Favoriten':'Aus Favoriten entfernt')},
 cat(v){ctx.cat=v;$('#q').value='';listUpd()},rPick(v){draft.sel=v;recipeSheet(draft)},rFind(){rKeep();searchSheet('rPick','Zutat suchen')},
 online:onlineSearch,offPick(v){const f=ctx.off[+v],r=ctx.pick==='rPick';if(f.code){const h=S.foods.find(x=>x.code===f.code);if(h)return r?(draft.sel=h.id,recipeSheet(draft)):gramSheet(h)}foodSheet({...f,id:uid()},'Bitte kurz mit der Packung vergleichen, die Daten werden von Freiwilligen gepflegt.',r)},
 unit(v){const on=v==='1';if(on===ctx.unit)return;const g=gramVal();ctx.unit=on;$('#g').value=inp(ctx.e?(on?g/ctx.u.g:g):on?(g===100?1:g/ctx.u.g):g===ctx.u.g?100:g);gramUpd()},mealSel(v){ctx.m=+v;gramUpd()},
 gramSave(){const g=gramVal();if(!g||g>5000)return toast('Bitte eine Menge eingeben');if(ctx.e){ctx.e.g=g;ctx.e.m=ctx.m}else(S.log[D]??=[]).push(entry(ctx.f,g,ctx.m));if(!ctx.e){const f=own(ctx.f.id);if(f)f.lg=g;else if(food(ctx.f.id))mine(ctx.f).lg=g}save();close()},
 gramDel(){S.log[D]=S.log[D].filter(e=>e!==ctx.e);if(!S.log[D].length)delete S.log[D];save();close()},
 edit(v){const e=(S.log[D]||[]).find(e=>e.id===v);if(e)gramSheet(food(e.fid),e)},
 meal(v){const m=S.meals.find(m=>m.id===v);(S.log[D]??=[]).push(...m.it.map(e=>({...e,id:uid(),m:m.m})));save();render();toast(`${m.n} eingetragen`)},
 saveMeal(v){ctx={k:'meal',m:+v};open(`${head('Mahlzeit merken')}<p class="mut">Danach trägst du alles zusammen mit einem Tipp ein.</p>${fld('mn','Name','Mein '+MEALS[v],'')}<button class="pri wide" data-a="mealSave">Merken</button>`)},
 mealSave(){const n=$('#mn').value.trim();if(!n)return toast('Bitte einen Namen eingeben');S.meals.push({id:uid(),n,m:ctx.m,it:S.log[D].filter(e=>e.m===ctx.m).map(e=>({...e}))});save();close()},
 delMeal(v){S.meals=S.meals.filter(m=>m.id!==v);save();render()},
 foodNew(){const r=ctx.pick==='rPick';foodSheet({id:uid(),n:ctx.k==='search'?$('#q').value.trim():'',fav:0},'',r)},foodEdit(v){foodSheet(own(v)||{...food(v)})},foodSave,
 foodDel(){S.foods=S.foods.filter(f=>f!==ctx.f);save();close();toast('Gelöscht. Alte Einträge bleiben erhalten.')},
 codeGo(){lookup($('#code').value)},snap(){$('#snapf').click()},
 recipe(){recipeSheet()},rAdd(){rKeep();const f=food(ctx.r.sel),g=num($('#rg')?.value);if(!f||!g)return toast('Bitte die Menge eingeben');ctx.r.it.push({n:f.n,g,k:f.k,p:f.p,c:f.c,f:f.f});ctx.r.sel='';recipeSheet(ctx.r)},rDel(v){rKeep();ctx.r.it.splice(+v,1);recipeSheet(ctx.r)},
 rSave(){rKeep();const R=ctx.r;if(!R.n.trim()||!R.it.length)return toast('Name und Zutaten fehlen noch');const s=R.it.reduce((a,i)=>a+i.g,0),t=num(R.tot)||s,q=num(R.por),f={id:uid(),n:R.n.trim(),fav:1,u:q?{n:'Portion',g:t/q}:undefined};for(const k of'kpcf')f[k]=R.it.reduce((a,i)=>a+i[k]*i.g,0)/t;S.foods.push(f);draft=null;save();close();toast('Rezept gespeichert, du findest es unter „Heute“')},
 tick(_,b){const x=b.dataset.x,i=+b.dataset.i,s=setAt(x,i);if(valid(s)){s.o=1}else{delete s.o;const w=$(`[data-c=set][data-x="${CSS.escape(x)}"][data-i="${i}"][data-k=w]`),r=$(`[data-c=set][data-x="${CSS.escape(x)}"][data-i="${i}"][data-k=r]`);s.w=num(w.value||w.placeholder.replace(/\./g,''));s.r=Math.round(num(r.value||r.placeholder));if(valid(s)){restStart(S.restS||90);const w=wo();w.t0??=Date.now();const h=history(x,D),pb=h.length?Math.max(...h.flatMap(q=>q.s.map(e1))):0;if(pb&&e1(s)>pb+.01)toast(`Neuer Rekord bei ${S.ex[x].n}!`)}}save();keep(render)},
 addSet(_,b){setAt(b.dataset.x,+b.dataset.i);save();keep(render)},
 done(){const w=wo();w.done=!w.done;if(w.done)for(const x in w.s||{})for(const s of w.s[x])if(s.o&&s.r>0)delete s.o;if(w.done)w.t1=Date.now();save();render();if(w.done)scrollTo(0,0)},
 editType(v){typeSheet(S.types.find(t=>t.id===v))},newType(){const t={id:uid(),n:'Neues Training',ex:[]};S.types.push(t);save();typeSheet(t)},
 exOut(v){ctx.t.n=$('#tn').value.trim()||ctx.t.n;ctx.t.ex=ctx.t.ex.filter(x=>x!==v);save();typeSheet(ctx.t)},
 exIn(){const t=ctx.t,n=$('#exnew').value.trim();let x=$('#exadd').value;if(x.startsWith('lib:')){const ln=x.slice(4);x=uid();S.ex[x]=/curl|seitheben|frontheben|face|butterfly|kickback|abdukt|addukt|waden|crunch|beinstreck|beinbeug/i.test(ln)?EX(ln,10,15,2.5):EX(ln)}if(n){x=uid();S.ex[x]=EX(n)}if(!x)return toast('Wähle eine Übung oder gib eine neue ein');t.n=$('#tn').value.trim()||t.n;if(!t.ex.includes(x))t.ex.push(x);save();typeSheet(t)},
 typeSave(){if($('#exnew').value.trim()||$('#exadd').value)A.exIn();ctx.t.n=$('#tn').value.trim()||ctx.t.n;save();close()},
 exEdit(v){const t=ctx.t,e=S.ex[v];t.n=$('#tn').value.trim()||t.n;ctx={k:'ex',t,e};open(`${head('Übung bearbeiten')}${fld('xn','Name',e.n,'')}<div class="two">${fld('xl','Wiederholungen von',e.lo,'numeric')}${fld('xh','bis',e.hi,'numeric')}</div>${fld('xs','Steigerung (kg)',inp(e.step))}<button class="pri wide" data-a="exSave">Speichern</button>`)},
 exSave(){const e=ctx.e,lo=Math.round(num($('#xl').value)),hi=Math.round(num($('#xh').value));if(!lo||hi<lo)return toast('Bitte den Wiederholungsbereich prüfen');Object.assign(e,{n:$('#xn').value.trim()||e.n,lo,hi,step:num($('#xs').value)||2.5});save();typeSheet(ctx.t)},
 goals(){goalsSheet()},goalSave(){const k=num($('#gk').value),p=num($('#gp').value);if(k<1200||k>6000)return toast('Bitte ein Kalorienziel zwischen 1200 und 6000 eingeben');if(!p||p>400)return toast('Bitte ein Proteinziel eingeben');S.goal={k,p,s:num($('#gs').value)||10000,w:Math.min(6000,Math.max(500,num($('#gw').value)||2000))};S.restS=Math.min(600,Math.max(15,Math.round(num($('#gr').value))||90));S.setup=1;save();close()},
 async export(){const name=`meine-bowl-${today()}.json`,file=new File([JSON.stringify(S)],name,{type:'application/json'});
  try{if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]});else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}S.backup=today();save();render()}catch(e){if(e.name!=='AbortError')toast('Backup hat nicht geklappt')}},
 import(){$('#file').click()},
 importGo(){S=ctx.o;fill();accent();if(!S.starter)setTimeout(starterSheet,300);S.setup=1;ob=null;save();close();toast('Backup geladen')}
};
function keep(fn){const y=scrollY;fn();scrollTo(0,y)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a](b.dataset.v,b)});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='g')gramUpd();if(t.id==='q')listUpd();if(t.id==='exq'){const q=t.value.trim().toLowerCase();document.querySelectorAll('#exres .item').forEach(b=>b.classList.toggle('hide',!!q&&!b.dataset.n.toLowerCase().includes(q)));document.querySelectorAll('#exres .lbl').forEach(l=>l.classList.toggle('hide',!!q))}
 if(t.dataset.c==='set'){const s=setAt(t.dataset.x,+t.dataset.i);wo().t0??=Date.now();s.o=1;s[t.dataset.k]=t.dataset.k==='r'?Math.round(num(t.value)):num(t.value);if(t.dataset.k==='r'&&s.r){const w=$(`#${CSS.escape(`w-${t.dataset.x}-${t.dataset.i}`)}`);if(!w.value&&w.placeholder){w.value=w.placeholder;s.w=num(w.value.replace(/\./g,''))}}const b=t.parentElement.querySelector('button');b.classList.toggle('ok',!!valid(s));b.setAttribute('aria-pressed',!!valid(s));save()}});
document.addEventListener('change',async e=>{const t=e.target,c=t.dataset.c;
 if(c==='steps'||c==='kg'){const v=c==='steps'?Math.round(num(t.value.replace(/\./g,''))):num(t.value);if(c==='kg'&&v&&(v<25||v>300)){t.value=inp(S.kg[D]);return toast('Bitte das Gewicht prüfen')}if(v)S[c][D]=v;else delete S[c][D];save()}
 if(c==='note'){S.ex[t.dataset.x].note=t.value.trim();save()}
 if(c==='rem'){$('#remgo').href=remUrl()}
 if(c==='wtype'){const w=wo();w.t=t.value;delete w.ex;save();render()}
 if(c==='plan'){S.plan[+t.dataset.i]=t.value;save()}
 if(c==='exsel'){exSel=t.value;keep(render)}
 if(c==='snap'&&t.files[0]){const m=$('#smsg');m.textContent='Barcode wird gelesen …';try{const r=await(await zxing()).readBarcodes(t.files[0],OPT);if(r[0]?.isValid)lookup(r[0].text);else m.textContent='Kein Barcode erkannt. Geh näher ran oder tippe die Nummer ein.'}catch{m.textContent='Das Foto ließ sich nicht lesen. Tippe die Nummer ein.'}t.value=''}
 if(c==='file'&&t.files[0]){try{const o=JSON.parse(await t.files[0].text());if(!okData(o))throw 0;ctx={k:'imp',o};open(`${head('Backup laden?')}<p>Das Backup enthält ${Object.keys(o.log).length} Tage mit Essen und ${Object.keys(o.wo).length} Trainings. Es ersetzt alles, was gerade in der App steht.</p><button class="pri wide" data-a="importGo">Backup laden</button>`)}catch{toast('Das ist keine Backup-Datei dieser App')}t.value=''}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&dlg.open&&e.target.matches('input')){e.preventDefault();if(e.target.id==='code')return A.codeGo();if(e.target.id==='q')return e.target.blur();if(e.target.id==='rg')return A.rAdd();if(e.target.id==='exnew')return A.exIn();$('#sheet .pri')?.click()}});
// Nach Mitternacht automatisch auf den neuen Tag springen
document.addEventListener('visibilitychange',()=>{if(document.hidden)return stopCam();if(today()!==seen){if(D===seen)D=today();seen=today();if(!dlg.open)render()}});
fill();accent();render();
if(!S.setup)startOb();else if(!S.starter)starterSheet();
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol.startsWith('http')){
 const had=!!navigator.serviceWorker.controller;let reloaded=false;
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})}).catch(()=>{});
 // Neue Version ist komplett geladen: neu starten, sobald nichts offen ist
 const go=()=>{if(reloaded)return;if(dlg.open){dlg.addEventListener('close',go,{once:true});return}reloaded=true;location.reload()};
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)go()});
}

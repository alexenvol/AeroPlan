'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const paths={
 settings:'M3 6h6m4 0h8M3 18h11m4 0h3M3 12h2m4 0h12 M13 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M9 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 upload:'M4 16v4h16v-4M12 15V3m-5 5 5-5 5 5',
 prev:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',open:'M6 18 18 6M7 6h11v11',
 Pilotage:'M3 12h6m6 0h6M12 3v6m0 6v6M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
 Mémoire:'M8 3H4v14h4M16 21h4V7h-4M9 8h6v8H9Z',
 Calcul:'M3 7h8M7 3v8m8-4h6M4 15l6 6m-6 0 6-6m5 1h6m-6 4h6',
 Attention:'M2 12Q12-4 22 12 12 28 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 Logique:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 17h7m-3.5-3.5v7',
 Espace:'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5M12 12v10',
 Verbal:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 rest:'M4 6h13v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6ZM17 7h2a3 3 0 0 1 0 6h-2M3 21h17M8 2v1m5-1v1'
};
function icon(n){return '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[n]||paths.Logique)+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(n=>n.innerHTML=icon(n.dataset.icon));
const dayNames=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
const key='aeroplan:dual:v2',legacyKey='aeroplan:psy1:v1';
const initial=()=>({days:[0,1,2,3,4,5],count:3,mins:15,goal:7,manual:[],csv:[],done:{},last:''});
let store={psy1:initial(),psy0:initial()},mode='psy1',state=store.psy1,page='week',offset=0,selected=(new Date().getDay()+6)%7,timer;
try{
 const saved=JSON.parse(localStorage.getItem(key)||'null');
 if(saved&&saved.psy1&&saved.psy0)store=saved;
 else {const old=JSON.parse(localStorage.getItem(legacyKey)||'null');if(old)store.psy1=Object.assign(initial(),old);}
 state=store.psy1;
}catch{$('storage').textContent='Stockage local indisponible'}
function note(s){$('message').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('message').textContent='',3800)}
function save(){
 try{store[mode]=state;localStorage.setItem(key,JSON.stringify(store))}
 catch{$('storage').textContent='Sauvegarde impossible · Données temporaires';note('Stockage indisponible. Garde ton CSV.')}
 render();
}
function dateKey(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function fmt(d,opt={day:'numeric',month:'short'}){return d.toLocaleDateString('fr-FR',opt)}
function dates(){
 const now=new Date();now.setHours(12,0,0,0);
 now.setDate(now.getDate()-(now.getDay()+6)%7+offset*7);
 return Array.from({length:7},(_,i)=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+i,12));
}
const bar=ratio=>'<div class="bar"><div style="width:'+Math.round(100*(ratio||0))+'%"></div></div>';
const symbol=t=>'<span class="symbol n'+(t.id%4)+'">'+icon(t.group)+'</span>';
const fixed=n=>n.toFixed(1).replace('.',',');
const points=t=>t.avg===null?'—':fixed(t.avg);
const url=t=>'https://www.pilotest.com/fr/tests/'+t.slug;
function modeForDate(d){
 const monday=new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);monday.setDate(monday.getDate()-(monday.getDay()+6)%7);
 const anchor=new Date(2026,11,28,12),weeks=Math.round((monday-anchor)/604800000);
 return ((weeks%2)+2)%2===0?'psy1':'psy0';
}
function render(){
 const ds=dates(),nextMode=modeForDate(ds[0]);
 if(nextMode!==mode){mode=nextMode;state=store[mode]||initial();store[mode]=state;}
 const catalog=mode==='psy1'?tests:testsPSY0;
 const {days,count,goal,mins,done,csv,manual}=state;
 const records=[...manual,...csv], order=rank(records,goal,catalog);
 const keys=ds.map(dateKey),today=dateKey(new Date());
 const active=keys.filter((k,i)=>days.includes(i));
 const plan=schedule(order,active,count,done,catalog);
 const rows=keys.map(k=>plan[active.indexOf(k)]||done[k]||[]);
 const total=rows.flat().length,completed=keys.reduce((s,k)=>s+(done[k]||[]).length,0);
 const duration=total*mins;
 $('summary').innerHTML='<div class="row"><div><strong>'+completed+' / '+total+'</strong><small>Exercices faits</small></div><div><strong>'+Math.floor(duration/60)+' h '+(duration%60?String(duration%60).padStart(2,'0'):'')+'</strong><small>Temps prévu</small></div><div><strong>'+goal+' / 9</strong><small>Classe cible</small></div></div>'+bar(completed/total);
 $('week').className=page==='week'?'active':'';
 $('stats').className=page==='stats'?'active':'';
 document.querySelector('h1').textContent=page==='week'?'Mon planning':'Mes résultats';
 document.querySelector('.kicker').textContent='Cadets Air France / '+mode.toUpperCase();
 if(page==='stats'){
   $('view').innerHTML=`<section class="panel history"><div class="row wrap between space"><h2>${records.length} résultat(s) · ${order.filter(t=>t.recent.length).length} / ${catalog.length} tests</h2><button data-action="manual" class="primary">+ Ajouter un résultat</button></div>
   <p class="sub space">Moyenne des cinq dernières classes disponibles, sur 9. Clique sur un exercice pour voir le détail.</p>
   ${order.map(t=>`<div class="entry">${symbol(t)}<div><button class="plain" style="color:inherit;text-align:left" data-action="detail" data-id="${t.id}">${t.name}</button><div class="sub">${t.recent.length} essai(s) · ${t.recent[0]?.p!=null?t.recent[0].p+' % au dernier essai':t.group}</div></div><div class="push"></div>${bar(t.avg/9)}<span class="score">${points(t)} / 9</span></div>`).join('')}</section>`;
   return;
 }
 const current=keys[selected],row=rows[selected];
 const end=fmt(ds[6],{day:'numeric',month:'short',year:'numeric'});
 const label=fmt(ds[0],{day:'numeric',...(ds[0].getMonth()!==ds[6].getMonth()?{month:'short'}:{})})+' – '+end;
 const avgCount=order.filter(t=>t.avg!==null).length;
 $('view').innerHTML=`<div class="row between weekhead"><h2>${label}</h2><div class="row arrows"><button data-action="prev" aria-label="Semaine précédente">${icon('prev')}</button><button data-action="now">Aujourd’hui</button><button data-action="next" aria-label="Semaine suivante">${icon('next')}</button></div></div>
 <div class="days">${ds.map((d,i)=>`<button data-action="select" data-id="${i}" aria-pressed="${selected===i}" class="${selected===i?'selected':''}"><span>${dayNames[i].slice(0,3)}.</span>${keys[i]===today?'<i title="Aujourd’hui"></i>':''}<b>${d.getDate()}</b><span class="load">${rows[i].length?rows[i].length*mins+' min':'Repos'}</span>${bar((done[keys[i]]||[]).length/rows[i].length)}</button>`).join('')}</div>
 <div class="cols"><article><div class="row between space"><div><h2>${dayNames[selected]} ${fmt(ds[selected],{day:'numeric',month:'long'})}</h2><p class="sub">${row.length?row.length+' exercices · '+row.length*mins+' min au total':'Pas de séance prévue'}</p></div><button class="mini" data-action="manual">+ Résultat</button></div>
 ${row.length?row.map(id=>{
 const t=order.find(x=>x.id===id),checked=done[current]?.includes(id);
 return `<div class="task"><input type="checkbox" id="task${id}" data-date="${current}" data-id="${id}" ${checked?'checked':''}>${symbol(t)}<label for="task${id}"><strong>${t.name}</strong><div class="sub">${mins} min · ${t.avg===null?t.group:'Classe moy. '+points(t)}</div></label><a class="btn mini" target="_blank" rel="noopener" aria-label="Ouvrir ${t.name} sur Pilotest" href="${url(t)}">Ouvrir ${icon('open')}</a></div>`
 }).join(''):'<div class="rest">'+icon('rest')+'<h3>Jour de repos</h3><button class="plain link full" data-action="settings">Modifier mes disponibilités</button></div>'}
 </article><aside><div class="row between"><h2>${avgCount?'Mes priorités':'Premiers exercices'}</h2><span class="tag">Cible : ${goal}</span></div>
 ${order.slice(0,3).map(t=>`<div class="entry">${symbol(t)}<div><strong>${t.name}</strong><div class="sub">${t.avg===null?'Classe à mesurer':t.avg<goal?'À renforcer':'À entretenir'}</div></div><span class="score push">${points(t)} / 9</span></div>`).join('')}
 <div class="light">${avgCount?'Priorités recalculées sur les cinq dernières classes disponibles par test. Les séances cochées sont conservées.':'Planning de départ. Importe tes classes Pilotest ou ajoute un résultat pour personnaliser ta semaine.'}</div>
 <button class="plain link full" style="margin-top:16px" data-action="stats">Voir mes résultats →</button></aside></div>`;
}
$('view').onchange=e=>{
 const x=e.target;if(x.type!=='checkbox')return;
 const d=x.dataset.date,i=+x.dataset.id;
 const set=new Set(state.done[d]);if(x.checked)set.add(i);else set.delete(i);
 state.done[d]=[...set];save();
};
function modal(title,html){
 $('heading').textContent=title;$('body').innerHTML=html;
 if(!$('modal').open)$('modal').showModal();
}
const closeModal=()=>$('modal').close();
$('close').onclick=closeModal;
function options(items,selected){return items.map((n,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+esc(n)+'</option>').join('')}
let choices=tests.map(t=>t[0]);
function settings(){
 modal('Réglages · '+mode.toUpperCase(),('Réglages du planning',`<form id="prefs"><p>Jours d’entraînement</p><div class="row wrap">${dayNames.map((x,i)=>`<label><input type="checkbox" name="day" value="${i}" ${state.days.includes(i)?'checked':''}>${x.slice(0,3)}</label>`).join('')}</div>
 <div class="fields"><label class="field">Exercices / jour<input name="count" type="number" min="1" max="8" value="${state.count}" required></label><label class="field">Minutes / bloc<input name="mins" type="number" min="5" max="90" value="${state.mins}" required></label></div>
 <label class="field">Classe cible personnelle (1 à 9)<input name="goal" type="number" min="1" max="9" value="${state.goal}" required></label>
 <p class="sub">Ces durées sont des estimations. Les tests sous ta cible reviennent plus souvent. Les modifications recalculent toutes les semaines en conservant les exercices cochés.</p>
 <button class="primary full">Enregistrer</button></form>
 <details><summary>Données locales</summary><p>Résultats et planning restent dans ce navigateur, sur cet appareil. Si tu effaces les données du site, ils seront perdus. Aucun mot de passe n’est nécessaire.</p><button class="warn" id="reset">Réinitialiser AeroPlan</button></details>`);
 $('prefs').onsubmit=e=>{
   e.preventDefault();const f=new FormData(e.target),days=f.getAll('day').map(Number);
   if(!days.length)return alert('Choisis au moins un jour.');
   Object.assign(state,{days,count:+f.get('count'),mins:+f.get('mins'),goal:+f.get('goal')});
   closeModal();save();note('Planning recalculé');
 };
 $('reset').onclick=()=>{if(confirm('Effacer les résultats, les réglages et les séances cochées sur cet appareil ?')){state=initial();closeModal();save()}};
}
function manual(id=0){
 const catalog=mode==='psy1'?tests:testsPSY0;choices=catalog.map(t=>t[0]);
 modal('Ajouter un résultat',`<form id="add"><label class="field">Exercice<select name="test">${options(choices,id)}</select></label>
 <label class="field">Date du test<input type="date" name="date" max="${dateKey(new Date())}" value="${dateKey(dates()[selected])>dateKey(new Date())?dateKey(new Date()):dateKey(dates()[selected])}" required></label>
 <div class="fields"><label class="field">Classe (1 à 9)<input type="number" min="1" max="9" name="mark" placeholder="Ex. 6"></label><label class="field">Résultat (%)<input type="number" min="0" max="100" step="any" name="score" placeholder="Facultatif"></label></div>
 <p class="sub">Seule la classe change les priorités. Coche séparément le bloc terminé dans le planning.</p>
 <button class="primary full">Enregistrer le résultat</button></form>`);
 $('add').onsubmit=e=>{
  e.preventDefault();const f=new FormData(e.target),c=+f.get('mark')||null,p=f.get('score')===''?null:+f.get('score');
  if(!c&&p===null)return alert('Indique au moins une classe ou un pourcentage.');
  state.manual.unshift({id:+f.get('test'),time:stamp(f.get('date'))+(Date.now()-new Date().setHours(0,0,0,0)),c,p});
  closeModal();save();note('Résultat enregistré');
 };
}
function detail(id){
 const catalog=mode==='psy1'?tests:testsPSY0;const t=rank([...state.manual,...state.csv],state.goal,catalog).find(t=>t.id===id);
 modal(t.name,`<div class="row between wrap" style="margin-top:20px"><a href="${url(t)}" target="_blank" rel="noopener">Ouvrir sur Pilotest ↗</a><button class="mini" data-action="manual" data-id="${id}">+ Résultat</button></div><p>Moyenne récente : <b>${points(t)} / 9</b></p><div class="history">${t.recent.slice(0,50).map(r=>`<div class="entry"><div>${r.time?fmt(new Date(r.time),{dateStyle:'short'}):'Sans date'}<div class="sub">${state.manual.includes(r)?'Saisie':'CSV'}</div></div><span class="push">${r.p==null?'—':r.p+' %'}</span><b>Classe ${r.c??'—'}</b>${state.manual.includes(r)?'<button class="mini" data-action="remove" data-id="'+state.manual.indexOf(r)+'" aria-label="Supprimer la saisie">✕</button>':''}</div>`).join('')||'<p>Aucun résultat enregistré.</p>'}</div><small>Les 50 derniers essais au maximum.</small>`);
}
function upload(){
 const catalog=mode==='psy1'?tests:testsPSY0;choices=catalog.map(t=>t[0]);
 modal('Importer depuis Pilotest · '+mode.toUpperCase(),`<p>1. Ouvre <a href="https://www.pilotest.com/fr/results" target="_blank" rel="noopener">Tous mes résultats ↗</a> et télécharge le CSV en bas de page.</p>
 <p>2. Sélectionne le fichier complet ci-dessous. Vérifie les colonnes avant de valider.</p>
 <input type="file" id="file" class="full" accept=".csv,.txt,text/csv,text/plain">
 <p class="sub">Lecture locale uniquement. Pas de synchronisation API. ${state.last?'Dernier import : '+fmt(new Date(state.last),{dateStyle:'short'})+'.':''}</p>
 <details><summary>Ou coller le tableau</summary><textarea id="paste" class="full" style="margin-top:12px" rows="6" placeholder="Test;Classe;Date;Résultat"></textarea><button id="review">Analyser le texte</button></details>
 <div id="preview"></div>`);
 const analyze=s=>{
   try{
    if(s.length>5000000)throw Error('Fichier trop volumineux (5 Mo maximum).');
    const catalog=mode==='psy1'?tests:testsPSY0;
    const {rows,names,map,header}=readCSV(s,catalog);
    if(!rows.length)throw Error('Le fichier ne contient aucun résultat.');
    if(names.length>80||rows.length>50000)throw Error('Limite : 80 colonnes et 50 000 lignes.');
    $('preview').innerHTML=`<hr><h3>Vérifier les colonnes</h3><div class="fields">
    ${['Exercice','Classe (1 à 9)','Date','Résultat (%)'].map((l,i)=>`<label class="field">${l}<select id="col${i}"><option value="-1">Non utilisée</option>${options(names.map((n,j)=>n.slice(0,40)+' · '+(rows[0][j]||'').slice(0,30)),map[i])}</select></label>`).join('')}</div>
    <label><input id="skip" type="checkbox" ${header?'checked':''}> Première ligne = en-têtes</label>
    <div id="match"></div><div id="check"></div><button id="apply" class="primary full">Importer et recalculer</button>`;
    const aliases=new Map();
    function check(remap=false){
      const ids=map.map((_,i)=>+$('col'+i).value);
      const values=ids.filter(i=>i>=0);
      const invalid=ids[0]<0||(ids[1]<0&&ids[3]<0)||new Set(values).size!==values.length;
      const all=$('skip').checked?rows.slice(header?0:1):header?[names,...rows]:rows;
      const {data,unknown,skipped,undated}=convert(all,ids,aliases,catalog);
      if(remap){
        $('match').innerHTML=ids[0]>=0&&unknown.size?`<details><summary>${unknown.size} nom(s) non reconnu(s)</summary><small>Associe les tests de ce programme si nécessaire (50 premiers noms).</small>${[...unknown].slice(0,50).map((x,i)=>`<label class="field">${esc(x.slice(0,90))}<select data-index="${i}"><option value="-1">Ignorer</option>${options(choices,aliases.get(x))}</select></label>`).join('')}</details>`:'';
        const labels=[...unknown];
        $('match').onchange=e=>{aliases.set(labels[e.target.dataset.index],+e.target.value);check()};
      }
      const n=data.filter(r=>r.c).length;
      $('apply').disabled=invalid||!data.length;
      $('check').innerHTML=invalid?'<p class="warn">Sélectionne des colonnes distinctes pour le test et la classe ou le pourcentage.</p>':
      `<p><b>${data.length} ligne(s) valide(s)</b> · ${n} avec classe · ${skipped} ignorée(s)</p>
      ${undated?'<p class="warn">'+undated+' résultat(s) sans date valide, placés après les résultats datés dans l’ordre du fichier (plus récents en premier).</p>':''}
      ${!n?'<p class="warn">Sans classe, tes pourcentages ne modifieront pas les priorités.</p>':''}
      ${data.slice(0,3).map(r=>'<div class="sub">'+catalog[r.id][0]+' · '+(r.time?fmt(new Date(r.time)):'Sans date')+' · Classe '+(r.c??'—')+' · '+(r.p===null?'—':r.p+' %')+'</div>').join('')}
      <p class="sub">Ce fichier remplacera l’ancien import (${state.csv.length} ligne(s)). Les saisies manuelles et les cases cochées restent en place.</p>`;
      $('apply').onclick=()=>{
        if(invalid||!data.length)return;
        if(state.csv.length&&!confirm('Remplacer les '+state.csv.length+' résultats CSV par les '+data.length+' lignes valides du fichier ?'))return;
        state.csv=data;state.last=Date.now();closeModal();save();note(data.length+' résultats importés · '+skipped+' ignorés');
      };
    }
    [...$('preview').querySelectorAll('.fields select,#skip')].forEach(el=>el.onchange=()=>{aliases.clear();check(true)});
    check(true);
   }catch(e){$('preview').textContent='Import impossible : '+e.message}
 };
 $('review').onclick=()=>analyze($('paste').value);
 $('file').onchange=async e=>{
   const f=e.target.files[0];if(!f)return;
   if(f.size>5000000){$('preview').textContent='Limite : 5 Mo.';return}
   try{const b=await f.arrayBuffer();let s=new TextDecoder().decode(b);if(s.includes('�'))s=new TextDecoder('windows-1252').decode(b);if($('file')===e.target)analyze(s)}
   catch{$('preview').textContent='Lecture impossible. Essaie de coller le tableau.'}
 };
}
function go(action,id=0){
 switch(action){
  case 'settings':return settings();
  case 'manual':return manual(id);
  case 'detail':return detail(id);
  case 'remove':if(confirm('Supprimer ce résultat manuel ?')){const t=state.manual[id].id;state.manual.splice(id,1);save();detail(t)}return;
  case 'now':offset=0;selected=(new Date().getDay()+6)%7;break;
  case 'prev':offset--;break;
  case 'next':offset++;break;
  case 'select':selected=id;break;
  case 'week':case 'stats':page=action;break;
 }
 render();
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(b)go(b.dataset.action,Number(b.dataset.id||0))});
$('week').onclick=()=>go('week');$('stats').onclick=()=>go('stats');
$('settings').onclick=settings;$('upload').onclick=upload;
render();

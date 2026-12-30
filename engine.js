'use strict';
// Le nom, le chemin du test et la famille servent également à reconnaître les exports.
const tests = [
 ['Psychomoteur ENAC','psychomot','Pilotage','psychomoteur|psychomotor|psychomot'],
 ['Mémoire de travail II','working_memory2','Mémoire','memoiredetravail2|memoiredetravailii|workingmemoryii|mdt2'],
 ['Calcul mental 1','calcul_mental1','Calcul'],
 ['Angles à saisir','angles2','Attention','anglesasaisir|angles2'],
 ['Matrices de Raven','apm','Logique','raven'],
 ['Lecture de textes courts','text_reading','Verbal','lecturedetextescourts'],
 ['Test des compteurs','compteurs','Attention','compteur'],
 ['Patrons de cubes','cubes_psy1_cadets','Espace','patronsdecube'],
 ['Mémoire de travail I','working_memory1','Mémoire','memoiredetravail1|memoiredetravaili$|workingmemoryi$|mdt1'],
 ['Calcul mental 2','calcul_mental2','Calcul'],
 ['Matrice changeante','changing_matrix','Attention','matricechangeante'],
 ['Pièce 3D','room_rotation','Espace','piece3d'],
 ['EFG','efg','Logique','efficiencegenerale'],
 ['Calcul mental 3','calcul_mental3','Calcul'],
 ['Suites numériques','number_sequences','Logique','suitesnumeriques'],
 ['Calcul mental 4','calcul_mental4','Calcul']
];
const testsPSY0 = [
 ['Dominos','dominos','Logique'],
 ['Grilles de calculs','grille_calculs','Calcul'],
 ['Pair ou impair','pair_ou_impair','Attention'],
 ['Airways','airways','Attention'],
 ['Formes et couleurs','formes','Attention'],
 ['Memory 2 Back couleurs','m2back_color','Mémoire'],
 ['Psychomoteur PSY0 AF Cadet','psychomot0','Pilotage'],
 ['Billes','billes','Espace'],
 ['Cubes 2D/3D','cubes_psy0','Espace'],
 ['Formes glissées II','formes_glissees2','Espace'],
 ['Objets 3D','objets3d','Espace'],
 ['Boîtes à mots','boxes','Verbal'],
 ['Culture aéronautique PSY0','culture_generale_aero_cadet_air_france','Aéronautique'],
 ['Anglais présélection (VTest)','vtest_psy0_af','Anglais']
];
const allTests = [...tests,...testsPSY0];
const normalize = x=>String(x??'').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
function identify(value){
 const n=normalize(value);
 if(!n)return -1;
 return allTests.findIndex(([label,slug,,pattern])=>n===normalize(label)||n===normalize(slug)||
   (pattern ? new RegExp(pattern).test(n) : n.includes(normalize(label))));
}
function rank(records,goal,testSet=tests,offset=0){
 return testSet.map(([name,slug,group],localId)=>{
   const id=localId+offset;
   const recent=records.filter(r=>r.id===id).sort((a,b)=>b.time-a.time);
   const classes=recent.filter(r=>r.c).slice(0,5).map(r=>r.c);
   const avg=classes.length?classes.reduce((s,n)=>s+n,0)/classes.length:null;
   const gap=avg===null?0:goal-avg;
   const weight=avg===null?1.45:gap>0?1.6+Math.min(3,gap)*.8:0.85;
   return {id,name,slug,group,avg,weight,recent};
 }).sort((a,b)=>b.weight-a.weight||(a.avg??10)-(b.avg??10)||a.id-b.id);
}
// Répartition pondérée : éviter les répétitions le même jour et espacer les reprises.
function schedule(order,days,count,checked,testSet=tests,offset=0){
 const used=allTests.map(()=>0), last=allTests.map(()=>-10);
 return days.map((d,k)=>{
   const row=[...(checked[d]||[])];
   for(const id of row){used[id]++;last[id]=k}
   while(row.length<count){
     const score=t=>t.weight/(1+used[t.id]*.8)*(last[t.id]===k-1?.36:1)
       *(row.some(i=>allTests[i][2]===t.group)?.65:1);
     const best=order.filter(t=>!row.includes(t.id)).sort((a,b)=>score(b)-score(a))[0];
     row.push(best.id);used[best.id]++;last[best.id]=k;
   }
   return row;
 });
}
function splitCSV(str,sep){
 const rows=[];let row=[],s='',q=false;
 for(let i=0;i<str.length;i++){
   const ch=str[i];
   if(ch==='"'){if(q&&str[i+1]==='"'){s+='"';i++}else q=!q}
   else if(!q&&ch===sep){row.push(s.trim());s=''}
   else if(!q&&(ch==='\n'||ch==='\r')){row.push(s.trim());if(row.some(Boolean))rows.push(row);row=[];s=''}
   else s+=ch;
 }
 if(q)throw Error('Guillemets non fermés dans le fichier.');
 row.push(s.trim());if(row.some(Boolean))rows.push(row);
 return rows;
}
function readCSV(str){
 const body=str.replace(/^\uFEFF/,'').trim().replace(/^sep=.\r?\n/i,'');
 const first=body.split(/[\r\n]/)[0];
 const sep=[';',',','\t','|'].sort((a,b)=>first.split(b).length-first.split(a).length)[0];
 const rows=splitCSV(body,sep);
 if(!rows.length||rows[0].length<2)throw Error('Fichier vide ou séparateur inconnu.');
 const h=rows[0].map(normalize);
 let map=[/^(test|exercice|epreuve|nom|name|testname|nomdutest|libelle|exercise|testtitle|testslug|title)$/, /^(classe|class|stanine|staninemark|classestanine|stanineclass|classe9|rank|stanine9)$/, /^(date|jour|day|time|createdat|playedat|timestamp|datetime|dateheure|datedepassage|completedat|dateetheure|passedat)$/, /^(resultat|score|result|pourcentage|percent|percentage|note|score100|resultat100)$/].map(re=>h.findIndex(x=>re.test(x)));
 const header=map.some(i=>i>=0)&&identify(rows[0][0])<0;
 if(!header){map=map.map(()=>-1);map[0]=rows[0].findIndex(x=>identify(x)>=0);map[2]=rows[0].findIndex(x=>stamp(x)>0)}
 const names=header?rows.shift():rows[0].map((_,i)=>'Colonne '+(i+1));
 return {names,map,rows,header};
}
function stamp(s){
 s=String(s||'').trim();
 if(!s)return 0;
 const fr=s.match(/^(\d\d?)[\/.-](\d\d?)[\/.-](\d{4})(.*)$/);
 if(fr)s=fr[3]+'-'+fr[2].padStart(2,'0')+'-'+fr[1].padStart(2,'0')+fr[4];
 if(!/^\d{4}-\d\d-\d\d/.test(s))return 0;
 return Date.parse(s.replace(/^(\d{4}-\d\d-\d\d)\s+(?:à\s+)?/,'$1T').replace(/ (UTC|[+-]\d{4})$/,(_,z)=>z==='UTC'?'Z':z))||0;
}
function convert(rows,[test,cl,date,percent],aliases){
 const data=[],unknown=new Set();let skipped=0,undated=0;
 for(const r of rows){
   const label=r[test]||'', id=aliases.get(label)??identify(label);
   if(id<0){if(label)unknown.add(label);skipped++;continue}
   const c=Number((r[cl]||'').replace(/^(classe?\s*)/i,'').replace(',','.'));
   const raw=(r[percent]||'').replace(/[%\s]/g,'').replace(',','.');
   const p=raw!==''&&isFinite(Number(raw))&&+raw>=0&&+raw<=100?+raw:null;
   const mark=Number.isInteger(c)&&c>=1&&c<=9?c:null;
   if(!mark&&p===null){skipped++;continue}
   const time=stamp(r[date]);if(!time)undated++;
   data.push({id,c:mark,p,time});
 }
 return {data,unknown,skipped,undated};
}

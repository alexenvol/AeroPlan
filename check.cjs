const assert=require('node:assert/strict');
const fs=require('node:fs');
const run=require('node:vm').runInThisContext;
run(fs.readFileSync('engine.js','utf8'));
global.document={getElementById:id=>({}),querySelectorAll:()=>[],querySelector:()=>({}),addEventListener:()=>{}};
global.localStorage={getItem:()=>null,setItem:()=>{}};
run(fs.readFileSync('app.js','utf8'));
for(let i=0;i<16;i++)assert.equal(identify(tests[i][0]),i);
for(let i=0;i<testsPSY0.length;i++)assert.equal(identify(testsPSY0[i][0],testsPSY0),i);
assert.equal(identify('Dominos'),-1);
assert.equal(rank([],7,testsPSY0).length,14);
assert.equal(schedule(rank([],7,testsPSY0),[0,1],3,{},testsPSY0).every(d=>d.length===3),true);
for(const str of ['Test;Classe;Date;Résultat\r\n"Mémoire de travail II";4;25/12/2026;52,5%\nPsychomoteur ENAC;8;2026-12-24;85','Test,Stanine,Date,Score\n"working_memory2",4,2026-12-25,"52,5"\npsychomot,8,2026-12-24,85']){
 const parsed=readCSV(str),r=convert(parsed.rows,parsed.map,new Map());
 assert.equal(r.data.length,2);assert.equal(r.data[0].p,52.5);assert.ok(r.data[0].time>r.data[1].time);
 const list=rank(r.data,7);assert.equal(list[0].id,1);assert.equal(list.at(-1).id,0);
 const days=schedule(list,[0,1,2,3,4,5],3,{0:[0]});assert.ok(days[0].includes(0));assert.ok(days.every(d=>new Set(d).size===3));assert.ok(days.flat().filter(id=>id===1).length>days.flat().filter(id=>id===0).length);
}
go('stats');go('next');go('now');go('week');console.log('OK');

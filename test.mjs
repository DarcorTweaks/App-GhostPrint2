import assert from 'node:assert/strict';
import fs from 'node:fs';
const h=fs.readFileSync(new URL('index.html',import.meta.url),'utf8');
for(const [,attr,body] of h.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)){
 if(/gp-app/.test(attr)||!attr.trim())new Function(body);
}
const m=new Map(),S={gpYear:'2027',saldo:80,fiscalGP:{Venta_1:{archivo:{id:'l',name:'foto.png'}}}};
const snap=k=>({exists:m.has(k),data:()=>m.get(k),id:k.split('/')[1]});
const DOC={raw:{collection:c=>({
 doc:id=>({k:c+'/'+id,get:()=>snap(c+'/'+id)}),
 where(...args){const filters=[args];return {where(...a){filters.push(a);return this},get:()=>({docs:[...m.keys()].filter(k=>k.startsWith(c+'/')&&filters.every(([p,,v])=>m.get(k)[p]===v)).map(snap)})}}
})}};
const cloud={get:r=>snap(r.k),set:(r,v)=>m.set(r.k,v),update(r,v){
 assert.equal(m.get(r.k).estado,'pendiente');m.set(r.k,{...m.get(r.k),...v})
}};
const tx={get:()=>({data:()=>S}),cloud,set:(_,v)=>Object.assign(S,v)};
const db={runTransaction:f=>f(tx)};
const auth={currentUser:{uid:'A'}};
const firebase={firestore:{Blob:{fromUint8Array:b=>({toUint8Array:()=>b,isEqual:x=>Buffer.from(b).equals(x.toUint8Array())})}}};
const pdf=new File([new Uint8Array(10485760)],'a.pdf',{type:'application/pdf'});
const photo=new File(['photo'],'foto.png',{type:'image/png'});
const legacy=(id,_,mode)=>mode==='list'?[{id:'p',name:pdf.name}]:({p:pdf,l:photo})[id];
const section=(a,b)=>h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a)));
function device(local){
 const window={};
 return new Function('EstudioDatos','DOC','db','S','firebase','legacyFile','window','canAccess','today',
 section('const owner=EstudioDatos.auth.currentUser.uid','function legacyFile(')+section('window.gpAttach=','window.gpFinishFile=')+
 'return {localFile,migrate,attach:window.gpAttach}')({auth,fs:{runTransaction:f=>f(cloud)}},DOC,db,S,firebase,local,window,()=>true,()=> '2027-01-01')
}
const A=device(legacy),B=device(()=>null);
const list=()=>B.localFile(null,null,'list');
assert.match(await A.migrate(),/Errores: 0/);
const count=m.size;
await A.migrate();assert.equal(m.size,count);
assert.equal((await list()).length,1);
assert.equal(await (await B.localFile('l')).text(),'photo');
assert.deepEqual(await (await B.localFile('p')).arrayBuffer(),await pdf.arrayBuffer());
await B.localFile('p',photo,{pendingEdit:true,next:{id:'n',name:photo.name}});
assert.equal((await list())[0].id,'n');
await A.localFile('n',null,{pendingEdit:true});
await A.migrate();assert.equal((await list()).length,0);
await A.localFile('b',photo,'pending');
Object.assign(S,B.attach(tx,S,'Venta_1',{id:'b',name:photo.name}));
assert.equal(S.fiscalGP.Venta_1.anexos[0].id,'b');
assert.equal((await list()).length,0);
assert.throws(()=>A.attach(tx,S,'Venta_2',{id:'b'}));
assert.equal(S.saldo,80);
await assert.rejects(A.localFile('x',new File(['x'],'x'),'pending'));
auth.currentUser=null;await assert.rejects(list());
console.log('OK sintaxis, migración repetida, dos clientes, 10 MiB, foto, reemplazo y eliminación pendiente, anexo, doble uso simulado, formato y sesión');
auth.currentUser={uid:'A'};
const buttons={},errors=[];
const tools=new Function('db','DOC','S','node','confirm','toast','localFile','EstudioDatos','canAccess','firebase','today',
 'let seq=0,view="test";'+section('const owner=EstudioDatos.auth.currentUser.uid','function legacyFile(').replace('async function localFile','async function unseen')+
 section('function filesOf(x)','const migration=node')+';return fileTools')(db,DOC,S,(_,tag,label)=>buttons[label||tag]={},()=>true,msg=>errors.push(msg),A.localFile,{auth,fs:{runTransaction:f=>f(cloud)}},()=>true,firebase,()=> '2027-01-01');
const key='Venta_1';
S.ventas=[{id:1,total:300,abono:220}];
tools({},S.fiscalGP[key].archivo,key);
buttons.input.files=[photo];await buttons.input.onchange();
assert.notEqual(S.fiscalGP[key].archivo.id,'l',errors.join());
tools({},S.fiscalGP[key].archivo,key);
await buttons['Quitar respaldo'].onclick();
assert.equal(S.fiscalGP[key].archivo.id,'b');
tools({},S.fiscalGP[key].archivo,key);
await buttons['Quitar respaldo'].onclick();
assert.equal(S.fiscalGP[key].archivo,null);
assert.deepEqual(S.ventas,[{id:1,total:300,abono:220}]);assert.equal(S.saldo,80);
console.log('OK reemplazo vinculado, promoción de anexo, retiro final, operación y saldo intactos');

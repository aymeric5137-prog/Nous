import {test} from "node:test";
import assert from "node:assert/strict";
import {Script} from "node:vm";
import {app} from "../src/app.js";
import worker from "../src/worker.js";
import {aymericCards} from "../src/fruit-aymeric-catalogue.js";
import {fruitAymericClient} from "../src/fruit-aymeric-client.js";
import {fruitAymericAPI,resolveAymericTemplate} from "../src/fruit-aymeric-api.js";

test("Jeu Aymeric: catalogue, directions, current pseudonyms and browser entry point",async()=>{
 assert.equal(aymericCards.length,200);
 assert.equal(new Set(aymericCards.map(c=>c.id)).size,200);
 for(const d of ["FM","MF"])for(const l of ["complicite","frisson","tentation","interdit"])assert.equal(aymericCards.filter(c=>c.direction===d&&c.level===l).length,25);
 assert.equal(resolveAymericTemplate("{moi} / {autre} / {proposeur} / {destinataire}","A$&","B{moi}"),"A$& / B{moi} / A$& / B{moi}");
 // The game is intentionally hidden from the main menu; the private fantasy entry remains.
 assert.doesNotMatch(app,/fruitTile\([^\n]*"Jeu Aymeric"/);
 assert.match(app,/fruitTile\("🔒","Nos fantasmes","Notre carnet privé",\(\)=>fruitAymericOpen\("fantasy"\)\)/);
 assert.match(app,/<script src="\/fruit-aymeric.js"><\/script>/);
 assert.doesNotThrow(()=>new Script(fruitAymericClient));
 const r=await worker.fetch(new Request("https://mind-days.aftech.app/fruit-aymeric.js"),{},{});
 assert.equal(r.status,200);assert.equal(r.headers.get("Cache-Control"),"no-store");
 assert.equal(await r.text(),fruitAymericClient);
});

function fixture(){
 const calls=[],u={id:"u"},c={id:"couple-A",partner_id:"v"};
 let adult=true,rows=[],mutation={id:"ok"};
 const db=(env,q,...args)=>{calls.push({q,args});return {
  first:async()=>q.startsWith("SELECT id FROM nous_entries WHERE id=? AND owner_id=? AND kind=? AND couple_id IS NULL")?(adult?{id:"adult"}:null):mutation,
  all:async()=>({results:rows}),run:async()=>({success:true})
 }};
 const call=(route,method="GET",data={},couple=c)=>fruitAymericAPI({env:{},method,path:"/api/fruit-aymeric/"+route,data,u,c:couple,now:123,db,json:(x,status=200)=>({status,...x}),fail:(error,status=400)=>({status,error}),hash:async()=> "adult-id"});
 return {calls,call,setAdult:v=>{adult=v},setRows:v=>{rows=v},setMutation:v=>{mutation=v}};
}
test("adult acknowledgement and independently available catalogue, no solo fantasy",async()=>{
 const f=fixture();f.setAdult(false);
 assert.equal((await f.call("catalogue")).status,403);
 assert.equal((await f.call("activate","POST",{adult:false})).status,403);
 assert.equal((await f.call("activate","POST",{adult:true})).status,200);
 f.setAdult(true);
 assert.equal((await f.call("catalogue","GET",{},null)).cards.length,200);
 assert.equal((await f.call("fantasmes","GET",{},null)).linked,false);
 assert.equal((await f.call("fantasmes","POST",{action:"save",text:"x",shared:true,realized:false},null)).status,403);
 assert.equal((await f.call("gages","POST",{action:"save",text:"x",shared:true,level:"complicite"},null)).status,400);
});
test("private fantasies use exact couple and owner scope, interest requires explicit share",async()=>{
 const f=fixture();await f.call("fantasmes");
 const read=f.calls.at(-1);
 assert.deepEqual(read.args,["fruit-aymeric-fantasy","couple-A","u","v"]);
 assert.ok(read.q.includes("couple_id=? AND (owner_id=? OR (owner_id=? AND json_extract(payload,'$.shared')=1))"));
 f.calls.length=0;await f.call("gages");
 assert.deepEqual(f.calls.at(-1).args,["fruit-aymeric-custom","u","couple-A","v"]);
 f.calls.length=0;await f.call("fantasmes","POST",{action:"interest",id:"a".repeat(36),interest:true});
 const update=f.calls.at(-1);assert.ok(update.q.includes("json_extract(payload,'$.shared')=1"));
 assert.ok(update.args.includes("couple-A"));assert.ok(update.args.includes("v"));
 f.setMutation(null);
 assert.equal((await f.call("fantasmes","POST",{action:"interest",id:"a".repeat(36),interest:true})).status,404);
});

test("personal catalogue overrides, filtering and reset use authenticated owner only",async()=>{
 const f=fixture(),base=aymericCards[0];
 f.setRows([{payload:JSON.stringify({cardId:base.id,text:"{moi} propose à {autre} : Un gage personnalisé.",level:"frisson",disabled:true})}]);
 const response=await f.call("catalogue-personnel");
 assert.equal(response.cards.length,200);
 assert.equal(response.cards[0].disabled,true);
 assert.equal(response.cards[0].level,"frisson");
 assert.equal(response.cards[0].modified,true);
 assert.equal(response.cards[1].modified,false);
 assert.deepEqual(f.calls.at(-1).args,["fruit-aymeric-override","u"]);
 const saved=await f.call("catalogue-personnel","POST",{action:"save",cardId:base.id,text:"Test",level:"complicite",disabled:false,owner_id:"v"});
 assert.equal(saved.status,200);
 assert.equal(f.calls.at(-1).args[1],"u");
 assert.match(f.calls.at(-1).q,/couple_id IS NULL/);
 assert.equal((await f.call("catalogue-personnel","POST",{action:"save",cardId:"invalid",text:"test",level:"frisson",disabled:false})).status,404);
 assert.equal((await f.call("catalogue-personnel","POST",{action:"save",cardId:base.id,text:"",level:"frisson",disabled:false})).status,400);
 await f.call("catalogue-personnel","POST",{action:"reset",cardId:base.id});
 assert.deepEqual(f.calls.at(-1).args,["adult-id","u","fruit-aymeric-override"]);
 assert.match(f.calls.at(-1).q,/owner_id=\? AND kind=\? AND couple_id IS NULL/);
 assert.match(fruitAymericClient,/aymericCatalogue/);
 assert.match(fruitAymericClient,/r\.cards\.filter\(x=>!x\.disabled\)/);
});

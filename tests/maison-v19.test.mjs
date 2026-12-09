import test from "node:test";
import assert from "node:assert/strict";
import {app} from "../src/app.js";
const start=app.indexOf("async function cleaningRows()");
const end=app.indexOf("async function cleaningPage()",start);
assert.ok(start>=0&&end>start);
function fixture(couple=true){
 const calls=[],rows=[{type:"cleaningproduct",key:"x",name:"Lessive",status:"empty"},{type:"cleaningproduct",key:"y",name:"Savon noir",status:"low"},{type:"routine",key:"z",name:"Lessive",status:"empty"}];
 const f=new Function("missionData","reserveShopping","housePost","me","groceryNorm",app.slice(start,end)+";return {cleaningRows,cleaningSave,cleaningRestock};")(async()=>rows,async(...x)=>calls.push(["shop",...x]),async p=>calls.push(["house",p]),{couple},x=>x.toLowerCase().trim());
 return {calls,rows,f};
}
test("V19 : épuisement vers le panier couple ou solo",async()=>{
 for(const couple of [true,false]){
 const {calls,rows,f}=fixture(couple);await f.cleaningSave(rows[0],"empty");
 assert.deepEqual(calls[0],["shop","Lessive",couple]);assert.equal(calls[1][1].status,"empty");
 }
});
test("V19 : stock bas sans ajout automatique et réapprovisionnement ciblé",async()=>{
 const {calls,rows,f}=fixture();await f.cleaningSave(rows[0],"low");
 assert.equal(calls.length,1);assert.equal(calls[0][1].status,"low");calls.length=0;
 await f.cleaningRestock([{text:"lessive"}]);assert.equal(calls.length,1);assert.equal(calls[0][1].key,"x");assert.equal(calls[0][1].status,"stock");
});
test("V19 : garde-fous du questionnaire et de la navigation",()=>{
 assert.ok(app.includes("chosen.filter(x=>x.dirty||!x.r)"));
 assert.ok(app.includes('!minimalHouseDay||x.r.priority==="essential"'));
 assert.ok(app.includes('if(local)return roomEditor(r,true);go("room",r.key)'));
 assert.ok(app.includes('(!activeRoom||x.r.room===activeRoom.key)'));
 assert.ok(app.includes('b.setAttribute("aria-pressed",String(selected===r.key))'));
});

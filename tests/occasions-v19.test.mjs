import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {app} from "../src/app.js";
const worker=readFileSync(new URL("../src/worker.js",import.meta.url),"utf8");
const validate=new Function(worker.slice(worker.indexOf("function occasionPayload("),worker.indexOf("const kinds ="))+";return occasionPayload")();
const helpers=new Function(app.slice(app.indexOf("const occasionSections="),app.indexOf("let occasionSelected="))+";return {occasionItems,occasionTotals};")();
const root={"type":"occasion","key":"x","name":"Noël","day":"2026-12-25","icon":"🎄","budget":30000,"notes":"","sections":["shopping","gifts"],"archived":false,"eventId":""}, gift={"type":"item","key":"a","parent":"x","section":"gifts","text":"Cadeau","recipient":"A","quantity":"","planned":2000,"spent":1000,"url":"","notes":"","deleted":false,"secret":true,"stage":2};
test("occasion : validation, confidentialité et liens",()=>{
 assert.ok(validate(root,true));assert.equal(validate({...root,day:"2026-02-31"},true),null);
 assert.ok(validate(gift,false));assert.equal(validate(gift,true),null);
 assert.ok(validate({...gift,url:"https://example.com"},false));assert.equal(validate({...gift,url:"javascript:alert(1)"},false),null);
 assert.equal(validate({...gift,stage:5},false),null);assert.equal(validate({...gift,section:"shopping"},false),null);assert.equal(validate({...root,budget:-1},true),null);
});
test("occasion : séparer les éléments et exclure les surprises du budget commun",()=>{
 const items=helpers.occasionItems([{couple_id:"c",payload:{...gift,secret:false}},{couple_id:null,payload:gift},{couple_id:"c",payload:{...gift,parent:"other"}},{couple_id:"c",payload:{...gift,deleted:true}}],{couple_id:"c",payload:root});
 assert.equal(items.length,2);assert.equal(helpers.occasionTotals(items).spent,1000);
});

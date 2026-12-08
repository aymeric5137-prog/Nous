import test from "node:test";
import assert from "node:assert/strict";
import {app} from "../src/app.js";
const js=app.slice(app.indexOf("<script>")+8,app.lastIndexOf("</script>"));
const excerpt=(a,b)=>js.slice(js.indexOf(a),js.indexOf(b,js.indexOf(a)));
const f=new Function(excerpt("function groceryNorm(","const foodColors=")+excerpt("const kidTools=","function toolboxPage(")+"return {kidTools,adultTools,toolboxSeconds,toolboxPhase,toolboxClock,toolboxForRoutine}")();
test("toolbox route and script",()=>{assert.doesNotThrow(()=>new Function(js));assert.ok(js.includes('if(key==="toolbox")return toolboxPage()'));assert.equal(f.kidTools.length,6);assert.equal(f.adultTools.length,6)});
test("timing boundaries and story stages",()=>{assert.equal(f.toolboxSeconds(120,60),120);assert.equal(f.toolboxSeconds(-1,60),60);assert.equal(f.toolboxSeconds(9000,60),60);assert.equal(f.toolboxPhase(0,120,3),0);assert.equal(f.toolboxPhase(45,120,3),1);assert.equal(f.toolboxPhase(120,120,3),2);assert.equal(f.toolboxClock(65),"1:05")});
test("routine mapping",()=>{assert.equal(f.toolboxForRoutine({text:"Brossage des dents"})[0],"teeth");assert.equal(f.toolboxForRoutine({text:"Autre",libraryId:"toolbox-calm"})[0],"calm");assert.equal(f.toolboxForRoutine({text:"Payer la facture"}),undefined)});

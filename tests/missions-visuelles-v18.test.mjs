import test from "node:test";
import assert from "node:assert/strict";
import {app} from "../src/app.js";
const start=app.indexOf("const missionVisuals=");
const end=app.indexOf("async function missionData()",start);
assert.ok(start>=0&&end>start);
const {missionStory,brushingCue}=new Function(app.slice(start,end)+";return {missionStory,brushingCue};")();
test("V18 : sept missions et cinq états visuels",()=>{
 for(const id of ["teeth","dress","shoes","tidy","wash","bag","calm"]){
  const stages=Array.from({length:5},(_,i)=>missionStory(id,i,0,true));
  assert.equal(new Set(stages).size,5,id);
  assert.ok(stages.every(s=>s.startsWith("<svg")&&s.endsWith("</svg>")),id);
  assert.ok(stages[4].includes("✨"),id);
 }
});
test("V18 : brossage guidé et disparition des salissures",()=>{
 const cues=Array.from({length:12},(_,i)=>brushingCue(Math.floor(i/3),i%3));
 assert.equal(new Set(cues).size,12);
 assert.deepEqual(Array.from({length:5},(_,n)=>(missionStory("teeth",n).match(/#b99b63/g)||[]).length),[16,12,8,4,0]);
});

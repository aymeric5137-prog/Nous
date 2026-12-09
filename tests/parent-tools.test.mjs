import test from "node:test";
import assert from "node:assert/strict";
import {app} from "../src/app.js";
const js=app.slice(app.indexOf("<script>")+8,app.lastIndexOf("</script>"));
const f=new Function(js.slice(js.indexOf("function toolboxSeconds("),js.indexOf("function parentToolsPage("))+"return {toolboxSeconds,toolboxPhase,toolboxClock}")();
test("scripts and both tool routes",()=>{assert.doesNotThrow(()=>new Function(js));assert.ok(js.includes("function playMissions"));assert.ok(js.includes('if(key==="parenttools")return parentToolsPage(cycleTab)'));assert.ok(js.includes("restMode?b.rest-a.rest"))});
test("parent timer bounds and display",()=>{assert.equal(f.toolboxSeconds(120,60),120);assert.equal(f.toolboxSeconds(-1,60),60);assert.equal(f.toolboxSeconds(9000,60),60);assert.equal(f.toolboxClock(65),"1:05");assert.equal(f.toolboxPhase(120,120,3),2)});

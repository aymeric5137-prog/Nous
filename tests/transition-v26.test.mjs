import test from "node:test";
import assert from "node:assert/strict";
import {app} from "../src/app.js";
const calc=new Function(app.slice(app.indexOf("function transitionProgress("),app.indexOf("function transitionTool("))+";return transitionProgress")();
test("transition : progression bornée et données invalides",()=>{
 for(const [total,remaining,expected] of [[300,300,0],[300,150,.5],[300,0,1],[300,-1,1],[300,400,0],[0,0,0],[300,NaN,0]])assert.equal(calc(total,remaining),expected);
});
test("transition : accès direct enfant et repère parent",()=>{
 assert.ok(app.includes('quickTile("toolbox","Encore un petit moment","🦋",transitionTool)'));
 assert.ok(app.includes('settings.open=false;timer=setInterval(tick,200)'));
 assert.ok(app.includes('deadline-Date.now()'));
 assert.ok(app.includes('if(!o.isConnected){stop();return}'));
 assert.ok(app.includes('transition-traveller{transition:none}'));
});

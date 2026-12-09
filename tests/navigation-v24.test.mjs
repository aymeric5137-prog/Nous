import test from "node:test";
import assert from "node:assert/strict";
import {app} from "../src/app.js";

test("V24 : les huit raccourcis du quotidien sont directs et uniques",()=>{
 const line=app.split("\n").find(x=>x.startsWith('daily:["Notre quotidien"'));
 assert.ok(line);
 const actual=[...line.matchAll(/\["(event|birthdays|meal|shopping|stock|task|council|fridgeideas)",/g)].map(x=>x[1]);
 assert.deepEqual(actual,["event","birthdays","meal","shopping","stock","task","council","fridgeideas"]);
 assert.ok(app.includes('g.append(quickTile(route,isSolo()'));
});
test("V24 : réserves et outils directs, suivi du cycle facultatif toujours accessible",()=>{
 assert.ok(app.includes('if(key==="stock"||key==="foodstock")return stockPage()'));
 assert.ok(app.includes('if(key==="parenttools")return parentToolsPage(cycleTab)'));
 const moi=app.slice(app.indexOf("function personalSpacePage()"),app.indexOf("async function personalSleepPage()"));
 assert.ok(moi.includes('Activer un suivi du cycle si je le souhaite'));
 assert.ok(moi.includes('show("cycle","partner")'));
});
test("V24 : les scripts navigateur sont syntaxiquement valides",()=>{
 const scripts=[...app.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)];
 assert.ok(scripts.length);
 for(const [,script] of scripts) assert.doesNotThrow(()=>new Function(script));
});

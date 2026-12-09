import test from "node:test";
import assert from "node:assert/strict";
import {app} from "../src/app.js";
test("V27 : les raccourcis utilisent des dessins, sans détour de navigation",()=>{
 const start=app.indexOf("const illustratedShortcuts="),end=app.indexOf("function menuIllustration(",start);
 const {shortcutArt,illustratedShortcuts,parentShortcutArt}=new Function(app.slice(start,end)+"return {shortcutArt,illustratedShortcuts,parentShortcutArt}")();
 const i=app.indexOf("const moiIllustrations="),j=app.indexOf("function moiArt(",i);
 const original=new Function(app.slice(i,j)+"return moiIllustrations")();
 for(const route of ["event","birthdays","meal","shopping","stock","task","council","fridgeideas","occasions","recipes","workagenda","familymeeting","cleaningstock","cleaningtips","stocktips","budget","photos","emotion","scrapbook","pocket","portrait","media","wellness","careprofile","battery","comfort","sport","sleep","medtake","cycle","toolbox"]){const art=shortcutArt[route];assert.ok(art==="house"||illustratedShortcuts[art]||original[art],route)}
 assert.ok(Object.values(parentShortcutArt).every(art=>illustratedShortcuts[art]||original[art]));
 assert.ok(app.includes('b.append(menuIllustration(route,glyph),el("strong",title))'));
 assert.ok(app.includes('function quickTile(route,title,glyph,action=()=>show(route))'));
 assert.ok(app.includes('if(key==="house")return roomArt("other")'));
});

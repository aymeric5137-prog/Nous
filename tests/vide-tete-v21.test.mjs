import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {app} from "../src/app.js";
const worker=readFileSync(new URL("../src/worker.js",import.meta.url),"utf8");
const start=worker.indexOf("function brainClassify"),end=worker.indexOf("const kinds",start);
const classify=new Function(worker.slice(start,end)+"return brainClassify")();
test("V21 : courses et tâches distinctes",()=>{
 const r=classify("Il faut racheter du lait, des œufs et du dentifrice, prendre rendez-vous chez le dentiste et vérifier les chaussures des enfants.");
 assert.deepEqual(r.items,["lait","œufs","dentifrice"]);assert.equal(r.tasks.length,2);
});
test("V21 : listes explicites et doublons",()=>{
 assert.deepEqual(classify("Courses : lait, œufs").items,["lait","œufs"]);
 assert.deepEqual(classify("acheter du lait et du lait").items,["lait"]);
});
test("V21 : négation, cadeau, pensées ambiguës",()=>{
 assert.deepEqual(classify("Ne pas acheter du lait; acheter du pain").items,["pain"]);
 const r=classify("Je dois acheter un cadeau; je suis fatiguée");
 assert.deepEqual(r.items,[]);assert.deepEqual(r.tasks,["acheter un cadeau"]);assert.deepEqual(r.uncertain,["je suis fatiguée"]);
 assert.deepEqual(classify("acheter des chaussures").items,[]);
});
test("V21 : raccourci et séparation explicite des notes privées",()=>{
 assert.ok(app.includes('brain.title="Je vide ma tête"'));
 assert.ok(app.includes('Garder pour moi'));
 assert.ok(app.includes('Déposer pour nous deux'));
 assert.ok(worker.includes('target.owner_id===u.id'));
});

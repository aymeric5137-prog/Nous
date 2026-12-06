import {test} from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.js";
import {readFileSync} from "node:fs";
const origin="https://mind-days.aftech.app",legacy="https://nous.aftech.app";
const req=(url,options)=>worker.fetch(new Request(url,options),{}, {});
test("canonical domain and PWA endpoints",async()=>{
 const cfg=JSON.parse(readFileSync(new URL("../wrangler.jsonc",import.meta.url),"utf8"));
 assert.equal(cfg.routes[0].pattern,new URL(origin).hostname);
 assert.equal(cfg.name,"nous");
 assert.equal(cfg.d1_databases[0].database_name,"nous-db");
 assert.equal(cfg.r2_buckets[0].bucket_name,"nous-photos");
 const r=await req(origin+"/version");assert.equal(r.status,200);assert.equal((await r.json()).version,"2026-12-06-cocon-salle-a-manger-v6");
 const m=await req(origin+"/manifest.webmanifest");assert.equal(m.status,200);const manifest=await m.json();assert.equal(manifest.start_url,"/");assert.equal(manifest.scope,"/");
 assert.equal((await req(origin+"/sw.js")).status,200);
});
test("legacy links redirect with path and query; mutations are not replayed",async()=>{
 const r=await req(legacy+"/?source=old");assert.equal(r.status,308);assert.equal(r.headers.get("location"),origin+"/?source=old");
 assert.equal((await req(legacy+"/version",{method:"HEAD"})).status,308);
 assert.equal((await req(legacy+"/api/login",{method:"POST"})).status,410);
});
test("strict API origin check accepts only new origin",async()=>{
 const env={DB:{}};
 const options=o=>({method:"POST",headers:{Origin:o},body:"{}"});
 for(const o of [legacy,"https://example.org"]){
  const r=await worker.fetch(new Request(origin+"/api/login",options(o)),env,{});assert.equal(r.status,403);
 }
 // A rate-limit stub lets the valid origin reach the login body validation.
 const fake={DB:{prepare:()=>({bind:()=>({first:async()=>({hits:1})})})}};
 if(!globalThis.crypto){const {webcrypto}=await import("node:crypto");globalThis.crypto=webcrypto;}
 const r=await worker.fetch(new Request(origin+"/api/login",options(origin)),fake,{});
 assert.notEqual(r.status,403);assert.notEqual(r.status,503);
});

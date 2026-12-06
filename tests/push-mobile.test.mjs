import {test} from "node:test";
import assert from "node:assert/strict";
import {Script} from "node:vm";
import {webcrypto} from "node:crypto";
import {app} from "../src/app.js";
import worker from "../src/worker.js";
import {pushAPI} from "../src/push.js";
if(!globalThis.crypto)globalThis.crypto=webcrypto;
test("browser scripts compile, including push activation and service worker",async()=>{
 const script=app.match(/<script>([\s\S]*?)<\/script>/)?.[1];
 assert.ok(script);assert.doesNotThrow(()=>new Script(script));
 const r=await worker.fetch(new Request("https://mind-days.aftech.app/sw.js"),{},{});
 assert.equal(r.status,200);const sw=await r.text();assert.doesNotThrow(()=>new Script(sw));
});

test("expired push endpoints produce a repairable error and are removed",async(t)=>{
 const signing=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);
 const peer=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveBits"]);
 const key={public_key:Buffer.from(await crypto.subtle.exportKey("raw",signing.publicKey)).toString("base64url"),private_jwk:JSON.stringify(await crypto.subtle.exportKey("jwk",signing.privateKey))};
 const endpoint="https://fcm.googleapis.com/fcm/send/test";
 const sub={endpoint,auth:Buffer.alloc(16,1).toString("base64url"),p256dh:Buffer.from(await crypto.subtle.exportKey("raw",peer.publicKey)).toString("base64url"),last_test:0};
 let deleted=false;
 const env={DB:{prepare:q=>({bind:()=>({first:async()=>q.includes("nous_push_keys")?key:sub,run:async()=>{if(q.startsWith("DELETE FROM nous_push_subs"))deleted=true}})})}};
 t.mock.method(globalThis,"fetch",async()=>new Response(null,{status:410}));
 const r=await pushAPI(new Request("https://mind-days.aftech.app/api/push/test",{method:"POST"}),env,{id:"test"},{endpoint},"/api/push/test");
 assert.equal(r.status,410);assert.match((await r.json()).error,/expiré/);assert.equal(deleted,true);
});

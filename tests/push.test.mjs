import {test} from "node:test";
import assert from "node:assert/strict";
import {webcrypto} from "node:crypto";
import {encryptPush,allowedEndpoint} from "../src/push.js";
if(!globalThis.crypto)globalThis.crypto=webcrypto;
const buf=x=>Buffer.from(x);
test("push encryption round trip using receiver ECDH and RFC8291 HKDF",async()=>{
 const {subtle}=crypto,pair=await subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveBits"]);
 const ua=buf(await subtle.exportKey("raw",pair.publicKey)),auth=crypto.getRandomValues(new Uint8Array(16));
 const payload={title:"NOUS",route:"message"},body=buf(await encryptPush({p256dh:ua.toString("base64url"),auth:buf(auth).toString("base64url")},payload));
 assert.equal(body.readUInt32BE(16),4096);assert.equal(body[20],65);
 const salt=body.subarray(0,16),pub=body.subarray(21,86),peer=await subtle.importKey("raw",pub,{name:"ECDH",namedCurve:"P-256"},false,[]);
 const secret=await subtle.deriveBits({name:"ECDH",public:peer},pair.privateKey,256);
 async function hkdf(input,salt,info,length){const key=await subtle.importKey("raw",input,"HKDF",false,["deriveBits"]);return subtle.deriveBits({name:"HKDF",hash:"SHA-256",salt,info},key,length*8)}
 const ikm=await hkdf(secret,auth,Buffer.concat([Buffer.from("WebPush: info\0"),ua,pub]),32);
 const key=await hkdf(ikm,salt,Buffer.from("Content-Encoding: aes128gcm\0"),16),iv=await hkdf(ikm,salt,Buffer.from("Content-Encoding: nonce\0"),12);
 const aes=await subtle.importKey("raw",key,"AES-GCM",false,["decrypt"]),plain=buf(await subtle.decrypt({name:"AES-GCM",iv},aes,body.subarray(86)));
 assert.equal(plain.at(-1),2);assert.deepEqual(JSON.parse(plain.subarray(0,-1).toString()),payload);
});
test("push endpoint allowlist rejects arbitrary hosts, credentials and ports",()=>{
 assert.ok(allowedEndpoint("https://fcm.googleapis.com/fcm/send/abc"));assert.ok(allowedEndpoint("https://web.push.apple.com/abc"));
 for(const bad of ["http://fcm.googleapis.com/a","https://fcm.googleapis.com.evil.test/a","https://fcm.googleapis.com@evil.test/a","https://localhost/a","https://fcm.googleapis.com:444/a"])assert.equal(allowedEndpoint(bad),false);
});

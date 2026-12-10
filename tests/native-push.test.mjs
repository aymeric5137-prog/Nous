import test from "node:test";
import assert from "node:assert/strict";
import {nativeAPI,nativeNotify,nativeCleanup} from "../src/native-push.js";
const u={id:"test-user"},session="a".repeat(64),categories=["messages","tasks"],token="test-token-abcdefghijklmnopqrstuvwxyz";
const req=method=>new Request("https://example.invalid",{method});
const fake={project_id:"mindanddays",client_email:"test@example.invalid",private_key:"not-a-real-key"};
const env={FCM_SERVICE_ACCOUNT:JSON.stringify(fake),DB:{prepare(){throw Error("Unexpected DB call")}}};
const call=(method,path,data={},e=env,s=session)=>nativeAPI(req(method),e,u,data,"/api/push/native/"+path,s,categories);
test("config reports missing or malformed credentials without disclosing data",async()=>{
 for(const value of ["","{",JSON.stringify({project_id:"bad!"})]){
 const r=await call("GET","config",{},{FCM_SERVICE_ACCOUNT:value});assert.deepEqual(await r.json(),{configured:false});}
 assert.deepEqual(await (await call("GET","config")).json(),{configured:true});
});
test("native transport disabled without configuration performs no DB access",async()=>{
 await nativeNotify({},"test-user","messages",{},null);await nativeCleanup({},Date.now());
});
test("write methods and token/session validation reject before DB",async()=>{
 assert.equal((await call("GET","subscribe")).status,405);
 assert.equal((await call("POST","subscribe",{token:"bad"})).status,400);
 assert.equal((await call("POST","subscribe",{token},env,"")).status,400);
 assert.equal((await call("POST","subscribe",{token},{})).status,503);
});
test("unsubscribe is scoped to the current user and session",async()=>{
 let args,sql;const e={DB:{prepare(q){sql=q;return{bind(...a){args=a;return{async run(){return{}}}}}}}};
 const r=await call("POST","off",{token},e);
 assert.equal(r.status,200);assert.match(sql,/token=\? AND user_id=\? AND session_hash=\?/);assert.deepEqual(args,[token,u.id,session]);
});

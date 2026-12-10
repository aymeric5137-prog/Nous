// Native Android FCM transport. Service account stays in Worker secrets only.
const enc=new TextEncoder(),db=(env,q,...args)=>env.DB.prepare(q).bind(...args);
const b64=x=>btoa(String.fromCharCode(...new Uint8Array(x))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const tokenValid=t=>typeof t==="string"&&t.length>=20&&t.length<=4096&&/^[A-Za-z0-9_:\-]+$/.test(t);
const oauthUrl="https://oauth2.googleapis.com/token";
let cached=null;
function account(env){try{const a=JSON.parse(env.FCM_SERVICE_ACCOUNT||"null");return a&&/^[a-z][a-z0-9-]{4,62}$/.test(a.project_id)&&typeof a.client_email==="string"&&typeof a.private_key==="string"?a:null}catch{return null}}
async function accessToken(a){
 if(cached?.project===a.project_id&&cached.email===a.client_email&&cached.until>Date.now()+60000)return cached.token;
 const raw=a.private_key.replace(/-----BEGIN PRIVATE KEY-----|-----END PRIVATE KEY-----|\s/g,"");
 const key=await crypto.subtle.importKey("pkcs8",Uint8Array.from(atob(raw),c=>c.charCodeAt(0)),{name:"RSASSA-PKCS1-v1_5",hash:"SHA-256"},false,["sign"]);
 const now=Math.floor(Date.now()/1000),jwt=b64(enc.encode(JSON.stringify({alg:"RS256",typ:"JWT"})))+"."+b64(enc.encode(JSON.stringify({iss:a.client_email,scope:"https://www.googleapis.com/auth/firebase.messaging",aud:oauthUrl,iat:now,exp:now+3600})));
 const assertion=jwt+"."+b64(await crypto.subtle.sign("RSASSA-PKCS1-v1_5",key,enc.encode(jwt)));
 const r=await fetch(oauthUrl,{method:"POST",redirect:"error",body:new URLSearchParams({grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",assertion}),signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw Error("FCM OAuth failed");
 const x=await r.json();if(typeof x.access_token!=="string")throw Error("FCM token missing");
 cached={project:a.project_id,email:a.client_email,token:x.access_token,until:Date.now()+Math.min(Number(x.expires_in)||3600,3600)*1000};return cached.token;
}
async function send(env,a,token,n){
 const access=await accessToken(a);
 const response=await fetch("https://fcm.googleapis.com/v1/projects/"+a.project_id+"/messages:send",{method:"POST",redirect:"error",headers:{Authorization:"Bearer "+access,"Content-Type":"application/json"},body:JSON.stringify({message:{token,notification:{title:n.title,body:n.body},data:{route:String(n.route||"home"),tag:String(n.tag||"notice")},android:{priority:"high",ttl:"3600s",notification:{tag:String(n.tag||"notice"),visibility:"PRIVATE",icon:"ic_launcher_notification"}}}}),signal:AbortSignal.timeout(8000)});
 if(!response.ok){let result;try{result=await response.json()}catch{}if(result?.error?.details?.some(x=>x.errorCode==="UNREGISTERED"))await db(env,"DELETE FROM nous_native_push WHERE token=?",token).run();throw Error("FCM delivery refused: "+response.status);}
 return true;
}
export async function nativeNotify(env,user,cat,n,key){
 const a=account(env);if(!a)return;
 const rows=await db(env,"SELECT s.* FROM nous_native_push s JOIN nous_sessions a ON a.token_hash=s.session_hash AND a.user_id=s.user_id AND a.expires_at>? WHERE s.user_id=? LIMIT 8",Date.now(),user).all();
 await Promise.allSettled(rows.results.map(async s=>{
   let prefs;try{prefs=JSON.parse(s.prefs)}catch{return}if(!Array.isArray(prefs)||!prefs.includes(cat))return;
   if(key){const inserted=await db(env,"INSERT OR IGNORE INTO nous_native_push_sent(token,notice_key,created_at) VALUES(?,?,?) RETURNING notice_key",s.token,key,Date.now()).first();if(!inserted)return;}
   try{await send(env,a,s.token,n)}catch(e){if(key)await db(env,"DELETE FROM nous_native_push_sent WHERE token=? AND notice_key=?",s.token,key).run();console.warn("Native push failed",e?.name||"Error");}
 }));
}
export async function nativeLogout(env,session){if(session)await db(env,"DELETE FROM nous_native_push WHERE session_hash=?",session).run();}
export async function nativeCleanup(env,ms){if(!account(env))return;await db(env,"DELETE FROM nous_native_push_sent WHERE created_at<?",ms-45*86400000).run();await db(env,"DELETE FROM nous_native_push WHERE NOT EXISTS (SELECT 1 FROM nous_sessions a WHERE a.token_hash=nous_native_push.session_hash AND a.expires_at>?)",ms).run();}
export async function nativeAPI(req,env,u,data,path,session,categories){
 const json=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
 const fail=(error,status=400)=>json({error},status),a=account(env);
 if(path==="/api/push/native/config"&&req.method==="GET")return json({configured:!!a});
 if(req.method!=="POST")return fail("Méthode non autorisée.",405);
 if(!/^[a-f0-9]{64}$/.test(session)||!tokenValid(data.token))return fail("Appareil invalide.");
 const token=data.token;
 if(path==="/api/push/native/off"){await db(env,"DELETE FROM nous_native_push WHERE token=? AND user_id=? AND session_hash=?",token,u.id,session).run();return json({ok:true});}
 if(!a)return fail("Les notifications mobiles ne sont pas encore configurées sur le serveur.",503);
 const row=await db(env,"SELECT * FROM nous_native_push WHERE token=? AND user_id=? AND session_hash=?",token,u.id,session).first();
 if(path==="/api/push/native/status")return json({active:!!row,prefs:row?JSON.parse(row.prefs):categories});
 if(path==="/api/push/native/subscribe"){
  if(!Array.isArray(data.prefs)||data.prefs.length>categories.length||data.prefs.some(x=>!categories.includes(x)))return fail("Préférences invalides.");
  const count=await db(env,"SELECT COUNT(*) AS n FROM nous_native_push s JOIN nous_sessions a ON a.token_hash=s.session_hash AND a.expires_at>? WHERE s.user_id=? AND s.token<>?",Date.now(),u.id,token).first();
  if(count.n>=8)return fail("Limite de 8 appareils atteinte.",409);
  await db(env,"INSERT INTO nous_native_push(token,user_id,session_hash,prefs,created_at,last_test) VALUES(?,?,?,?,?,0) ON CONFLICT(token) DO UPDATE SET user_id=excluded.user_id,session_hash=excluded.session_hash,prefs=excluded.prefs,created_at=excluded.created_at",token,u.id,session,JSON.stringify([...new Set(data.prefs)]),Date.now()).run();return json({ok:true});
 }
 if(path==="/api/push/native/test"){
  if(!row)return fail("Active d’abord les notifications.");
  const changed=await db(env,"UPDATE nous_native_push SET last_test=? WHERE token=? AND user_id=? AND session_hash=? AND last_test<?",Date.now(),token,u.id,session,Date.now()-30000).run();
  if(!changed.meta?.changes)return fail("Attends 30 secondes avant un autre test.",429);
  try{await send(env,a,token,{title:"Mind & Days",body:"Les notifications mobiles sont bien configurées ♡",route:"home",tag:"test"});return json({ok:true});}catch{return fail("Le service de notification n’a pas accepté le test.",502);}
 }
 return fail("Page introuvable.",404);
}

import {nativeAPI,nativeNotify,nativeLogout,nativeCleanup} from "./native-push.js";
// Private Web Push subscriptions. RFC 8291 / RFC 8292; no external push vendor account.
const enc=new TextEncoder(),DAY=86400000;
export const categories=["messages","surprises","planning","tasks","shopping","stock"];
const db=(env,q,...args)=>env.DB.prepare(q).bind(...args);
const concat=(...xs)=>{const a=new Uint8Array(xs.reduce((n,x)=>n+x.length,0));let o=0;for(const x of xs){a.set(x,o);o+=x.length}return a};
const b64=x=>btoa(String.fromCharCode(...new Uint8Array(x))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const un64=x=>Uint8Array.from(atob(x.replace(/-/g,"+").replace(/_/g,"/").padEnd(Math.ceil(x.length/4)*4,"=")),c=>c.charCodeAt(0));
const rand=n=>crypto.getRandomValues(new Uint8Array(n));
const digest=async s=>b64(await crypto.subtle.digest("SHA-256",enc.encode(s)));
export function allowedEndpoint(value){
 if(typeof value!=="string"||value.length>2048)return false;
 try{const u=new URL(value),h=u.hostname;return u.protocol==="https:"&&!u.port&&!u.username&&!u.password&&!u.hash&&u.pathname!=="/"&&(h==="fcm.googleapis.com"||h==="updates.push.services.mozilla.com"||h==="web.push.apple.com"||h.endsWith(".push.apple.com")||h.endsWith(".notify.windows.com"))}catch{return false}
}
const sessionHash=async req=>{const t=req.headers.get("Cookie")?.match(/(?:^|; )nous_session=([a-f0-9]{64})(?:;|$)/)?.[1];return t?[...new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(t)))].map(b=>b.toString(16).padStart(2,"0")).join(""):""};
async function keys(env){
 let row=await db(env,"SELECT public_key,private_jwk FROM nous_push_keys WHERE id=1").first();
 if(!row){
  const pair=await crypto.subtle.generateKey({name:"ECDSA",namedCurve:"P-256"},true,["sign","verify"]);
  const pub=b64(await crypto.subtle.exportKey("raw",pair.publicKey)),priv=JSON.stringify(await crypto.subtle.exportKey("jwk",pair.privateKey));
  await db(env,"INSERT OR IGNORE INTO nous_push_keys(id,public_key,private_jwk) VALUES(1,?,?)",pub,priv).run();
  row=await db(env,"SELECT public_key,private_jwk FROM nous_push_keys WHERE id=1").first();
 }
 return row;
}
const hkdf=async(ikm,salt,info,n)=>{
 const k=await crypto.subtle.importKey("raw",ikm,"HKDF",false,["deriveBits"]);
 return new Uint8Array(await crypto.subtle.deriveBits({name:"HKDF",hash:"SHA-256",salt,info},k,n*8))
};
export async function encryptPush(subscription,payload){
 const ua=un64(subscription.p256dh),auth=un64(subscription.auth);
 const peer=await crypto.subtle.importKey("raw",ua,{name:"ECDH",namedCurve:"P-256"},false,[]);
 const pair=await crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveBits"]);
 const pub=new Uint8Array(await crypto.subtle.exportKey("raw",pair.publicKey));
 const shared=new Uint8Array(await crypto.subtle.deriveBits({name:"ECDH",public:peer},pair.privateKey,256));
 const ikm=await hkdf(shared,auth,concat(enc.encode("WebPush: info"),new Uint8Array([0]),ua,pub),32),salt=rand(16);
 const key=await hkdf(ikm,salt,enc.encode("Content-Encoding: aes128gcm\x00"),16),nonce=await hkdf(ikm,salt,enc.encode("Content-Encoding: nonce\x00"),12);
 const aes=await crypto.subtle.importKey("raw",key,"AES-GCM",false,["encrypt"]);
 const plain=concat(enc.encode(JSON.stringify(payload)),new Uint8Array([2]));
 const ciphertext=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:nonce},aes,plain));
 if(ciphertext.length>4096)throw Error("Push payload too large");
 return concat(salt,new Uint8Array([0,0,16,0,65]),pub,ciphertext);
}
async function send(env,sub,notice){
 if(!allowedEndpoint(sub.endpoint))return false;
 const k=await keys(env),jwtHeader=b64(enc.encode(JSON.stringify({typ:"JWT",alg:"ES256"}))),jwtClaims=b64(enc.encode(JSON.stringify({aud:new URL(sub.endpoint).origin,exp:Math.floor(Date.now()/1000)+3600,sub:"mailto:contact@aftech.app"})));
 const signing=await crypto.subtle.importKey("jwk",JSON.parse(k.private_jwk),{name:"ECDSA",namedCurve:"P-256"},false,["sign"]);
 const jwt=jwtHeader+"."+jwtClaims,signature=b64(await crypto.subtle.sign({name:"ECDSA",hash:"SHA-256"},signing,enc.encode(jwt)));
 const body=await encryptPush(sub,notice);
 const res=await fetch(sub.endpoint,{method:"POST",redirect:"error",headers:{Authorization:"vapid t="+jwt+"."+signature+", k="+k.public_key,"Content-Encoding":"aes128gcm","Content-Type":"application/octet-stream",TTL:"3600",Urgency:notice.route==="message"?"high":"normal"},body,signal:AbortSignal.timeout(8000)});
 if(res.status===404||res.status===410)await db(env,"DELETE FROM nous_push_subs WHERE endpoint=?",sub.endpoint).run();
 if(!res.ok){const err=new Error("Push rejected");err.pushStatus=res.status;throw err}
 return true;
}
const enabled=(s,cat)=>{try{return JSON.parse(s.prefs).includes(cat)}catch{return false}};
const activeSubs=(env,user)=>db(env,"SELECT s.* FROM nous_push_subs s JOIN nous_sessions a ON a.token_hash=s.session_hash AND a.user_id=s.user_id AND a.expires_at>? WHERE s.user_id=? LIMIT 8",Date.now(),user).all();
const notice=(title,body,route,tag)=>({title,body,route,tag});
async function once(env,s,key,n){
 if(!key)return send(env,s,n);
 const inserted=await db(env,"INSERT OR IGNORE INTO nous_push_sent(endpoint,notice_key,created_at) VALUES(?,?,?) RETURNING notice_key",s.endpoint,key,Date.now()).first();
 if(!inserted)return true;
 try{if(await send(env,s,n))return true}catch{}
 await db(env,"DELETE FROM nous_push_sent WHERE endpoint=? AND notice_key=?",s.endpoint,key).run();return false;
}
export async function notifyUser(env,user,cat,n,key){
 const native=nativeNotify(env,user,cat,n,key).catch(()=>{});
 const rows=await activeSubs(env,user);
 const results=await Promise.allSettled(rows.results.filter(s=>enabled(s,cat)).map(s=>once(env,s,key,n)));
 for(const r of results)if(r.status==="rejected")console.warn("Mind & Days push failed",r.reason?.pushStatus||r.reason?.name||"Error");
 await native;
}
export async function entryPush(env,c,u,kind,p,id){
 if(!c)return;
 let cat,n;
 if(kind==="message"){cat="messages";n=notice("Nouveau message",p.type==="voice"?"Ton partenaire t’a envoyé un vocal.":p.type==="photo"?"Ton partenaire t’a envoyé une photo.":p.type==="video"?"Ton partenaire t’a envoyé une vidéo.":"Ton partenaire t’a envoyé un message.","message","message-"+id)}
 else if(kind==="connection"&&p.safeType==="gift"&&(!p.deliverAt||Date.parse(p.deliverAt)<=Date.now())){cat="surprises";n=notice("Une petite surprise","Ton partenaire a pensé à toi.","surprises","gift-"+id)}
 else if(kind==="event"){cat="planning";n=notice("Notre planning","Un événement partagé a été ajouté.","event","event-"+id)}
 else if(kind==="task"&&!p.taskId&&(p.assignee===c.partner_id||p.assignee==="together"||p.assignee==="any")){cat="tasks";n=notice("Notre quotidien","Une nouvelle tâche vous attend.","task","task-"+id)}
 else if(kind==="shopping"&&!p.itemId){cat="shopping";n=notice("Nos courses","Un article a été ajouté à la liste.","shopping","shopping")}
 else if(kind==="need"){cat="tasks";n=p.type==="relay"?notice("J’ai besoin de relais","Ton partenaire a besoin de ton aide.","need","need-"+id):p.type==="relayAction"?notice("Une réponse à ta demande","Ton partenaire a répondu à la demande de relais.","need","need-"+id):notice("Un petit coup de main","Ton partenaire a partagé un besoin.","toi","need-"+id)}
 if(cat)await notifyUser(env,c.partner_id,cat,n);
}
export async function pushLogout(req,env){const token=await sessionHash(req);if(token){await db(env,"DELETE FROM nous_push_subs WHERE session_hash=?",token).run();await nativeLogout(env,token).catch(()=>{})}}
export async function pushAPI(req,env,u,data,path){
 const json=(x,status=200)=>new Response(JSON.stringify(x),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
 const fail=(error,status=400)=>json({error},status),session=await sessionHash(req);
 if(path.startsWith("/api/push/native/"))return nativeAPI(req,env,u,data,path,session,categories);
 if(path==="/api/push/key"&&req.method==="GET")return json({publicKey:(await keys(env)).public_key});
 if(req.method!=="POST")return fail("Méthode non autorisée.",405);
 const endpoint=data.endpoint;
 if(!allowedEndpoint(endpoint))return fail("Ce service de notifications n’est pas pris en charge.");
 const row=await db(env,"SELECT * FROM nous_push_subs WHERE endpoint=? AND user_id=? AND session_hash=?",endpoint,u.id,session).first();
 if(path==="/api/push/status")return json({active:!!row,prefs:row?JSON.parse(row.prefs):categories});
 if(path==="/api/push/off"){await db(env,"DELETE FROM nous_push_subs WHERE endpoint=? AND user_id=? AND session_hash=?",endpoint,u.id,session).run();return json({ok:true})}
 if(path==="/api/push/test"){
  if(!row)return fail("Active d’abord les notifications.");
  if(Date.now()-(row.last_test||0)<30000)return fail("Attends 30 secondes avant un autre test.",429);
  await db(env,"UPDATE nous_push_subs SET last_test=? WHERE endpoint=?",Date.now(),endpoint).run();
  try{if(await send(env,row,notice("Mind & Days","Les notifications sont bien configurées ♡","home","test")))return json({ok:true})}catch(e){const status=e?.pushStatus;console.warn("Mind & Days push test failed",status||e?.name||"Error");if(status===404||status===410)return fail("Abonnement expiré. Répare les notifications puis relance le test.",410);if(status===401||status===403)return fail("Le service push refuse les clés du serveur (HTTP "+status+"). Répare les notifications puis réessaie.",502);if(status)return fail("Le service push a refusé le test (HTTP "+status+").",502);return fail("Impossible de joindre le service push ou de chiffrer le test.",502)}
  return fail("Le service de notification n’a pas accepté le test.",502)
 }
 if(path==="/api/push/subscribe"){
  const p=data.keys,valid=x=>typeof x==="string"&&/^[A-Za-z0-9_-]+$/.test(x);
  if(!p||!valid(p.p256dh)||!valid(p.auth)||p.p256dh.length!==87||p.auth.length!==22||!Array.isArray(data.prefs)||data.prefs.length>categories.length||data.prefs.some(x=>!categories.includes(x)))return fail("Abonnement invalide.");
  try{await crypto.subtle.importKey("raw",un64(p.p256dh),{name:"ECDH",namedCurve:"P-256"},false,[])}catch{return fail("Clé de notification invalide.")}
  const existing=await db(env,"SELECT auth,p256dh FROM nous_push_subs WHERE endpoint=?",endpoint).first();
  if(existing&&(existing.auth!==p.auth||existing.p256dh!==p.p256dh))return fail("Abonnement déjà utilisé.",409);
  const count=await db(env,"SELECT COUNT(*) AS n FROM nous_push_subs s JOIN nous_sessions a ON a.token_hash=s.session_hash AND a.expires_at>? WHERE s.user_id=? AND s.endpoint<>?",Date.now(),u.id,endpoint).first();
  if(count.n>=8)return fail("Limite de 8 appareils atteinte.",409);
  await db(env,"INSERT INTO nous_push_subs(endpoint,user_id,session_hash,p256dh,auth,prefs,created_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET user_id=excluded.user_id,session_hash=excluded.session_hash,prefs=excluded.prefs,created_at=excluded.created_at",endpoint,u.id,session,p.p256dh,p.auth,JSON.stringify([...new Set(data.prefs)]),Date.now()).run();
  return json({ok:true});
 }
 return fail("Page introuvable.",404);
}
const localParts=ms=>Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Paris",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(ms).map(x=>[x.type,x.value]));
const civil=ms=>{const p=localParts(ms);return {day:p.year+"-"+p.month+"-"+p.day,minute:Number(p.hour)*60+Number(p.minute)}};
const addDay=(d,n)=>new Date(Date.parse(d+"T12:00:00Z")+n*DAY).toISOString().slice(0,10);
export async function runReminders(env,ms=Date.now()){
 const {day,minute}=civil(ms),daily=minute>=540&&minute<555,tomorrow=addDay(day,1),after=addDay(day,30),since=new Date(ms-20*60000).toISOString(),until=new Date(ms).toISOString();
 // Match due entries only, with the same access scope as the app.
 const rows=await db(env,"SELECT e.id,e.kind,e.owner_id,e.couple_id,e.payload,c.a,c.b FROM nous_entries e LEFT JOIN nous_couples c ON c.id=e.couple_id WHERE (e.kind='event' AND json_extract(e.payload,'$.eventType') IS NOT 'birthday' AND json_extract(e.payload,'$.day') BETWEEN ? AND ?) OR (e.kind='connection' AND json_extract(e.payload,'$.safeType')='gift' AND json_extract(e.payload,'$.deliverAt') BETWEEN ? AND ?) OR (?=1 AND ((e.kind='event' AND json_extract(e.payload,'$.eventType')='birthday') OR (e.kind='meal' AND json_extract(e.payload,'$.type')='stock' AND json_extract(e.payload,'$.day') BETWEEN ? AND ?) OR (e.kind='task' AND json_extract(e.payload,'$.taskId') IS NULL AND json_extract(e.payload,'$.day') BETWEEN ? AND ?))) LIMIT 1000",day,tomorrow,since,until,daily?1:0,day,tomorrow,day,day).all();
 for(const e of rows.results){
  const p=JSON.parse(e.payload),recipients=e.couple_id?[e.a,e.b].filter(Boolean):[e.owner_id];let cat,n,key;
  if(e.kind==="event"&&p.eventType==="birthday"){
   if(!daily||p.importance==="silent"||!/^\d{4}-\d{2}-\d{2}$/.test(p.day||""))continue;
   const md=p.day.slice(5),occ=md==="02-29"&&new Date(Date.UTC(Number(day.slice(0,4)),2,0)).getUTCDate()===28?"02-28":md;
   if(day.slice(5)===occ&&p.wishReminder){cat="planning";n=notice("Une date qui compte","Un anniversaire est prévu aujourd’hui.","birthdays","birthday-"+e.id);key="birthday-"+e.id+"-"+day}
   else if(p.giftReminder&&[2,3,7,14,30].includes(p.giftLead)&&addDay(day,p.giftLead).slice(5)===occ){cat="planning";n=notice("Penser à un cadeau","Un anniversaire approche.","birthdays","giftreminder-"+e.id);key="giftreminder-"+e.id+"-"+day}
  }else if(e.kind==="event"){
   const delta=(p.day===tomorrow?1440:0)+(Number((p.time||"").slice(0,2))*60+Number((p.time||"").slice(3,5)))-minute;
   if(p.time&&delta>=0&&delta<=30||!p.time&&daily&&p.day===day){cat="planning";n=notice("Notre planning",p.time?"Un rendez-vous approche.":"Un événement est prévu aujourd’hui.","event","reminder-"+e.id);key="event-"+e.id+"-"+p.day}
  }else if(e.kind==="connection"){
   cat="surprises";n=notice("Une petite surprise","Une attention est prête à être découverte.","surprises","gift-"+e.id);key="gift-"+e.id;recipients.splice(0,recipients.length,...[e.a,e.b].filter(x=>x&&x!==e.owner_id))
  }else if(e.kind==="meal"&&daily){
   cat="stock";n=notice("Nos réserves",p.day===day?"Une date alimentaire arrive aujourd’hui.":"Une date alimentaire arrive demain.","stock","stock-"+e.id);key="stock-"+e.id+"-"+day
  }else if(e.kind==="task"&&daily){
   const actions=await db(env,"SELECT owner_id,payload,created_at FROM nous_entries WHERE kind='task' AND json_extract(payload,'$.taskId')=? AND (couple_id=? OR couple_id IS NULL AND owner_id=?) ORDER BY created_at DESC LIMIT 50",e.id,e.couple_id||"",e.owner_id).all();
   const done=actions.results.find(x=>JSON.parse(x.payload).action==="done");if(done&&(p.repeat==="daily"?JSON.parse(done.payload).day===day:p.repeat==="weekly"?ms-done.created_at<7*DAY:true))continue;
   const assignee=actions.results.find(x=>JSON.parse(x.payload).action==="take")?.owner_id||p.assignee||e.owner_id;
   if(!["any","together"].includes(assignee))recipients.splice(0,recipients.length,...recipients.filter(x=>x===assignee));
   cat="tasks";n=notice("Notre quotidien","Une tâche est prévue aujourd’hui.","task","task-"+e.id);key="task-"+e.id+"-"+day
  }
  if(cat)for(const user of recipients)await notifyUser(env,user,cat,n,key);
 }

 // Routines choisies par le foyer : rappel à l’heure locale, dédupliqué par jour.
 const weekday=new Date(day+"T12:00:00Z").getUTCDay(),hh=n=>String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0");
 const missions=await db(env,"SELECT e.id,e.owner_id,e.couple_id,e.payload,c.a,c.b FROM nous_entries e LEFT JOIN nous_couples c ON c.id=e.couple_id WHERE e.kind='household' AND json_extract(e.payload,'$.type')='missionroutine' AND json_extract(e.payload,'$.deleted') IS NOT 1 AND json_extract(e.payload,'$.reminder')=1 AND json_extract(e.payload,'$.hour') BETWEEN ? AND ? LIMIT 1000",hh(Math.max(0,minute-14)),hh(minute)).all();
 for(const e of missions.results){
  const p=JSON.parse(e.payload);if(!Array.isArray(p.days)||!p.days.includes(weekday))continue;
  const done=await db(env,"SELECT id FROM nous_entries WHERE kind='household' AND json_extract(payload,'$.type')='missiondone' AND json_extract(payload,'$.routine')=? AND json_extract(payload,'$.day')=? AND ((couple_id IS NULL AND owner_id=?) OR (couple_id=?)) LIMIT 1",p.key,day,e.owner_id,e.couple_id||"").first();if(done)continue;
  const recipients=e.couple_id?[e.a,e.b].filter(Boolean):[e.owner_id];
  for(const user of recipients)await notifyUser(env,user,"tasks",notice("Nos petites missions","Une routine est prête à être lancée.","home","mission-"+e.id),"mission-"+e.id+"-"+day);
 }
 if(daily){await nativeCleanup(env,ms).catch(()=>{});await db(env,"DELETE FROM nous_push_sent WHERE created_at<?",ms-45*DAY).run();await db(env,"DELETE FROM nous_push_subs WHERE NOT EXISTS (SELECT 1 FROM nous_sessions a WHERE a.token_hash=nous_push_subs.session_hash AND a.expires_at>?)",ms).run()}
}

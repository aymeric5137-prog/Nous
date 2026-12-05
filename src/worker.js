import { app } from "./app.js";

const ORIGIN = "https://nous.aftech.app";
const encoder = new TextEncoder();
const DAY = 86400000;
const kinds = new Set(["battery","emotion","journal","message","event","task","memory","project","connection","review","council","shopping","meal","comfort","need","cycle","portrait","outing","global","cyclepref","cycleday","medication","medtake","welcome","happiness","magquiz","appearance","attentionprefs","weatherprefs","familymember","shiftmodel","relay","relayreply","companion"]);
const random = () => [...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,"0")).join("");
const hex = x => [...new Uint8Array(x)].map(b=>b.toString(16).padStart(2,"0")).join("");
const hash = async x => hex(await crypto.subtle.digest("SHA-256",encoder.encode(x)));
async function passwordHash(password,salt){
 const key=await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);
 return hex(await crypto.subtle.deriveBits({name:"PBKDF2",salt:encoder.encode(salt),iterations:100000,hash:"SHA-256"},key,256));
}
function equal(a,b){if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;}
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff",...headers}});
const fail=(message,status=400)=>json({error:message},status);
const emailValid=x=>typeof x==="string"&&x.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x);
const string=(x,n)=>typeof x==="string"&&x.trim().length>0&&x.length<=n;
const cookie=(token,max)=>"nous_session="+token+"; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age="+max;
const safeEmail=x=>String(x||"").trim().toLowerCase();
const db=(env,q,...args)=>env.DB.prepare(q).bind(...args);
async function limited(env,key,limit,period){
 const now=Date.now(),bucket=await hash(key);
 const row=await db(env,"INSERT INTO nous_rate_limits(bucket,hits,expires_at) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=CASE WHEN expires_at<=? THEN 1 ELSE hits+1 END, expires_at=CASE WHEN expires_at<=? THEN excluded.expires_at ELSE expires_at END RETURNING hits",bucket,now+period,now,now).first();
 return row.hits>limit;
}
async function mail(env,to,subject,text){
 if(!env.EMAIL)throw new Error("EMAIL_BINDING_MISSING");
 await env.EMAIL.send({from:env.MAIL_FROM||"noreply@aftech.app",to,subject,text});
}
async function issueToken(env,user,purpose){
 const token=random(),ttl=purpose==="verify"?DAY:30*60000;
 await db(env,"INSERT INTO nous_auth_tokens(token_hash,user_id,purpose,expires_at) VALUES(?,?,?,?)",await hash(token),user,purpose,Date.now()+ttl).run();
 return token;
}
async function getUser(req,env){
 const t=req.headers.get("Cookie")?.match(/(?:^|; )nous_session=([a-f0-9]{64})(?:;|$)/)?.[1];
 if(!t)return null;
 return db(env,"SELECT u.id,u.email,u.name,u.nickname FROM nous_sessions s JOIN nous_users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>? AND u.verified=1",await hash(t),Date.now()).first();
}
async function couple(env,id){
 return db(env,"SELECT c.id, u.id AS partner_id,u.name AS partner_name,u.nickname AS partner_nickname FROM nous_couples c JOIN nous_users u ON u.id=CASE WHEN c.a=? THEN c.b ELSE c.a END WHERE c.a=? OR c.b=?",id,id,id).first();
}
async function api(req,env,path){
 if(!env.DB)return fail("Base de données non configurée.",503);
 const method=req.method,ip=req.headers.get("CF-Connecting-IP")||"unknown",now=Date.now();
 if(!["GET","POST","DELETE"].includes(method))return fail("Méthode non autorisée.",405);
 if(method!=="GET"&&req.headers.get("Origin")!==ORIGIN)return fail("Origine non autorisée.",403);
 if(await limited(env,"api:"+ip,300,60000))return fail("Trop de demandes.",429);
 let data={};
 if(method==="POST"&&path!=="/api/photos"){
  const bodyLimit=path==="/api/entries"?500000:50000;
  if(Number(req.headers.get("Content-Length")||0)>bodyLimit)return fail("Demande trop volumineuse.",413);
  const raw=await req.text();if(raw.length>bodyLimit)return fail("Demande trop volumineuse.",413);
  try{data=JSON.parse(raw||"{}");if(!data||typeof data!=="object"||Array.isArray(data))return fail("Données invalides.");}catch{return fail("Données invalides.");}
 }
 if(method==="POST"&&path==="/api/register"){
  const email=safeEmail(data.email);
  if(!emailValid(email)||!string(data.name,60)||typeof data.password!=="string"||data.password.length<12||data.password.length>128)return fail("Nom, adresse email et mot de passe de 12 caractères minimum requis.");
  if(await limited(env,"register:"+ip,5,3600000)||await limited(env,"mail:"+email,3,3600000))return fail("Réessaie plus tard.",429);
  if(!await db(env,"SELECT id FROM nous_users WHERE email=?",email).first()){
   const id=crypto.randomUUID(),salt=random();
   await db(env,"INSERT INTO nous_users(id,email,name,salt,password_hash,created_at) VALUES(?,?,?,?,?,?)",id,email,data.name.trim(),salt,await passwordHash(data.password,salt),now).run();
   const token=await issueToken(env,id,"verify");
   await mail(env,email,"Bienvenue dans NOUS","Vérifie ton adresse : "+ORIGIN+"/#verify="+token);
  }
  return json({ok:true,message:"Si ton inscription est disponible, un lien de vérification est envoyé."});
 }
 if(method==="POST"&&["/api/resend","/api/forgot"].includes(path)){
  const email=safeEmail(data.email);if(!emailValid(email))return fail("Email invalide.");
  if(await limited(env,"mail:"+email,3,3600000)||await limited(env,"recovery:"+ip,8,3600000))return fail("Réessaie plus tard.",429);
  const user=await db(env,"SELECT id,verified FROM nous_users WHERE email=?",email).first();
  const purpose=path==="/api/resend"?"verify":"reset";
  if(user&&((purpose==="verify"&&!user.verified)||(purpose==="reset"&&user.verified))){
   const token=await issueToken(env,user.id,purpose);
   await mail(env,email,purpose==="verify"?"Vérification NOUS":"Réinitialisation NOUS",ORIGIN+"/#"+purpose+"="+token);
  }
  return json({ok:true,message:"Si le compte est éligible, un email a été envoyé."});
 }
 if(method==="POST"&&["/api/verify","/api/reset"].includes(path)){
  const purpose=path.slice(5);
  if(typeof data.token!=="string"||!/^[a-f0-9]{64}$/.test(data.token))return fail("Lien invalide.");
  if(purpose==="reset"&&(typeof data.password!=="string"||data.password.length<12||data.password.length>128))return fail("12 caractères minimum.");
  const th=await hash(data.token);
  const token=await db(env,"SELECT user_id FROM nous_auth_tokens WHERE token_hash=? AND purpose=? AND expires_at>?",th,purpose,now).first();
  if(!token)return fail("Lien expiré ou invalide.");
  const consume=await db(env,"DELETE FROM nous_auth_tokens WHERE token_hash=? AND expires_at>? RETURNING user_id",th,now).first();
  if(!consume)return fail("Lien déjà utilisé.");
  if(purpose==="verify")await db(env,"UPDATE nous_users SET verified=1 WHERE id=?",token.user_id).run();
  else{
   const salt=random(),ph=await passwordHash(data.password,salt);
   await env.DB.batch([db(env,"UPDATE nous_users SET salt=?,password_hash=? WHERE id=?",salt,ph,token.user_id),db(env,"DELETE FROM nous_sessions WHERE user_id=?",token.user_id),db(env,"DELETE FROM nous_auth_tokens WHERE user_id=? AND purpose='reset'",token.user_id)]);
  }
  return json({ok:true});
 }
 if(method==="POST"&&path==="/api/login"){
  const email=safeEmail(data.email);
  if(!emailValid(email)||typeof data.password!=="string"||data.password.length>128)return fail("Identifiants invalides.",401);
  if(await limited(env,"login:"+email,10,900000)||await limited(env,"login-ip:"+ip,30,900000))return fail("Trop de tentatives.",429);
  const u=await db(env,"SELECT id,salt,password_hash,verified FROM nous_users WHERE email=?",email).first();
  const test=await passwordHash(data.password,u?.salt||"0".repeat(64));
  if(!u||!equal(test,u.password_hash))return fail("Identifiants invalides.",401);
  if(!u.verified)return fail("Vérifie ton adresse email avant de te connecter.",403);
  const token=random();
  await db(env,"INSERT INTO nous_sessions(token_hash,user_id,expires_at) VALUES(?,?,?)",await hash(token),u.id,now+30*DAY).run();
  return json({ok:true},200,{"Set-Cookie":cookie(token,30*86400)});
 }
 const u=await getUser(req,env);if(!u)return fail("Connexion requise.",401);
 const c=await couple(env,u.id);
 if(method==="GET"&&path==="/api/me")return json({user:u,couple:c});
 if(method==="POST"&&path==="/api/logout"){
  const t=req.headers.get("Cookie").match(/nous_session=([a-f0-9]{64})/)[1];
  await db(env,"DELETE FROM nous_sessions WHERE token_hash=?",await hash(t)).run();
  return json({ok:true},200,{"Set-Cookie":cookie("",0)});
 }
 if(method==="POST"&&path==="/api/profile"){
  if(!string(data.name,60)||typeof data.nickname!=="string"||data.nickname.length>60)return fail("Profil invalide.");
  await db(env,"UPDATE nous_users SET name=?,nickname=? WHERE id=?",data.name.trim(),data.nickname.trim(),u.id).run();
  return json({ok:true});
 }
 if(method==="POST"&&path==="/api/invite"){
  if(c)return fail("Tu es déjà associé à un partenaire.",409);
  const email=safeEmail(data.email);
  if(!emailValid(email)||email===u.email)return fail("Adresse du partenaire invalide.");
  if(await limited(env,"invite:"+u.id,5,DAY))return fail("Limite d’invitations atteinte.",429);
  const token=random();
  await db(env,"INSERT INTO nous_invitations(token_hash,sender,target_email,expires_at) VALUES(?,?,?,?)",await hash(token),u.id,email,now+7*DAY).run();
  await mail(env,email,"Une invitation à NOUS",u.name+" t’invite à partager un espace privé NOUS. Crée un compte avec cette adresse, connecte-toi puis ouvre "+ORIGIN+"/#invite="+token);
  return json({ok:true});
 }
 if(method==="POST"&&path==="/api/accept"){
  if(c)return fail("Tu es déjà associé à un partenaire.",409);
  if(typeof data.token!=="string"||!/^[a-f0-9]{64}$/.test(data.token))return fail("Invitation invalide.");
  const th=await hash(data.token);
  const inv=await db(env,"SELECT sender FROM nous_invitations WHERE token_hash=? AND target_email=? AND expires_at>?",th,u.email,now).first();
  if(!inv||inv.sender===u.id)return fail("Invitation invalide ou expirée.");
  try{await env.DB.batch([db(env,"INSERT INTO nous_couples(id,a,b,created_at) VALUES(?,?,?,?)",crypto.randomUUID(),inv.sender,u.id,now),db(env,"DELETE FROM nous_invitations WHERE sender IN (?,?) OR target_email=?",inv.sender,u.id,u.email)]);}
  catch{return fail("Un compte est déjà associé.",409);}
  return json({ok:true});
 }
 if(method==="POST"&&path==="/api/unlink"){
  if(!c)return json({ok:true});
  // Les entrées de l'ancien couple restent rattachées à son identifiant historique.
  // Désassociation à implémenter avec politique d'export et d'effacement avant mise en production.
  return fail("La désassociation n’est pas encore disponible.",501);
 }
 if(method==="GET"&&path==="/api/companion-partner"){
 if(!c)return json({companion:null});let row=await db(env,"SELECT payload FROM nous_entries WHERE kind='companion' AND owner_id=? AND couple_id IS NULL ORDER BY created_at DESC LIMIT 1",c.partner_id).first();let p=row?JSON.parse(row.payload):null;
 if(!p||p.share!==true||p.couple!==c.id)return json({companion:null});return json({companion:{name:p.name,shape:p.shape,color:p.color,eyes:p.eyes,accessories:p.accessories}});
 }
 if(method==="GET"&&path==="/api/attention"){
 if(!c)return json({suggestion:null});
 const get=async k=>{let row=await db(env,"SELECT payload FROM nous_entries WHERE owner_id=? AND couple_id IS NULL AND kind=? ORDER BY created_at DESC LIMIT 1",c.partner_id,k).first();return row?JSON.parse(row.payload):null};
 const prefs=await get("attentionprefs");if(!prefs||prefs.couple!==c.id||!prefs.enabled)return json({suggestion:null});
 const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Paris",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(now));
 const rows=await db(env,"SELECT payload FROM nous_entries WHERE owner_id=? AND couple_id IS NULL AND kind='cycleday' ORDER BY created_at DESC LIMIT 200",c.partner_id).all();
 const days=new Map();for(let r of rows.results){let p=JSON.parse(r.payload);if(!days.has(p.day))days.set(p.day,p)}
 let day=days.get(today),previous=new Date(today+"T12:00:00Z");previous.setUTCDate(previous.getUTCDate()-1);
 let reason=day?.period?(!days.get(previous.toISOString().slice(0,10))?.period?"Début des règles renseigné":"Règles renseignées"):day?.symptoms?.includes("Migraine")?"Migraine renseignée":null;
 let type=day?.period?"period":reason?"symptom":null;
 if(!reason){let p=await get("cyclepref");if(p&&!p.irregular&&Number.isInteger(p.length)&&p.length>=15&&p.length<=60&&p.start){let starts=[p.start,...[...days].filter(([d,x])=>x.period&&!days.get(new Date(Date.parse(d+"T12:00:00Z")-DAY).toISOString().slice(0,10))?.period).map(([d])=>d)].filter(d=>d<=today).sort();let last=starts.at(-1),delta=Math.round((Date.parse(today)-Date.parse(last))/DAY);if(delta>=0&&delta<=p.length&&p.length-delta<=3){reason="Prochaines règles estimées";type="estimate"}else if(delta>=0&&delta<=p.length&&Math.abs(delta-(p.length-14))<=1){reason="Ovulation estimée (incertaine)";type="estimate"}}}
 if(!reason)return json({suggestion:null});if(type==="period"&&!prefs.period||type==="symptom"&&!prefs.symptom||type==="estimate"&&!prefs.estimate){if(!prefs.discreet)return json({suggestion:null});reason=null}
 let comfort=prefs.comfort===true?await get("happiness"):null;
 let choices=Array.isArray(comfort?.comforts)?comfort.comforts.filter(x=>typeof x==="string").slice(0,60):[];
 return json({suggestion:{reason,text:choices.length?"Et si tu lui proposais : "+choices[Math.floor(now/DAY)%choices.length]+" ?":"Propose un petit coup de main ou un moment de calme, selon ses envies."}});
 }
 if(method==="GET"&&path==="/api/weather"){
 const q=new URL(req.url).searchParams.get("city")||"";if(!string(q,100))return fail("Indique une commune.");
 try{const geo=await fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(q)+"&count=5&language=fr&format=json&countryCode=FR");if(!geo.ok)return fail("Météo indisponible.",503);let places=(await geo.json()).results||[];if(!places.length)return fail("Commune introuvable.",404);
 let p=places[0];const r=await fetch("https://api.open-meteo.com/v1/forecast?latitude="+p.latitude+"&longitude="+p.longitude+"&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max&timezone=Europe%2FParis&forecast_days=7");if(!r.ok)return fail("Météo indisponible.",503);let d=(await r.json()).daily;return json({place:p.name+", "+(p.admin1||"France"),days:d.time.map((day,i)=>({day,min:d.temperature_2m_min[i],max:d.temperature_2m_max[i],rain:d.precipitation_probability_max[i],wind:d.wind_speed_10m_max[i],code:d.weather_code[i]}))})}catch{return fail("Météo indisponible.",503)}
 }
 if(method==="GET"&&path==="/api/entries"){
  const k=new URL(req.url).searchParams.get("kind");
  if(!kinds.has(k))return fail("Module invalide.");
  const rows=await db(env,"SELECT id,owner_id,couple_id,kind,payload,created_at,updated_at FROM nous_entries WHERE kind=? AND (owner_id=? AND couple_id IS NULL OR couple_id=?) ORDER BY created_at DESC LIMIT 200",k,u.id,c?.id||"").all();
  return json({entries:rows.results.map(r=>({...r,payload:JSON.parse(r.payload)}))});
 }
 if(method==="POST"&&path==="/api/entries"){
  if(!kinds.has(data.kind)||!data.payload||typeof data.payload!=="object"||Array.isArray(data.payload)||JSON.stringify(data.payload).length>(data.kind==="journal"?120000:12000))return fail("Données invalides.");
  const shared=data.shared===true;
 if(data.kind==="companion"){let p=data.payload;if(typeof p.name!=="string"||p.name.length>30||!["blob","round","pear","ears"].includes(p.shape)||!/^#[0-9a-f]{6}$/i.test(p.color)||!["happy","round","sleepy"].includes(p.eyes)||!Array.isArray(p.accessories)||p.accessories.length>3||p.accessories.some(x=>typeof x!=="string"||x.length>24)||typeof p.share!=="boolean")return fail("Compagnon invalide.");p.couple=p.share&&c?c.id:null;}
 
  if(["cyclepref","cycleday","medication","medtake","welcome","happiness","magquiz","appearance","attentionprefs","weatherprefs","shiftmodel","companion"].includes(data.kind)&&shared)return fail("Ces données sont personnelles.");
  if(data.kind==="medtake"&&(!Number.isFinite(Date.parse(data.payload.takenAt))||Date.parse(data.payload.takenAt)>Date.now()+60000||typeof data.payload.name!=="string"||!data.payload.name.trim()||typeof data.payload.dose!=="string"||!data.payload.dose.trim()))return fail("Prise invalide.");
  if(shared&&!c)return fail("Associe ton partenaire d’abord.");
  if(data.kind==="message"&&!shared)return fail("La messagerie nécessite un partenaire.");
  if(data.kind==="global"&&(!Number.isInteger(data.payload.level)||data.payload.level<0||data.payload.level>4))return fail("Niveau invalide.");
  if(data.kind==="battery"&&(!Array.isArray(data.payload.levels)||data.payload.levels.length!==4||data.payload.levels.some(x=>!Number.isInteger(x)||x<0||x>100)))return fail("Niveaux invalides.");
  const id=crypto.randomUUID();
  await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,?,?,?,?,?)",id,u.id,shared?c.id:null,data.kind,JSON.stringify(data.payload),now,now).run();
  return json({id},201);
 }
 if(method==="POST"&&path.startsWith("/api/event-update/")){
 const id=path.split("/").pop();let row=await db(env,"SELECT id,owner_id,couple_id FROM nous_entries WHERE id=? AND kind='event'",id).first();if(!row||row.owner_id!==u.id&&(!c||row.couple_id!==c.id))return fail("Événement inaccessible.",403);
 let p=data.payload;if(!p||!string(p.title,120)||!string(p.day,10)||JSON.stringify(p).length>12000)return fail("Événement invalide.");
 await db(env,"UPDATE nous_entries SET payload=?,updated_at=? WHERE id=?",JSON.stringify(p),now,id).run();return json({ok:true});
 }
 if(method==="DELETE"&&path.startsWith("/api/entries/")){
  await db(env,"DELETE FROM nous_entries WHERE id=? AND owner_id=?",path.slice(13),u.id).run();
  return json({ok:true});
 }
 if(path==="/api/photos"&&method==="GET"){
  if(!c)return json({photos:[]});
  const rows=await db(env,"SELECT id,owner_id,mime,size,created_at FROM nous_photos WHERE couple_id=? ORDER BY created_at DESC LIMIT 200",c.id).all();
  return json({photos:rows.results});
 }
 if(path==="/api/photos"&&method==="POST"){
  if(!c)return fail("Associe ton partenaire d’abord.");
  if(!env.PHOTOS)return fail("Stockage indisponible.",503);
  if(await limited(env,"photos:"+u.id,30,DAY))return fail("Limite quotidienne atteinte.",429);
  const mime=req.headers.get("Content-Type")||"";
  if(!["image/jpeg","image/png","image/webp"].includes(mime))return fail("Formats JPEG, PNG ou WebP uniquement.");
  const size=Number(req.headers.get("Content-Length")||0);
  if(!size||size>5*1024*1024)return fail("Photo de 5 Mo maximum.",413);
  const bytes=await req.arrayBuffer();
  if(bytes.byteLength>5*1024*1024||bytes.byteLength<12)return fail("Photo invalide.");
  const b=new Uint8Array(bytes);
  const valid=mime==="image/jpeg"?b[0]===255&&b[1]===216&&b[2]===255:mime==="image/png"?[137,80,78,71,13,10,26,10].every((v,i)=>b[i]===v):String.fromCharCode(...b.slice(0,4))==="RIFF"&&String.fromCharCode(...b.slice(8,12))==="WEBP";
  if(!valid)return fail("Format de photo invalide.");
  const id=crypto.randomUUID(),key=c.id+"/"+id;
  await env.PHOTOS.put(key,bytes,{httpMetadata:{contentType:mime}});
  try{await db(env,"INSERT INTO nous_photos(id,owner_id,couple_id,object_key,mime,size,created_at) VALUES(?,?,?,?,?,?,?)",id,u.id,c.id,key,mime,bytes.byteLength,now).run();}
  catch(e){await env.PHOTOS.delete(key);throw e;}
  return json({id},201);
 }
 if(path.startsWith("/api/photos/")&&["GET","DELETE"].includes(method)){
  if(!c||!env.PHOTOS)return fail("Photo introuvable.",404);
  const p=await db(env,"SELECT * FROM nous_photos WHERE id=? AND couple_id=?",path.slice(12),c.id).first();
  if(!p)return fail("Photo introuvable.",404);
  if(method==="DELETE"){
   if(p.owner_id!==u.id)return fail("Accès refusé.",403);
   await env.PHOTOS.delete(p.object_key);await db(env,"DELETE FROM nous_photos WHERE id=?",p.id).run();return json({ok:true});
  }
  const obj=await env.PHOTOS.get(p.object_key);if(!obj)return fail("Photo introuvable.",404);
  return new Response(obj.body,{headers:{"Content-Type":p.mime,"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'"}});
 }
 return fail("Page introuvable.",404);
}
function pngIcon(n){
 const bytes=new Uint8Array(n*(1+n*3));let k=0;
 for(let y=0;y<n;y++){bytes[k++]=0;for(let x=0;x<n;x++){let a=(x+.5)/n*3-1.5,b=1.35-(y+.5)/n*3;let heart=(a*a+b*b-1)**3-a*a*b*b*b<=0;bytes[k++]=heart?250:135;bytes[k++]=heart?243:75;bytes[k++]=heart?238:89}}
 const u32=v=>[(v>>>24)&255,(v>>>16)&255,(v>>>8)&255,v&255];
 const chunk=(name,data)=>{let t=Array.from(name,c=>c.charCodeAt(0)),crc=0xffffffff;for(const b of [...t,...data]){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}return [...u32(data.length),...t,...data,...u32((crc^0xffffffff)>>>0)]};
 let z=[0x78,0x01],a=1,b=0;for(let i=0;i<bytes.length;i+=65535){let part=bytes.subarray(i,i+65535),l=part.length;z.push(i+l===bytes.length?1:0,l&255,l>>>8,(~l)&255,((~l)>>>8)&255);for(const v of part){z.push(v);a=(a+v)%65521;b=(b+a)%65521}}z.push(...u32((b<<16)|a));
 return new Uint8Array([137,80,78,71,13,10,26,10,...chunk("IHDR",[...u32(n),...u32(n),8,2,0,0,0]),...chunk("IDAT",z),...chunk("IEND",[])]);
}
export default {async fetch(req,env){
 const path=new URL(req.url).pathname;
 try{
  if(path.startsWith("/api/"))return await api(req,env,path);
  if(path==="/manifest.webmanifest")return new Response(JSON.stringify({id:"/",name:"NOUS — Notre vie, notre équilibre, nos projets",short_name:"NOUS",lang:"fr",start_url:"/",scope:"/",display:"standalone",background_color:"#faf3ee",theme_color:"#874b59",icons:[{src:"/icon-192.png",sizes:"192x192",type:"image/png",purpose:"any"},{src:"/icon-512.png",sizes:"512x512",type:"image/png",purpose:"any maskable"}]}),{headers:{"Content-Type":"application/manifest+json","Cache-Control":"no-cache"}});
  if(path==="/icon-192.png"||path==="/icon-512.png")return new Response(pngIcon(path.includes("192")?192:512),{headers:{"Content-Type":"image/png","Cache-Control":"public, max-age=86400"}});
  if(path==="/icon.svg")return new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" rx="40" fill="#874b59"/><path d="M96 143 44 91C10 55 58 17 96 60c38-43 86-5 52 31Z" fill="#faf3ee"/></svg>',{headers:{"Content-Type":"image/svg+xml"}});
  if(path==="/sw.js")return new Response("self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',()=>{});",{headers:{"Content-Type":"text/javascript","Cache-Control":"no-cache"}});
  if(path!=="/")return new Response("Introuvable",{status:404});
  return new Response(app,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"}});
 }catch(e){console.error("NOUS request failed",e?.name||"Error");return fail("Service momentanément indisponible.",503);}
}};
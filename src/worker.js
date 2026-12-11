import { app } from "./app.js";
import { fruitAymericAPI } from "./fruit-aymeric-api.js";
import { fruitAymericClient } from "./fruit-aymeric-client.js";
import {pushAPI,pushLogout,entryPush,runReminders} from "./push.js";

const ORIGIN = "https://mind-days.aftech.app";
const LEGACY_ORIGIN = "https://nous.aftech.app";
const encoder = new TextEncoder();
const DAY = 86400000;

function brainClassify(note){
 const items=[],tasks=[],uncertain=[];
 const norm=x=>x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/œ/g,"oe");
 const clean=x=>x.trim().replace(/^[\s,.:;!?]+|[\s,.:;!?]+$/g,"");
 const action=/(?:prendre|appeler|changer|vérifier|verifier|préparer|preparer|penser|faire|ranger|organiser|réserver|reserver|acheter|racheter|commander|trouver|envoyer|demander|payer|aller|chercher|sortir|inscrire|nettoyer|laver|récupérer|recuperer|noter|prévoir|prevoir)\b/i;
 const buy=/^(?:(?:il faut|je dois|on doit|penser à|ne pas oublier de)\s+)?(?:racheter|acheter|reprendre|courses\s*[:：]|il manque|on n'a plus de|on n’a plus de|plus de)\s*/i;
 const other=/^(?:(?:il faut|je dois|on doit|penser à|ne pas oublier de)\s+)?/i;
 const product=/^(?:lait|œufs?|oeufs?|dentifrice|pain|beurre|farine|sucre|sel|poivre|huile|pâtes|pates|riz|yaourts?|fromage|jambon|poulet|viande|poisson|pommes?|bananes?|oranges?|tomates?|carottes?|salade|café|cafe|thé|the|lessive|savon|shampoing|papier toilette|papier wc|liquide vaisselle|éponges?|eponges?|couches|lingettes|eau|jus|chocolat|biscuits?|compotes?|céréales|cereales|crème|creme|confiture|moutarde|vinaigre|brosses? à dents|sacs? poubelle|gel douche|croquettes|litière|litiere)\b/i;
 const parts=note.split(/[\n;.!?]+|,\s*(?=(?:(?:il faut|penser à|ne pas oublier de)\s+)?(?:prendre|appeler|changer|vérifier|verifier|préparer|faire|ranger|organiser|réserver|acheter|racheter|commander|trouver|envoyer|demander|payer|aller|chercher|sortir|inscrire|nettoyer|laver|récupérer|noter|prévoir)\b)|\s+et\s+(?=(?:(?:il faut|penser à)\s+)?(?:prendre|appeler|changer|vérifier|verifier|préparer|faire|ranger|organiser|réserver|acheter|racheter|commander|trouver|envoyer|demander|payer|aller|chercher|sortir|inscrire|nettoyer|laver|récupérer|noter|prévoir)\b)/i);
 for(let part of parts.map(clean).filter(Boolean)){
  if(buy.test(part)&&!/\b(?:ne pas|pas besoin|inutile|peut-être|peut etre|si|sauf|déjà|deja)\b/i.test(part)){
   const raw=part.replace(buy,""),names=raw.split(/,\s*|\s+et\s+/i).map(x=>clean(x).replace(/^(?:(?:du|de la|des|un|une|le|la|les)\s+|de l['’])/i,"").trim()).filter(Boolean);
   if(names.length&&names.every(x=>x.length<=100&&product.test(x)&&!action.test(x)&&!/\b(?:pour|chez|avant|après|apres|mais|cadeau)\b/i.test(x))){
    for(const name of names){if(!items.some(x=>norm(x)===norm(name)))items.push(name)}continue;
   }
  }
  const task=part.replace(other,"").trim();
  if((action.test(task)||brainDestination(task).route==="council")&&task.length<=160&&!/\b(?:ne pas|pas besoin|inutile|peut-être|peut etre|si|sauf|déjà|deja)\b/i.test(task)){if(!tasks.includes(task))tasks.push(task)}
  else uncertain.push(part);
 }
 return {items:items.slice(0,20),tasks:tasks.slice(0,20),uncertain:uncertain.slice(0,20)};
}

function brainDestination(text){
 const n=text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/œ/g,"oe");
 if(/\b(rendez[ -]?vous|rdv|consultation)\b/.test(n)||/\b(appeler|contacter|reserver)\b.*\b(dentiste|medecin|pediatre|ophtalmo|veterinaire|orthodontiste|sage.femme)\b/.test(n))return {route:"event"};
 if(/\b(conseil de famille|discuter|parler de|projet|idee|on pourrait|rever de|envisager)\b/.test(n)||/\b(organiser|prevoir|preparer)\b.*\b(vacances|voyage|sortie|anniversaire|travaux|fete)\b/.test(n)){
  const category=/vacances|voyage/.test(n)?"Voyages":/sortie|cinema|restaurant/.test(n)?"Sorties":/travaux|maison|cuisine|jardin/.test(n)?"Maison":/enfant|famille|anniversaire/.test(n)?"Famille":/reve/.test(n)?"Rêves":/projet/.test(n)?"Projets":"Autres";
  return {route:"council",category};
 }
 return {route:"task"};
}

function occasionPayload(p,shared){
 const text=(x,max,required=false)=>typeof x==="string"&&x.length<=max&&(!required||!!x.trim());
 const key=x=>typeof x==="string"&&/^[a-zA-Z0-9_-]{1,100}$/.test(x);
 const money=x=>x===null||(Number.isInteger(x)&&x>=0&&x<=100000000);
 const date=x=>x===""||(typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+"T00:00:00Z"))&&new Date(x+"T00:00:00Z").toISOString().slice(0,10)===x);
 const link=x=>{if(x==="")return true;try{return typeof x==="string"&&x.length<=1500&&["https:","http:"].includes(new URL(x).protocol)}catch{return false}};
 if(!p||!key(p.key))return null;
 if(p.type==="occasion"){
  if(!text(p.name,100,true)||!date(p.day)||!["🎄","🎆","🎂","🏖️","🎉","💍","🎁","🍽️","✨"].includes(p.icon)||!money(p.budget)||!text(p.notes,3000)||!Array.isArray(p.sections)||p.sections.some(x=>!["shopping","gifts","menu","guests","decor","tasks"].includes(x))||typeof p.archived!=="boolean"||!(p.eventId===""||key(p.eventId)))return null;
  return {type:p.type,key:p.key,name:p.name.trim(),day:p.day,icon:p.icon,budget:p.budget,notes:p.notes,sections:[...new Set(p.sections)],archived:p.archived,eventId:p.eventId};
 }
 if(p.type!=="item"||!key(p.parent)||!["shopping","gifts","menu","guests","decor","tasks"].includes(p.section)||!text(p.text,200,true)||!text(p.recipient,100)||!text(p.quantity,80)||!money(p.planned)||!money(p.spent)||!link(p.url)||!text(p.notes,1000)||typeof p.deleted!=="boolean"||typeof p.secret!=="boolean"||p.secret&&(shared||p.section!=="gifts")||!Number.isInteger(p.stage)||p.stage<0||p.stage>(p.section==="gifts"?4:1))return null;
 return {type:p.type,key:p.key,parent:p.parent,section:p.section,text:p.text.trim(),recipient:p.recipient,quantity:p.quantity,planned:p.planned,spent:p.spent,url:p.url,notes:p.notes,deleted:p.deleted,secret:p.secret,stage:p.stage};
}
const kinds = new Set(["battery","emotion","journal","message","event","task","memory","project","connection","review","council","shopping","meal","comfort","need","cycle","portrait","outing","global","cyclepref","cycleday","medication","medtake","medschedule","welcome","happiness","magquiz","avatarpref","sport","wellness","media","mascot","adventure","housebudget","chatreaction","chatread","shoppingrule","intimatemessage","appmode","fruitprofile","fruitmood","fruitpact","fruitpandora","fruitcatalog","household","horoscopepref","lifepref","occasion"]);

const fruitTopics=["seduction","tenderness","words","intimacy","novelty","games","surprise","space"];
const fruitCatalogKeys=["face","side","kd-03","kd-04","kd-05","kd-06","kd-07","kd-08","supported","kd-10","sitting","standing","kd-13","comfort","kd-15","kd-16"];
async function fruitPrivate(env,owner,kind,scope){
 const id=await hash("fruit:"+kind+":"+owner+":"+scope);
 const row=await db(env,"SELECT payload FROM nous_entries WHERE id=? AND owner_id=? AND couple_id IS NULL AND kind=?",id,owner,kind).first();
 return row?JSON.parse(row.payload):null;
}
async function fruitPactOpen(env,u,c){
 if(!c)return false;
 const a=await fruitPrivate(env,u.id,"fruitpact",c.id),b=await fruitPrivate(env,c.partner_id,"fruitpact",c.id);
 return a?.accepted===true&&b?.accepted===true;
}

const shoppingNorm=x=>String(x).trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/œ/g,"oe");
async function materializeShoppingRules(env,u,c,now){
 const rules=await db(env,"SELECT id,owner_id,couple_id,payload FROM nous_entries WHERE kind='shoppingrule' AND (owner_id=? AND couple_id IS NULL OR couple_id=?)",u.id,c?.id||"").all();
 for(const rule of rules.results){const p=JSON.parse(rule.payload);if(!Number.isFinite(p.nextAt)||p.nextAt>now||![4,7,14,30].includes(p.days))continue;
 const products=await db(env,"SELECT payload FROM nous_entries WHERE kind='shopping' AND ((?=0 AND owner_id=? AND couple_id IS NULL) OR (?=1 AND couple_id=?))",rule.couple_id?1:0,rule.owner_id,rule.couple_id?1:0,rule.couple_id||"").all();
 const duplicate=products.results.some(e=>{let q=JSON.parse(e.payload);return !q.itemId&&q.text&&shoppingNorm(q.text)===shoppingNorm(p.text)});
 const id=await hash("shopping-occurrence:"+rule.id+":"+p.nextAt);
 const next=p.nextAt+Math.max(1,Math.floor((now-p.nextAt)/(p.days*DAY))+1)*p.days*DAY;
 const statements=[];
 if(!duplicate)statements.push(db(env,"INSERT OR IGNORE INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) SELECT ?,?,?,?, ?,?,? WHERE EXISTS(SELECT 1 FROM nous_entries WHERE id=? AND kind='shoppingrule' AND payload=?)",id,rule.owner_id,rule.couple_id,"shopping",JSON.stringify({text:p.text,quantity:p.quantity,unit:"unité",checked:false}),now,now,rule.id,rule.payload));
 statements.push(db(env,"UPDATE nous_entries SET payload=?,updated_at=? WHERE id=? AND payload=?",JSON.stringify({...p,nextAt:next}),now,rule.id,rule.payload));
 await env.DB.batch(statements);
 }
}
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

async function planningWeather(req,path){
 const q=new URL(req.url).searchParams;
 const get=async(url,ttl)=>{let r=await fetch(url,{cf:{cacheTtl:ttl,cacheEverything:true},signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error("weather upstream");return r.json()};
 const valid=p=>Number.isFinite(p.latitude)&&Number.isFinite(p.longitude)&&Math.abs(p.latitude)<=90&&Math.abs(p.longitude)<=180;
 if(path==="/api/weather/search"){
  const name=(q.get("name")||"").trim();if(name.length<2||name.length>100)return fail("Indique une commune valide.");
  let options=[],worked=false;
  try{const data=await get("https://geocoding-api.open-meteo.com/v1/search?"+new URLSearchParams({name,count:"10",language:"fr",format:"json"}),86400);options=(data.results||[]).filter(valid).map(p=>({name:p.name,admin2:p.admin2,admin1:p.admin1,country:p.country,latitude:p.latitude,longitude:p.longitude}));worked=true}catch{}
  if(!options.length||/^\d{5}$/.test(name)){try{const data=await get("https://geo.api.gouv.fr/communes?"+new URLSearchParams({...(/^\d{5}$/.test(name)?{codePostal:name}:{nom:name}),fields:"nom,centre,departement,region",boost:"population",limit:"10"}),86400);const fr=data.filter(p=>Array.isArray(p.centre?.coordinates)).map(p=>({name:p.nom,admin2:p.departement?.nom,admin1:p.region?.nom,country:"France",longitude:p.centre.coordinates[0],latitude:p.centre.coordinates[1]})).filter(valid);options=[...fr,...options].filter((p,i,a)=>a.findIndex(x=>x.name===p.name&&Math.abs(x.latitude-p.latitude)<0.02&&Math.abs(x.longitude-p.longitude)<0.02)===i).slice(0,10);worked=true}catch{}}
  return worked?json({results:options}):fail("Recherche de ville temporairement indisponible.",503);
 }
 const lat=q.get("latitude"),lon=q.get("longitude"),latitude=Number(lat),longitude=Number(lon);
 if(lat===null||lon===null||!lat.trim()||!lon.trim()||!valid({latitude,longitude}))return fail("Coordonnées invalides.");
 try{const data=await get("https://api.open-meteo.com/v1/forecast?"+new URLSearchParams({latitude:String(latitude),longitude:String(longitude),daily:"weather_code,temperature_2m_min,temperature_2m_max,precipitation_probability_max,wind_speed_10m_max",timezone:"auto",forecast_days:"14"}),1800);if(!Array.isArray(data.daily?.time)||!["weather_code","temperature_2m_min","temperature_2m_max","precipitation_probability_max","wind_speed_10m_max"].every(k=>Array.isArray(data.daily[k])&&data.daily[k].length===data.daily.time.length))throw Error("invalid forecast");return json({daily:data.daily})}catch{return fail("Prévisions météo temporairement indisponibles.",503)}
}
async function schoolCalendar(req){
 const q=new URL(req.url).searchParams,zone=q.get("zone"),from=q.get("from"),to=q.get("to"),academy={A:"Bordeaux",B:"Reims",C:"Paris"}[zone];
 const dateOk=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
 if(!academy||!dateOk(from)||!dateOk(to)||to<from||Date.parse(to)-Date.parse(from)>31*86400000)return fail("Période ou zone invalide.");
 const years=[...new Set([Number(from.slice(0,4)),Number(to.slice(0,4))])],schoolYears=[...new Set(years.flatMap(y=>[(y-1)+"-"+y,y+"-"+(y+1),(y+1)+"-"+(y+2)]))];
 const query=new URLSearchParams({where:'location = "'+academy+'" AND ('+schoolYears.map(y=>'annee_scolaire = "'+y+'"').join(" OR ")+')',limit:"100"});
 const remote="https://data.education.gouv.fr/api/explore/v2.1/catalog/datasets/fr-en-calendrier-scolaire/records?"+query;
 const get=async url=>{let r=await fetch(url,{cf:{cacheTtl:21600,cacheEverything:true},signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error("calendar unavailable");return r.json()};
 const [data,...feries]=await Promise.all([get(remote),...years.map(y=>get("https://calendrier.api.gouv.fr/jours-feries/metropole/"+y+".json"))]);
 if(!Array.isArray(data.results))throw Error("calendar invalid");
 const fmt=new Intl.DateTimeFormat("fr-FR",{timeZone:"Europe/Paris",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",hourCycle:"h23"});
 const dateParts=value=>{let d=new Date(value);if(!Number.isFinite(+d))return null;let p=Object.fromEntries(fmt.formatToParts(d).map(x=>[x.type,x.value]));return {day:p.year+"-"+p.month+"-"+p.day,hour:Number(p.hour)}};
 const step=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
 let records=data.results.filter(r=>!(/enseignant/i.test(String(r.population||""))&&!/élève|eleve/i.test(String(r.population||"")))).map(r=>({name:String(r.description||""),start:dateParts(r.start_date),end:dateParts(r.end_date),year:r.annee_scolaire})).filter(r=>r.start&&r.end);
 let rentrees=records.filter(r=>/rentrée/i.test(r.name)).map(r=>r.start.day).sort(),summer=records.filter(r=>/vacances d.été/i.test(r.name)).map(r=>({start:r.start.hour>=12?step(r.start.day,1):r.start.day,end:r.end.day})).sort((a,b)=>a.start.localeCompare(b.start));
 let periods=[];for(let r of records){if(!/vacances|pont|ascension/i.test(r.name)||/vacances d.été/i.test(r.name))continue;let start=r.start.hour>=12?step(r.start.day,1):r.start.day,end=r.end.day;if(end>start)periods.push({start,end,title:r.name})}
 for(let r of summer){let end=r.end>r.start?r.end:rentrees.find(x=>x>r.start);if(end)periods.push({start:r.start,end,title:"Vacances d’été"})}
 let terms=rentrees.flatMap(start=>{let end=summer.find(x=>x.start>start)?.start;return end?[{start,end}]:[]});
 let holidays=Object.assign({},...feries),days=[],schoolDays=[],covered=true;
 for(let d=from;d<=to;d=step(d,1)){let h=periods.find(p=>p.start<=d&&d<p.end),term=terms.some(p=>p.start<=d&&d<p.end);if(h)days.push({day:d,title:h.title});else if(holidays[d])days.push({day:d,title:holidays[d]});else if(term)schoolDays.push(d);else covered=false}
 return json({days,schoolDays,covered});
}


const cycleToday=()=>new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Paris"}).format(new Date());
const cycleDayValid=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
async function periodHistory(env,owner){const id=await hash("cycle-period:"+owner),row=await db(env,"SELECT payload FROM nous_entries WHERE id=? AND owner_id=? AND couple_id IS NULL AND kind='cycleperiod-private'",id,owner).first();return {id,raw:row?.payload||null,ranges:row?JSON.parse(row.payload).ranges||[]:[]}}
function validFamilyEvent(p){return (p.people===undefined||(Array.isArray(p.people)&&p.people.length<=30&&new Set(p.people).size===p.people.length&&p.people.every(x=>typeof x==="string"&&/^[a-zA-Z0-9:_-]{1,100}$/.test(x))))&&(p.endTime===undefined||(typeof p.endTime==="string"&&(!p.endTime||(/^([01]\d|2[0-3]):[0-5]\d$/.test(p.endTime)&&p.time&&p.endTime>p.time))))&&(p.icon===undefined||(typeof p.icon==="string"&&p.icon.length<=12));}
function periodDays(ranges,today=cycleToday()){let days=new Map();for(let r of ranges){if(!cycleDayValid(r.start)||r.start>today)continue;let end=r.end&&r.end<today?r.end:today;if(!cycleDayValid(end)||end<r.start)continue;for(let t=Date.parse(r.start),last=Date.parse(end);t<=last;t+=DAY){let day=new Date(t).toISOString().slice(0,10);days.set(day,1+Math.round((t-Date.parse(r.start))/DAY))}}return days}
async function cycleDaySave(env,owner,p,now){const id=await hash("cycleday:"+owner+":"+p.day);await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,NULL,'cycleday',?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at",id,owner,JSON.stringify(p),now,now).run();return id}

async function api(req,env,path,ctx){
 if(!env.DB)return fail("Base de données non configurée.",503);
 const method=req.method,ip=req.headers.get("CF-Connecting-IP")||"unknown",now=Date.now();
 if(!["GET","POST","DELETE"].includes(method))return fail("Méthode non autorisée.",405);
 if(method!=="GET"&&req.headers.get("Origin")!==ORIGIN)return fail("Origine non autorisée.",403);
 if(await limited(env,"api:"+ip,300,60000))return fail("Trop de demandes.",429);
 let data={};
 if(method==="POST"&&path!=="/api/photos"&&path!=="/api/voice"&&path!=="/api/message-photo"&&path!=="/api/message-video"){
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
   try{
    await mail(env,email,"Bienvenue dans Mind & Days","Vérifie ton adresse : "+ORIGIN+"/#verify="+token);
   }finally{
    const alert=mail(env,"contact@aftech.app","[AF-Tech] Nouveau compte — Mind & Days",["Application : Mind & Days","Compte : "+email,"Identifiant : "+id,"Date : "+new Date(now).toISOString(),"Statut : adresse à vérifier"].join("\n")).catch(()=>console.warn("admin_signup_email_failed"));
    if(ctx?.waitUntil)ctx.waitUntil(alert);else await alert;
   }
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
   await mail(env,email,purpose==="verify"?"Vérification Mind & Days":"Réinitialisation Mind & Days",ORIGIN+"/#"+purpose+"="+token);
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
 if(path.startsWith("/api/fruit-aymeric/"))return fruitAymericAPI({env,method,path,data,u,c,now,db,json,fail,hash});
 if(path.startsWith("/api/push/"))return pushAPI(req,env,u,data,path);
 if(method==="GET"&&path==="/api/me")return json({user:u,couple:c});
 if(method==="GET"&&path==="/api/tata-planning"){
  const q=new URL(req.url).searchParams,from=q.get("from"),to=q.get("to");
  const valid=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
  if(!valid(from)||!valid(to)||to<from||Date.parse(to)-Date.parse(from)>31*86400000)return fail("Période invalide.");
  if(!env.MIFAMILY_CALENDAR)return fail("Synchronisation des plannings non configurée.",503);
  try{
   const r=await env.MIFAMILY_CALENDAR.readPlanning(u.email,from,to);
   if(r?.error)return fail(r.status===404?"Aucun compte associé vérifié avec cette adresse.":"Synchronisation des plannings indisponible.",r.status===404?404:400);
   if(!Array.isArray(r?.children))return fail("Réponse planning incompatible.",502);
   return json({children:r.children});
  }catch{return fail("Synchronisation des plannings indisponible. Réessaie.",503)}
 }

 if(method==="GET"&&["/api/weather/search","/api/weather/forecast"].includes(path))return planningWeather(req,path);
 if(method==="GET"&&path==="/api/school-calendar")return schoolCalendar(req);
 if(method==="POST"&&path==="/api/logout"){
  await pushLogout(req,env).catch(()=>{});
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
  await mail(env,email,"Une invitation à Mind & Days",u.name+" t’invite à partager un espace privé Mind & Days. Crée un compte avec cette adresse, connecte-toi puis ouvre "+ORIGIN+"/#invite="+token);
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

 if(path==="/api/cycle-quick"&&(method==="GET"||method==="POST")){
  let state=await periodHistory(env,u.id),today=cycleToday();
  if(method==="GET")return json({ranges:state.ranges});
  const action=data.action;
  if(action==="start"||action==="stop"){
   const ranges=state.ranges.slice(),last=ranges.at(-1),active=last?.end===null?last:null;
   if(action==="start"&&!active){if(last?.end===today)ranges[ranges.length-1]={...last,end:null};else ranges.push({start:today,end:null});}
   else if(action==="stop"&&active){ranges[ranges.length-1]={...active,end:today};}
   else return json({ranges});
   if(ranges.length>1000)return fail("Historique trop volumineux.");
   const payload=JSON.stringify({ranges});
   if(state.raw===null){const result=await db(env,"INSERT OR IGNORE INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,NULL,'cycleperiod-private',?,?,?)",state.id,u.id,payload,now,now).run();if(!result.meta?.changes)return fail("Le suivi a changé, réessaie.",409)}
   else{const result=await db(env,"UPDATE nous_entries SET payload=?,updated_at=? WHERE id=? AND owner_id=? AND payload=?",payload,now,state.id,u.id,state.raw).run();if(!result.meta?.changes)return fail("Le suivi a changé, réessaie.",409)}
   return json({ranges});
  }
  if(action==="symptom"){
   const symptom=typeof data.symptom==="string"?data.symptom.trim():"",day=data.day??today;if(!string(symptom,60)||typeof data.enabled!=="boolean"||!cycleDayValid(day)||day>today)return fail("Symptôme ou date invalide.");
   const row=await db(env,"SELECT payload FROM nous_entries WHERE owner_id=? AND couple_id IS NULL AND kind='cycleday' AND json_extract(payload,'$.day')=? ORDER BY updated_at DESC,created_at DESC LIMIT 1",u.id,day).first();
   const old=row?JSON.parse(row.payload):{},symptoms=new Set(Array.isArray(old.symptoms)?old.symptoms:[]);
   if(data.enabled){if(symptoms.size>=40&&!symptoms.has(symptom))return fail("Trop de symptômes pour cette journée.");symptoms.add(symptom)}else symptoms.delete(symptom);
   const payload={...old,day,symptoms:[...symptoms]};if(!data.enabled&&symptom==="Migraine")payload.migraine=null;
   await cycleDaySave(env,u.id,payload,now);return json({day,payload});
  }
  return fail("Action de suivi invalide.");
 }
 if(path==="/api/planning-permissions"&&(method==="GET"||method==="POST")){
  if(!c)return method==="GET"?json({enabled:false,partnerAllows:false}):fail("Associe un partenaire d’abord.");
  const ownId=await hash("planning-edit:"+u.id+":"+c.id),partnerId=await hash("planning-edit:"+c.partner_id+":"+c.id);
  if(method==="POST"){
   if(typeof data.enabled!=="boolean")return fail("Autorisation invalide.");
   if(data.enabled)await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,NULL,'planning-edit-private',?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at",ownId,u.id,JSON.stringify({enabled:true}),now,now).run();
   else await db(env,"DELETE FROM nous_entries WHERE id=? AND owner_id=? AND kind='planning-edit-private'",ownId,u.id).run();
  }
  const enabled=!!(await db(env,"SELECT id FROM nous_entries WHERE id=? AND owner_id=? AND kind='planning-edit-private'",ownId,u.id).first()),partnerAllows=!!(await db(env,"SELECT id FROM nous_entries WHERE id=? AND owner_id=? AND kind='planning-edit-private'",partnerId,c.partner_id).first());
  return json({enabled,partnerAllows});
 }
 if(path==="/api/cycle-sharing"&&(method==="GET"||method==="POST")){
  const sharingId=async owner=>hash("cycle-sharing:"+owner+":"+c.id);
  if(!c){if(method==="POST")return fail("Associe d’abord ton partenaire.");return json({enabled:false,partner:null});}
  const ownId=await sharingId(u.id);
  if(method==="POST"){
   if(typeof data.enabled!=="boolean")return fail("Choix de partage invalide.");
   if(!data.enabled){await db(env,"DELETE FROM nous_entries WHERE id=? AND owner_id=? AND kind='cycle-sharing-private'",ownId,u.id).run();return json({enabled:false});}
   await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,NULL,'cycle-sharing-private',?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at",ownId,u.id,JSON.stringify({enabled:true}),now,now).run();
   return json({enabled:true});
  }
  const enabled=!!(await db(env,"SELECT id FROM nous_entries WHERE id=? AND owner_id=? AND kind='cycle-sharing-private'",ownId,u.id).first());
  const permission=await db(env,"SELECT id FROM nous_entries WHERE id=? AND owner_id=? AND kind='cycle-sharing-private'",await sharingId(c.partner_id),c.partner_id).first();
  if(!permission)return json({enabled,partner:null});
  const prefRow=await db(env,"SELECT payload FROM nous_entries WHERE kind='cyclepref' AND owner_id=? AND couple_id IS NULL ORDER BY created_at DESC LIMIT 1",c.partner_id).first();
  if(!prefRow)return json({enabled,partner:{pref:null,days:[]}});
  const p=JSON.parse(prefRow.payload);if(p.enabled===false)return json({enabled,partner:null});
  const dayValid=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x);
  const pref={start:dayValid(p.start)?p.start:"",length:Number.isInteger(p.length)&&p.length>=15&&p.length<=60?p.length:null,duration:Number.isInteger(p.duration)&&p.duration>=1&&p.duration<=15?p.duration:5,irregular:p.irregular===true};
  const rows=await db(env,"SELECT payload FROM nous_entries WHERE kind='cycleday' AND owner_id=? AND couple_id IS NULL ORDER BY updated_at DESC,created_at DESC LIMIT 200",c.partner_id).all();
  const days=[],seen=new Set();
  for(const row of rows.results){const q=JSON.parse(row.payload);if(!dayValid(q.day)||seen.has(q.day))continue;seen.add(q.day);const allowedNeeds=new Set(["🤗 Un câlin","🛋️ Du repos","🍵 Une boisson chaude","🧸 Une bouillotte","🤍 De la douceur","🧘 Du calme","🛒 Un coup de main","💬 Être écouté·e"]);const needs=q.shareNeeds===true&&Array.isArray(q.needs)?q.needs.filter(x=>allowedNeeds.has(x)):[];days.push({day:q.day,period:q.period===true,...(needs.length?{needs}: {})});}
  for(let [day,number] of periodDays((await periodHistory(env,c.partner_id)).ranges)){let item=days.find(x=>x.day===day);if(item){item.period=true;item.periodDay=number}else days.push({day,period:true,periodDay:number})}
  // Recheck consent after reading, before returning any cycle data.
  if(!(await db(env,"SELECT id FROM nous_entries WHERE id=? AND owner_id=? AND kind='cycle-sharing-private'",await sharingId(c.partner_id),c.partner_id).first()))return json({enabled,partner:null});
  return json({enabled,partner:{pref,days}});
 }
 if(method==="GET"&&path==="/api/entries"){
  const k=new URL(req.url).searchParams.get("kind");
  if(!kinds.has(k))return fail("Module invalide.");
  if(k==="lifepref"){const row=await db(env,"SELECT id,owner_id,couple_id,kind,payload,created_at,updated_at FROM nous_entries WHERE id=? AND owner_id=? AND couple_id IS NULL AND kind='lifepref'",await hash("lifepref:"+u.id),u.id).first();return json({entries:row?[{...row,payload:JSON.parse(row.payload)}]:[]});}
  if(["fruitprofile","fruitmood","fruitpact","fruitcatalog"].includes(k)){
   const scope=c?.id||"solo",own=await fruitPrivate(env,u.id,k,scope),other=c?await fruitPrivate(env,c.partner_id,k,scope):null;
   if(k==="fruitpact")return json({own,open:own?.accepted===true&&other?.accepted===true});
   if(k==="fruitprofile")return json({own,ready:!!own&&!!other,commonLevel:own?.share===true&&other?.share===true?Math.min(own.level,other.level):null});
   if(k==="fruitmood"){
    const active=p=>p&&Number.isFinite(p.expires)&&p.expires>now;
    const a=active(own)?own:null,b=active(other)?other:null;
    return json({own:a,common:a&&b&&a.share!=="private"&&b.share!=="private"?fruitTopics.filter(x=>a.tags.includes(x)&&b.tags.includes(x)):[],partner:b?.share==="shared"?b.tags:[]});
   }
   return json({own,common:own?.share===true&&other?.share===true?fruitCatalogKeys.filter(x=>own.choices?.[x]==="try"&&other.choices?.[x]==="try"):[]});
  }
  if(k==="fruitpandora"&&!(await fruitPactOpen(env,u,c)))return fail("Le pacte doit être accepté par les deux partenaires.",403);
   if(k==="household"){
   const rows=await db(env,"SELECT id,owner_id,couple_id,kind,payload,created_at,updated_at FROM nous_entries WHERE kind='household' AND (owner_id=? AND couple_id IS NULL OR couple_id=?) ORDER BY updated_at DESC LIMIT 10000",u.id,c?.id||"").all();
   return json({entries:rows.results.map(r=>({...r,payload:JSON.parse(r.payload)}))});
  }
  if(k==="cycleday"){
   const rows=await db(env,"SELECT id,owner_id,couple_id,kind,payload,created_at,updated_at FROM (SELECT *,ROW_NUMBER() OVER (PARTITION BY json_extract(payload,'$.day') ORDER BY updated_at DESC,created_at DESC) AS rank FROM nous_entries WHERE kind='cycleday' AND owner_id=? AND couple_id IS NULL) WHERE rank=1 ORDER BY updated_at DESC LIMIT 1500",u.id).all();
   return json({entries:rows.results.map(r=>({...r,payload:JSON.parse(r.payload)}))});
  }
  if(k==="message"&&new URL(req.url).searchParams.get("brain")==="1"){
   if(!c)return json({entries:[],more:false});
   const offset=Math.min(100000,Math.max(0,Math.floor(Number(new URL(req.url).searchParams.get("offset"))||0)));
   const notes=await db(env,"SELECT id,owner_id,couple_id,kind,payload,created_at,updated_at FROM nous_entries WHERE kind='message' AND couple_id=? AND json_extract(payload,'$.type')='brain' ORDER BY created_at DESC,id DESC LIMIT 51 OFFSET ?",c.id,offset).all();
   const selected=notes.results.slice(0,50),ids=selected.map(x=>x.id);
   let replies=[];
   if(ids.length){const rows=await db(env,"SELECT id,owner_id,couple_id,kind,payload,created_at,updated_at FROM nous_entries WHERE kind='message' AND couple_id=? AND json_extract(payload,'$.type') IN ('brainreply','brainplan') AND json_extract(payload,'$.messageId') IN ("+ids.map(()=>"?").join(",")+") ORDER BY created_at ASC",c.id,...ids).all();replies=rows.results;}
   return json({entries:[...selected,...replies].map(r=>({...r,payload:JSON.parse(r.payload)})),more:notes.results.length>50});
  }
  if(k==="occasion"){
   const rows=await db(env,"SELECT id,owner_id,couple_id,kind,payload,created_at,updated_at FROM nous_entries WHERE kind='occasion' AND (owner_id=? AND couple_id IS NULL OR couple_id=?) ORDER BY updated_at DESC LIMIT 10000",u.id,c?.id||"").all();
   return json({entries:rows.results.map(r=>({...r,payload:JSON.parse(r.payload)}))});
  }
  if(k==="shopping")await materializeShoppingRules(env,u,c,now);
  const period=new URL(req.url).searchParams.get("month"),budgetMonth=k==="housebudget"&&period&&/^\d{4}-\d{2}$/.test(period);
  const rows=budgetMonth?await db(env,"SELECT id,owner_id,couple_id,kind,payload,created_at,updated_at FROM nous_entries WHERE kind=? AND (owner_id=? AND couple_id IS NULL OR couple_id=?) AND substr(json_extract(payload,'$.day'),1,7)=? ORDER BY created_at DESC LIMIT 1000",k,u.id,c?.id||"",period).all():await db(env,"SELECT id,owner_id,couple_id,kind,payload,created_at,updated_at FROM nous_entries WHERE kind=? AND (owner_id=? AND couple_id IS NULL OR couple_id=?) ORDER BY updated_at DESC,created_at DESC LIMIT 200",k,u.id,c?.id||"").all();
  const entries=rows.results.map(r=>({...r,payload:JSON.parse(r.payload)}));
  if(k==="connection"){
   const mine=new Set(entries.filter(e=>e.owner_id===u.id&&e.couple_id&&e.payload.safeType==="game").map(e=>JSON.stringify([e.payload.deck,e.payload.round,e.payload.question])));
   const result=entries.filter(e=>e.owner_id===u.id||(!["limits","preferences"].includes(e.payload.safeType)&&(e.payload.safeType!=="game"||mine.has(JSON.stringify([e.payload.deck,e.payload.round,e.payload.question])))&&(e.payload.safeType!=="gift"||!e.payload.deliverAt||Date.parse(e.payload.deliverAt)<=Date.now())));
   const choices=["cozy","creative","playful","outside","food","talk","music","relax"];
   const own=entries.find(e=>e.owner_id===u.id&&!e.couple_id&&e.payload.safeType==="preferences");
   const other=c?await db(env,"SELECT payload FROM nous_entries WHERE kind='connection' AND owner_id=? AND couple_id IS NULL AND json_extract(payload,'$.safeType')='preferences' ORDER BY created_at DESC LIMIT 1",c.partner_id).first():null;
   const op=other?JSON.parse(other.payload):null;
   const common=own?.payload.match===true&&op?.match===true?choices.filter(x=>own.payload.tags?.includes(x)&&op.tags?.includes(x)):[];
   return json({entries:result,common,matchingReady:own?.payload.match===true&&op?.match===true});
  }
  return json({entries});
 }
 if(method==="POST"&&path==="/api/entries"){
  if(!kinds.has(data.kind)||!data.payload||typeof data.payload!=="object"||Array.isArray(data.payload)||JSON.stringify(data.payload).length>(data.kind==="journal"?120000:12000))return fail("Données invalides.");
  const shared=data.shared===true;
  if(["fruitprofile","fruitmood","fruitpact","fruitcatalog"].includes(data.kind)){
   if(shared)return fail("Ces données sont personnelles.");
   const p=data.payload,kind=data.kind,scope=c?.id||"solo";let clean;
   if(kind==="fruitprofile"){
    if(!Number.isInteger(p.level)||p.level<1||p.level>4||!Array.isArray(p.answers)||p.answers.length!==8||p.answers.some(x=>!Number.isInteger(x)||x<0||x>4)||typeof p.share!=="boolean")return fail("Questionnaire invalide.");
    clean={level:p.level,answers:p.answers,share:p.share};
   }else if(kind==="fruitmood"){
    if(!Array.isArray(p.tags)||p.tags.some(x=>!fruitTopics.includes(x))||p.tags.length>fruitTopics.length||!["private","common","shared"].includes(p.share))return fail("Envies invalides.");
    clean={tags:[...new Set(p.tags)],share:p.share,expires:now+86400000};
   }else if(kind==="fruitpact"){
    if(!c||typeof p.accepted!=="boolean")return fail("Pacte invalide.");
    clean={accepted:p.accepted};
   }else{
    if(!p.choices||typeof p.choices!=="object"||Array.isArray(p.choices)||Object.keys(p.choices).some(x=>!fruitCatalogKeys.includes(x)||!["try","curious","done","favorite","no"].includes(p.choices[x]))||typeof p.share!=="boolean")return fail("Carnet invalide.");
    clean={choices:p.choices,share:p.share};
   }
   const id=await hash("fruit:"+kind+":"+u.id+":"+scope);
   await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,NULL,?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at",id,u.id,kind,JSON.stringify(clean),now,now).run();
   return json({id});
  }
  if(data.kind==="fruitpandora"){
   const p=data.payload,type=p.type||"confidence";
   if(!shared||!string(p.text,4000)||!(await fruitPactOpen(env,u,c)))return fail("Pacte fermé ou confidence invalide.",403);
   if(!["confidence","question","desire","limit","answer"].includes(type))return fail("Type d’échange invalide.");
   if(type==="answer"){
    if(typeof p.parentId!=="string"||!c)return fail("Question invalide.");
    const root=await db(env,"SELECT payload,owner_id FROM nous_entries WHERE id=? AND kind='fruitpandora' AND couple_id=?",p.parentId,c.id).first();
    if(!root||root.owner_id!==c.partner_id||JSON.parse(root.payload).type!=="question")return fail("Question indisponible.",404);
    const previous=await db(env,"SELECT id FROM nous_entries WHERE kind='fruitpandora' AND couple_id=? AND owner_id=? AND json_extract(payload,'$.type')='answer' AND json_extract(payload,'$.parentId')=?",c.id,u.id,p.parentId).first();
    if(previous)return fail("Tu as déjà répondu à cette question.");
   }
   if(!p.text.trim())return fail("Échange vide.");
   const level=p.level||"personnel";if(!["decouverte","audace","sansfiltre","personnel"].includes(level))return fail("Intensité invalide.");
   data.payload={text:p.text.trim(),type,level,...(type==="answer"?{parentId:p.parentId}:{})};
  }
  if(data.kind==="lifepref"){
   const p=data.payload,goals=["Alléger ma charge mentale","Mieux m’organiser","Prendre soin de moi","Du temps à deux"],interests=["Cuisine","Sport","Bien-être","Créativité","Voyages","Famille"],date=p.birth;
   if(shared||typeof date!=="string"||(date!==""&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date<"1900-01-01"||date>new Date(now).toISOString().slice(0,10)))||!["","solo","couple","solo-child","couple-child"].includes(p.situation)||!Array.isArray(p.goals)||!p.goals.every(x=>goals.includes(x))||p.goals.length>goals.length||!Array.isArray(p.interests)||!p.interests.every(x=>interests.includes(x))||p.interests.length>interests.length)return fail("Préférences invalides.");
   const id=await hash("lifepref:"+u.id),q={birth:date,situation:p.situation,goals:[...new Set(p.goals)],interests:[...new Set(p.interests)]};await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,NULL,?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at",id,u.id,"lifepref",JSON.stringify(q),now,now).run();return json({id});
  }
  if(data.kind==="horoscopepref"){
   const signs=data.payload.signs,allowed=["Bélier","Taureau","Gémeaux","Cancer","Lion","Vierge","Balance","Scorpion","Sagittaire","Capricorne","Verseau","Poissons"];
   if(shared||!Array.isArray(signs)||signs.length>12||signs.some(s=>!allowed.includes(s)))return fail("Sélection de signes invalide.");
   const id=await hash("horoscopepref:"+u.id);
   await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,NULL,?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at",id,u.id,"horoscopepref",JSON.stringify({signs:[...new Set(signs)]}),now,now).run();
   return json({id});
  }
  if(data.kind==="appmode"){if(shared||!["solo","couple"].includes(data.payload.mode))return fail("Mode invalide.");const id=await hash("appmode:"+u.id);await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at",id,u.id,null,"appmode",JSON.stringify({mode:data.payload.mode}),now,now).run();return json({id});}
  if(["cyclepref","cycleday","medication","medtake","medschedule","welcome","happiness","magquiz","avatarpref","sport","wellness","media"].includes(data.kind)&&shared)return fail("Ces données sont personnelles.");
  if(data.kind==="cycleday"){
   const p=data.payload;if(!cycleDayValid(p.day)||p.day>cycleToday()||(p.symptoms!==undefined&&(!Array.isArray(p.symptoms)||p.symptoms.length>40||p.symptoms.some(x=>!string(x,60)))))return fail("Journée invalide.");
   return json({id:await cycleDaySave(env,u.id,p,now)});
  }
  if(data.kind==="avatarpref"&&(typeof data.payload.name!=="string"||data.payload.name.length>30||!["neutral","woman","man"].includes(data.payload.gender)||!["default","rose","blue","green","gold","purple"].includes(data.payload.color)||!["","🎀","👑","🎩","🌸","⭐","🧢","🦋","tuft","flower","beanie","glasses","headphones","heart","star","moon","bow"].includes(data.payload.accessory)))return fail("Personnalisation invalide.");
  if(data.kind==="wellness"&&data.payload.type==="sleep"){
   const p=data.payload,day=p.day;
   if(typeof day!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day||day>new Date(now+86400000).toISOString().slice(0,10)||!Number.isFinite(p.hours)||p.hours<0||p.hours>24||!["good","average","poor"].includes(p.quality))return fail("Note de sommeil invalide.");
   const id=await hash("sleep:"+u.id+":"+day);
   await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,NULL,?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at",id,u.id,"wellness",JSON.stringify({type:"sleep",day,hours:p.hours,quality:p.quality}),now,now).run();
   return json({id});
  }
  if(data.kind==="medschedule"||(data.kind==="medtake"&&data.payload.scheduledDay)){
   const p=data.payload,dayOk=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d,timeOk=t=>typeof t==="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
   if(!string(p.medId,100))return fail("Médicament invalide.");
   const med=await db(env,"SELECT payload FROM nous_entries WHERE id=? AND owner_id=? AND couple_id IS NULL AND kind='medication'",p.medId,u.id).first();
   if(!med)return fail("Médicament introuvable.",404);
   const id=await hash("medschedule:"+u.id+":"+p.medId);
   if(data.kind==="medschedule"){
    if(p.enabled===false){await db(env,"DELETE FROM nous_entries WHERE id=? AND owner_id=? AND kind='medschedule'",id,u.id).run();return json({ok:true})}
    if(!dayOk(p.start)||!Array.isArray(p.times)||p.times.length<1||p.times.length>6||!p.times.every(timeOk))return fail("Horaires invalides.");
    const q={medId:p.medId,start:p.start,times:[...new Set(p.times)].sort(),reminder:p.reminder===true,enabled:true};
    await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,NULL,?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at",id,u.id,"medschedule",JSON.stringify(q),now,now).run();return json({id});
   }
   const schedule=await db(env,"SELECT payload FROM nous_entries WHERE id=? AND owner_id=? AND kind='medschedule'",id,u.id).first(),q=schedule?JSON.parse(schedule.payload):null,m=JSON.parse(med.payload);
   const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Paris"}).format(now);
   if(!q||!dayOk(p.scheduledDay)||p.scheduledDay!==today||p.scheduledDay<q.start||!q.times.includes(p.scheduledTime)||!string(p.dose,100))return fail("Prise programmée invalide.");
   const takeId=await hash("medtake:"+u.id+":"+p.medId+":"+p.scheduledDay+":"+p.scheduledTime),take={medId:p.medId,name:m.name,active:m.active||"",dose:p.dose,takenAt:new Date(now).toISOString(),scheduledDay:p.scheduledDay,scheduledTime:p.scheduledTime};
   await db(env,"INSERT OR IGNORE INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,NULL,?,?,?,?)",takeId,u.id,"medtake",JSON.stringify(take),now,now).run();return json({id:takeId});
  }
  if(data.kind==="medtake"&&(!Number.isFinite(Date.parse(data.payload.takenAt))||Date.parse(data.payload.takenAt)>Date.now()+60000||typeof data.payload.name!=="string"||!data.payload.name.trim()||typeof data.payload.dose!=="string"||!data.payload.dose.trim()))return fail("Prise invalide.");
  if(shared&&!c)return fail("Associe ton partenaire d’abord.");
  if(data.kind==="occasion"){
   const q=occasionPayload(data.payload,shared);if(!q)return fail("Occasion ou élément invalide.");
   const scope=shared?c.id:u.id,id=await hash("occasion:"+String(shared)+":"+scope+":"+q.type+":"+q.key);
   if(q.type==="occasion"&&q.eventId){
    const prior=await db(env,"SELECT payload FROM nous_entries WHERE id=? AND kind='occasion'",id).first();
    if(!prior||JSON.parse(prior.payload).eventId!==q.eventId){
     const event=await db(env,"SELECT id FROM nous_entries WHERE id=? AND kind='event' AND ((?=1 AND couple_id=?) OR (?=0 AND owner_id=? AND couple_id IS NULL))",q.eventId,shared?1:0,c?.id||"",shared?1:0,u.id).first();if(!event)return fail("Rendez-vous introuvable.",404);
    }
   }
   if(q.type==="item"){
    const ownRoot=await hash("occasion:false:"+u.id+":occasion:"+q.parent),sharedRoot=c?await hash("occasion:true:"+c.id+":occasion:"+q.parent):"";
    const root=await db(env,"SELECT id,payload FROM nous_entries WHERE kind='occasion' AND (id=? OR id=?) AND (owner_id=? AND couple_id IS NULL OR couple_id=?)",shared?sharedRoot:ownRoot,(!shared&&q.secret)?sharedRoot:"",u.id,c?.id||"").first();
    if(!root)return fail("Occasion introuvable.",404);
    const old=await db(env,"SELECT payload FROM nous_entries WHERE id=? AND kind='occasion'",id).first();
    if(old){const prior=JSON.parse(old.payload);if(prior.parent!==q.parent||prior.section!==q.section||prior.secret!==q.secret)return fail("Élément invalide.");}
   }
   await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at",id,u.id,shared?c.id:null,"occasion",JSON.stringify(q),now,now).run();
   return json({id});
  }
  if(data.kind==="event"&&!validFamilyEvent(data.payload))return fail("Personnes ou horaires invalides.");
  if(data.kind==="household"){
   const p=data.payload,scope=shared?c.id:u.id,validKey=x=>typeof x==="string"&&/^[a-zA-Z0-9:_-]{1,100}$/.test(x),day=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x+"T00:00:00Z")),color=x=>typeof x==="string"&&/^#[a-fA-F0-9]{6}$/.test(x);
   if(!["room","member","memberstyle","setup","routine","occurrence","rule","meeting","missionroutine","missiondone","cleaningproduct","houseplan"].includes(p.type)||!validKey(p.key))return fail("Élément du foyer invalide.");
   const id=await hash("household:"+String(shared)+":"+scope+":"+p.type+":"+p.key);
   let q={type:p.type,key:p.key};
   if(p.deleted===true){if(p.type==="occurrence")return fail("Action invalide.");q.deleted=true;}
   else if(p.type==="houseplan"){
    if(p.key!=="home"||!Number.isInteger(p.budget)||p.budget<0||p.budget>480||!["daily","weekly"].includes(p.period))return fail("Organisation invalide.");
    Object.assign(q,{budget:p.budget,period:p.period,completed:p.completed===true});
   }
   else if(p.type==="cleaningproduct"){
    if(!string(p.name,100)||!["stock","low","empty"].includes(p.status)||typeof p.use!=="string"||p.use.length>240)return fail("Produit ménager invalide.");
    Object.assign(q,{name:p.name.trim(),status:p.status,use:p.use.trim(),catalog:validKey(p.catalog)?p.catalog:""});
   }
   else if(p.type==="missionroutine"){
    if(!string(p.name,80)||typeof p.hour!=="string"||!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(p.hour)||!Array.isArray(p.days)||!p.days.length||p.days.length>7||p.days.some(x=>!Number.isInteger(x)||x<0||x>6)||!Array.isArray(p.steps)||!p.steps.length||p.steps.length>20||p.steps.some(x=>!x||!["teeth","dress","shoes","tidy","wash","bag","calm","home","free"].includes(x.id)||!Number.isInteger(x.seconds)||x.seconds<20||x.seconds>3600||!string(x.name,80))||!Array.isArray(p.members)||p.members.length>20||p.members.some(x=>!validKey(x)))return fail("Routine de missions invalide.");
    Object.assign(q,{name:p.name,hour:p.hour,days:[...new Set(p.days)],steps:p.steps.map(x=>({id:x.id,seconds:x.seconds,name:x.name})),members:[...new Set(p.members)],reminder:p.reminder===true});
   }else if(p.type==="missiondone"){
    if(!validKey(p.routine)||!day(p.day)||p.key!==p.routine+":"+p.day)return fail("Mission invalide.");
    const rootId=await hash("household:"+String(shared)+":"+scope+":missionroutine:"+p.routine),root=await db(env,"SELECT payload FROM nous_entries WHERE id=? AND kind='household'",rootId).first();
    if(!root||JSON.parse(root.payload).deleted)return fail("Routine introuvable.",404);
    Object.assign(q,{routine:p.routine,day:p.day});
   }else if(p.type==="room"){
    if(!string(p.name,60)||!color(p.color)||!["kitchen","living","dining","bath","wc","bed","child","play","entry","laundry","outside","other"].includes(p.icon))return fail("Pièce invalide.");
    Object.assign(q,{name:p.name,color:p.color,icon:p.icon,order:Number.isInteger(p.order)?p.order:999});
   }else if(p.type==="member"){
    if(!string(p.name,60)||!color(p.color)||!["small","child","teen","adult"].includes(p.age)||p.key===u.id||p.key===c?.partner_id)return fail("Membre invalide.");
    Object.assign(q,{name:p.name,color:p.color,age:p.age});
   }else if(p.type==="memberstyle"){
    if(!color(p.color)||![u.id,...(c?[c.partner_id]:[])].includes(p.key))return fail("Couleur invalide.");
    q.color=p.color;
   }else if(p.type==="setup"){
    if(p.key!=="home"||p.version!==2)return fail("Configuration invalide.");
    q.version=2;
   }else if(p.type==="routine"){
    let rotationAllowed=[u.id,...(c&&shared?[c.partner_id]:[])];
    if(p.assignee==="rotate"){const rows=await db(env,"SELECT payload FROM nous_entries WHERE kind='household' AND ((?=1 AND couple_id=?) OR (?=0 AND owner_id=? AND couple_id IS NULL)) AND json_extract(payload,'$.type')='member'",shared?1:0,c?.id||"",shared?1:0,u.id).all();rotationAllowed.push(...rows.results.map(x=>JSON.parse(x.payload)).filter(x=>!x.deleted).map(x=>x.key));}
    if(!string(p.text,160)||!validKey(p.room)||!validKey(p.assignee)||!day(p.start)||!["once","daily","weekly","biweekly","monthly","quarterly","halfyear","yearly","interval"].includes(p.repeat)||!["morning","day","evening"].includes(p.moment)||!Number.isInteger(p.minutes)||p.minutes<1||p.minutes>180||!Array.isArray(p.days)||p.days.length>7||p.days.some(x=>!Number.isInteger(x)||x<0||x>6)||!Number.isInteger(p.interval)||p.interval<1||p.interval>365)return fail("Routine invalide.");
    Object.assign(q,{text:p.text,room:p.room,assignee:p.assignee,start:p.start,repeat:p.repeat,moment:p.moment,minutes:p.minutes,days:[...new Set(p.days)],interval:p.interval,afterDone:p.afterDone===true,reminder:p.reminder===true,priority:p.priority==="essential"?"essential":p.priority==="flexible"?"flexible":"normal",libraryId:validKey(p.libraryId)?p.libraryId:undefined,rotation:p.assignee==="rotate"&&Array.isArray(p.rotation)?[...new Set(p.rotation.filter(x=>rotationAllowed.includes(x)))]:[]});
   }else if(p.type==="occurrence"){
    if(!validKey(p.routine)||!day(p.day)||p.key!==p.routine+":"+p.day||!["done","undo","skip","postpone"].includes(p.action)||(p.action==="postpone"&&(!day(p.to)||p.to<=p.day)))return fail("Action invalide.");
    const rootId=await hash("household:"+String(shared)+":"+scope+":routine:"+p.routine),root=await db(env,"SELECT payload FROM nous_entries WHERE id=? AND kind='household'",rootId).first();
    if(!root||JSON.parse(root.payload).deleted)return fail("Routine introuvable.",404);
    Object.assign(q,{routine:p.routine,day:p.day,action:p.action,to:p.action==="postpone"?p.to:"",by:u.id,completed:day(p.completed)?p.completed:p.day});
   }else if(p.type==="rule"){
    if(!string(p.text,180))return fail("Règle invalide.");
    q.text=p.text;
   }else if(p.type==="meeting"){
    if(!day(p.key)||typeof p.text!=="string"||p.text.length>4000)return fail("Rendez-vous invalide.");
    q.text=p.text;
   }
   await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at",id,u.id,shared?c.id:null,"household",JSON.stringify(q),now,now).run();
   return json({id});
  }
  if(data.kind==="meal"&&data.payload.type==="foodpref"){
   const p=data.payload,id=await hash("foodpref:"+u.id+":"+(shared?c.id:"private"));
   await env.DB.batch([db(env,"DELETE FROM nous_entries WHERE kind='meal' AND owner_id=? AND (couple_id IS NULL OR couple_id=?) AND json_extract(payload,'$.type')='foodpref' AND id<>?",u.id,c?.id||"",id),db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at",id,u.id,shared?c.id:null,"meal",JSON.stringify(p),now,now)]);
   return json({id});
  }
  if(data.kind==="meal"&&data.payload.type==="plan"){
   const p=data.payload,scope=shared?c.id:u.id,day=p.day,slot=p.slot;
   if(typeof day!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day+"T00:00:00Z"))||!["Midi","Soir","Dessert"].includes(slot)||typeof p.text!=="string"||p.text.length>200)return fail("Menu invalide.");
   const ingredients=Array.isArray(p.ingredients)?p.ingredients:[],units=["unité","g","kg","ml","L","paquet"];
   if(ingredients.length>80||ingredients.some(x=>!x||!string(x.text,160)||!units.includes(x.unit)||!Number.isFinite(x.quantity)||x.quantity<=0||x.quantity>9999))return fail("Ingrédients invalides.");
   const where="((?=0 AND owner_id=? AND couple_id IS NULL) OR (?=1 AND couple_id=?))",args=[shared?1:0,u.id,shared?1:0,shared?c.id:""];
   const old=await db(env,"SELECT id,payload FROM nous_entries WHERE kind='meal' AND "+where+" AND json_extract(payload,'$.type')='plan' AND json_extract(payload,'$.day')=? AND json_extract(payload,'$.slot')=? ORDER BY updated_at DESC,created_at DESC LIMIT 1",...args,day,slot).first();
   const prior=old?JSON.parse(old.payload):null,key=x=>shoppingNorm(x.text),delta=new Map();
   function accumulate(items,sign){for(const x of items||[]){const k=key(x),q=delta.get(k)||{text:x.text,unit:x.unit,quantity:0};if(q.unit!==x.unit){q.mixed=true;continue;}q.quantity+=sign*x.quantity;delta.set(k,q)}}
   if(p.sync!==false){accumulate(prior?.ingredients,-1);if(p.text)accumulate(ingredients,1);}
   const id=await hash("mealplan:"+String(shared)+":"+scope+":"+day+":"+slot),clean={type:"plan",day,slot,text:p.text,ingredients:p.text?(p.sync===false?(prior?.ingredients||[]):ingredients):[],portions:Number.isInteger(p.portions)&&p.portions>=1&&p.portions<=50?p.portions:undefined};
   const writes=[db(env,"DELETE FROM nous_entries WHERE kind='meal' AND "+where+" AND json_extract(payload,'$.type')='plan' AND json_extract(payload,'$.day')=? AND json_extract(payload,'$.slot')=? AND id<>?",...args,day,slot,id),db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,created_at=excluded.created_at,updated_at=excluded.updated_at",id,u.id,shared?c.id:null,"meal",JSON.stringify(clean),now,now)];
   if(delta.size){
    const shops=await db(env,"SELECT id,payload FROM nous_entries WHERE kind='shopping' AND "+where,...args).all();
    const available=shops.results.map(x=>({...x,payload:JSON.parse(x.payload)}));
    for(const [k,d] of delta){
     if(d.mixed||Math.abs(d.quantity)<0.00001)continue;
     const found=available.find(x=>key(x.payload)===k);
     if(found){
      const q=found.payload;
      // Never remove or reduce independently added items or purchases already marked done.
      if(q.source!=="menu"||q.manual||q.checked||q.unit!==d.unit)continue;
      q.quantity=Math.round((Number(q.quantity||1)+d.quantity)*1000)/1000;
      if(q.quantity<=0)writes.push(db(env,"DELETE FROM nous_entries WHERE id=? AND kind='shopping'",found.id));
      else if(q.quantity<=9999)writes.push(db(env,"UPDATE nous_entries SET payload=?,updated_at=? WHERE id=?",JSON.stringify(q),now,found.id));
     }else if(d.quantity>0){
      const sid=await hash("shopping-menu:"+String(shared)+":"+scope+":"+k),q={text:d.text,quantity:Math.min(9999,Math.round(d.quantity*1000)/1000),unit:d.unit,source:"menu",checked:false};
      writes.push(db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at",sid,u.id,shared?c.id:null,"shopping",JSON.stringify(q),now,now));
     }
    }
   }
   await env.DB.batch(writes);return json({id});
  }
  if(data.kind==="message"&&["brain","brainreply","brainplan"].includes(data.payload.type)){
   const p=data.payload;if(!shared||!c||typeof p.token!=="string"||!/^[a-zA-Z0-9-]{1,80}$/.test(p.token))return fail("Vide-tête invalide.");
   const id=await hash("brain:"+c.id+":"+u.id+":"+p.token);
   const prior=await db(env,"SELECT id FROM nous_entries WHERE id=? AND kind='message' AND couple_id=? AND owner_id=?",id,c.id,u.id).first();
   if(prior)return json({id});
   const insert=(entryId,kind,payload)=>db(env,"INSERT OR IGNORE INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,?,?,?,?,?)",entryId,u.id,c.id,kind,JSON.stringify(payload),now,now);
   let writes=[],q;
   if(p.type==="brain"){
    if(!string(p.text,2000))return fail("Écris une pensée.");
    const classified=brainClassify(p.text.trim()),norm=x=>x.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/œ/g,"oe").replace(/s$/,"");
    const rows=await db(env,"SELECT id,payload FROM nous_entries WHERE kind='shopping' AND couple_id=?",c.id).all(),existing=rows.results.map(r=>({...r,payload:JSON.parse(r.payload)})),items=[];
    for(const name of classified.items){
     const key=norm(name),found=existing.find(r=>!r.payload.itemId&&r.payload.text&&norm(r.payload.text)===key);
     if(found){if(found.payload.checked){writes.push(db(env,"UPDATE nous_entries SET payload=?,updated_at=? WHERE id=? AND couple_id=?",JSON.stringify({...found.payload,checked:false}),now,found.id,c.id));}items.push({name,id:found.id});}
     else{const sid=await hash("brain-shopping:"+c.id+":"+key);writes.push(insert(sid,"shopping",{text:name,quantity:1,unit:"unité",checked:false,source:"brain"}));items.push({name,id:sid});}
    }
    q={type:"brain",text:p.text.trim(),items,tasks:classified.tasks,destinations:classified.tasks.map(brainDestination),uncertain:classified.uncertain};
   }else if(p.type==="brainplan"){
    if(!string(p.messageId,100)||!Number.isInteger(p.index)||p.index<0||!string(p.title,120)||typeof p.day!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(p.day)||!Number.isFinite(Date.parse(p.day+"T00:00:00Z"))||new Date(p.day+"T00:00:00Z").toISOString().slice(0,10)!==p.day||typeof p.time!=="string"||(p.time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(p.time)))return fail("Rendez-vous invalide.");
    const target=await db(env,"SELECT owner_id,payload FROM nous_entries WHERE id=? AND kind='message' AND couple_id=?",p.messageId,c.id).first();
    if(!target||target.owner_id===u.id||JSON.parse(target.payload).type!=="brain")return fail("Vide-tête introuvable.",404);
    const rs=await db(env,"SELECT payload FROM nous_entries WHERE kind='message' AND couple_id=? AND owner_id=? AND json_extract(payload,'$.type')='brainreply' AND json_extract(payload,'$.messageId')=?",c.id,u.id,p.messageId).all();
    const claim=rs.results.flatMap(x=>JSON.parse(x.payload).claims||[]).find(x=>x.index===p.index&&x.route==="event");
    if(!claim)return fail("Prends d'abord ce rendez-vous en charge.",403);
    const scheduled=await hash("brain-event:"+c.id+":"+p.messageId+":"+p.index);
    const priorEvent=await db(env,"SELECT id FROM nous_entries WHERE id=? AND kind='event' AND couple_id=?",scheduled,c.id).first();
    if(priorEvent)return json({id:scheduled});
    const members=await db(env,"SELECT payload FROM nous_entries WHERE kind='household' AND couple_id=? AND json_extract(payload,'$.type')='member'",c.id).all();
    const allowed=[u.id,c.partner_id,...members.results.map(x=>JSON.parse(x.payload)).filter(x=>!x.deleted).map(x=>x.key)];
    if(!Array.isArray(p.people)||!p.people.length||p.people.length>30||p.people.some(x=>!allowed.includes(x)))return fail("Choisis les personnes concernées.");
    writes.push(insert(scheduled,"event",{title:p.title.trim(),day:p.day,time:p.time,endTime:"",text:"",eventType:"event",people:[...new Set(p.people)],icon:"📅"}));
    q={type:"brainplan",messageId:p.messageId,index:p.index,eventId:scheduled,day:p.day,time:p.time,text:"📅 Rendez-vous planifié : "+p.title.trim()+" · "+p.day+(p.time?" "+p.time:"")};
   }else{
    if(!string(p.messageId,100)||!Array.isArray(p.claims)||p.claims.length>20||typeof p.verified!=="boolean")return fail("Réponse invalide.");
    const target=await db(env,"SELECT owner_id,payload FROM nous_entries WHERE id=? AND kind='message' AND couple_id=?",p.messageId,c.id).first();
    if(!target||target.owner_id===u.id)return fail("Message introuvable.",404);
    const original=JSON.parse(target.payload);if(original.type!=="brain"||!Array.isArray(original.tasks))return fail("Vide-tête introuvable.",404);
    const replies=await db(env,"SELECT payload FROM nous_entries WHERE kind='message' AND couple_id=? AND owner_id=? AND json_extract(payload,'$.type')='brainreply' AND json_extract(payload,'$.messageId')=?",c.id,u.id,p.messageId).all();
    const previous=replies.results.map(x=>JSON.parse(x.payload)),taken=new Set(previous.flatMap(x=>x.claims||[]).map(x=>x.index)),claims=[];
    if(p.claims.some(x=>!x||!Number.isInteger(x.index)||x.index<0||x.index>=original.tasks.length||!string(x.text,160)))return fail("Tâche invalide.");
    for(const x of p.claims){if(taken.has(x.index))continue;taken.add(x.index);
     const key="brain-"+p.messageId+"-"+x.index,tid=await hash("household:true:"+c.id+":routine:"+key),day=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Paris"}).format(now);
     const proposed=original.destinations?.[x.index]||{route:"task"},route=["task","event","council"].includes(x.route)?x.route:proposed.route;
     const categories=["Maison","Famille","Sorties","Voyages","Projets","Rêves","Les petits couacs","Autres"],category=categories.includes(x.category)?x.category:(categories.includes(proposed.category)?proposed.category:"Autres");
     if(route==="task")writes.push(insert(tid,"household",{type:"routine",key,text:x.text.trim(),room:"general",assignee:u.id,start:day,repeat:"once",moment:"day",minutes:5,days:[],interval:1,afterDone:false,reminder:true,priority:"normal",rotation:[]}));
     if(route==="council"){const cid=await hash("brain-council:"+c.id+":"+p.messageId+":"+x.index);writes.push(insert(cid,"council",{title:x.text.trim().slice(0,120),category,text:x.text.trim().length>120?x.text.trim():""}));claims.push({index:x.index,text:x.text.trim(),route,category,topicId:cid});}
     else claims.push({index:x.index,text:x.text.trim(),route,key});
    }
    const verified=p.verified&&!previous.some(x=>x.verified);
    if(!claims.length&&!verified)return json({ok:true});
    q={type:"brainreply",messageId:p.messageId,claims,verified,text:[verified?"✓ J’ai vérifié les courses.":"",claims.length?"Je prends en charge : "+claims.map(x=>x.text).join(" ; "):""].filter(Boolean).join("\n")};
   }
   writes.push(insert(id,"message",q));await env.DB.batch(writes);
   if(ctx)ctx.waitUntil(entryPush(env,c,u,"message",{text:p.type==="brain"?"🧠 Un vide-tête à découvrir":p.type==="brainplan"?"📅 Un rendez-vous a été planifié":"♡ Ton partenaire a répondu au vide-tête"},id).catch(()=>{}));
   return json({id},201);
  }
  if(data.kind==="intimatemessage"&&(!shared||!string(data.payload.text,4000)))return fail("Message invalide.");
  if(data.kind==="message"&&(!shared||["voice","photo","video"].includes(data.payload.type)||!string(data.payload.text,4000)))return fail("Message invalide.");
  if(data.kind==="message"&&data.payload.replyTo){
   if(!string(data.payload.replyTo,100))return fail("Réponse invalide.");
   const target=await db(env,"SELECT id FROM nous_entries WHERE id=? AND kind='message' AND couple_id=?",data.payload.replyTo,c.id).first();
   if(!target)return fail("Message introuvable.",404);
  }
  if(["chatreaction","chatread"].includes(data.kind)){
   const p=data.payload;
   if(!shared||!string(p.messageId,100)||(data.kind==="chatreaction"&&!["❤️","😂","🥰","👍","😮",""].includes(p.emoji)))return fail("Action de message invalide.");
   const target=await db(env,"SELECT owner_id FROM nous_entries WHERE id=? AND kind='message' AND couple_id=?",p.messageId,c.id).first();
   if(!target||target.owner_id===u.id)return fail("Message introuvable.",404);
   const prior=await db(env,"SELECT id FROM nous_entries WHERE kind=? AND couple_id=? AND owner_id=? AND json_extract(payload,'$.messageId')=? LIMIT 1",data.kind,c.id,u.id,p.messageId).first();
   if(prior){if(data.kind==="chatread")return json({id:prior.id});await db(env,"UPDATE nous_entries SET payload=?,updated_at=? WHERE id=?",JSON.stringify(p),now,prior.id).run();return json({id:prior.id});}
  }
  if(data.kind==="mascot"){
   const p=data.payload;
   if(!["pref","memory"].includes(p.type)||typeof p.name!=="string"||p.name.length>30||!["auto","base","scarf","plaid","hoodie","spring","summer","winter"].includes(p.outfit)||!["cream","caramel","chocolate","sage","terracotta"].includes(p.color)||typeof p.surprises!=="boolean"||typeof p.animation!=="boolean"||typeof p.anniversary!=="string"||(p.anniversary&&!/^\d{4}-\d{2}-\d{2}$/.test(p.anniversary))||(p.type==="memory"&&(!string(p.day,10)||!string(p.caption,160))))return fail("Personnalisation invalide.");
  }
  if(data.kind==="housebudget"){
   const p=data.payload;
   if(!string(p.text,160)||!Number.isSafeInteger(p.cents)||p.cents<=0||p.cents>100000000||!["expense","income"].includes(p.type)||!string(p.day,10)||!/^\d{4}-\d{2}-\d{2}$/.test(p.day))return fail("Montant ou date invalide.");
  }
  if(data.kind==="adventure"){
   const p=data.payload;
   if(p.type==="idea"){if(!string(p.text,200)||!["dream","project","outing","bucket","memory"].includes(p.stage)||typeof p.note!=="string"||p.note.length>2000)return fail("Envie invalide.");}
   else{
    if(!string(p.ideaId,100)||!["stage","reaction","memory"].includes(p.type))return fail("Action invalide.");
    const root=await db(env,"SELECT owner_id,couple_id,payload FROM nous_entries WHERE id=? AND kind='adventure'",p.ideaId).first();
    if(!root||JSON.parse(root.payload).type!=="idea"||(shared?root.couple_id!==c.id:root.couple_id!==null||root.owner_id!==u.id))return fail("Aventure introuvable.",404);
    if(p.type==="stage"&&!["dream","project","outing","bucket","memory"].includes(p.stage))return fail("Étape invalide.");
    if(p.type==="reaction"&&(!shared||!["dream","soon","maybe","plan",""].includes(p.reaction)))return fail("Réaction invalide.");
    if(p.type==="memory"&&!string(p.text,2000))return fail("Souvenir invalide.");
   }
  }
  if(data.kind==="need"&&data.payload.type){
   const p=data.payload;
   if(!shared||!c)return fail("Le relais nécessite un partenaire.");
   if(p.type==="relay"){if(!["pause","children","house","listen","comfort","space"].includes(p.category)||typeof p.text!=="string"||p.text.length>1000)return fail("Demande invalide.")}
   else if(p.type==="relayAction"){
    if(!string(p.requestId,100)||!["accepted","later","closed"].includes(p.action))return fail("Réponse invalide.");
    const root=await db(env,"SELECT owner_id,payload FROM nous_entries WHERE id=? AND kind='need' AND couple_id=?",p.requestId,c.id).first();
    if(!root||JSON.parse(root.payload).type!=="relay"||(p.action==="closed"?root.owner_id!==u.id:root.owner_id===u.id))return fail("Demande introuvable ou action non autorisée.",403);
   }else return fail("Type de besoin invalide.");
  }
  if(data.kind==="global"&&(!Number.isInteger(data.payload.level)||data.payload.level<0||data.payload.level>4))return fail("Niveau invalide.");
  if(data.kind==="battery"&&(!Array.isArray(data.payload.levels)||data.payload.levels.length!==4||data.payload.levels.some(x=>!Number.isInteger(x)||x<0||x>100)))return fail("Niveaux invalides.");
  if(data.kind==="task"&&data.payload.taskId){
   const p=data.payload;
   if(!string(p.taskId,100)||!["take","done","undo","postpone"].includes(p.action)||(p.action==="postpone"&&(!string(p.to,10)||p.to<=p.day))||typeof p.day!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(p.day))return fail("Action invalide.");
   const root=await db(env,"SELECT owner_id,couple_id,payload FROM nous_entries WHERE id=? AND kind='task'",p.taskId).first();
   if(!root||JSON.parse(root.payload).taskId|| (shared?root.couple_id!==c.id:root.couple_id!==null||root.owner_id!==u.id))return fail("Tâche introuvable.",404);
   if(p.action==="take"&&!shared)return fail("Le relais nécessite un partenaire.");
  }
  if(data.kind==="task"&&!data.payload.taskId&&data.payload.assignee!==undefined){
   const p=data.payload;
   if(![u.id,...(shared?[c.partner_id,"together","any"]:[])].includes(p.assignee)||!["none","daily","weekly","monthly"].includes(p.repeat)||!["do","think"].includes(p.type)||!string(p.text,160))return fail("Tâche invalide.");
  }
  if(data.kind==="council"&&data.payload.topicId){
   const p=data.payload;
   if(!string(p.topicId,100)||!["comment","proposal","accept","archive","reopen","checkitem","checkstate"].includes(p.type))return fail("Action invalide.");
   const root=await db(env,"SELECT owner_id,couple_id,payload FROM nous_entries WHERE id=? AND kind='council'",p.topicId).first();
   if(!root||JSON.parse(root.payload).topicId||(shared?root.couple_id!==c.id:root.couple_id!==null||root.owner_id!==u.id))return fail("Sujet introuvable.",404);
   if(p.type==="accept"){
    if(!shared||!string(p.proposalId,100))return fail("Accord invalide.");
    const proposal=await db(env,"SELECT owner_id,payload FROM nous_entries WHERE id=? AND kind='council' AND couple_id=?",p.proposalId,c.id).first();
    if(!proposal||proposal.owner_id===u.id)return fail("Accord invalide.");
    const q=JSON.parse(proposal.payload);
    if(q.type!=="proposal"||q.topicId!==p.topicId)return fail("Accord invalide.");
   }else if(p.type==="checkstate"){if(!string(p.itemId,100)||typeof p.done!=="boolean")return fail("Élément invalide.");const item=await db(env,"SELECT payload FROM nous_entries WHERE id=? AND kind='council' AND ((?=1 AND couple_id=?) OR (?=0 AND couple_id IS NULL AND owner_id=?))",p.itemId,shared?1:0,shared?c.id:"",shared?1:0,u.id).first();if(!item||JSON.parse(item.payload).type!=="checkitem"||JSON.parse(item.payload).topicId!==p.topicId)return fail("Élément introuvable.",404);}else if(!["archive","reopen"].includes(p.type)&&!string(p.text,2000))return fail("Texte invalide.");
  }
  if(data.kind==="shoppingrule"){
    const p=data.payload,scope=shared?c.id:u.id;
    if(p.remove){if(!string(p.remove,100))return fail("Règle invalide.");await db(env,"DELETE FROM nous_entries WHERE id=? AND kind='shoppingrule' AND ((?=1 AND couple_id=?) OR (?=0 AND couple_id IS NULL AND owner_id=?))",p.remove,shared?1:0,scope,shared?1:0,u.id).run();return json({ok:true});}
    if(!string(p.text,160)||![4,7,14,30].includes(p.days)||!Number.isInteger(p.quantity)||p.quantity<1||p.quantity>9999)return fail("Achat récurrent invalide.");
    const id=await hash("shoppingrule:"+scope+":"+String(shared)+":"+shoppingNorm(p.text));
    const old=await db(env,"SELECT payload FROM nous_entries WHERE id=? AND kind='shoppingrule'",id).first();
    const prior=old?JSON.parse(old.payload):null,q={text:p.text.trim(),days:p.days,quantity:p.quantity,nextAt:prior?.days===p.days?prior.nextAt:now};
    await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at",id,u.id,shared?c.id:null,"shoppingrule",JSON.stringify(q),now,now).run();return json({id});
   }
   if(data.kind==="shopping"){
   const p=data.payload;
   if(p.itemId){
    if(!string(p.itemId,100)||!["check","uncheck","remove","quantity"].includes(p.action))return fail("Action invalide.");
    const root=await db(env,"SELECT owner_id,couple_id,payload FROM nous_entries WHERE id=? AND kind='shopping'",p.itemId).first();
    if(!root||JSON.parse(root.payload).itemId||(shared?root.couple_id!==c.id:root.couple_id!==null||root.owner_id!==u.id))return fail("Produit introuvable.",404);
    if(p.action==="quantity"&&(!Number.isFinite(p.quantity)||p.quantity<=0||p.quantity>9999||!["unité","g","kg","ml","L","paquet"].includes(p.unit)))return fail("Quantité invalide.");
    const q=JSON.parse(root.payload);
    if(p.action==="remove"){await db(env,"DELETE FROM nous_entries WHERE id=?",p.itemId).run();return json({ok:true});}
    if(p.action==="quantity"){q.quantity=p.quantity;q.unit=p.unit;if(q.source==="menu")q.manual=true;}else q.checked=p.action==="check";
    await db(env,"UPDATE nous_entries SET payload=?,updated_at=? WHERE id=?",JSON.stringify(q),now,p.itemId).run();return json({ok:true});
   }
   if(!string(p.text,160))return fail("Produit invalide.");
   if(p.quantity!==undefined&&(!Number.isFinite(p.quantity)||p.quantity<=0||p.quantity>9999))return fail("Quantité invalide.");
   const norm=x=>String(x).trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/œ/g,"oe");
   const existing=await db(env,"SELECT id,payload FROM nous_entries WHERE kind='shopping' AND ((?=0 AND owner_id=? AND couple_id IS NULL) OR (?=1 AND couple_id=?))",shared?1:0,u.id,shared?1:0,shared?c.id:"").all();
   const same=existing.results.find(e=>{let q=JSON.parse(e.payload);return !q.itemId&&q.text&&norm(q.text)===norm(p.text)});
   if(same){let q=JSON.parse(same.payload);if(q.checked||q.source==="menu"&&!q.manual){q.checked=false;if(q.source==="menu")q.manual=true;await db(env,"UPDATE nous_entries SET payload=?,updated_at=? WHERE id=?",JSON.stringify(q),now,same.id).run()}return json({id:same.id});}
  }
  if(data.kind==="connection"&&data.payload.safeType){
   const p=data.payload;
   if(p.safeType==="limits"||p.safeType==="preferences"){if(shared)return fail("Ces données sont personnelles.");}
   if(p.safeType==="preferences"){
    if(!Array.isArray(p.tags)||p.tags.length>8||p.tags.some(x=>!["cozy","creative","playful","outside","food","talk","music","relax"].includes(x))||typeof p.match!=="boolean")return fail("Préférences invalides.");
    await db(env,"DELETE FROM nous_entries WHERE kind='connection' AND owner_id=? AND couple_id IS NULL AND json_extract(payload,'$.safeType')='preferences'",u.id).run();
   }
   if(p.safeType==="challenge"){
    if(!shared||!string(p.text,250))return fail("Défi invalide.");
   }
   if(p.safeType==="challengeDone"||p.safeType==="challengeAccept"){
    if(!shared||!string(p.challengeId,100))return fail("Défi invalide.");
    const root=await db(env,"SELECT owner_id,payload FROM nous_entries WHERE id=? AND kind='connection' AND couple_id=?",p.challengeId,c.id).first();
    if(!root||JSON.parse(root.payload).safeType!=="challenge")return fail("Défi introuvable.",404);
    if(p.safeType==="challengeAccept"&&root.owner_id===u.id)return fail("Tu as déjà proposé ce défi.");
    const agreed=await db(env,"SELECT id FROM nous_entries WHERE kind='connection' AND couple_id=? AND owner_id=? AND json_extract(payload,'$.safeType')='challengeAccept' AND json_extract(payload,'$.challengeId')=?",c.id,root.owner_id===u.id?c.partner_id:u.id,p.challengeId).first();
    if(p.safeType==="challengeDone"&&!agreed)return fail("Le défi doit d’abord être accepté.");
    const old=await db(env,"SELECT id FROM nous_entries WHERE kind='connection' AND couple_id=? AND owner_id=? AND json_extract(payload,'$.safeType')=? AND json_extract(payload,'$.challengeId')=?",c.id,u.id,p.safeType,p.challengeId).first();
    if(old)return json({id:old.id});
   }
   if(p.safeType==="gift"){
    if(!shared||!["note","coupon","letter","mystery","jar"].includes(p.giftType)||!string(p.text,1000)||typeof p.deliverAt!=="string"||(p.deliverAt&&(!Number.isFinite(Date.parse(p.deliverAt))||Date.parse(p.deliverAt)>Date.now()+366*DAY)))return fail("Attention invalide.");
    if(p.giftType==="letter"&&!string(p.title,120))return fail("Titre de lettre invalide.");
    if(p.giftType==="mystery"&&(!string(p.title,120)||!Number.isFinite(Date.parse(p.meetingAt))))return fail("Rendez-vous invalide.");
   }
   if(p.safeType==="giftUsed"){
    if(!shared||!string(p.giftId,100))return fail("Bon invalide.");
    const root=await db(env,"SELECT owner_id,payload FROM nous_entries WHERE id=? AND kind='connection' AND couple_id=?",p.giftId,c.id).first();
    if(!root||root.owner_id===u.id)return fail("Bon introuvable.",404);
    const gift=JSON.parse(root.payload);
    if(gift.safeType!=="gift"||gift.giftType!=="coupon"||(gift.deliverAt&&Date.parse(gift.deliverAt)>Date.now()))return fail("Bon indisponible.");
    const old=await db(env,"SELECT id FROM nous_entries WHERE kind='connection' AND couple_id=? AND owner_id=? AND json_extract(payload,'$.safeType')='giftUsed' AND json_extract(payload,'$.giftId')=?",c.id,u.id,p.giftId).first();
    if(old)return json({id:old.id});
   }
   if(p.safeType==="game"){
    if(!shared||!["who","prefer","know"].includes(p.deck)||!string(p.question,250)||!string(p.round,100)||!Number.isInteger(p.choice)||p.choice<0||p.choice>3)return fail("Réponse de jeu invalide.");
    const old=await db(env,"SELECT id FROM nous_entries WHERE kind='connection' AND couple_id=? AND owner_id=? AND json_extract(payload,'$.safeType')='game' AND json_extract(payload,'$.round')=? AND json_extract(payload,'$.deck')=? AND json_extract(payload,'$.question')=?",c.id,u.id,p.round,p.deck,p.question).first();
    if(old)return fail("Tu as déjà répondu à cette carte.");
   }
  }
  const id=crypto.randomUUID();
  await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,?,?,?,?,?)",id,u.id,shared?c.id:null,data.kind,JSON.stringify(data.payload),now,now).run();
  if(shared&&ctx&&!["fruitpandora","intimatemessage"].includes(data.kind))ctx.waitUntil(entryPush(env,c,u,data.kind,data.payload,id).catch(()=>{}));
  return json({id},201);
 }
 if(method==="POST"&&path.startsWith("/api/entries/")&&path.endsWith("/stock")){
  const id=path.slice(13,-6),p=data;
  const row=await db(env,"SELECT payload,owner_id,couple_id FROM nous_entries WHERE id=? AND kind='meal' AND json_extract(payload,'$.type')='stock' AND ((owner_id=? AND couple_id IS NULL) OR (couple_id=? AND owner_id IN (?,?)))",id,u.id,c?.id||"",u.id,c?.partner_id||"").first();
  if(!row)return fail("Aliment introuvable.",404);
  const scope=" WHERE id=? AND kind='meal' AND json_extract(payload,'$.type')='stock' AND ((owner_id=? AND couple_id IS NULL) OR (couple_id=? AND owner_id IN (?,?)))",args=[id,u.id,c?.id||"",u.id,c?.partner_id||""];
  if(p.action==="remove"){const result=await db(env,"DELETE FROM nous_entries"+scope,...args).run();if(!result.meta?.changes)return fail("Aliment introuvable.",404);return json({ok:true,id});}
  if(p.action!=="update"||!string(p.text,100)||typeof p.quantity!=="string"||p.quantity.length>40||typeof p.day!=="string"||(p.day&&(!/^\d{4}-\d{2}-\d{2}$/.test(p.day)||!Number.isFinite(Date.parse(p.day))||new Date(p.day).toISOString().slice(0,10)!==p.day))||!["fridge","freezer","cupboard"].includes(p.place)||!["dlc","ddm","other"].includes(p.dateType)||typeof p.priority!=="boolean"||(p.lowStock!==undefined&&typeof p.lowStock!=="boolean"))return fail("Aliment ou date invalide.");
  const payload=JSON.stringify({...JSON.parse(row.payload),type:"stock",text:p.text.trim(),quantity:p.quantity.trim(),day:p.day,place:p.place,dateType:p.dateType,priority:p.priority,lowStock:p.lowStock===true});
  const result=await db(env,"UPDATE nous_entries SET payload=?,updated_at=?"+scope,payload,now,...args).run();if(!result.meta?.changes)return fail("Aliment introuvable.",404);return json({ok:true,id});
 }
 if(method==="POST"&&path.startsWith("/api/entries/")&&path.endsWith("/event")){
  const id=path.slice(13,-6),p=data,day=p.day,time=p.time;if(!validFamilyEvent(p))return fail("Personnes ou horaires invalides.");
  if(!string(p.title,120)||typeof day!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day||typeof time!=="string"||(time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))||typeof p.text!=="string"||p.text.length>2000)return fail("Rendez-vous invalide.");
  const row=await db(env,"SELECT payload,couple_id,owner_id FROM nous_entries WHERE id=? AND kind='event' AND (owner_id=? OR (couple_id=? AND owner_id=?))",id,u.id,c?.id||"",c?.partner_id||"").first();
  if(!row||(row.couple_id&&row.couple_id!==c?.id))return fail("Rendez-vous introuvable.",404);
  const old=JSON.parse(row.payload);if(old.eventType==="birthday")return fail("Gère cette date dans les anniversaires.");
  const delegated=row.owner_id!==u.id,permissionId=delegated&&c?await hash("planning-edit:"+row.owner_id+":"+c.id):"";
  const payload=JSON.stringify({...old,title:p.title.trim(),day,time,text:p.text,...(p.people!==undefined?{people:p.people}:{}),...(p.endTime!==undefined?{endTime:p.endTime}:{}),...(p.icon!==undefined?{icon:p.icon}:{}),...(["event","work"].includes(p.eventType)?{eventType:p.eventType}:{})});
  const result=delegated?await db(env,"UPDATE nous_entries SET payload=?,updated_at=? WHERE id=? AND owner_id=? AND couple_id=? AND kind='event' AND EXISTS(SELECT 1 FROM nous_entries WHERE id=? AND owner_id=? AND kind='planning-edit-private')",payload,now,id,row.owner_id,c.id,permissionId,row.owner_id).run():await db(env,"UPDATE nous_entries SET payload=?,updated_at=? WHERE id=? AND owner_id=? AND kind='event'",payload,now,id,u.id).run();
  if(!result.meta?.changes)return fail("Modification non autorisée ou rendez-vous introuvable.",403);
  return json({ok:true,id});
 }
 if(method==="DELETE"&&path.startsWith("/api/entries/")){
  const id=path.slice(13),row=await db(env,"SELECT kind,couple_id,payload FROM nous_entries WHERE id=? AND owner_id=?",id,u.id).first();
  if(row?.kind==="message"){const type=JSON.parse(row.payload).type;if(["voice","photo","video"].includes(type)){if(!c||row.couple_id!==c.id||!env.PHOTOS)return fail("Pièce jointe indisponible.",404);await env.PHOTOS.delete((type==="voice"?"voice/":type==="video"?"message-video/":"message-photo/")+c.id+"/"+id)}}
  await db(env,"DELETE FROM nous_entries WHERE id=? AND owner_id=?",id,u.id).run();
  return json({ok:true});
 }

 if(path==="/api/message-photo"&&method==="POST"){
  if(!c)return fail("Associe ton partenaire d’abord.");
  if(!env.PHOTOS)return fail("Stockage indisponible.",503);
  if(await limited(env,"message-photo:"+u.id,60,DAY))return fail("Limite quotidienne de photos atteinte.",429);
  const max=5*1024*1024,bodyMax=max+32768;
  if(Number(req.headers.get("Content-Length")||0)>bodyMax)return fail("Photo de 5 Mo maximum.",413);
  const contentType=req.headers.get("Content-Type")||"";
  if(!contentType.startsWith("multipart/form-data;")||!req.body)return fail("Photo invalide.");
  const reader=req.body.getReader(),chunks=[];let total=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>bodyMax){await reader.cancel();return fail("Photo de 5 Mo maximum.",413)}chunks.push(value)}}finally{reader.releaseLock()}
  let form;try{form=await new Response(new Blob(chunks),{headers:{"Content-Type":contentType}}).formData()}catch{return fail("Photo invalide.")}
  const file=form.get("image"),text=form.get("text")||"",width=Number(form.get("width")),height=Number(form.get("height"));
  if(!(file instanceof Blob)||file.type!=="image/jpeg"||file.size<12||file.size>max||typeof text!=="string"||text.length>4000||![width,height].every(x=>Number.isInteger(x)&&x>0&&x<=1800))return fail("Photo ou légende invalide.");
  const bytes=new Uint8Array(await file.arrayBuffer());if(bytes[0]!==255||bytes[1]!==216||bytes[2]!==255)return fail("Format JPEG invalide.");
  const id=crypto.randomUUID(),key="message-photo/"+c.id+"/"+id,p={type:"photo",mime:"image/jpeg",size:bytes.length,width,height,text};
  await env.PHOTOS.put(key,bytes,{httpMetadata:{contentType:p.mime}});
  try{await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,?,?,?,?,?)",id,u.id,c.id,"message",JSON.stringify(p),now,now).run()}
  catch(e){await env.PHOTOS.delete(key);throw e}
  if(ctx)ctx.waitUntil(entryPush(env,c,u,"message",p,id).catch(()=>{}));
  return json({id},201);
 }
 if(path.startsWith("/api/message-photo/")&&method==="GET"){
  if(!c||!env.PHOTOS)return fail("Photo introuvable.",404);
  const id=path.slice("/api/message-photo/".length);
  const row=await db(env,"SELECT payload FROM nous_entries WHERE id=? AND kind='message' AND couple_id=?",id,c.id).first();
  if(!row||JSON.parse(row.payload).type!=="photo")return fail("Photo introuvable.",404);
  const obj=await env.PHOTOS.get("message-photo/"+c.id+"/"+id);if(!obj)return fail("Photo introuvable.",404);
  return new Response(obj.body,{headers:{"Content-Type":"image/jpeg","Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'","Content-Length":String(obj.size)}});
 }
 if(path==="/api/message-video"&&method==="POST"){
  if(!c)return fail("Associe ton partenaire d’abord.");
  if(!env.PHOTOS)return fail("Stockage indisponible.",503);
  if(await limited(env,"message-video:"+u.id,20,DAY))return fail("Limite quotidienne de vidéos atteinte.",429);
  const max=20*1024*1024,mime=(req.headers.get("Content-Type")||"").split(";")[0].toLowerCase();
  if(!["video/mp4","video/webm"].includes(mime)||!req.body)return fail("Vidéo MP4 ou WebM uniquement.");
  if(Number(req.headers.get("Content-Length")||0)>max)return fail("Vidéo de 20 Mo maximum.",413);
  const reader=req.body.getReader(),chunks=[];let size=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();return fail("Vidéo de 20 Mo maximum.",413)}chunks.push(value)}}finally{reader.releaseLock()}
  if(size<12)return fail("Vidéo vide ou invalide.");
  const bytes=new Uint8Array(size);let offset=0;for(const x of chunks){bytes.set(x,offset);offset+=x.byteLength}
  const valid=mime==="video/webm"?[26,69,223,163].every((v,i)=>bytes[i]===v):String.fromCharCode(...bytes.slice(4,8))==="ftyp";
  if(!valid)return fail("Format vidéo invalide.");
  const id=crypto.randomUUID(),key="message-video/"+c.id+"/"+id,p={type:"video",mime,size};
  await env.PHOTOS.put(key,bytes,{httpMetadata:{contentType:mime}});
  try{await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,?,?,?,?,?)",id,u.id,c.id,"message",JSON.stringify(p),now,now).run()}
  catch(e){await env.PHOTOS.delete(key);throw e}
  if(ctx)ctx.waitUntil(entryPush(env,c,u,"message",p,id).catch(()=>{}));
  return json({id},201);
 }
 if(path==="/api/voice"&&method==="POST"){
  if(!c)return fail("Associe ton partenaire d’abord.");
  if(!env.PHOTOS)return fail("Stockage indisponible.",503);
  if(await limited(env,"voice:"+u.id,60,DAY))return fail("Limite quotidienne de vocaux atteinte.",429);
  const max=5*1024*1024,mime=(req.headers.get("Content-Type")||"").split(";")[0].toLowerCase(),duration=Number(new URL(req.url).searchParams.get("duration"));
  if(!["audio/webm","audio/mp4","audio/ogg"].includes(mime)||!Number.isInteger(duration)||duration<1||duration>120)return fail("Format audio ou durée invalide.");
  if(Number(req.headers.get("Content-Length")||0)>max)return fail("Vocal de 5 Mo maximum.",413);
  if(!req.body)return fail("Vocal vide.");
  const reader=req.body.getReader(),chunks=[];let size=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();return fail("Vocal de 5 Mo maximum.",413)}chunks.push(value)}}finally{reader.releaseLock()}
  if(size<12)return fail("Vocal vide ou invalide.");
  const bytes=new Uint8Array(size);let offset=0;for(const x of chunks){bytes.set(x,offset);offset+=x.byteLength}
  const valid=mime==="audio/webm"?[26,69,223,163].every((v,i)=>bytes[i]===v):mime==="audio/ogg"?String.fromCharCode(...bytes.slice(0,4))==="OggS":String.fromCharCode(...bytes.slice(4,8))==="ftyp";
  if(!valid)return fail("Format audio invalide.");
  const id=crypto.randomUUID(),key="voice/"+c.id+"/"+id;
  await env.PHOTOS.put(key,bytes,{httpMetadata:{contentType:mime}});
  try{await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,?,?,?,?,?)",id,u.id,c.id,"message",JSON.stringify({type:"voice",duration,mime,size}),now,now).run()}
  catch(e){await env.PHOTOS.delete(key);throw e}
  if(ctx)ctx.waitUntil(entryPush(env,c,u,"message",{type:"voice"},id).catch(()=>{}));
  return json({id},201);
 }
 if((path.startsWith("/api/voice/")||path.startsWith("/api/message-video/"))&&method==="GET"){
  if(!c||!env.PHOTOS)return fail("Vocal introuvable.",404);
  const video=path.startsWith("/api/message-video/"),prefix=video?"message-video/":"voice/",id=path.slice(("/api/"+prefix).length);
  const row=await db(env,"SELECT payload FROM nous_entries WHERE id=? AND kind='message' AND couple_id=?",id,c.id).first();
  if(!row)return fail("Vocal introuvable.",404);
  const p=JSON.parse(row.payload);
  if(p.type!==(video?"video":"voice")||!(video?["video/mp4","video/webm"]:["audio/webm","audio/mp4","audio/ogg"]).includes(p.mime))return fail("Média introuvable.",404);
  const obj=await env.PHOTOS.get(prefix+c.id+"/"+id);if(!obj)return fail("Vocal introuvable.",404);
  const headers={"Content-Type":p.mime,"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'","Accept-Ranges":"bytes"};
  const range=req.headers.get("Range"),size=obj.size;
  if(range){
   const m=/^bytes=([0-9]*)-([0-9]*)$/.exec(range);let start=0,end=size-1;
   if(m&&(m[1]||m[2])){if(m[1]){start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]))}else start=Math.max(0,size-Number(m[2]))}
   if(!m||(!m[1]&&!m[2])||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||end<start){await obj.body.cancel();return new Response(null,{status:416,headers:{...headers,"Content-Range":"bytes */"+size}})}
   const bytes=await obj.arrayBuffer();return new Response(bytes.slice(start,end+1),{status:206,headers:{...headers,"Content-Range":"bytes "+start+"-"+end+"/"+size,"Content-Length":String(end-start+1)}})
  }
  return new Response(obj.body,{headers:{...headers,"Content-Length":String(size)}});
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

const harmonyShapes=[["#8e9069",[[78,108,71,111,65,117,63,121,63,129,65,134,63,146,60,135,54,130,50,129,50,137,52,141,55,144,61,146,64,149,67,156,73,162,74,162,70,157,70,152,73,149,77,148,81,144,83,136,76,137,71,141,68,153,66,151,65,147,65,138,67,134,75,128,78,122],[156,48,141,40,126,38,109,42,96,50,84,64,79,77,78,89,81,99,85,106,91,112,101,117,95,109,91,99,90,87,92,78,98,67,108,57,119,51,131,49,142,51,151,55,163,65,172,78,174,79,168,62,164,56]]],["#d7b78d",[[105,189,106,196,109,203,115,208,122,209,128,207,132,203,135,195,138,192,141,194,141,197,134,204,138,203,143,197,142,192,137,191,136,189],[122,172,122,176,118,181,119,185,120,182,124,178,124,174],[130,171,129,171,130,176,126,181,126,185,133,177,133,175],[94,85,94,95,103,98,114,106,116,106,121,102,109,92],[73,84,58,90,45,102,38,115,36,122,36,139,38,147,44,159,56,172,62,176,72,180,85,181,98,178,126,165,103,165,89,168,77,168,62,163,55,158,48,150,43,138,43,128,46,118,51,110,60,101,66,97,74,94,79,95,77,89,77,84]]],["#c77950",[[104,142,102,147,102,161,109,160,129,161,139,164,157,173,158,160,154,148,142,135,128,125,125,125,116,131],[130,147,134,147,136,149,136,153,134,155,128,155,127,153,127,149],[120,147,124,147,126,149,126,153,124,155,120,155,118,153,118,149],[130,137,134,137,136,139,136,144,134,146,128,146,127,144,127,139],[120,137,124,137,126,139,126,144,124,146,120,146,118,144,118,139],[216,115,209,102,200,93,190,87,181,84,162,84,152,87,134,97,111,115,92,132,88,141,88,163,89,163,91,147,97,137,112,124,126,114,147,130,157,140,162,147,161,136,159,132,154,127,154,113,146,113,145,120,133,110,139,105,154,98,163,96,177,97,183,99,193,105,202,114,208,125,210,133,209,145,205,154,193,167,187,171,177,175,177,183,176,186,194,177,204,168,210,160,215,150,218,140,218,122]]],["#756453",[[173,174,170,164,163,151,160,147,163,163,163,175,158,190,151,200,140,209,126,214,113,213,100,207,92,201,77,185,73,183,79,198,86,208,92,214,107,223,120,226,128,226,141,223,151,218,164,206,171,193,173,184],[169,124,169,144,172,149,197,149,201,145,201,124,198,120,195,119,195,122,192,124,189,122,187,119,182,119,181,122,178,124,175,122,174,119],[174,125,196,125,198,128,198,143,196,146,174,146,172,143,172,128],[181,135,185,138,192,131,194,133,185,142,179,137],[177,115,177,120,180,120,180,115],[190,115,190,120,193,120,193,115]]],["#dfa45b",[[138,78,133,76,121,77,114,83,112,89,123,98,125,98,144,85],[145,66,143,66,141,68,139,73,145,68],[112,66,113,69,118,73,117,69,114,66],[129,59,127,62,128,69,130,67]]]];
const harmonyBackground="#faf2e7";
function harmonySvg(){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" fill="'+harmonyBackground+'"/>'+harmonyShapes.map(([color,polys])=>'<path fill="'+color+'" fill-rule="evenodd" d="'+polys.map(p=>'M'+p[0]+' '+p[1]+p.slice(2).reduce((a,v,i)=>a+(i%2?' '+v:' L'+v),'')+'Z').join(' ')+'"/>').join('')+'</svg>';}
function harmonyPixels(n){
 const bytes=new Uint8Array(n*(1+n*3)),stride=1+n*3;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const k=y*stride+1+x*3;bytes[k]=250;bytes[k+1]=242;bytes[k+2]=231;}
 for(const [color,polys] of harmonyShapes){
 const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16));
 for(let y=0;y<n;y++){let py=(y+.5)*256/n,xs=[];
 for(const p of polys){for(let i=0;i<p.length;i+=2){let j=(i+2)%p.length,ay=p[i+1],by=p[j+1];if((ay>py)!==(by>py))xs.push(p[i]+(py-ay)*(p[j]-p[i])/(by-ay));}}
 xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){let start=Math.max(0,Math.ceil(xs[i]*n/256-.5)),end=Math.min(n,Math.ceil(xs[i+1]*n/256-.5));for(let x=start;x<end;x++){const k=y*stride+1+x*3;bytes.set(rgb,k);}}
 }}
 return bytes;
}
function pngIcon(n){
 const bytes=harmonyPixels(n);
 const u32=v=>[(v>>>24)&255,(v>>>16)&255,(v>>>8)&255,v&255];
 const chunk=(name,data)=>{let t=Array.from(name,c=>c.charCodeAt(0)),crc=0xffffffff;for(const b of [...t,...data]){crc^=b;for(let i=0;i<8;i++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}return [...u32(data.length),...t,...data,...u32((crc^0xffffffff)>>>0)]};
 let z=[0x78,0x01],a=1,b=0;for(let i=0;i<bytes.length;i+=65535){let part=bytes.subarray(i,i+65535),l=part.length;z.push(i+l===bytes.length?1:0,l&255,l>>>8,(~l)&255,((~l)>>>8)&255);for(const v of part){z.push(v);a=(a+v)%65521;b=(b+a)%65521}}z.push(...u32((b<<16)|a));
 return new Uint8Array([137,80,78,71,13,10,26,10,...chunk("IHDR",[...u32(n),...u32(n),8,2,0,0,0]),...chunk("IDAT",z),...chunk("IEND",[])]);
}
export default {async scheduled(event,env,ctx){ctx.waitUntil(runReminders(env,event.scheduledTime).catch(e=>console.error("Mind & Days reminders failed",e?.name||"Error")))},async fetch(req,env,ctx){
 const url=new URL(req.url),path=url.pathname;
 if(url.origin===LEGACY_ORIGIN){
  if(req.method!=="GET"&&req.method!=="HEAD")return fail("Utilise la nouvelle adresse Mind & Days.",410);
  return new Response(null,{status:308,headers:{Location:ORIGIN+url.pathname+url.search,"Cache-Control":"no-store","Referrer-Policy":"no-referrer"}});
 }
 try{
  if(path==="/version"&&req.method==="GET")return json({version:"2026-12-09-illustrations-v27"});
  if(path==="/recettes-mind-days.json"&&(req.method==="GET"||req.method==="HEAD")){if(!env.AVATARS)return new Response("Catalogue indisponible",{status:404});return env.AVATARS.fetch(req);}
  if(path.startsWith("/api/"))return await api(req,env,path,ctx);
  if(/^\/avatars\/avatar-(0[1-9]|1[0-2])\.webp$/.test(path)&&(req.method==="GET"||req.method==="HEAD")){
   if(!env.AVATARS)return new Response("Illustrations indisponibles",{status:503,headers:{"Cache-Control":"no-store"}});
   return env.AVATARS.fetch(req);
  }
  if(path==="/manifest.webmanifest")return new Response(JSON.stringify({id:"/",name:"Mind & Days — La vie, en harmonie",short_name:"Mind & Days",lang:"fr",start_url:"/",scope:"/",display:"standalone",background_color:"#faf3ee",theme_color:"#874b59",icons:[{src:"/icon-192.png?v=mind-days",sizes:"192x192",type:"image/png",purpose:"any"},{src:"/icon-512.png?v=mind-days",sizes:"512x512",type:"image/png",purpose:"any"}]}),{headers:{"Content-Type":"application/manifest+json","Cache-Control":"no-cache"}});
  if(path==="/icon-192.png"||path==="/icon-512.png")return new Response(pngIcon(path.includes("192")?192:512),{headers:{"Content-Type":"image/png","Cache-Control":"public, max-age=86400"}});
  if(path==="/icon.svg")return new Response(harmonySvg(),{headers:{"Content-Type":"image/svg+xml","Cache-Control":"no-cache"}});
  if(path==="/sw.js")return new Response("self.addEventListener(\"install\",()=>self.skipWaiting());\nself.addEventListener(\"activate\",e=>e.waitUntil(self.clients.claim()));\nself.addEventListener(\"fetch\",()=>{});\nconst routes=[\"home\",\"message\",\"surprises\",\"event\",\"birthdays\",\"task\",\"shopping\",\"stock\",\"toi\"];\nself.addEventListener(\"push\",e=>{let p={};try{p=e.data?.json()||{}}catch{};e.waitUntil(self.registration.showNotification(p.title||\"Mind & Days\",{body:p.body||\"Tu as une nouvelle notification.\",icon:\"/icon-192.png?v=mind-days\",badge:\"/icon-192.png?v=mind-days\",tag:p.tag||\"nous\",data:{route:routes.includes(p.route)?p.route:\"home\"}}))});\nself.addEventListener(\"notificationclick\",e=>{e.notification.close();const route=routes.includes(e.notification.data?.route)?e.notification.data.route:\"home\";e.waitUntil((async()=>{const clients=await self.clients.matchAll({type:\"window\",includeUncontrolled:true});const client=clients.find(c=>new URL(c.url).origin===self.location.origin);if(client){await client.focus();client.postMessage({type:\"nous-push-open\",route});return}await self.clients.openWindow(\"/#open=\"+route)})())});\n",{headers:{"Content-Type":"text/javascript","Cache-Control":"no-cache"}});
  if(path==="/fruit-aymeric.js")return new Response(fruitAymericClient,{headers:{"Content-Type":"text/javascript; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
  if(path!=="/")return new Response("Introuvable",{status:404});
  return new Response(app,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff","X-Frame-Options":"DENY","Content-Security-Policy":"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: https://upload.wikimedia.org; media-src 'self' blob:; connect-src 'self' https://commons.wikimedia.org https://api.open-meteo.com https://geocoding-api.open-meteo.com; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"}});
 }catch(e){console.error("Mind & Days request failed",e?.name||"Error");return fail("Service momentanément indisponible.",503);}
}};
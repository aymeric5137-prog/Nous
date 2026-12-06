import { aymericCards } from "./fruit-aymeric-catalogue.js";

const adultKind="fruit-aymeric-adult", customKind="fruit-aymeric-custom", fantasyKind="fruit-aymeric-fantasy";
const levels=new Set(["complicite","frisson","tentation","interdit"]);
const validText=(s,max)=>typeof s==="string"&&s.trim().length>0&&s.length<=max;
const validId=s=>typeof s==="string"&&/^[a-f0-9-]{36}$/i.test(s);
export function resolveAymericTemplate(text,mine,other){
 return String(text).replace(/\{(moi|autre|proposeur|destinataire)\}/g,(_,key)=>key==="moi"||key==="proposeur"?mine:other);
}

// These kinds are intentionally excluded from /api/entries and from entryPush.
export async function fruitAymericAPI({env,method,path,data,u,c,now,db,json,fail,hash}){
 const route=path.slice("/api/fruit-aymeric/".length);
 const adultId=await hash(adultKind+":"+u.id);
 if(route==="activate"&&method==="POST"){
  if(data.adult!==true)return fail("Confirme que tu as 18 ans ou plus.",403);
  await db(env,"INSERT OR IGNORE INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,NULL,?,?,?,?)",adultId,u.id,adultKind,JSON.stringify({adult:true}),now,now).run();
  return json({ok:true});
 }
 if(!await db(env,"SELECT id FROM nous_entries WHERE id=? AND owner_id=? AND kind=? AND couple_id IS NULL",adultId,u.id,adultKind).first())return fail("Espace réservé aux adultes.",403);
 if(route==="catalogue"&&method==="GET")return json({cards:aymericCards});
 // Overrides belong to the authenticated account, never the couple or another player.
 if(route==="catalogue-personnel"){
  const kind="fruit-aymeric-override";
  if(method==="GET"){
   const rows=await db(env,"SELECT payload FROM nous_entries WHERE kind=? AND owner_id=? AND couple_id IS NULL LIMIT 200",kind,u.id).all();
   const overrides=new Map(rows.results.map(r=>JSON.parse(r.payload)).map(p=>[p.cardId,p]));
   return json({cards:aymericCards.map(base=>{
    const p=overrides.get(base.id);
    return p?{...base,text:p.text,level:p.level,disabled:p.disabled===true,modified:true}:{...base,disabled:false,modified:false};
   })});
  }
  if(method!=="POST")return fail("Méthode non autorisée.",405);
  const base=aymericCards.find(x=>x.id===data.cardId);
  if(!base)return fail("Carte introuvable.",404);
  const id=await hash(kind+":"+u.id+":"+base.id);
  if(data.action==="reset"){
   await db(env,"DELETE FROM nous_entries WHERE id=? AND owner_id=? AND kind=? AND couple_id IS NULL",id,u.id,kind).run();
   return json({ok:true});
  }
  if(data.action!=="save"||!validText(data.text,1500)||!levels.has(data.level)||typeof data.disabled!=="boolean")return fail("Carte invalide.");
  const p={cardId:base.id,text:data.text.trim(),level:data.level,disabled:data.disabled};
  await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,NULL,?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated_at=excluded.updated_at WHERE nous_entries.owner_id=excluded.owner_id AND nous_entries.kind=excluded.kind AND nous_entries.couple_id IS NULL",id,u.id,kind,JSON.stringify(p),now,now).run();
  return json({ok:true});
 }
 if(route==="gages"&&method==="GET"){
  const rows=await db(env,"SELECT id,owner_id,couple_id,payload FROM nous_entries WHERE kind=? AND (owner_id=? OR (couple_id=? AND owner_id=? AND json_extract(payload,'$.shared')=1)) ORDER BY created_at DESC LIMIT 200",customKind,u.id,c?.id||"",c?.partner_id||"").all();
  return json({entries:rows.results.map(r=>{const p=JSON.parse(r.payload);return {id:r.id,owner_id:r.owner_id,text:p.text,level:p.level,shared:!!r.couple_id&&r.couple_id===c?.id&&p.shared===true}})});
 }
 if(route==="gages"&&method==="POST"){
  if(data.action==="delete"){
   if(!validId(data.id))return fail("Gage invalide.");
   await db(env,"DELETE FROM nous_entries WHERE id=? AND owner_id=? AND kind=?",data.id,u.id,customKind).run();
   return json({ok:true});
  }
  if(data.action!=="save"||!validText(data.text,1500)||!levels.has(data.level)||typeof data.shared!=="boolean")return fail("Gage invalide.");
  if(data.shared&&!c)return fail("Associe ton partenaire pour partager un gage.");
  const scope=data.shared?c.id:null,payload=JSON.stringify({text:data.text.trim(),level:data.level,shared:data.shared});
  if(data.id){
   if(!validId(data.id))return fail("Gage invalide.");
   const old=await db(env,"SELECT id FROM nous_entries WHERE id=? AND owner_id=? AND kind=?",data.id,u.id,customKind).first();
   if(!old)return fail("Gage introuvable.",404);
   await db(env,"UPDATE nous_entries SET couple_id=?,payload=?,updated_at=? WHERE id=? AND owner_id=? AND kind=?",scope,payload,now,data.id,u.id,customKind).run();
   return json({id:data.id});
  }
  const id=crypto.randomUUID();
  await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,?,?,?,?,?)",id,u.id,scope,customKind,payload,now,now).run();
  return json({id},201);
 }
 if(route==="fantasmes"){
  // A fantasy always belongs to the exact linked couple, including its private drafts.
  if(!c)return method==="GET"?json({entries:[],linked:false}):fail("Espace réservé au couple associé.",403);
  if(method==="GET"){
   const rows=await db(env,"SELECT id,owner_id,payload FROM nous_entries WHERE kind=? AND couple_id=? AND (owner_id=? OR (owner_id=? AND json_extract(payload,'$.shared')=1)) ORDER BY created_at DESC LIMIT 200",fantasyKind,c.id,u.id,c.partner_id).all();
   return json({linked:true,entries:rows.results.map(r=>{const p=JSON.parse(r.payload);return {id:r.id,owner_id:r.owner_id,text:p.text,shared:p.shared===true,realized:p.realized===true,interest:p.interest===true}})});
  }
  if(method!=="POST")return fail("Méthode non autorisée.",405);
  if(data.action==="delete"){
   if(!validId(data.id))return fail("Fantasme invalide.");
   await db(env,"DELETE FROM nous_entries WHERE id=? AND owner_id=? AND kind=? AND couple_id=?",data.id,u.id,fantasyKind,c.id).run();
   return json({ok:true});
  }
  if(data.action==="interest"){
   if(!validId(data.id)||typeof data.interest!=="boolean")return fail("Choix invalide.");
   const row=await db(env,"UPDATE nous_entries SET payload=json_set(payload,'$.interest',json(?)),updated_at=? WHERE id=? AND owner_id=? AND kind=? AND couple_id=? AND json_extract(payload,'$.shared')=1 RETURNING id",JSON.stringify(data.interest),now,data.id,c.partner_id,fantasyKind,c.id).first();
   if(!row)return fail("Fantasme indisponible.",404);
   return json({ok:true});
  }
  if(data.action!=="save"||!validText(data.text,4000)||typeof data.shared!=="boolean"||typeof data.realized!=="boolean")return fail("Fantasme invalide.");
  let p={text:data.text.trim(),shared:data.shared,realized:data.realized,interest:false};
  if(data.id){
   if(!validId(data.id))return fail("Fantasme invalide.");
   const old=await db(env,"SELECT payload FROM nous_entries WHERE id=? AND owner_id=? AND kind=? AND couple_id=?",data.id,u.id,fantasyKind,c.id).first();
   if(!old)return fail("Fantasme introuvable.",404);
   const previous=JSON.parse(old.payload);
   p.interest=p.shared&&previous.shared===true&&previous.text===p.text&&previous.interest===true;
   await db(env,"UPDATE nous_entries SET payload=?,updated_at=? WHERE id=? AND owner_id=? AND kind=? AND couple_id=?",JSON.stringify(p),now,data.id,u.id,fantasyKind,c.id).run();
   return json({id:data.id});
  }
  const id=crypto.randomUUID();
  await db(env,"INSERT INTO nous_entries(id,owner_id,couple_id,kind,payload,created_at,updated_at) VALUES(?,?,?,?,?,?,?)",id,u.id,c.id,fantasyKind,JSON.stringify(p),now,now).run();
  return json({id},201);
 }
 return fail("Page introuvable.",404);
}

import {test} from "node:test";
import assert from "node:assert/strict";
import {app} from "../src/app.js";
const js=app.match(/<script>([\s\S]*?)<\/script>/)[1];
const dayKey=(d=new Date(2026,11,6,12))=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const localDay=d=>new Date(d+"T12:00:00");
const addDays=(d,n)=>{let x=localDay(d);x.setDate(x.getDate()+n);return dayKey(x)};
const dayDiff=(a,b)=>(Date.parse(a)-Date.parse(b))/86400000;
const f=new Function("dayKey","localDay","addDays","dayDiff",js.slice(js.indexOf("function houseAddMonths"),js.indexOf("function houseName"))+";return {houseDue,houseTasks,houseNext,houseAssigned}")(dayKey,localDay,addDays,dayDiff);
test("calendar recurrence clamps month end and leap day",()=>{
 const r={key:"r",room:"general",assignee:"common",start:"2026-01-31",repeat:"monthly"};
 assert.ok(f.houseDue(r,"2026-02-28",[]));
 assert.ok(!f.houseDue(r,"2026-02-27",[]));
 assert.ok(f.houseDue({...r,repeat:"halfyear"},"2026-07-31",[]));
 assert.ok(f.houseDue({...r,repeat:"yearly",start:"2024-02-29"},"2025-02-28",[]));
});
test("biweekly recurrence and one overdue occurrence",()=>{
 const r={key:"r",room:"general",assignee:"common",start:"2026-01-31",repeat:"monthly"};
 const data={rooms:[],members:[],routines:[r],occ:[]};
 assert.ok(f.houseDue({...r,repeat:"biweekly",start:"2026-12-06"},"2026-12-20",[]));
 assert.ok(!f.houseDue({...r,repeat:"biweekly",start:"2026-12-06"},"2026-12-13",[]));
 assert.equal(f.houseTasks(data,"2026-12-06")[0].day,"2026-11-30");
 const done={...data,occ:[{routine:"r",day:"2026-11-30",action:"done",completed:"2026-12-06"}]};
 assert.equal(f.houseTasks(done,"2026-12-06").length,0);
 assert.equal(f.houseNext(done,r,"2026-12-06"),"2026-12-31");
 assert.equal(f.houseTasks({...data,routines:[{...r,room:"deleted"}]},"2026-12-06").length,0);
});
test("task library includes laundry and shopping",()=>{
 const library=new Function(js.slice(js.indexOf("const coconGroups="),js.indexOf("function coconAllowed"))+";return coconLibrary")();
 assert.ok(library.length>=200);
 assert.ok(library.some(t=>t.text==="Repasser le linge"));
 assert.ok(library.some(t=>t.text==="Faire la liste de courses"));
 assert.equal(new Set(library.map(t=>t.id)).size,library.length);
});
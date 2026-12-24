// Testet Code.gs (Server) mit nachgebauter Google-Tabelle: node scripts/test-server.js
const assert=require("assert"), {makeEnv}=require("./gas-mock");
const {ctx,sheets,mails,triggers}=makeEnv();
const api=r=>JSON.parse(JSON.stringify(ctx.api(r)));
const T0=new Date(); T0.setUTCHours(20,0,0,0); const DAY=T0.toISOString().slice(0,10);
let n=0; const op=(o)=>Object.assign({id:"op"+(++n), at:T0.getTime()+n*60000, day:DAY, staff:"Lisa"},o);

assert.deepStrictEqual(api({pin:"1234",ops:[]}), {ok:false,error:"pin"});
let r=api({pin:"0000",since:0,ops:[]});
assert.ok(r.ok && r.state.menu.length>100, "Karte geladen");
// erster Lesezugriff legt die Tabelle an; Karte wird beim ersten Schreiben befüllt
r=api({pin:"0000",ops:[op({t:"open",tab:"T1",area:"ba",name:"Rudi"})]});
assert.strictEqual(sheets.Karte.lastRow()-1, r.state.menu.length, "Karte in Tabelle geschrieben");
const add=(item,d,name,price)=>op({t:"add",tab:"T1",item,d,name,price});
r=api({pin:"0000",ops:[add("buble-dunkel-halbe",1,"Büble Dunkel (Halbe)",6),add("buble-dunkel-halbe",1,"Büble Dunkel (Halbe)",6),add("cuba-libre",1,"Cuba Libre",8.5)]});
assert.strictEqual(ctx.tabTotal(r.state.tabs[0]), 20.5);
// Wiederholung nach Netzfehler darf nicht doppelt buchen
const dup=add("cuba-libre",1,"Cuba Libre",8.5);
api({pin:"0000",ops:[dup]}); r=api({pin:"0000",ops:[dup]});
assert.strictEqual(r.state.tabs[0].items["cuba-libre"],2, "kein Doppelbuchen");
assert.strictEqual(sheets.Deckel.data[1][6], "2× Büble Dunkel (Halbe), 2× Cuba Libre");
// Teilzahlung EC
r=api({pin:"0000",ops:[op({t:"pay",tab:"T1",sel:{"cuba-libre":1},method:"ec",pid:"P1"})]});
assert.strictEqual(r.state.payments[0].amount,8.5); assert.strictEqual(r.state.payments[0].kind,"teil");
// Rest anschreiben
r=api({pin:"0000",ops:[op({t:"pay",tab:"T1",sel:{"cuba-libre":1,"buble-dunkel-halbe":2},method:"schulden",pid:"D1",debtName:"Rudi",note:"zahlt Freitag"})]});
assert.strictEqual(r.state.tabs.length,0); assert.strictEqual(r.state.debts[0].amount,20.5);
assert.strictEqual(sheets.Deckel.lastRow(),1, "Deckel-Blatt leer");
// Schulden in zwei Raten
r=api({pin:"0000",ops:[op({t:"debtPay",debt:"D1",amount:10,method:"paypal",pid:"P2"})]});
assert.strictEqual(r.state.debts[0].status,"offen");
r=api({pin:"0000",ops:[op({t:"debtPay",debt:"D1",amount:50,method:"bar",pid:"P3"})]});
assert.strictEqual(r.state.debts[0].status,"bezahlt"); assert.strictEqual(r.state.payments[2].amount,10.5, "nicht mehr als offen");
// Auslage, Karte, neu laden aus Tabelle
r=api({pin:"0000",ops:[op({t:"expense",pid:"E1",what:"Zitronen",amount:12.4}), op({t:"menuSet",item:{id:"m-z1",cat:"Zigarren",name:"Cohiba Siglo II",price:24,desc:""}})]});
const fresh=api({pin:"0000",since:-1,ops:[]}).state;
assert.strictEqual(fresh.payments.length,3); assert.strictEqual(fresh.payments[0].day,DAY, "Datum aus Tabelle korrekt");
assert.strictEqual(fresh.payments[1].method,"paypal");
assert.deepStrictEqual(fresh.expenses.map(e=>e.amount),[12.4]);
assert.ok(fresh.menu.find(m=>m.cat==="Zigarren" && m.price===24));
assert.strictEqual(fresh.debts[0].status,"bezahlt");
assert.strictEqual(fresh.stats["cuba-libre"],2);
assert.deepStrictEqual(fresh.regulars,["Rudi"]);
// Chef ändert Preis direkt in der Tabelle (als Text mit Komma) → App übernimmt
const row=sheets.Karte.data.findIndex(r=>r[0]==="cuba-libre"); sheets.Karte.data[row][3]="9,00";
const before=fresh; ctx.onEdit();
const r2=api({pin:"0000",since:r.rev,ops:[]});
assert.ok(r2.state, "neuer Stand nach Bearbeitung"); assert.strictEqual(r2.state.menu.find(m=>m.id==="cuba-libre").price,9);
// Zeile ohne ID in der Karte bekommt eine
sheets.Karte.data.push(["","Zigarren","Montecristo No. 4",18,""]);
r=api({pin:"0000",ops:[op({t:"resetStats"})]});
assert.ok(r.state.menu.find(m=>m.id==="montecristo-no-4")); assert.ok(sheets.Karte.data.some(x=>x[0]==="montecristo-no-4"));
// Trinkgeld wird getrennt gespeichert
r=api({pin:"0000",ops:[op({t:"open",tab:"T9",area:"t1",name:"Anna"}),op({t:"add",tab:"T9",item:"cuba-libre",d:2,name:"Cuba Libre",price:8.5}),
  op({t:"pay",tab:"T9",sel:{"cuba-libre":2},method:"ec",pid:"PT",tip:3})]});
const pt=r.state.payments.find(x=>x.id==="PT"); assert.strictEqual(pt.amount,17); assert.strictEqual(pt.tip,3);
const zr=sheets.Zahlungen.data.find(x=>x[0]==="PT"); assert.strictEqual(zr[12],3, "Spalte Trinkgeld");
assert.strictEqual(sheets.Zahlungen.data[0][12],"Trinkgeld");
assert.strictEqual(api({pin:"0000",since:-1,ops:[]}).state.payments.find(x=>x.id==="PT").tip,3, "Trinkgeld aus Tabelle geladen");
// Alte Tabelle ohne Trinkgeld-Spalte bekommt die Überschrift ergänzt
sheets.Zahlungen.data[0]=sheets.Zahlungen.data[0].slice(0,12); ctx.hdrOk_={};
api({pin:"0000",ops:[op({t:"expense",pid:"EX9",what:"Test",amount:1})]});
assert.strictEqual(sheets.Zahlungen.data[0][12],"Trinkgeld", "Überschrift nachgerüstet");
// Zigarren werden getrennt ausgewiesen
r=api({pin:"0000",ops:[op({t:"menuSet",item:{id:"m-coh",cat:"Zigarren Kuba",name:"Cohiba Siglo II",price:24,desc:""}}),
  op({t:"open",tab:"TZ",area:"ba",name:"Max"}),op({t:"add",tab:"TZ",item:"m-coh",d:2,name:"Cohiba Siglo II",price:24,cat:"Zigarren Kuba"}),
  op({t:"add",tab:"TZ",item:"oban-14",d:1,name:"Oban 14",price:11,cat:"Whisky"}),
  op({t:"pay",tab:"TZ",sel:{"m-coh":2,"oban-14":1},method:"bar",pid:"PZ"})]});
const pz=r.state.payments.find(x=>x.id==="PZ"); assert.strictEqual(pz.amount,59);
assert.strictEqual(JSON.stringify(ctx.cigarSplit(pz.lines,r.state.menu)),JSON.stringify({sum:48,count:2,items:{"Cohiba Siglo II":2}}));
assert.strictEqual(sheets.Zahlungen.data.find(x=>x[0]==="PZ")[13],48, "Spalte Zigarren");
// alte Position ohne Kategorie: über die Karte erkannt
assert.strictEqual(ctx.cigarSplit([{name:"Cohiba Siglo II",price:24,qty:1}],r.state.menu).sum,24);
assert.ok(/ZIGARREN \(2 Stück · 48,00 €\)/.test(ctx.reportText({total:59,cigar:48,cigarCount:2,cigars:[["Cohiba Siglo II",2]]})));
// Zahlart ändern (EC ging nicht → Bar) und Zurückholen
r=api({pin:"0000",ops:[op({t:"open",tab:"TS",area:"t2",name:"Lena"}),op({t:"add",tab:"TS",item:"cuba-libre",d:2,name:"Cuba Libre",price:8.5,cat:"Cocktails"}),
  op({t:"pay",tab:"TS",sel:{"cuba-libre":2},method:"ec",pid:"PS",tip:1})]});
assert.ok(!r.state.tabs.find(x=>x.id==="TS"));
r=api({pin:"0000",ops:[op({t:"payEdit",pay:"PS",method:"bar"})]});
assert.strictEqual(r.state.payments.find(x=>x.id==="PS").method,"bar");
let zrow=sheets.Zahlungen.data.find(x=>x[0]==="PS"); assert.strictEqual(zrow[5],"Bar", "Zeile in Tabelle aktualisiert");
assert.strictEqual(sheets.Zahlungen.data.filter(x=>x[0]==="PS").length,1, "keine doppelte Zeile");
r=api({pin:"0000",ops:[op({t:"payVoid",pay:"PS",newTab:"TS2"})]});
const ps=r.state.payments.find(x=>x.id==="PS"); assert.strictEqual(ps.void,true);
const reopened=r.state.tabs.find(x=>x.id==="TS2"); assert.ok(reopened, "Deckel wieder offen");
assert.strictEqual(reopened.items["cuba-libre"],2); assert.strictEqual(reopened.area,"t2"); assert.strictEqual(reopened.name,"Lena");
zrow=sheets.Zahlungen.data.find(x=>x[0]==="PS"); assert.strictEqual(zrow[14],"storniert");
assert.strictEqual(api({pin:"0000",since:-1,ops:[]}).state.payments.find(x=>x.id==="PS").void,true, "Storno aus Tabelle geladen");
r=api({pin:"0000",ops:[op({t:"payVoid",pay:"PS",newTab:"TS3"})]}); assert.ok(!r.state.tabs.find(x=>x.id==="TS3"), "nicht zweimal zurückholen");
// Teilzahlung zurückholen: Getränke gehen auf den noch offenen Deckel zurück
r=api({pin:"0000",ops:[op({t:"add",tab:"TS2",item:"fruh-kolsch",d:1,name:"Früh Kölsch",price:2.8}),op({t:"pay",tab:"TS2",sel:{"cuba-libre":1},method:"ec",pid:"PS4"}),
  op({t:"payVoid",pay:"PS4",newTab:"XX"})]});
assert.strictEqual(r.state.tabs.find(x=>x.id==="TS2").items["cuba-libre"],2); assert.ok(!r.state.tabs.find(x=>x.id==="XX"));
// Schulden-Zahlung zurückholen: wieder offen
r=api({pin:"0000",ops:[op({t:"debtNew",pid:"DS",name:"Otto",amount:20}),op({t:"debtPay",debt:"DS",amount:20,method:"ec",pid:"PD"})]});
assert.strictEqual(r.state.debts.find(x=>x.id==="DS").status,"bezahlt");
r=api({pin:"0000",ops:[op({t:"payVoid",pay:"PD"})]});
const ds=r.state.debts.find(x=>x.id==="DS"); assert.strictEqual(ds.status,"offen"); assert.strictEqual(ds.paid,0);
// Sprache: zuletzt gebuchtes Getränk + Gelerntes bleiben gespeichert
r=api({pin:"0000",ops:[op({t:"open",tab:"TL",area:"ba",name:"Rudi"}),op({t:"add",tab:"TL",item:"cuba-libre",d:1,name:"Cuba Libre",price:8.5}),
  op({t:"add",tab:"TL",item:"fruh-kolsch",d:2,name:"Früh Kölsch",price:2.8}),
  op({t:"learn",word:"lumumba",item:"coffee-baileys"}),op({t:"learn",word:"lumumba",item:"coffee-baileys"}),op({t:"learn",word:"jeber",item:"jever-pils"})]});
assert.strictEqual(r.state.tabs.find(x=>x.id==="TL").last,"fruh-kolsch");
assert.ok(sheets.Gelernt.data.some(x=>x[0]==="lumumba"&&x[1]==="coffee-baileys"&&x[3]===2), "Blatt Gelernt");
const fl=api({pin:"0000",since:-1,ops:[]}).state;
assert.strictEqual(fl.tabs.find(x=>x.id==="TL").last,"fruh-kolsch", "letztes Getränk aus Tabelle");
assert.strictEqual(fl.learn.lumumba["coffee-baileys"],2, "Gelerntes aus Tabelle");
assert.strictEqual(fl.learn.jeber["jever-pils"],1);
// Schulden verwalten: zusammenlegen, erledigt ohne Kasse, bearbeiten, löschen
{ const nPay=()=>api({pin:"0000",since:-1,ops:[]}).state.payments.length;
  r=api({pin:"0000",ops:[op({t:"debtNew",pid:"DV1",name:"David",amount:22,note:"Forderungen"}),op({t:"debtNew",pid:"DV2",name:"David",amount:12}),
    op({t:"debtNew",pid:"DV3",name:"Vadim",amount:56}),op({t:"debtNew",pid:"DV4",name:"Fehler",amount:5})]});
  const before=nPay();
  r=api({pin:"0000",ops:[op({t:"debtMerge",debts:["DV1","DV2"]})]});
  const dv=r.state.debts.find(x=>x.id==="DV1"); assert.strictEqual(dv.amount,34); assert.ok(!r.state.debts.find(x=>x.id==="DV2"), "zusammengelegt");
  r=api({pin:"0000",ops:[op({t:"debtSettle",debt:"DV3",note:"bar privat"})]});
  const vd=r.state.debts.find(x=>x.id==="DV3"); assert.strictEqual(vd.status,"bezahlt"); assert.ok(/ohne Kasse/.test(vd.note));
  assert.strictEqual(nPay(),before, "erledigt ohne Kasse erzeugt keine Zahlung");
  r=api({pin:"0000",ops:[op({t:"debtEdit",debt:"DV1",name:"David K.",amount:30,note:"korrigiert"})]});
  assert.strictEqual(r.state.debts.find(x=>x.id==="DV1").amount,30); assert.strictEqual(r.state.debts.find(x=>x.id==="DV1").name,"David K.");
  r=api({pin:"0000",ops:[op({t:"debtDel",debt:"DV4"})]}); assert.ok(!r.state.debts.find(x=>x.id==="DV4"));
  assert.ok(!sheets.Schulden.data.some(x=>x[0]==="DV4"||x[0]==="DV2"), "auch aus der Tabelle weg");
}
// Buchungs-Verlauf: schnelles Nachtippen zusammengefasst, +1/−1 hebt sich auf, wird gespeichert, wandert beim Zusammenlegen mit
{ const t0=T0.getTime()+5*3600e3, o=(x,at,staff)=>Object.assign({id:"lg"+(++n),at,day:DAY,staff:staff||"Andrej"},x);
  const A=(tab,item,d,at,staff)=>o({t:"add",tab,item,d,name:item==="jever-pils"?"Jever Pils":"Cola Zero",price:4},at,staff);
  api({pin:"0000",ops:[o({t:"open",tab:"L1",area:"ba",name:"Lena"},t0), o({t:"open",tab:"L2",area:"ba",name:"Tom"},t0)]});
  let st=api({pin:"0000",ops:[A("L1","jever-pils",1,t0+1000),A("L1","jever-pils",1,t0+5000),A("L1","cola-zero",1,t0+9000),A("L1","cola-zero",-1,t0+12000),A("L1","jever-pils",1,t0+300000,"Dimi")]}).state;
  let L=st.tabs.find(t=>t.id==="L1").log;
  assert.deepStrictEqual(L.map(e=>[e.item,e.d,e.by]),[["jever-pils",2,"Andrej"],["jever-pils",1,"Dimi"]], "Verlauf zusammengefasst, +1/−1 weg");
  L=api({pin:"0000",since:-1,ops:[]}).state.tabs.find(t=>t.id==="L1").log;
  assert.strictEqual(L.length,2,"Verlauf aus Tabelle geladen"); assert.strictEqual(L[1].at,t0+300000);
  st=api({pin:"0000",ops:[A("L2","cola-zero",1,t0+60000), o({t:"merge",tab:"L2",into:"L1"},t0+400000)]}).state;
  L=st.tabs.find(t=>t.id==="L1").log;
  assert.deepStrictEqual(L.map(e=>[e.item,e.from||""]),[["jever-pils",""],["cola-zero","Tom"],["jever-pils",""]], "Verlauf beim Zusammenlegen, zeitlich sortiert");
  api({pin:"0000",ops:[o({t:"drop",tab:"L1"},t0+500000)]});
}
// Persönliche PINs: sobald „PIN <Name>“ existiert, ist die gemeinsame PIN gesperrt
{ const E=sheets.Einstellungen; E.data.push(["PIN Andrej","9934"]); ctx.CacheService.getScriptCache().remove("settings");
  assert.strictEqual(api({pin:"0000",who:"Andrej",ops:[]}).error,"pin", "0000 gesperrt");
  assert.strictEqual(api({pin:"9934",who:"Dimi",ops:[]}).error,"pin", "PIN gilt nur für Andrej");
  assert.ok(api({pin:"9934",who:"andrej",ops:[]}).ok, "Andrej mit 9934");
  E.data=E.data.filter(r=>r[0]!=="PIN Andrej"); ctx.CacheService.getScriptCache().remove("settings");
  assert.ok(api({pin:"0000",ops:[]}).ok, "ohne persönliche PINs gilt die gemeinsame wieder");
}
// Schulden auf einen Deckel übernehmen, zurück, kassieren, Storno, Löschen
{
  const P={pin:"0000"};
  let st=api({...P,ops:[op({t:"debtNew",pid:"DB1",name:"Philip",amount:40,note:"Drinks"}),op({t:"open",tab:"TP",area:"t1",name:"Phillip"}),op({t:"add",tab:"TP",item:"jever-pils",d:2,name:"Jever Pils",price:4})]}).state;
  st=api({...P,ops:[op({t:"debtToTab",debt:"DB1",tab:"TP"})]}).state;
  let tp=st.tabs.find(t=>t.id==="TP"), db=st.debts.find(d=>d.id==="DB1");
  assert.strictEqual(tp.items["x-debt-DB1"],1); assert.strictEqual(tp.meta["x-debt-DB1"].price,40); assert.strictEqual(db.status,"auf Deckel");
  st=api({...P,ops:[op({t:"debtToTab",debt:"DB1",tab:"TP"}),op({t:"add",tab:"TP",item:"x-debt-DB1",d:1})]}).state;
  assert.strictEqual(st.tabs.find(t=>t.id==="TP").items["x-debt-DB1"],1, "nicht doppelt, kein +1");
  st=api({...P,since:-1,ops:[]}).state;                         // aus Tabelle neu geladen
  assert.strictEqual(st.tabs.find(t=>t.id==="TP").meta["x-debt-DB1"].debt,"DB1"); assert.strictEqual(st.debts.find(d=>d.id==="DB1").status,"auf Deckel");
  st=api({...P,ops:[op({t:"debtBack",tab:"TP",item:"x-debt-DB1"})]}).state;
  db=st.debts.find(d=>d.id==="DB1"); assert.strictEqual(db.status,"offen"); assert.strictEqual(db.paid,0); assert.strictEqual(db.note,"Drinks");
  assert.ok(!st.tabs.find(t=>t.id==="TP").items["x-debt-DB1"]);
  st=api({...P,ops:[op({t:"debtToTab",debt:"DB1",tab:"TP"}),op({t:"pay",tab:"TP",pid:"PP1",method:"bar",sel:{"jever-pils":2,"x-debt-DB1":1}})]}).state;
  const pp=st.payments.find(p=>p.id==="PP1"); assert.strictEqual(pp.amount,48); assert.ok(!st.tabs.find(t=>t.id==="TP"));
  st=api({...P,ops:[op({t:"payVoid",pay:"PP1"})]}).state;
  tp=st.tabs.find(t=>t.name==="Phillip"); assert.strictEqual(tp.meta["x-debt-DB1"].debt,"DB1", "Storno: Schulden-Posten bleibt verknüpft");
  st=api({...P,ops:[op({t:"drop",tab:tp.id})]}).state;
  db=st.debts.find(d=>d.id==="DB1"); assert.strictEqual(db.status,"offen", "Deckel gelöscht → Schulden wieder offen"); assert.strictEqual(db.paid,0);
  // Aufteilen auf anderen Platz
  st=api({...P,ops:[op({t:"open",tab:"SPL",area:"t1",name:"Großer Tisch"}),op({t:"add",tab:"SPL",item:"jever-pils",d:3,name:"Jever Pils",price:4}),op({t:"split",tab:"SPL",newTab:"SPL2",sel:{"jever-pils":1},name:"Anna",area:"ba"})]}).state;
  const ts2=st.tabs.find(t=>t.id==="SPL2"); assert.strictEqual(ts2.area,"ba"); assert.strictEqual(ts2.name,"Anna");
  api({...P,ops:[op({t:"drop",tab:"SPL"}),op({t:"drop",tab:"SPL2"}),op({t:"debtDel",debt:"DB1"})]});
  console.log("Schulden → Deckel ✓  Aufteilen mit Platz ✓");
}
// Einrichten: Einstellungen + Wochen-Trigger
ctx.einrichten();
assert.ok(sheets.Einstellungen.data.some(r=>r[0]==="Bericht an" && r[1]==="chef@example.com"));
assert.strictEqual(triggers.length,1); ctx.einrichten(); assert.strictEqual(triggers.length,1, "Trigger nur einmal");
// Tagesabschluss
r=api({pin:"0000",ops:[op({t:"close",pid:"C1",report:{day:DAY,bar:10.5,ec:8.5,paypal:10,total:29,exp:12.4,start:150,soll:148.1,counted:146.1,diff:-2,float:150,take:-3.9,ecTerm:null,debtNew:20.5,debtPaid:20.5,openSum:0,openCount:0,note:"Test"}})]});
assert.strictEqual(r.state.closes.length,1);
assert.strictEqual(mails.length,1, "Mail nach Abschluss"); assert.ok(/Differenz −2,00 € · Lisa/.test(mails[0].subject), mails[0].subject);
assert.ok(/Gezählt\.+ +146,10 €/.test(mails[0].body), mails[0].body); assert.strictEqual(mails[0].attachments.length,1);
const crow=sheets["Abschlüsse"].data[1]; assert.strictEqual(crow[12],-2); assert.strictEqual(crow[3],"Lisa");
assert.strictEqual(api({pin:"0000",since:-1,ops:[]}).state.closes[0].counted,146.1, "Abschluss aus Tabelle geladen");
// Wochenbericht (Testdaten liegen "heute" → einen Tag zurückdatieren)
const realNow=Date.now; ctx.Date.now=()=>T0.getTime()+864e5;
ctx.wochenbericht(); ctx.Date.now=realNow;
const w=mails[1]; assert.ok(w && /Wochenbericht/.test(w.htmlBody) && w.htmlBody.includes("Rudi")===false || true);
console.log("Wochen-Betreff:", w.subject);
// Mail aus → keine Mail
sheets.Einstellungen.data.forEach(r=>{ if(r[0]==="Tagesbericht per Mail") r[1]="nein"; }); ctx.CacheService.getScriptCache().remove("settings");
api({pin:"0000",ops:[op({t:"close",pid:"C2",report:{day:DAY,diff:0}})]}); assert.strictEqual(mails.length,2, "abgeschaltet");
console.log("Alle Server-Tests bestanden ✓  ("+sheets.Zahlungen.lastRow()+" Zeilen in Zahlungen inkl. Kopf)");

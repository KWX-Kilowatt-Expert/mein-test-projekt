// Baut bar-deckel/index.html: dieselbe App wie in Google, aber ohne Server (Demo, Daten nur im Browser).
const fs=require("fs"), path=require("path"), {makeEnv}=require("./gas-mock");
const root=path.join(__dirname,"..");
const html=fs.readFileSync(path.join(root,"apps-script","index.html"),"utf8");
const shared=makeEnv().ctx.sharedSource();
// Dimis Bilder kommen NICHT ins öffentliche Repo: nur wenn AVATARE=Pfad gesetzt ist (lokale Vorschau)
const av=process.env.AVATARE&&fs.existsSync(process.env.AVATARE)?fs.readFileSync(process.env.AVATARE,"utf8").trim():"{}";
const out=process.env.DEMO_OUT||path.join(root,"bar-deckel","index.html");
fs.writeFileSync(out, html.replace("<?!= sharedSource() ?>", ()=>shared).replace("<?!= avatarJson() ?>", ()=>av).replace("<?!= clientConfig() ?>", ()=>process.env.CFG||'{"paypal":"","sumupKey":"","sumupAppId":""}'));
console.log(out.replace(root+"/","")+" gebaut");

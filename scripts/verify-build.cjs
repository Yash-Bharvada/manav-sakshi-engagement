const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { spawn } = require("node:child_process");
const { createHash } = require("node:crypto");
const ts = require("typescript");
const vm = require("node:vm");

const port = 3131;
const url = "http://127.0.0.1:" + port;
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], {stdio: "inherit", env: {...process.env, NEXT_TELEMETRY_DISABLED:"1"}});
(async()=>{
 try{
   let html;
   for(let n=0;n<100;n++){
     try{const r=await fetch(url);if(r.ok){html=await r.text();break}}catch{}
     await delay(250);
   }
   assert.ok(html,"Production server did not respond");
   assert.ok(html.includes("Manav &amp; Sakshi | Engagement Invitation"));
   for(const label of ["Tap To Reveal","Together with their families","Manav","Sakshi","07 . 02 . 2027","Save the Date","Ceremony","Venue","RSVP"])assert.ok(html.includes(label),label);
   assert.ok(!/wedding/i.test(html),"Unwanted event wording");
   assert.ok(html.includes('data-phase="loading"'));
   assert.ok(html.includes('data-locked="true"'));
   console.log("PASS production SSR and initial gate state");
   for(const name of ["poster.jpg","poster-end.jpg","intro-web.mp4","dance-loop.mp4"]){
     const original=await fs.readFile("public/media/"+name);
     const r=await fetch(url+"/media/"+name,{headers:{Range:"bytes=0-1023"}});
     assert.equal(r.status,206,name);
     const bytes=Buffer.from(await r.arrayBuffer());
     assert.deepEqual(bytes,original.subarray(0,1024),name);
     console.log("PASS media",name,original.length,"bytes SHA256",createHash("sha256").update(original).digest("hex"));
   }
   const source=await fs.readFile("src/config/invitation.ts","utf8");
   const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
   const exports={};vm.runInNewContext(compiled,{exports});
   const {invitation,cueProgress}=exports;
   const c=invitation.cues;
   for(const [at,duration] of [[c.leadIn,c.fadeDuration],[c.groom,c.handwritingDuration],[c.connector,c.connectorDuration],[c.bride,c.handwritingDuration],[c.invitation,c.fadeDuration],[c.date,c.fadeDuration],[c.venue,c.fadeDuration],[c.scroll,c.scrollCueDuration]]){
     assert.equal(cueProgress(at-.01,at,duration),0);
     assert.equal(cueProgress(at,at,duration),0);
     assert.ok(cueProgress(at+duration*.5,at,duration)>.49&&cueProgress(at+duration*.5,at,duration)<.51);
     assert.ok(cueProgress(at+duration+.001,at,duration)>.999);
   }
   console.log("PASS all eight media-clock cue boundaries");
 }finally{server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1})

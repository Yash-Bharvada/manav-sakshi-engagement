const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const path = require("node:path");
const fs = require("node:fs/promises");

const puppeteer = require(process.env.PUPPETEER_MODULE || "puppeteer");
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const port = 3130;
const base = "http://127.0.0.1:" + port;
const out = path.resolve("work/screenshots");
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], {stdio: "inherit", env: {...process.env, NEXT_TELEMETRY_DISABLED:"1"}});
let browser;
async function snapshot(page, name) {
  await page.screenshot({path: path.join(out, name + ".png")});
}
async function test(page, viewport, name, reduced=false) {
  await page.setViewport(viewport);
  if(reduced) await page.emulateMediaFeatures([{name:"prefers-reduced-motion",value:"reduce"}]);
  else await page.emulateMediaFeatures([{name:"prefers-reduced-motion",value:"no-preference"}]);
  await page.goto(base, {waitUntil:"domcontentloaded"});
  await page.waitForSelector('[data-phase="gate"]', {timeout:45000});
  const before=await page.evaluate(()=>({title:document.title, locked:document.querySelector(".opening-hero").dataset.locked, scroll:window.scrollY, stage:document.querySelector(".opening-stage").getBoundingClientRect().width}));
  assert.equal(before.title,"Manav & Sakshi | Engagement Invitation");
  assert.equal(before.locked,"true");
  assert.equal(before.scroll,0);
  if(viewport.width>=600)assert.ok(Math.abs(before.stage-viewport.height*9/16)<2);
  await snapshot(page,name+"-gate");
  if(viewport.isMobile) await page.tap(".reveal-button"); else await page.click(".reveal-button");
  await page.waitForSelector('[data-phase="intro"]', {timeout:18000});
  const v=await page.$eval(".intro-video",video=>({paused:video.paused,muted:video.muted,volume:video.volume,duration:video.duration}));
  assert.equal(v.paused,false);assert.equal(v.muted,false);assert.equal(v.volume,1);assert.ok(v.duration>13);
  await page.waitForFunction(()=>document.querySelector(".intro-video").currentTime>=7.6, {timeout:18000});
  const reveal=await page.evaluate(()=>({lead:Number(getComputedStyle(document.querySelector('[data-cue="lead"]')).opacity),bride:Number(getComputedStyle(document.querySelector('[data-cue="bride"]')).opacity)}));
  assert.ok(reveal.lead>.9);assert.equal(reveal.bride,0);
  await page.waitForFunction(()=>document.querySelector(".intro-video").currentTime>=11.35, {timeout:10000});
  const layout=await page.evaluate(()=>{
    const stage=document.querySelector(".opening-stage").getBoundingClientRect();
    const items=[...document.querySelectorAll("[data-cue]")].map(el=>({cue:el.dataset.cue,opacity:Number(getComputedStyle(el).opacity),left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right,bottom:el.getBoundingClientRect().bottom}));
    return {items,stage:{left:stage.left,right:stage.right,top:stage.top,height:stage.height},locked:document.querySelector(".opening-hero").dataset.locked};
  });
  assert.equal(layout.locked,"true");
  assert.ok(layout.items.every(x=>x.opacity>.95&&x.left>=layout.stage.left-1&&x.right<=layout.stage.right+1&&x.bottom<=layout.stage.top+layout.stage.height*.48+2), JSON.stringify(layout));
  await snapshot(page,name+"-reveal");
  await page.waitForSelector('[data-locked="false"]', {timeout:7000});
  await page.waitForSelector('[data-phase="complete"],[data-phase="loop"]',{timeout:8000});
  assert.equal(await page.$(".sound-button"),null);
  await snapshot(page,name+"-complete");
  await page.evaluate(()=>window.scrollTo(0,window.innerHeight*.55));
  await sleep(500);
  const mid=await page.evaluate(()=>({y:window.scrollY,opacity:Number(getComputedStyle(document.querySelector(".caption-layer")).opacity),scale:getComputedStyle(document.querySelector(".media-stack")).transform}));
  assert.ok(mid.y>0);
  if(!reduced)assert.ok(mid.opacity<.9 && mid.opacity>0.05,JSON.stringify(mid));
  else assert.equal(mid.scale,"none");
  await snapshot(page,name+"-scroll");
  await page.evaluate(()=>window.scrollTo(0,0));await sleep(350);
  const restored=await page.evaluate(()=>({opacity:Number(getComputedStyle(document.querySelector(".caption-layer")).opacity),phase:document.querySelector(".opening-hero").dataset.phase,y:window.scrollY}));
  assert.equal(restored.y,0);assert.ok(restored.opacity>.99);assert.ok(["complete","loop"].includes(restored.phase));
  await page.reload({waitUntil:"domcontentloaded"});
  await page.waitForSelector('[data-phase="gate"]',{timeout:45000});
  assert.equal(await page.evaluate(()=>window.scrollY),0);
  console.log("PASS",name,{media:v,layout:layout.items.map(x=>x.cue),scrollMid:mid,restored});
}
(async()=>{
 await fs.mkdir(out,{recursive:true});
 try{
   for(let i=0;i<100;i++){try{if((await fetch(base)).ok)break}catch{};if(i===99)throw Error("Server unavailable");await sleep(300);}
   browser=await puppeteer.launch({headless:true,executablePath:process.env.CHROME_PATH||"C:/Program Files/Google/Chrome/Application/chrome.exe",userDataDir:path.resolve("work/browser-profile"),args:["--disable-dev-shm-usage","--disable-background-networking","--no-first-run"]});
   const page=await browser.newPage();
   page.on("pageerror",e=>console.log("PAGE ERROR",e.message));
   // The offline verification environment has no font network. The live app still requests Google Fonts.
   if(process.env.OFFLINE_BROWSER==="1"){
     await page.setRequestInterception(true);
     page.on("request",request=>request.url().startsWith("https://fonts.")?request.abort():request.continue());
   }
   for(const [width,height,name] of [[360,800,"mobile-360"],[390,844,"mobile-390"],[1280,800,"desktop"]]){
     await test(page,{width,height,isMobile:width<600,hasTouch:width<600,deviceScaleFactor:1},name);
   }
   await test(page,{width:320,height:568,isMobile:true,hasTouch:true,deviceScaleFactor:1},"compact-reduced",true);
   console.log("ALL VIEWPORTS PASSED");
 }finally{
   if(browser) await browser.close();
   server.kill();
 }
})().catch(e=>{console.error(e);process.exitCode=1});

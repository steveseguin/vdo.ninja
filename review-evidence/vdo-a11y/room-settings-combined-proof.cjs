'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {chromium,firefox}=require(process.env.PLAYWRIGHT_DIR);
const [base,widthFix,closeFix,labelFix,pinFix]=["edc359d71ee51ff902a556c167ae7e07f9ee7cce","dfd1a3a86e4b8ef129d5d9a7644e2b1e358acdf3","cc45521afd4f63d7239b2f61b46c5b257356e4e0","0fb106b590b72c198311bf32255a1c5c5db712ce","0cd1dc484d264ab2c7550920e48fe9749975e091"];
const show=(sha,f)=>execFileSync('git',['show',sha+':'+f],{encoding:'utf8',maxBuffer:32*1024*1024});
const src=show(base,'index.html'),css=show(base,'main.css'),lib=show(base,'lib.js');
const w=show(widthFix,'index.html'), close=show(closeFix,'index.html'), label=show(labelFix,'index.html'), pin=show(pinFix,'index.html'),closeCSS=show(closeFix,'main.css');
const safe=s=>s.replace(/<\/(script|style)/gi,'<\\/$1');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const exact=(s,a,b)=>{assert.equal(s.split(a).length,2,a.slice(0,100));return s.replace(a,b);};
const rowIds=['trbSettingInput','trbSettingInputManual','ltbSettingInput','ltbSettingInputManual'];
const keys=['change-room-video-quality','limit-total-bitrate-quality'];
const plStart=src.indexOf('<div id="roomSettings"'),plEnd=src.indexOf('<span style="display:block" id=\'highlightDirectorSpan\'',plStart);
assert(plStart>=0&&plEnd>plStart);
const raw=src.slice(plStart,plEnd);
const line=(s,marker)=>{const q=s.split('\n').filter(l=>l.includes(marker));assert.equal(q.length,1,marker);return q[0];};
const area=w.match(/<span class="room-bitrate-controls">\s*<input id="(?:trb|ltb)SettingInput"[\s\S]*?<\/span>/g);
assert.equal(area.length,2);
let patched=raw;
for (let i=0;i<2;i++) {
 const named=area[i].replace(/<input id="((?:trb|ltb)SettingInputManual)"/,(all,id)=>{const field=line(label,'id="'+id+'" aria-labelledby');return all+' '+field.match(/aria-labelledby="[^"]+"/)[0];});
 const id=rowIds[2*i],mid=rowIds[2*i+1];
 const found=patched.match(new RegExp('<input id="'+id+'"[^>]*>\\s*<input id="'+mid+'"[^>]*>'));
 assert(found,id);patched=exact(patched,found[0],named);
 const from=line(raw,'for="'+id+'"'),to=line(label,'for="'+id+'"');
 patched=exact(patched,from,to);
}
patched=exact(patched,line(raw,"class='modalClose' onclick"),line(close,'id="roomSettingsClose"'));
patched=exact(patched,line(raw,"style=\"right:25px;\" onclick"),line(pin,'id="roomSettingsPin"'));
const addon=w.match(/#roomSettings \.room-bitrate-controls \{[\s\S]*?text-align:\s*center;\s*\}/)[0]+'\n'+
 closeCSS.match(/#roomSettingsClose \{[\s\S]*?#roomSettingsClose:focus-visible \{[\s\S]*?\}/)[0]+'\n'+
 pin.split('\n').filter(l=>l.includes('#roomSettingsPin')).join('\n');
const L0=src.indexOf('<div id="roomsettingsbutton"'), L1=src.indexOf('</div>',L0);
assert(L0>=0&&L1>L0);
const launcher=src.slice(L0,L1+6).replace('class="hidden float"','class="float"');
const helpers=['enterPressedClick','toggle','toggleRoomSettings','changeTRB','changeLTB','updateRoomBitrateControls'].map(n=>{
 const a=lib.indexOf('function '+n+'('),b=lib.indexOf('\n}',a);assert(a>=0&&b>a);return lib.slice(a,b+2);
}).join('\n');
function pageHTML(candidate,locale,wide){
 const words=JSON.parse(fs.readFileSync('translations/'+locale+'.json','utf8')).innerHTML;
 let panel=(candidate?patched:raw).replace("id='limittotalbitrate_director' class=\"hidden\"","id='limittotalbitrate_director'").replace(/(<(?:h3|label)[^>]+data-translate="([^"]+)"[^>]*>)([^<]+)(<\/(?:h3|label)>)/g,(m,a,k,v,b)=>words[k]?a+esc(words[k])+b:m);
 const style=css+'\n'+(candidate?addon:'')+
  '\nbody{background:#e8edf4} #roomsettingsbutton {display:inline-block;position:static;padding:6px} #roomSettings {box-sizing:border-box;width:min(680px, calc(100vw - 12px));max-width:none;left:6px;right:auto;top:48px;transform:none} #roomSettings .promptModalInner{box-sizing:border-box;max-width:100%} #roomSettings input[id$="Manual"]{font-size:'+(wide?'200%':'100%')+'}';
 const setup='const getById=id=>document.getElementById(id); const calls=[]; const session={totalRoomBitrate:4000,limitTotalBitrate:10000,sendMessage:m=>calls.push(m),limitTotalBitrateGuests:()=>calls.push("apply limit")}; let zindex=0,fitCalls=0; function pokeIframeAPI(k,v){calls.push([k,v]);} const watchSettingsPanels=()=>{}; function fitRoomSettings(){fitCalls++;}\n';
 return '<!doctype html><html lang="'+locale+'"><meta charset="utf-8"><style>'+safe(style)+'</style><div id="main"></div>'+launcher+panel+'<button type="button" id="fixture-next" style="position:absolute;left:8px;top:380px">Next fixture control</button></div></div><script>'+safe(setup+helpers)+'</script></html>';
}
const focused=(p,id)=>p.waitForFunction(x=>document.activeElement?.id===x,id,{timeout:3500});
async function open(p){
 await p.locator('#roomsettingsbutton').focus();
 await p.keyboard.press('Enter');
 await focused(p,'roomSettings');
 await p.locator('#roomSettings').waitFor({state:'visible'});
}
async function probe(browser,browserName,variant,locale,screenWidth){
 const wide=screenWidth===320;
 const context=await browser.newContext({viewport:{width:screenWidth,height:630},locale:locale==='de'?'de-DE':'en-US'});
 await context.route('**/*',route=>route.abort());
 const p=await context.newPage();
 try{
  await p.bringToFront();await p.setContent(pageHTML(variant,locale,wide));
  await open(p);
  const words=JSON.parse(fs.readFileSync('translations/'+locale+'.json','utf8')).innerHTML;
  for(let i=0;i<2;i++){
   const role=p.getByRole('textbox',{name:words[keys[i]],exact:true});
   assert.equal(await role.count(),variant?1:0);
   if(variant)assert.equal(await role.getAttribute('id'),rowIds[2*i+1]);
   assert.equal(await p.getByRole('slider',{name:words[keys[i]],exact:true}).count(),1);
  }
  const dims=await p.evaluate(ids=>{
   const panel=document.getElementById('roomSettings'),ctx=document.createElement('canvas').getContext('2d');
   return {panelOverflow:panel.scrollWidth-panel.clientWidth,values:ids.map(id=>{
    const e=document.getElementById(id),s=getComputedStyle(e);
    ctx.font=s.fontSize+' '+s.fontFamily;
    return {id,value:e.value,available:e.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight),needed:ctx.measureText(e.value).width,font:s.fontSize};
   })};
  },rowIds.filter((_,i)=>i%2));
  assert.deepEqual(dims.values.map(x=>x.value),['4000','10000']);
  if(wide){
   assert(dims.values.every(x=>variant?x.available>=x.needed:x.available<x.needed),JSON.stringify(dims));
   if(variant) assert(dims.panelOverflow<=1,JSON.stringify(dims));
  }
  if(wide&&locale==='en')await p.locator('#roomSettings').screenshot({path:'evidence/'+browserName+'-'+(variant?'after':'before')+'.png',animations:'disabled'});
  for(const id of (variant?['roomSettingsClose','roomSettingsPin',...rowIds]:rowIds)){
   await p.keyboard.press('Tab');await focused(p,id);
  }
  if(variant){
   const pin=p.locator('#roomSettingsPin'),close=p.locator('#roomSettingsClose');
   await pin.focus();await p.keyboard.press('Enter');
   assert.equal(await pin.getAttribute('aria-pressed'),'true');
   assert.match(await p.locator('#main').getAttribute('class'),/makeSmallerDirectorRoom/);
   await p.keyboard.press('Space');assert.equal(await pin.getAttribute('aria-pressed'),'false');
   assert.equal(await p.evaluate(()=>fitCalls),2);
   for (const key of ['Enter','Space','Escape']){
    await close.focus();await p.keyboard.press(key);
    await p.locator('#roomSettings').waitFor({state:'hidden'});await focused(p,'roomsettingsbutton');
    await open(p);
   }
  }
  await p.locator('#trbSettingInputManual').fill('3900');await p.keyboard.press('Tab');
  await p.locator('#ltbSettingInputManual').fill('9900');await p.keyboard.press('Tab');await focused(p,'fixture-next');
  const backend=await p.evaluate(ids=>({v:ids.map(x=>document.getElementById(x).value),calls}),rowIds);
  assert.deepEqual(backend,{v:['3900','3900','9900','9900'],calls:[{directorSettings:{totalRoomBitrate:3900}},['total-room-bitrate',3900],['limit-total-bitrate',9900],'apply limit']});
  console.log('ROOM_PASS '+JSON.stringify({browser:browserName,variant,locale,screenWidth,dims}));
 }finally{await context.close();}
}
(async()=>{
 fs.mkdirSync('evidence',{recursive:true});
 for(const [name,type] of [['chromium',chromium],['firefox',firefox]]){
  const b=await type.launch();
  try{
   console.log('ROOM_VERSION '+name+' '+b.version());
   for(const v of [false,true])for(const [l,w] of [['en',320],['de',680]]){
    try{await probe(b,name,v,l,w);}catch(e){console.log('ROOM_FAIL',name,v,l,w,e.stack);process.exitCode=1;}
   }
  }finally{await b.close();}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});

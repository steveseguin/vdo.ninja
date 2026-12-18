'use strict';
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {existsSync, mkdirSync, readFileSync, statSync}=require('node:fs');
const http=require('node:http'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_DIR);
function compose(stock, shortcut, restore, picker) {
  const decl='const boxInspectorTitle = document.getElementById("box-inspector-title");';
  const cut=(s,n)=>{const a=s.indexOf('function '+n+'('),b=s.indexOf('\n}',a);if(a<0||b<a)throw Error(n);return s.slice(a,b+2);};
  const exact=(s,a,b)=>{if(s.split(a).length!==2)throw Error('match '+a.slice(0,50));return s.replace(a,b);};
  const key=(s,t)=>{const a=s.indexOf('\t'+t+'.addEventListener("keydown", event => {');const b=s.indexOf('\n\t});',a);if(a<0||b<a)throw Error(t);return s.slice(a,b+5);};
  let s=exact(stock,key(stock,'window'),key(shortcut,'stageOverlay'));
  s=exact(s,cut(stock,'canRestoreLayout'),cut(restore,'layoutRestoreState')+'\n\n'+cut(restore,'canRestoreLayout'));
  let ins=cut(restore,'renderBoxInspector');
  const anchor='\tconst item = getSelectedLayoutItem();';
  ins=exact(ins,anchor,anchor+'\n\trenderBoxPicker(item);');
  s=exact(s,cut(stock,'renderBoxInspector'),cut(picker,'renderBoxPicker')+'\n\n'+ins);
  s=exact(s,decl,decl+'\nconst boxPicker = document.getElementById("box-picker");');
  const node='\tdocument.getElementById("box-remove").addEventListener("click", removeSelectedBox);';
  const start=picker.indexOf('\tboxPicker.addEventListener("change",');
  if(start<0)throw Error('picker listener missing');
  const end=picker.indexOf('\n\t});',start)+5;
  return exact(s,node,picker.slice(start,end)+'\n'+node);
}
const refs=["edc359d71ee51ff902a556c167ae7e07f9ee7cce","6cb3a4fe6b46c10a50e4b1360b03b32089cc4339","7c7722e098ac6fd7086ea7e1ba6e97cc7a80b061","e53097b894ab4f14cef09f8fb30ccd0774eafa66"];
const show=(ref,f)=>execFileSync('git',['show',ref+':'+f],{encoding:'utf8'});
const revised={
 'studio/app.js':compose(...refs.map(x=>show(x,'studio/app.js'))),
 'studio/index.html':show(refs[3],'studio/index.html').replace('20261218-3','20261218-studio-proof'),
 'studio/styles.css':show(refs[3],'studio/styles.css')
};
const root=process.cwd();
const mock='<!doctype html><meta charset=utf-8><script>'+
 'const guests=[{streamID:"guestA",label:"Sample Host",slot:1,videoMuted:true,UUID:"a"},{streamID:"guestB",label:"Sample Guest",slot:2,videoMuted:true,UUID:"b"}];'+
 'let current=guests;window.fixtureMessages=[];window.setTestGuestB=b=>{current=b?guests:[guests[0]];parent.postMessage({detailedState:current},location.origin);};'+
 'window.addEventListener("message",e=>{if(e.origin!==location.origin)return;const d=e.data;fixtureMessages.push(d);if(d.getDetailedState)parent.postMessage({detailedState:current,cib:d.cib},location.origin);});'+
 '</script>';
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.woff':'font/woff'};
const server=http.createServer((req,res)=>{
 const m=new URL(req.url,'http://fixture.invalid').pathname.match(/^\/(before|after)\/(.+)$/);
 if(!m){res.writeHead(404);res.end();return;}
 const [,side,rel]=m,f=path.resolve(root,rel);
 let b;
 if(rel==='index.html') b=mock;
 else if(side==='after'&&Object.hasOwn(revised,rel))b=revised[rel];
 else if(f.startsWith(root+path.sep)&&existsSync(f)&&statSync(f).isFile())b=readFileSync(f);
 if(b===undefined){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(rel)]||'application/octet-stream','Cache-Control':'no-store'});res.end(b);
});
const boxes=p=>p.locator('#stage-overlay .layout-box');
const selected=p=>p.locator('#stage-overlay .layout-box[data-selected="true"]');
const count=(p,n)=>p.waitForFunction(x=>document.querySelectorAll('#stage-overlay .layout-box').length===x,n);
const coords=p=>boxes(p).evaluateAll(els=>els.map(e=>[e.style.left,e.style.top,e.style.width,e.style.height]));
const shot=(p,name)=>p.screenshot({path:'evidence/'+name+'.png',animations:'disabled'});
const frameEval=(p,x)=>p.frameLocator('#director-frame').locator('html').evaluate((_,cmd)=>cmd==='count'?window.fixtureMessages.filter(m=>Object.hasOwn(m,'layout')).length:window.setTestGuestB(cmd==='return'),x);
async function open(b,o,side,width){
 const c=await b.newContext({viewport:{width,height:980},locale:'en-US',deviceScaleFactor:1});
 await c.route('**/*',r=>new URL(r.request().url()).origin===o?r.continue():r.abort());
 const p=await c.newPage();
 p.on('pageerror',e=>console.log('FIXTURE_PAGE_ERROR',side,e.message));
 try{
   await p.goto(o+'/'+side+'/studio/index.html?room=isolated-studio-proof',{waitUntil:'domcontentloaded'});
   await p.locator('[data-source-id="guestB"]').waitFor();
   await p.locator('[data-preset="duo"]').click();
   await count(p,2);
   return [c,p];
 }catch(e){await c.close();throw e;}
}
async function checkShortcut(p,side){
 await boxes(p).nth(1).click({position:{x:25,y:25}});
 assert.equal(await selected(p).count(),1);
 await p.locator('#duplicate-scene').focus();
 assert.equal(await p.locator(':focus').getAttribute('id'),'duplicate-scene');
 const start=await coords(p),msgs=await frameEval(p,'count');
 await p.keyboard.press('ArrowDown');
 if(side==='before')assert.notDeepEqual(await coords(p),start);else assert.deepEqual(await coords(p),start);
 await p.keyboard.press('Delete');
 await count(p,side==='before'?1:2);
 await shot(p,side+'-shortcut');
 if(side==='after'){
   assert.equal(await frameEval(p,'count'),msgs);
   await p.locator('#stage-overlay').focus();
   await p.keyboard.press('Shift+ArrowRight');assert.notDeepEqual(await coords(p),start);
   await p.keyboard.press('Delete');await count(p,1);
 }
}
async function checkPicker(p,side,width){
 await p.locator('#stage-overlay').focus();await p.keyboard.press('Escape');
 assert.equal(await selected(p).count(),0);
 const start=await coords(p),msgs=await frameEval(p,'count');
 await p.keyboard.press('Tab');
 if(side==='before'){
   assert.equal(await p.locator('#box-picker').count(),0);
   assert.equal(await p.locator(':focus').getAttribute('id'),'toggle-guides');
 }else{
   const picker=p.getByRole('combobox',{name:'Selected source'});
   assert.equal(await p.locator(':focus').getAttribute('id'),'box-picker');
   const opts=await picker.locator('option').allTextContents();
   assert.equal(opts.length,3);assert.match(opts[2],/Sample Guest/);
   await p.keyboard.press('End');
   await p.waitForFunction(()=>document.querySelectorAll('#stage-overlay .layout-box[data-selected="true"]').length===1);
   assert.match(await selected(p).innerText(),/Sample Guest/);
   assert.equal(await p.locator('#box-inspector').getAttribute('data-empty'),'false');
   assert.deepEqual(await coords(p),start);
   assert.equal(await frameEval(p,'count'),msgs);
   await picker.evaluate(el=>{window._proofOption=el.lastElementChild;});
   await frameEval(p,'return');
   assert.equal(await picker.evaluate(el=>el.lastElementChild===window._proofOption&&document.activeElement===el),true);
 }
 await shot(p,side+'-picker'+(width===490?'-narrow':''));
}
async function checkRestore(p,side){
 const button=p.locator('#restore-layout'),guestB=p.locator('[data-source-id="guestB"]');
 await p.locator('[data-source-id="guestA"]').getByRole('button',{name:'Solo',exact:true}).click();
 await count(p,1);await button.waitFor({state:'visible'});
 await frameEval(p,'leave');
 const status=guestB.locator('.source-card__state');
 await status.getByText('Disconnected',{exact:true}).waitFor();
 await button.waitFor({state:'hidden'});
 await frameEval(p,'return');
 await guestB.getByRole('button',{name:'Solo',exact:true}).waitFor();
 await button.waitFor({state:side==='before'?'hidden':'visible'});
 await count(p,1);await shot(p,side+'-restore');
 if(side==='after'){await button.click();await count(p,2);assert.equal((await p.locator('#box-picker option').allTextContents()).length,3);}
}
(async()=>{
 mkdirSync('evidence',{recursive:true});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const o='http://127.0.0.1:'+server.address().port,b=await chromium.launch({headless:true});
 try{
   console.log('STUDIO_BROWSER',b.version());
   for(const [side,name,test,width] of [
     ...['before','after'].flatMap(s=>[[s,'shortcut',checkShortcut,1500],[s,'picker',checkPicker,1500],[s,'restore',checkRestore,1500]]),
     ['after','picker',checkPicker,490]]) {
      let c;
      try{
        let p;[c,p]=await open(b,o,side,width);
        await test(p,side,width);
        console.log('STUDIO_PASS',name,side,width);
      }catch(err){console.log('STUDIO_FAIL',name,side,width,err.stack);process.exitCode=1;}
      finally{if(c)await c.close();}
   }
 }finally{await b.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});

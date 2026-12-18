const {execFileSync}=require('node:child_process');
const {mkdirSync}=require('node:fs');
const assert=require('node:assert/strict');
const {chromium,firefox}=require(process.env.PLAYWRIGHT_DIR);
const refs={before:'edc359d71ee51ff902a556c167ae7e07f9ee7cce',after:'a2a4199313a08d07729ea34bb251a52dfbf6a823'};
const git=(ref,p)=>execFileSync('git',['show',ref+':'+p],{encoding:'utf8',maxBuffer:32*1024*1024});
const url='https://example.test/sidebar';
const markup=(ref, actual=false)=>{
  const m=git(ref,'index.html').match(/<input id="widgetURCheck"[^>]*>[\s\S]*?<input id="widgetURL"[^>]*>/);
  assert(m);
  const lib=git(ref,'lib.js');
  const start=lib.indexOf('async function toggleWidgetURL('), end=lib.indexOf('async function createRoomCallback(',start);
  assert(start>0&&end>start);
  const ps=lib.indexOf('async function promptAlt('), pe=lib.indexOf('async function promptRecordingOptions(',ps);
  assert(ps>0&&pe>ps);
  const ks=lib.indexOf('function enterPressedClick('), ke=lib.indexOf('function enterPressed(',ks);
  assert(ks>0&&ke>ks);
  const description=git(ref,'index.html').match(/<span id="sidebarWidgetUrlDescription"[^>]*>[^<]*<\/span>/)?.[0]||'';
  return '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font:16px system-ui;background:#e8ebef;margin:12px;color:#171717}main{max-width:500px;padding:12px;background:#fff;border:1px solid #8b939f;border-radius:8px}h2{margin:0 0 12px;font-size:20px}.hidden{display:none!important}.modalBackdrop{position:fixed;inset:0;background:#0005}.promptModal{position:fixed;inset:44px 20px auto;background:white;padding:18px;border:1px solid #bbb;border-radius:8px;max-width:480px}.promptModal input{display:block;width:95%;margin:8px 0}aside{min-height:45px;padding:10px;margin-top:12px;background:#edf2fa}#outside{margin:12px 0 0}#widgetURL:focus-visible{outline:3px solid #0050aa;outline-offset:2px}</style><main><h2>Room Settings: sidebar widget</h2><div style="margin:5px 0">'+m[0]+description+'</div><button id="outside" type="button">Next control</button><aside>URL editor requests from last action: <strong id="counter">0</strong><br><small>Local fixture; no widgets or rooms are loaded.</small></aside></main><script>'+lib.slice(start,end)+lib.slice(ks,ke)+(actual?lib.slice(ps,pe):'')+'</script>';
};
async function setup(page, ref, actual=false){
  await page.setContent(markup(ref,actual));
  await page.evaluate(({initial,actual})=>{
    window.getById=id=>document.getElementById(id);
    window.session={widget:initial,director:false,pcs:{},sendMessage(){}};
    window.last=null;
    window.replies=[];
    window.requestCount=0;
    getById('widgetURCheck').checked=true;
    getById('widgetURL').value=initial;
    getById('widgetURL').classList.remove('hidden');
    window.getTranslation=()=> 'Enter a URL for a page to embed as a sidebar';
    window.Prompts={};
    window.miniTranslate=window.enhanceDialogAccessibility=()=>{};
    window.pokeIframeAPI=(event,value)=>{last=[event,value];};
    if(!actual)window.promptAlt=async()=>{getById('counter').textContent=++requestCount;return replies.length?replies.shift():null;};
    window.updateMixer=()=>{};
    window.reset=()=>{requestCount=0;getById('counter').textContent='0';};
  },{initial:url,actual});
}
const count=p=>p.evaluate(()=>requestCount);
(async()=>{
  mkdirSync('evidence',{recursive:true});
  for(const [engine,driver] of Object.entries({chromium,firefox})){
    const b=await driver.launch();
    try{
      for(const [label,ref] of Object.entries(refs)){
        const p=await b.newPage({viewport:{width:552,height:260}});
        await setup(p,ref);
        const isAfter=label==='after', w=p.locator('#widgetURL'), outside=p.locator('#outside');
        const button=p.getByRole('button',{name:url,exact:true}),textField=p.getByRole('textbox');
        assert.equal(await button.count(),isAfter?1:0);
        assert.equal(await textField.count(),isAfter?0:1);
        await w.click();
        assert.equal(await count(p),isAfter?1:2);
        await p.evaluate(()=>reset());
        if(!isAfter) await w.fill(url);
        else{
          const id=await w.getAttribute('aria-describedby');
          assert.equal(await p.locator('#'+id).textContent(),'Edit URL manually');
          assert.equal(await p.locator('#'+id).getAttribute('data-translate'),'edit-url');
          assert.equal(await w.getAttribute('aria-haspopup'),'dialog');
          if(engine==='chromium'){
            const c=await p.context().newCDPSession(p);
            const root=(await c.send('DOM.getDocument')).root.nodeId;
            const nodeId=(await c.send('DOM.querySelector',{nodeId:root,selector:'#widgetURL'})).nodeId;
            const {nodes}=await c.send('Accessibility.getPartialAXTree',{nodeId});
            const ax=nodes.find(n=>n.role?.value==='button'&&n.name?.value===url);
            assert.equal(ax?.description?.value,'Edit URL manually');
            await c.detach();
          }
        }
        await p.locator('#widgetURCheck').focus();
        await p.keyboard.press('Tab');
        assert.equal(await p.evaluate(()=>document.activeElement.id),'widgetURL');
        await p.keyboard.press('Enter');
        assert.equal(await count(p),isAfter?1:0);
        if(isAfter){
          await p.evaluate(()=>{reset();replies.push('https://example.test/'+ 'a'.repeat(100));});
          await p.keyboard.press('Space');
          assert.equal(await count(p),1);
          assert.ok((await w.inputValue()).endsWith('a'.repeat(100)));
          assert.deepEqual(await p.evaluate(()=>last),['widget-src',await w.inputValue()]);
          await p.setViewportSize({width:320,height:260});
          assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        }
        await p.evaluate(()=>reset());
        const a=await w.boundingBox(), z=await outside.boundingBox();
        await p.mouse.move(a.x+a.width/2,a.y+a.height/2);
        await p.mouse.down();
        await p.mouse.move(z.x+z.width/2,z.y+z.height/2);
        await p.mouse.up();
        assert.equal(await count(p),isAfter?0:1);
        await p.locator('#widgetURCheck').uncheck();
        assert.equal(await w.isVisible(),false);
        assert.deepEqual(await p.evaluate(()=>last),['widget-src',false]);
        await p.evaluate(()=>{reset();replies.push('https://example.test/re-enabled');});
        await p.locator('#widgetURCheck').check();
        assert.equal(await count(p),1);
        assert.equal(await w.inputValue(),'https://example.test/re-enabled');
        await p.close();
        const q=await b.newPage({viewport:{width:552,height:260}});
        q.on('pageerror',e=>console.error('Page error: '+e.message));
        await setup(q,ref,true);
        const ew=q.locator('#widgetURL'), dlg=q.locator('.promptModal'), abort=q.locator('#outside');
        await ew.locator('..').evaluate(e=>document.querySelector('aside').textContent='Local browser fixture · no widgets or rooms are loaded.');
        const dimensions=await ew.boundingBox(), off=await abort.boundingBox();
        await q.mouse.move(dimensions.x+dimensions.width/2,dimensions.y+dimensions.height/2);
        await q.mouse.down();
        assert.equal(await dlg.count(),isAfter?0:1);
        await q.mouse.move(off.x+off.width/2,off.y+off.height/2);
        await q.mouse.up();
        const afterRelease=await dlg.count();
        assert(isAfter?afterRelease===0:afterRelease>=1&&afterRelease<=2);
        console.log('WIDGET_DIALOG_COUNTS',engine,label,afterRelease);
        if(engine==='chromium')await q.screenshot({path:'evidence/'+label+'.png',animations:'disabled'});
        if(!isAfter){while(await dlg.count())await dlg.last().getByRole('button',{name:/Cancel/}).click();}
        else{
          await ew.focus();
          await q.keyboard.press('Enter');
          await dlg.waitFor({state:'visible',timeout:2500});
          assert.equal(await dlg.count(),1);
          assert.equal(await dlg.getByRole('textbox').inputValue(),url);
          assert.equal(await dlg.getByRole('textbox').evaluate(e=>document.activeElement===e),true);
          if(engine==='chromium')await q.screenshot({path:'evidence/keyboard.png',animations:'disabled'});
          await dlg.getByRole('textbox').fill('https://example.test/replaced');
          await q.keyboard.press('Enter');
          assert.equal(await dlg.count(),0);
          assert.equal(await ew.inputValue(),'https://example.test/replaced');
          await ew.focus();
          await q.keyboard.press('Space');
          assert.equal(await dlg.count(),1);
          await dlg.getByRole('button',{name:/Cancel/}).click();
          assert.equal(await ew.inputValue(),'https://example.test/replaced');
        }
        console.log('WIDGET_PASS',engine,b.version(),label);
        await q.close();
      }
    }finally{await b.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});

const {execFileSync}=require('node:child_process');
const {mkdirSync}=require('node:fs');
const assert=require('node:assert/strict');
const {chromium,firefox}=require(process.env.PLAYWRIGHT_DIR);
const refs={before:'edc359d71ee51ff902a556c167ae7e07f9ee7cce',after:'fe7670d2ff6537e65c9cf8a98bcb9e4255b10d5e'};
const git=(ref,p)=>execFileSync('git',['show',ref+':'+p],{encoding:'utf8',maxBuffer:32*1024*1024});
const url='https://example.test/sidebar';
const markup=ref=>{
  const m=git(ref,'index.html').match(/<input id="widgetURCheck"[^>]*>[\s\S]*?<input id="widgetURL"[^>]*>/);
  assert(m);
  const lib=git(ref,'lib.js');
  const start=lib.indexOf('async function toggleWidgetURL('), end=lib.indexOf('async function createRoomCallback(',start);
  assert(start>0&&end>start);
  return '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font:16px system-ui;background:#e8ebef;margin:12px;color:#171717}main{max-width:500px;padding:12px;background:#fff;border:1px solid #8b939f;border-radius:8px}h2{margin:0 0 12px;font-size:20px}.hidden{display:none!important}aside{min-height:45px;padding:10px;margin-top:12px;background:#edf2fa}#outside{margin:12px 0 0}#widgetURL:focus-visible{outline:3px solid #0050aa;outline-offset:2px}</style><main><h2>Room Settings: sidebar widget</h2><div style="margin:5px 0">'+m[0]+'</div><button id="outside" type="button">Next control</button><aside>URL editor requests from last action: <strong id="counter">0</strong><br><small>Local fixture; no widgets or rooms are loaded.</small></aside></main><script>'+lib.slice(start,end)+'</script>';
};
async function setup(page, ref){
  await page.setContent(markup(ref));
  await page.evaluate(initial=>{
    window.getById=id=>document.getElementById(id);
    window.session={widget:initial,director:false,pcs:{},sendMessage(){}};
    window.last=null;
    window.replies=[];
    window.requestCount=0;
    getById('widgetURCheck').checked=true;
    getById('widgetURL').value=initial;
    getById('widgetURL').classList.remove('hidden');
    window.getTranslation=x=>x;
    window.pokeIframeAPI=(event,value)=>{last=[event,value];};
    window.promptAlt=async()=>{getById('counter').textContent=++requestCount;return replies.length?replies.shift():null;};
    window.updateMixer=()=>{};
    window.reset=()=>{requestCount=0;getById('counter').textContent='0';};
  },url);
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
        if(engine==='chromium')await p.locator('main').screenshot({path:'evidence/'+label+'.png',animations:'disabled'});
        await p.evaluate(()=>reset());
        if(!isAfter) await w.fill(url);
        else assert.equal(await w.getAttribute('title'),'Edit sidebar widget URL');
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
        console.log('WIDGET_PASS',engine,b.version(),label);
        await p.close();
      }
    }finally{await b.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});

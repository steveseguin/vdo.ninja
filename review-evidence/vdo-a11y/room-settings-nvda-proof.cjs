const fs = require('node:fs');
const assert = require('node:assert/strict');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');
const { setTimeout: sleep } = require('node:timers/promises');
const guidepupRoot = path.resolve('vendor/guidepup');
const { nvda, NVDAKeyCodeCommands: cmd, WindowsKeyCodes: keys, WindowsModifiers } = require(path.join(guidepupRoot, 'lib'));
const { firefox } = require(path.join(guidepupRoot, 'examples/playwright-nvda/node_modules/playwright'));
const safe = s => s.replace(/<\/(script|style)/gi, '<\\/$1');
const ids = { launcher:'roomsettingsbutton', panel:'roomSettings', close:'roomSettingsClose', slider:'trbSettingInput' };

function fixture(dir) {
  const src = fs.readFileSync(path.join(dir,'index.html'),'utf8');
  const lib = fs.readFileSync(path.join(dir,'lib.js'),'utf8');
  const css = fs.readFileSync(path.join(dir,'main.css'),'utf8');
  const launcherStart = src.indexOf('<div id="roomsettingsbutton"');
  const launcherEnd = src.indexOf('</div>', launcherStart);
  const panelStart = src.indexOf('<div id="roomSettings"');
  const panelEnd = src.indexOf("<span style=\"display:block\" id='highlightDirectorSpan'",panelStart);
  assert(launcherStart>=0 && launcherEnd>launcherStart && panelStart>=0 && panelEnd>panelStart);
  const launcher = src.slice(launcherStart,launcherEnd+6).replace('class="hidden float"','class="float"');
  const panel = src.slice(panelStart,panelEnd)+'</div></div>';
  const handlers = ['enterPressedClick','toggle','toggleRoomSettings','updateRoomBitrateControls'].map(name => {
    const i=lib.indexOf('function '+name+'(');
    const j=lib.indexOf('\n}',i);
    assert(i>=0 && j>i,name);
    return lib.slice(i,j+2);
  }).join('\n');
  return '<!doctype html><html lang="en"><meta charset=utf-8><title>VDO Room Settings speech fixture</title><style>'+
    safe(css)+'\n#roomsettingsbutton {display:inline-block;position:static;padding:6px} #proof-positive{margin:10px}</style>'+
    '<p id="fixture-heading">Isolated director settings test</p>'+launcher+
    '<button id="proof-start" tabindex="3">Speech check start</button><button id="proof-positive" tabindex="4">Speech check alpha</button>'+panel+
    '<script>const getById=id=>document.getElementById(id); const session={totalRoomBitrate:500,limitTotalBitrate:false}; let zindex=0; const watchSettingsPanels=()=>{};\n'+
    safe(handlers)+'</script></html>';
}
const pages = {'/stock':fixture('.'), '/patch':fixture('patched')};
assert(!pages['/stock'].includes('id="roomSettingsClose"'));
assert(pages['/patch'].includes('id="roomSettingsClose"'));

const press = (keyCode, options={capture:true}) => nvda.perform({keyCode,modifiers:[]},options);
const focused = (page,id) => page.waitForFunction(x=>document.activeElement?.id===x,id,{timeout:4000});
async function capture(action, tests, stage) {
  await nvda.clearSpokenPhraseLog();
  await action();
  const deadline=Date.now()+5500;
  let phrases=[];
  do {
    phrases=await nvda.spokenPhraseLog();
    if(tests.every(re=>phrases.some(p=>re.test(p)))) {
      const matching=phrases.filter(p=>tests.some(re=>re.test(p)));
      console.log('NVDA_RESULT '+JSON.stringify({stage,phrases:matching}));
      return phrases;
    }
    await sleep(180);
  } while(Date.now()<deadline);
  const diagnostic = phrases.filter(Boolean).map(value=>String(value).replace(/https?:\/\/[^ ]+/g,'[URL]').replace(/[A-Za-z]:\\[^ ]+/g,'[path]').slice(0,180));
  console.log('NVDA_DIAGNOSTIC '+JSON.stringify({stage,phrases:diagnostic}));
  throw Error(stage+' missing speech '+String(tests)+'; '+diagnostic.length+' nonempty phrases in '+phrases.length+' entries');
}
async function foreground(page) {
  await page.bringToFront();
  await nvda.perform(cmd.exitFocusMode,{capture:false});
  for(let attempt=0;attempt<6;attempt++) {
    await nvda.clearSpokenPhraseLog();
    await nvda.perform(cmd.reportTitle,{capture:'initial'});
    const phrases=await nvda.spokenPhraseLog();
    if(phrases.some(p=>/VDO Room Settings speech fixture|Nightly/i.test(p))) {
      await page.locator('#fixture-heading').click();
      await nvda.perform(cmd.readNextFocusableItem,{capture:false});
      await nvda.perform(cmd.toggleBetweenBrowseAndFocusMode,{capture:false});
      await nvda.perform(cmd.toggleBetweenBrowseAndFocusMode,{capture:false});
      await nvda.perform(cmd.exitFocusMode,{capture:false});
      await nvda.perform({keyCode:keys.Home,modifiers:[WindowsModifiers.Control]},{capture:false});
      return;
    }
    await nvda.perform({keyCode:keys.Escape,modifiers:[WindowsModifiers.Alt]},{capture:false});
    await sleep(350);
  }
  throw Error('Infrastructure: the disposable Firefox window did not reach the foreground');
}
async function openPanel(page) {
  await page.locator('#'+ids.launcher).focus();
  await press(keys.Enter);
  await focused(page,ids.panel);
  assert(await page.locator('#'+ids.panel).isVisible(),'Room Settings did not open');
}
(async()=>{
  const server=http.createServer((req,res)=>{
    const body=pages[req.url];
    if(!body){res.writeHead(404).end();return;}
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8',
      'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'"});
    res.end(body);
  }).listen(0,'127.0.0.1');
  await once(server,'listening');
  const base='http://127.0.0.1:'+server.address().port;
  let browser, started=false;
  try {
    browser=await firefox.launch({headless:false});
    await nvda.start({capture:'initial'});
    started=true;
    const ctx=await browser.newContext({viewport:{width:1000,height:700}});
    await ctx.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
    console.log('NVDA_VERSIONS '+JSON.stringify({os:os.release(), browser:browser.version(), nvda:nvda.version}));
    for(const [stage,route,closeKey] of [
      ['stock','/stock',null], ['patch-enter','/patch',keys.Enter], ['patch-space','/patch',keys.Space]
    ]) {
      const page=await ctx.newPage();
      await page.goto(base+route);
      await foreground(page);
      await page.locator('#proof-positive').click();
      await focused(page,'proof-positive');
      const systemFocus = await page.evaluate(()=>document.hasFocus());
      console.log('NVDA_FIXTURE_FOCUS '+JSON.stringify({stage,systemFocus,id:'proof-positive'}));
      await sleep(300);
      await capture(()=>nvda.perform(cmd.reportCurrentFocus,{capture:true}),[/\bspeech check alpha\b/i,/\bbutton\b/i],stage+' positive control');
      await page.locator('#proof-start').focus();
      await focused(page,'proof-start');
      try {
        await capture(()=>press(keys.Tab),[/\bspeech check alpha\b/i,/\bbutton\b/i],stage+' positive Tab');
      } catch (error) {
        const active=await page.evaluate(()=>document.activeElement?.id);
        throw Error(error.message+'; fixture focus '+(active||'(no id)'));
      }
      await focused(page,'proof-positive');
      await openPanel(page);
      if(!closeKey) {
        const said=await capture(()=>press(keys.Tab),[/change room video quality/i,/\bslider\b/i],stage+' first Tab');
        await focused(page,ids.slider);
        assert(!said.some(p=>/\bclose\b/i.test(p)), 'Unexpected Close announcement');
      } else {
        await capture(()=>press(keys.Tab),[/\bclose\b/i,/\bbutton\b/i],stage+' first Tab');
        await focused(page,ids.close);
        await capture(()=>press(closeKey),[/room settings menu/i,/\bbutton\b/i],stage+' return focus');
        await focused(page,ids.launcher);
        assert(!(await page.locator('#'+ids.panel).isVisible()), 'Room Settings remained open after close');
      }
      await page.close();
    }
    console.log('NVDA_PILOT_PASS');
  } finally {
    if(browser) await browser.close();
    if(started) await nvda.stop();
    server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1;});

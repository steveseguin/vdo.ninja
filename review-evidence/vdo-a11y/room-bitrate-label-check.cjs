const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_DIR);
const src = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('main.css','utf8').replace(/<\/style/gi, '<\\/style');
const lib = fs.readFileSync('lib.js','utf8');
const names = ['changeTRB','changeLTB','updateRoomBitrateControls'];
const handlers = names.map(name => {
  const i = lib.indexOf('function '+name+'(');
  const j = lib.indexOf('\n}',i);
  assert(i >= 0 && j > i, name);
  return lib.slice(i,j+2);
}).join('\n');
const pairs = [
  ['for="trbSettingInput" data-translate="change-room-video-quality"', 'id="trbSettingLabel" for="trbSettingInput" data-translate="change-room-video-quality"'],
  ['for="ltbSettingInput" data-translate="limit-total-bitrate-quality"', 'id="ltbSettingLabel" for="ltbSettingInput" data-translate="limit-total-bitrate-quality"'],
  ['id="trbSettingInputManual" autocomplete="off"', 'id="trbSettingInputManual" aria-labelledby="trbSettingLabel" autocomplete="off"'],
  ['id="ltbSettingInputManual" autocomplete="off"', 'id="ltbSettingInputManual" aria-labelledby="ltbSettingLabel" autocomplete="off"']
];
const candidate = pairs.reduce((s, [a,b]) => {
  assert.equal(s.split(a).length, 2, a);
  return s.replace(a,b);
},src);
const ids = ['trbSettingInput','trbSettingInputManual','ltbSettingInput','ltbSettingInputManual'];
const keys = ['change-room-video-quality','limit-total-bitrate-quality'];
const htmlEscape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function fixture(text,locale) {
  const t = JSON.parse(fs.readFileSync('translations/'+locale+'.json','utf8')).innerHTML;
  const start = text.indexOf('<div id="roomSettings"');
  const end = text.indexOf("<span style=\"display:block\" id='highlightDirectorSpan'",start);
  assert(start>=0&&end>start);
  const panel = text.slice(start,end)
    .replace("display:none; user-select: none;","display:block; user-select: none;")
    .replace("id='limittotalbitrate_director' class=\"hidden\"","id='limittotalbitrate_director'")
    .replace(/(<(?:h3|label)[^>]+data-translate="([^"]+)"[^>]*>)([^<]+)(<\/(?:h3|label)>)/g,
      (m,a,k,v,b)=>t[k]?a+htmlEscape(t[k])+b:m);
  const style = '<style>'+css+'\nbody{background:#e8edf4} #roomSettings{width:680px;max-width:calc(100vw - 30px);left:50%;top:18px;transform:translateX(-50%);padding-bottom:10px} #ax-proof{margin:12px 0 0; padding:10px;border-top:1px solid #bbc5d1;color:#152333;background:#e9f0f8;font:14px/1.5 monospace;white-space:pre-wrap}</style>';
  return '<!doctype html><html lang="'+locale+'"><meta charset=utf-8>'+style+
    '<button id="roomsettingsbutton" style="position:fixed;left:-999px">Room Settings</button>'+panel+
    '<pre id="ax-proof" hidden></pre></div></div><script>'+
    'const getById=id=>document.getElementById(id); const calls=[]; const session={totalRoomBitrate:500, sendMessage:m=>calls.push(m),limitTotalBitrateGuests:()=>calls.push("apply limit")};function pokeIframeAPI(k,v){calls.push([k,v]);}\n'+handlers+
    '\nupdateRoomBitrateControls();getById("ltbSettingInput").value=10000;getById("ltbSettingInputFeedback").textContent="10000";</script></html>';
}
(async()=>{
  fs.mkdirSync('evidence',{recursive:true});
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({viewport:{width:840,height:400}});
    await context.route('**/*', route=>route.abort());
    for (const [stage,text] of [['before',src],['after',candidate]]) {
      for (const locale of ['en','de']) {
        const page = await context.newPage(), cdp = await context.newCDPSession(page);
        await page.setContent(fixture(text,locale));
        const s = JSON.parse(fs.readFileSync('translations/'+locale+'.json','utf8')).innerHTML;
        const {root} = await cdp.send('DOM.getDocument');
        const observed = [];
        for (const [i,id] of ids.entries()) {
          const {nodeId} = await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#'+id});
          const {nodes} = await cdp.send('Accessibility.getPartialAXTree',{nodeId,fetchRelatives:false});
          const expectedRole = i%2 ? 'textbox' : 'slider';
          const node = nodes.find(n=>n.role?.value===expectedRole);
          assert(node, [stage,locale,id,JSON.stringify(nodes)].join(' '));
          const actual = node.name?.value ?? '';
          assert.equal(actual, i%2 && stage==='before' ? '' : s[keys[i>>1]], [stage,locale,id].join(' '));
          observed.push([id,expectedRole,actual]);
        }
        await page.locator('#roomSettings').focus();
        for (const id of ids) {
          await page.keyboard.press('Tab');
          assert.equal(await page.evaluate(()=>document.activeElement.id),id,[stage,locale].join(' '));
        }
        await page.locator('#trbSettingInputManual').fill('3900');
        await page.keyboard.press('Tab');
        await page.locator('#ltbSettingInputManual').fill('9900');
        await page.keyboard.press('Tab');
        const edited=await page.evaluate(idList=>({values:idList.map(id=>document.getElementById(id).value), feedback:['trb','ltb'].map(p=>document.getElementById(p+'SettingInputFeedback').textContent),calls}),ids);
        assert.deepEqual(edited, {values:['3900','3900','9900','9900'],feedback:['3900','9900'],calls:[{directorSettings:{totalRoomBitrate:3900}},['total-room-bitrate',3900],['limit-total-bitrate',9900],'apply limit']});
        console.log('AX_PROOF '+JSON.stringify({stage,locale,observed,edited}));
        if(locale==='en') {
          await page.locator('#trbSettingInputManual').focus();
          const summary=['Chromium accessibility tree (test overlay)', ...observed.filter(([,role])=>role==='textbox').map(([id,role,value])=>id+': '+(value||'(no accessible name)'))].join('\n');
          await page.locator('#ax-proof').evaluate((el,text)=>{el.hidden=false;el.textContent=text;},summary);
          await page.locator('#roomSettings').screenshot({path:path.join('evidence',stage+'.png'),animations:'disabled',caret:'hide'});
        }
        await page.close();
      }
    }
    console.log('Browser '+browser.version());
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});

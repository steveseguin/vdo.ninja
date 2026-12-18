const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_DIR);
const refs = {
  stock: 'edc359d71ee51ff902a556c167ae7e07f9ee7cce',
  interruptionDraft: '50f1e26f91e4e0c63aef8e01eda7b757b9509295'
};
const exact = (ref, path) => execFileSync('git', ['show', ref + ':' + path], {encoding:'utf8',maxBuffer:32*1024*1024});
const html = (ref) => {
  const markup=exact(ref,'index.html').match(/<div id="mutebutton"[\s\S]*?<\/div>/)[0];
  const src=exact(ref,'lib.js');
  const a=src.indexOf('function toggleMute(');
  const z=src.indexOf('function postMessageIframe(',a);
  assert(a>0 && z>a);
  const prefix=src.slice(a-100,a).match(/var finishMicTouchPress = null;/)?.[0]||'';
  return '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}#mutebutton{position:absolute;left:30px;top:30px;width:100px;height:80px;background:#bbb}#mutebutton.red{background:red}#outside{position:absolute;left:230px;top:30px;width:120px;height:80px;background:#ddd}</style><div id="header"></div>'+markup+'<div id="outside">Outside</div><script>'+prefix+'\n'+src.slice(a,z)+'</script>';
};
async function install(page, ref) {
  await page.setContent(html(ref));
  await page.evaluate(() => {
    window.events=[];
    for (const t of ['mousedown','mouseup','touchstart','touchmove','touchend','touchcancel']) document.addEventListener(t,e=>{
      const p=e.changedTouches?.[0]||e;
      events.push({type:t, target:e.target.id, trusted:e.isTrusted, x:p.clientX, y:p.clientY,time:performance.now()});
    },true);
    window.audio=new AudioContext();
    window.tone=audio.createOscillator();
    const gain=audio.createGain();
    gain.gain.value=0.25;
    const dest=audio.createMediaStreamDestination();
    tone.connect(gain).connect(dest); tone.start();
    window.track=dest.stream.getAudioTracks()[0];
    window.session={muted:true,streamSrc:dest.stream,sendMessage(){}};
    window.getById=id=>document.getElementById(id);
    window.iOS=window.iPad=window.SafariVersion=false;
    for (const fn of ['syncCaptionMuteState','pokeIframeAPI','pokeAPI','updateSceneMuteButton','log','enterPressedClick']) window[fn]=()=>{};
    window.state=()=>[session.muted,track.enabled,document.getElementById('mutebutton').getAttribute('aria-pressed')];
    window.reset=(muted)=>{
      if(session.muted!==muted)toggleMute();
      if(muted) toggleMute(true);
      events.length=0;
    };
    window.connectPeers=async()=>{
      await audio.resume();
      window.tx=new RTCPeerConnection({iceServers:[]});
      window.rx=new RTCPeerConnection({iceServers:[]});
      function iceDone(pc) {
        if(pc.iceGatheringState==='complete') return Promise.resolve();
        return new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>reject(new Error('local ICE gathering timeout')),5000);
          pc.addEventListener('icegatheringstatechange',()=>{
            if(pc.iceGatheringState==='complete'){clearTimeout(timer);resolve();}
          });
        });
      }
      rx.ontrack=e=>{
        const el=document.createElement('audio');
        el.autoplay=true;
        el.srcObject=e.streams[0];document.body.append(el);
        const sinkGain=audio.createGain(); sinkGain.gain.value=0;
        window.remoteSource=audio.createMediaStreamSource(e.streams[0]);
        window.remoteMeter=audio.createAnalyser(); remoteMeter.fftSize=2048;
        remoteSource.connect(remoteMeter).connect(sinkGain).connect(audio.destination);
        el.play().catch(e=>console.error('receiver audio element',e));
      };
      tx.addTrack(track,dest.stream);
      await tx.setLocalDescription(await tx.createOffer()); await iceDone(tx);
      await rx.setRemoteDescription(tx.localDescription);
      await rx.setLocalDescription(await rx.createAnswer()); await iceDone(rx);
      await tx.setRemoteDescription(rx.localDescription);
    };
    window.energy=async()=>{
      const stats=await rx.getStats();
      const a=[...stats.values()].find(x=>x.type==='inbound-rtp'&&x.kind==='audio');
      return a&&[a.totalAudioEnergy,a.totalSamplesDuration];
    };
  });
}
const center={x:75,y:70}, outside={x:280,y:70};
const expectState=(muted)=>[muted,!muted,String(muted)];
async function input(page,client,type,kind) {
  const xy=kind==='outside'?outside:center;
  if(type==='mouse'){
    await page.mouse.move(center.x,center.y);
    await page.mouse.down();
    if(kind==='hold') await page.waitForTimeout(620);
    await page.mouse.move(xy.x,xy.y);
    await page.mouse.up();
  }else{
    const fire=(type, touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints});
    await fire('touchStart',[{...center,id:1}]);
    if(kind==='hold') await page.waitForTimeout(420);
    if(kind==='outside') await fire('touchMove',[{...outside,id:1}]);
    await fire(kind==='cancel'?'touchCancel':'touchEnd',[]);
  }
}
async function checkEvents(page,type,kind) {
  const events=await page.evaluate(()=>window.events);
  const start=events.find(e=>e.type===(type==='mouse'?'mousedown':'touchstart'));
  const end=events.find(e=>e.type===(type==='mouse'?'mouseup':kind==='cancel'?'touchcancel':'touchend'));
  assert(start?.trusted && end?.trusted,JSON.stringify(events));
  if(kind==='outside') {
    assert.equal(end.x,outside.x);
    assert.equal(end.target,type==='mouse'?'outside':'mutebutton');
    assert(end.time-start.time<(type==='mouse'?500:300),JSON.stringify(events));
  }
  return {endTarget:end.target,endX:end.x,elapsedMs:Math.round(end.time-start.time)};
}
async function sample(page) {
  await page.waitForTimeout(350);
  const before=await page.evaluate(()=>energy());
  await page.waitForTimeout(550);
  const after=await page.evaluate(()=>energy());
  assert(before?.every(Number.isFinite)&&after?.every(Number.isFinite),JSON.stringify({before,after}));
  const [joules,seconds]=after.map((x,i)=>x-before[i]);
  assert(seconds>=0.2, JSON.stringify({joules,seconds}));
  const meter=await page.evaluate(()=>{
    const values=new Float32Array(remoteMeter.fftSize);
    remoteMeter.getFloatTimeDomainData(values);
    return {rms:Math.sqrt(values.reduce((acc,x)=>acc+x*x,0)/values.length),context:audio.state,time:audio.currentTime};
  });
  return {energy:joules,duration:seconds,mean:joules/seconds,...meter};
}
(async()=>{
  const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  try {
    for(const [label,ref] of Object.entries(refs)){
      for(const type of ['mouse','touch']){
        const page=await browser.newPage({viewport:{width:480,height:320},hasTouch:type==='touch'});
        const client=await page.context().newCDPSession(page);
        // Recreate the page for each input so stock touchcancel state does not leak into controls.
        for(const [kind,muted] of [['tap',true],['hold',true],['outside',true],['outside',false],...(type==='touch'?[['cancel',true]]:[])]){
          await install(page,ref);
          await page.evaluate(muted=>reset(muted),muted);
          assert.deepEqual(await page.evaluate(()=>state()),expectState(muted));
          await input(page,client,type,kind);
          const ev=await checkEvents(page,type,kind);
          const expected=kind==='hold'||(kind==='cancel'&&label==='interruptionDraft')?muted:!muted;
          assert.deepEqual(await page.evaluate(()=>state()),expectState(expected),[label,type,kind,muted].join(' '));
          console.log('PASS input',JSON.stringify({label,type,kind,initialMuted:muted,endMuted:expected,...ev}));
          await page.goto('about:blank');
        }
        await install(page,ref);
        await page.evaluate(()=>{reset(true);return connectPeers();});
        await page.waitForFunction(async()=>!!(await energy())?.[1],{},{timeout:7000});
        const silent=await sample(page);
        await page.evaluate(()=>reset(false));
        const audible=await sample(page);
        await page.evaluate(()=>reset(true));
        await input(page,client,type,'outside');
        const ev=await checkEvents(page,type,'outside');
        const outsideResult=await sample(page);
        await page.evaluate(()=>toggleMute());
        const remute=await sample(page);
        assert(silent.rms<0.005&&remute.rms<0.005&&audible.rms>0.03&&outsideResult.rms>0.03,
               JSON.stringify({silent,audible,outsideResult,remute}));
        console.log('PASS receive',JSON.stringify({label,type,...ev,silent,audible,outsideResult,remute}));
        await page.context().close();
      }
    }
    console.log('MIC_ALL_PASS',browser.version());
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

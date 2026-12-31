'use strict';
/* PWA-Schicht: Installation, Updates, Datenübernahme, Sichern/Teilen auf iPhone/iPad.
   Die eigentliche App steht unverändert in index.html. */
(function(){
  const APP_VERSION='1.7.2';
  const START_KEY='fuchs_boule_spielanalyse_start_v1';
  const ua=navigator.userAgent;
  const isIOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const isAndroid=/Android/.test(ua);
  const isInstalled=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const flag={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k){try{localStorage.setItem(k,'1')}catch(e){}}};
  const TEST=location.pathname.endsWith('/test/');
  let shareFile=()=>false, installEvent=null, registration=null, reloadWanted=false;

  const css=document.createElement('style');
  css.textContent=`
  .pwaOverlay{position:fixed;inset:0;z-index:99980;background:rgba(13,29,52,.65);display:flex;align-items:center;justify-content:center;padding:16px}
  .pwaCard{background:#fff;color:#0f172a;border-radius:18px;padding:18px;width:100%;max-width:420px;max-height:88vh;overflow:auto;box-shadow:0 18px 40px rgba(0,0,0,.3)}
  .pwaCard h2{font-size:19px;margin:0 0 8px}.pwaCard p,.pwaCard li{font-size:15px;line-height:1.45;color:#334155}
  .pwaCard p{margin:0 0 10px}.pwaCard ol{margin:0 0 12px;padding-left:22px}
  .pwaCard.mitKreuz{padding-top:0}.pwaKopf{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:10px;margin:0 -18px 6px;padding:10px 12px 8px 18px;background:#fff}.pwaKopf h2{flex:1;min-width:0;margin:0}
  .pwaKreuz{flex:none;width:44px;height:44px;border:0;border-radius:12px;background:#e2e8f0;color:#0f172a;font-size:20px;font-weight:800;line-height:1;padding:0;cursor:pointer}
  .pwaBtn{display:block;width:100%;border:none;border-radius:14px;padding:13px;margin-top:8px;font-size:16px;font-weight:800;background:#e2e8f0;color:#334155;cursor:pointer}
  .pwaBtn.main{background:#2563eb;color:#fff}
  .pwaUpdate{position:fixed;left:12px;right:12px;bottom:12px;z-index:99970;max-width:480px;margin:0 auto;background:#0f172a;color:#fff;border-radius:14px;padding:12px;display:flex;gap:10px;align-items:center;font-size:14px}
  .pwaUpdate span{flex:1}.pwaUpdate button{border:none;border-radius:10px;padding:10px 12px;font-weight:800;font-size:14px;cursor:pointer}
  .pwaCard.neuCard{padding-top:0;max-width:440px}.neuCard>h2{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .neuKopf{display:flex;align-items:center;gap:14px;margin:0 -18px 14px;padding:16px 18px;background:linear-gradient(135deg,#1e3a8a,#2563eb);color:#fff}.neuKopf img{flex:none;width:74px;height:94px;object-fit:contain;filter:drop-shadow(0 3px 5px #0007)}
  .neuKopf b{display:block;font-size:22px;line-height:1.2}.neuKopf span{display:block;margin-top:5px;font-size:14.5px;line-height:1.35;color:#e0ebff}
  .neuWeg{display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:12px}.neuWeg div{flex:1;border-radius:13px;padding:9px 6px;text-align:center;font-size:12.5px;font-weight:600;background:#e2e8f0;color:#334155}.neuWeg div b{display:block;font-size:22px;line-height:1.2}.neuWeg div+i+div{background:#dcfce7;color:#166534}.neuWeg i{font-style:normal;font-size:24px;font-weight:800;color:#2563eb}
  .neuSicher{display:flex;gap:8px;align-items:center;border-radius:11px;background:#ecfdf5;color:#166534;padding:9px 11px;margin-bottom:10px;font-size:14px;font-weight:700;line-height:1.35}
  .neuAuf{border:1px solid #93b4f5;border-radius:13px;margin-bottom:8px;overflow:hidden}.neuAuf>summary{display:flex;align-items:center;gap:9px;min-height:50px;padding:8px 12px;background:#eff6ff;color:#1e3a8a;font-size:16px;font-weight:800;cursor:pointer;list-style:none}.neuAuf>summary::-webkit-details-marker{display:none}.neuAuf>summary span{flex:1}.neuAuf>summary::after{content:'▾';font-size:20px}.neuAuf[open]>summary::after{content:'▴'}.neuAuf>div{padding:10px 12px 2px}
  .neuPunkt{display:grid;grid-template-columns:30px 1fr;gap:2px 9px;margin-bottom:13px}.neuPunkt>i{font-style:normal;font-size:23px;line-height:1.15;text-align:center;grid-row:1/3}.neuPunkt b{font-size:15px;line-height:1.3;color:#0f172a}.neuPunkt p{grid-column:2;margin:0;font-size:14px}
  .neuArt{display:inline-block;margin-right:6px;border-radius:6px;padding:1px 7px;font-size:11.5px;font-weight:800;vertical-align:1px;background:#dcfce7;color:#166534}.neuArt.anders{background:#dbeafe;color:#1e40af}.neuArt.behoben{background:#fef3c7;color:#92400e}
  .neuVersion{margin:2px 0 9px;font-size:13px;font-weight:800;color:#475569}
  .neuCard.mitFuss{padding-bottom:0}.neuFuss{position:sticky;bottom:0;margin:0 -18px;padding:4px 18px 16px;background:#fff;box-shadow:0 -6px 10px -8px #0005}
  .pwaVersion{font-size:12px;color:#475569;margin-top:10px}`;
  document.head.appendChild(css);

  // kreuz: ✕ oben rechts, das beim Scrollen stehen bleibt (für lange Fenster zum Lesen).
  function dialog(title,html,buttons,kreuz){
    const o=document.createElement('div');o.className='pwaOverlay';
    const c=document.createElement('div');c.className='pwaCard';c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');c.setAttribute('aria-label',title);
    const h=document.createElement('h2');h.textContent=title;
    const b=document.createElement('div');b.innerHTML=html;c.append(h,b);
    if(kreuz){
      const k=document.createElement('div'),x=document.createElement('button');k.className='pwaKopf';c.classList.add('mitKreuz');
      x.type='button';x.className='pwaKreuz';x.textContent='✕';x.setAttribute('aria-label','Schließen');x.onclick=()=>o.remove();k.append(h,x);c.prepend(k);
    }
    buttons.forEach(([text,fn,main])=>{const x=document.createElement('button');x.type='button';x.className='pwaBtn'+(main?' main':'');x.textContent=text;x.onclick=()=>fn(()=>o.remove());c.append(x)});
    if(!TEST&&/install|Hast du/.test(title)){const l=document.createElement('div');l.className='legalLinks';l.style.paddingBottom='0';l.innerHTML='<button type="button" data-legal="Impressum">Impressum</button> · <button type="button" data-legal="Datenschutz">Datenschutz</button>';c.append(l)}
    o.append(c);document.body.append(o);return o;
  }

  /* ---------- „Zurück“-Taste (Android) ----------
     Ist ein Fenster offen, schließt sie nur dieses. Sonst warnt sie einmal, bevor die App endet.
     Dafür liegt immer ein Eintrag im Verlauf, der beim Zurückgehen verbraucht wird. */
  if(isAndroid){
    const hit=s=>()=>document.querySelector(s)?.click(),call=f=>()=>window[f]();
    const WINDOWS=[ // oberstes zuerst
      ['#fuchsResumeOverlay',hit('#fuchsResumeLater')],
      ['.pwaOverlay',o=>{const all=[...o.querySelectorAll('.pwaCard>.pwaBtn,.neuFuss>.pwaBtn')];(all.find(b=>/^(Abbrechen|Schließen|Später|Verstanden$)/.test(b.textContent))||all.at(-1))?.click()}],
      ['#playerNoteModal',call('closePlayerNoteModal')],['#historyPlayerModal',hit('#historyPlayerModalClose')],
      ['#historyPlayerShareOverlay',call('closeHistoryPlayerShareModal')],['#customDeleteConfirmOverlay',call('closeDeleteConfirm')],
      ['#scoreEntryOverlay',call('forceCloseScoreEntry')],['#scorePromptOverlay',call('forceCloseScorePrompt')],
      ['#swapOverlay',call('swapBack')],['#confirmOverlay',call('cancelConflictStart')],
      ['#noteOverlay',call('forceCloseNoteModal')],['#settingsOverlay',call('forceCloseSettings')]];
    const open=()=>WINDOWS.flatMap(([s,close])=>[...document.querySelectorAll(s)].reverse().filter(o=>getComputedStyle(o).display!=='none').map(o=>()=>close(o)));
    let depth=history.state?.fuchsZurueck||0;
    const arm=()=>{const want=Math.max(1,open().length);while(depth<want)history.pushState({fuchsZurueck:++depth},'')};
    document.addEventListener('click',()=>setTimeout(arm,0),true);
    window.addEventListener('popstate',e=>{
      depth=e.state?.fuchsZurueck||0;
      const top=open()[0];
      if(top)top();
      else if(depth)history.go(-depth);
      else showToast('Noch einmal „Zurück“ beendet die App.');
    });
  }

  /* ---------- Bildschirm bleibt im Live-Spiel an ---------- */
  if(navigator.wakeLock){
    const live=document.getElementById('liveView');let lock=null,busy=false;
    const wanted=()=>!document.hidden&&!live.classList.contains('hidden');
    const wake=async()=>{
      if(busy)return;busy=true;
      try{
        if(wanted()&&(!lock||lock.released))lock=await navigator.wakeLock.request('screen');
        if(!wanted()&&lock){const old=lock;lock=null;await old.release()}
      }catch(e){busy=false;return}
      busy=false;if(wanted()!==!!lock)wake(); // Seite hat inzwischen gewechselt
    };
    new MutationObserver(wake).observe(live,{attributes:true,attributeFilter:['class']});
    document.addEventListener('visibilitychange',wake);
  }
  // Das iPhone zoomt sonst beim Antippen kleiner Auswahlfelder. Zoomen mit zwei Fingern geht dort weiterhin.
  if(isIOS)document.querySelector('meta[name=viewport]').content+=', maximum-scale=1';

  /* ---------- Installation ---------- */
  let anleitung=null; // offene Anleitung ohne Knopf
  // Meldet sich der Browser erst später bereit, wird aus der Anleitung das Fenster mit „Jetzt installieren“.
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;if(anleitung?.isConnected){anleitung.remove();showInstall()}});
  window.addEventListener('appinstalled',()=>{installEvent=null;showToast('App wurde installiert.')});
  function showInstall(){
    if(isInstalled()){showToast('Die App ist bereits installiert.');return}
    const later=['Später – im Browser weiter',close=>close()];
    if(installEvent){
      return dialog('App installieren','<p>Danach startest du die App über das Fuchs-Symbol, auch ohne Internet.</p>',[
        ['Jetzt installieren',async close=>{const ev=installEvent;installEvent=null;close();if(ev){ev.prompt();await ev.userChoice}},true],later]);
    }
    if(isIOS) return dialog('Auf iPhone oder iPad installieren',
      '<ol><li>Diese Seite in <b>Safari</b> öffnen.</li><li>Auf <b>Teilen</b> tippen (Quadrat mit Pfeil nach oben).</li><li><b>„Zum Home-Bildschirm“</b> wählen, falls angezeigt <b>„Als Web-App öffnen“</b> einschalten und hinzufügen.</li><li>Die App über das neue <b>Fuchs-Symbol</b> öffnen.</li></ol><p><b>Wichtig:</b> Erst in der installierten App Spieler eintragen oder ein Backup importieren. Safari und die installierte App haben getrennte Speicher.</p>',[later]);
    if(isAndroid) return anleitung=dialog('Auf Android installieren',
      '<ol><li>Diese Seite in <b>Chrome</b> öffnen.</li><li>Oben rechts auf die <b>drei Punkte</b> tippen.</li><li><b>„App installieren“</b> oder <b>„Zum Startbildschirm hinzufügen“</b> wählen.</li></ol>',[later]);
    return anleitung=dialog('App installieren','<p>In Chrome oder Edge erscheint rechts in der Adresszeile ein Installationssymbol. Auf dem Mac geht es in Safari über „Ablage“ und „Zum Dock hinzufügen“.</p>',[later]);
  }

  /* ---------- Datenübernahme beim ersten Start ---------- */
  const DEFAULT_PLAYERS='Alex|Ben|Chris|Daniel|Elias|Felix';
  const hasOwnData=()=>state.savedHistories.length>0||anyBoardHasData()||state.playerLibrary.join('|')!==DEFAULT_PLAYERS;
  const importInput=document.getElementById('backupImportInput');
  function showWelcome(){
    if(flag.get(START_KEY)||hasOwnData())return;
    const done=close=>{flag.set(START_KEY);close()};
    const o=dialog('Hast du schon Daten?','<p>Wenn du die bisherige HTML-Version benutzt hast, kannst du Spieler, Spiele und Historie jetzt übernehmen.</p><ol><li>Bisherige Version öffnen.</li><li>Dort <b>⚙️</b> und dann <b>„Backup exportieren“</b> tippen.</li><li>Hier <b>„Backup importieren“</b> tippen und die Datei auswählen, deren Name mit <b>FUCHS_Boule_App_Backup</b> beginnt.</li></ol>',[
      ['Backup importieren',()=>importInput.click(),true],['Ohne alte Daten starten',done]]);
    importInput.addEventListener('change',()=>{o.remove()},{once:true});
  }
  if(!TEST)setTimeout(()=>{isInstalled()?showWelcome():showInstall()},2800);

  /* ---------- Datei sichern/teilen auf iPhone und iPad ----------
     Normale Downloads sind in installierten iOS-Apps unzuverlässig. */
  if(isIOS&&navigator.canShare){
    const offer=(file,onDone)=>{ // eine Datei oder eine Liste
      const files=[].concat(file),mehr=files.length>1;
      if(!navigator.canShare({files}))return false;
      dialog(mehr?files.length+' Dateien sind fertig':'Datei ist fertig',`<p>Tippe auf „Sichern oder teilen“. Mit <b>„In Dateien sichern“</b> ${mehr?'bleiben':'bleibt'} sie auf deinem Gerät.</p>`,[
        ['Sichern oder teilen',async close=>{try{await navigator.share({files});close();onDone?.()}catch(e){if(e.name!=='AbortError')showToast('Teilen hat nicht geklappt. Bitte noch einmal tippen.')}},true],
        ['Schließen',close=>close()]]);
      return true;
    };
    shareFile=offer;
    const nativeClick=HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click=function(){
      if(this.download&&this.href.startsWith('data:image/png;base64,')){
        const raw=atob(this.href.split(',')[1]),bytes=Uint8Array.from(raw,ch=>ch.charCodeAt(0));
        if(offer(new File([bytes],this.download,{type:'image/png'})))return;
      }
      return nativeClick.call(this);
    };
    const nativeExport=window.exportAppBackup;
    window.exportAppBackup=function(){
      const file=new File([JSON.stringify(serializeAppState(),null,2)],backupFileName(),{type:'application/json'});
      if(!offer(file,()=>setBackupInfo({at:Date.now()})))nativeExport();
    };
  }

  /* ---------- Updates: nur auf Wunsch, Daten bleiben erhalten ---------- */
  const PREFIX='boule-spielanalyse-',ROOT=new URL(TEST?'../':'./',location.href.split(/[?#]/)[0]).href,SEEN_KEY='fuchs_boule_spielanalyse_neu_v1';
  const NEWS=window.FUCHS_NEUIGKEITEN,esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const cmp=(a,b)=>a.localeCompare(b,'en',{numeric:true});
  const newsItems=list=>list.map(([art,icon,title,text])=>`<div class="neuPunkt"><i aria-hidden="true">${esc(icon)}</i><b><span class="neuArt ${esc(art)}">${esc(art[0].toUpperCase()+art.slice(1))}</span>${esc(title)}</b><p>${esc(text)}</p></div>`).join('');
  const newsFold=(title,html,open)=>`<details class="neuAuf"${open?' open':''}><summary><span>${title}</span></summary><div>${html}</div></details>`;
  // Je Version ein aufklappbarer Bereich, zum Nachlesen.
  const newsHtml=list=>list.map(([v,day,items],i)=>newsFold(`Version ${esc(v)} <small>· ${esc(day)}</small>`,newsItems(items),!i)).join('');
  function newsDialog(title,sub,from,to,news,note,buttons){
    const list=news.filter(([v])=>cmp(v,to)<=0&&cmp(v,from)>0);
    const o=dialog(title,`<div class="neuKopf"><img src="${ROOT}fuchs.webp" alt=""/><div><b>${title}</b><span>${sub}</span></div></div>
      <div class="neuWeg"><div>bisher<b>${esc(from)}</b></div><i aria-hidden="true">➜</i><div>neu<b>${esc(to)}</b></div></div><div class="neuSicher"><span aria-hidden="true">🛡️</span><span>${note}</span></div>
      ${list.length?newsFold('✨ Was ist neu / anders?',list.map(([v,,items])=>(list.length>1?`<div class="neuVersion">Version ${esc(v)}</div>`:'')+newsItems(items)).join('')):''}`,buttons);
    const card=o.querySelector('.pwaCard'),foot=document.createElement('div');foot.className='neuFuss';card.classList.add('neuCard','mitFuss');
    foot.append(...card.querySelectorAll(':scope>.pwaBtn'));card.append(foot);return o;
  }
  // Wartet, bis nichts anderes offen ist: nie während des Startbilds, eines Live-Spiels oder über einem anderen Fenster.
  const free=()=>getComputedStyle(document.getElementById('splash')).display==='none'&&!document.hidden&&document.getElementById('liveView').classList.contains('hidden')
    &&![...document.querySelectorAll('.pwaOverlay,[id$=Overlay],[id$=Modal]')].some(o=>getComputedStyle(o).display!=='none');
  const whenFree=fn=>{const t=setInterval(()=>{if(free()){clearInterval(t);fn()}},700)};
  // Die neue Version liegt schon auf dem Gerät: Nummer und Neuigkeiten daraus lesen.
  async function newVersion(){
    const v=(await caches.keys()).filter(n=>n.startsWith(PREFIX)).map(n=>n.slice(PREFIX.length)).filter(n=>cmp(n,APP_VERSION)>0).sort(cmp).at(-1);
    if(!v)return null;
    try{const t=await (await (await caches.open(PREFIX+v)).match(ROOT+'neuigkeiten.js')).text();return [v,JSON.parse(t.slice(t.indexOf('=[')+1,t.lastIndexOf(']')+1))]}catch(e){return [v,[]]}
  }
  let offering=false,declined=null,asked=false; // asked: gerade selbst danach gesucht
  async function offerUpdate(now){
    if(offering||!registration?.waiting)return;
    offering=true;now=now||asked;asked=false;
    const [v,news]=await newVersion().catch(()=>null)||['neu',[]];
    if(!now&&declined===v){offering=false;return}
    const show=()=>{
      if(!registration.waiting||document.querySelector('.neuCard')||(!now&&declined===v)){offering=false;return}
      document.querySelector('.backupBar')?.remove();
      const o=newsDialog('Neues Update ist da!','Der Fuchs hat eine neue Version für dich.',APP_VERSION,v,news,'Deine Spiele, Spieler und Einstellungen bleiben erhalten.',[
        ['Jetzt aktualisieren',()=>{if(!savePersistentData())return;try{if(v!=='neu')localStorage.setItem(SEEN_KEY,v)}catch(e){}reloadWanted=true;registration.waiting?.postMessage({type:'SKIP_WAITING'})},true],
        ['Später',close=>close()]]);
      new MutationObserver((_,m)=>{if(!o.isConnected){m.disconnect();offering=false;declined=v}}).observe(document.body,{childList:true});
    };
    now?show():whenFree(show);
  }
  // Nach dem Update einmal zeigen, was neu ist, falls es vorher niemand gesehen hat.
  async function showUpdated(){
    const r=await (await caches.open(PREFIX+APP_VERSION)).match(ROOT+'vorher'),from=r&&await r.text();
    let seen;try{seen=localStorage.getItem(SEEN_KEY)}catch(e){return}
    if(!from||seen===APP_VERSION||cmp(from,APP_VERSION)>=0)return;
    whenFree(()=>{
      newsDialog('Update fertig!','Die App ist jetzt auf dem neuesten Stand.',from,APP_VERSION,NEWS,'Alles gut gegangen: Deine Daten sind noch da.',[['Verstanden',close=>close(),true]]);
      try{localStorage.setItem(SEEN_KEY,APP_VERSION)}catch(e){}
    });
  }
  if(!TEST&&window.caches)setTimeout(()=>showUpdated().catch(()=>{}),3200);
  async function checkUpdate(){
    if(!registration){showToast('Updates sind hier nicht verfügbar.');return}
    try{await registration.update()}catch(e){showToast('Keine Internetverbindung.');return}
    if(registration.waiting){offering=false;offerUpdate(true)}
    else showToast((asked=!!registration.installing)?'Update wird geladen …':'Du hast die neueste Version.');
  }
  if(!TEST&&'serviceWorker' in navigator){
    navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloadWanted){reloadWanted=false;location.reload()}});
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>{
      registration=r;offerUpdate();
      r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)offerUpdate()})});
      document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})});
    }).catch(e=>console.warn('Offline-Modus nicht verfügbar',e));
  }
  if(isInstalled())navigator.storage?.persist?.().catch(()=>{});

  /* ---------- Eintrag in den Einstellungen ---------- */
  const block=document.createElement('div');block.className='backupBlock';
  block.innerHTML='<div class="backupTitle">App und Updates</div><div class="backupText">Installiert die App auf diesem Gerät oder sucht nach einer neuen Version. Gibt es eine, meldet sich auch der Fuchs von selbst.</div><div class="backupActions"><button class="backupBtn" type="button">App installieren</button><button class="backupBtn" type="button">Nach Update suchen</button><button class="backupBtn" type="button">✨ Was ist neu?</button></div><div class="pwaVersion">Version '+APP_VERSION+'</div>';
  const [install,update,news]=block.querySelectorAll('button');
  install.onclick=showInstall;update.onclick=checkUpdate;news.onclick=()=>dialog('Was ist neu?',newsHtml(NEWS),[['Schließen',close=>close(),true]],true);
  if(isInstalled())install.remove();
  importInput.closest('.backupBlock').after(block);
  window.FuchsPWA={version:APP_VERSION,shareFile,test:TEST,dialog,isInstalled,isIOS,isAndroid,checkUpdate,newsHtml};
})();

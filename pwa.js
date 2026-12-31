'use strict';
/* PWA-Schicht: Installation, Updates, Datenübernahme, Sichern/Teilen auf iPhone/iPad.
   Die eigentliche App steht unverändert in index.html. */
(function(){
  const APP_VERSION='1.4.1';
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
      ['.pwaOverlay',o=>{const all=[...o.querySelectorAll('.pwaCard>.pwaBtn')];(all.find(b=>/^(Abbrechen|Schließen|Später|Verstanden$)/.test(b.textContent))||all.at(-1))?.click()}],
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
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});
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
    if(isAndroid) return dialog('Auf Android installieren',
      '<ol><li>Diese Seite in <b>Chrome</b> öffnen.</li><li>Oben rechts auf die <b>drei Punkte</b> tippen.</li><li><b>„App installieren“</b> oder <b>„Zum Startbildschirm hinzufügen“</b> wählen.</li></ol>',[later]);
    return dialog('App installieren','<p>In Chrome oder Edge erscheint rechts in der Adresszeile ein Installationssymbol. Auf dem Mac geht es in Safari über „Ablage“ und „Zum Dock hinzufügen“.</p>',[later]);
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
    const offer=(file,onDone)=>{
      if(!navigator.canShare({files:[file]}))return false;
      dialog('Datei ist fertig','<p>Tippe auf „Sichern oder teilen“. Mit <b>„In Dateien sichern“</b> bleibt sie auf deinem Gerät.</p>',[
        ['Sichern oder teilen',async close=>{try{await navigator.share({files:[file]});close();onDone?.()}catch(e){if(e.name!=='AbortError')showToast('Teilen hat nicht geklappt. Bitte noch einmal tippen.')}},true],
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
  function offerUpdate(){
    if(document.querySelector('.pwaUpdate:not(.backupBar)')||!registration?.waiting)return;
    document.querySelector('.backupBar')?.remove();
    const b=document.createElement('div');b.className='pwaUpdate';b.innerHTML='<span>Neue Version verfügbar. Deine Daten bleiben erhalten.</span><button type="button">Update</button>';
    b.querySelector('button').onclick=()=>{
      if(!savePersistentData())return;
      reloadWanted=true;registration.waiting?.postMessage({type:'SKIP_WAITING'});
    };
    document.body.append(b);
  }
  async function checkUpdate(){
    if(!registration){showToast('Updates sind hier nicht verfügbar.');return}
    try{await registration.update()}catch(e){showToast('Keine Internetverbindung.');return}
    if(registration.waiting)offerUpdate();
    else showToast(registration.installing?'Update wird geladen …':'Du hast die neueste Version.');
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
  block.innerHTML='<div class="backupTitle">App und Updates</div><div class="backupText">Installiert die App auf diesem Gerät oder sucht nach einer neuen Version.</div><div class="backupActions"><button class="backupBtn" type="button">App installieren</button><button class="backupBtn" type="button">Nach Update suchen</button></div><div class="pwaVersion">Version '+APP_VERSION+'</div>';
  const [install,update]=block.querySelectorAll('button');
  install.onclick=showInstall;update.onclick=checkUpdate;
  if(isInstalled())install.remove();
  importInput.closest('.backupBlock').after(block);
  window.FuchsPWA={version:APP_VERSION,shareFile,test:TEST,dialog,isInstalled,isIOS,isAndroid,checkUpdate};
})();

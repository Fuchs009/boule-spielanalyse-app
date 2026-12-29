'use strict';
/* Fuchs oben links, Info-Seiten und Fuchs-Zentrale (nach dem Vorbild der Boule Arena). */
(function(){
  const {version,test,dialog,isInstalled,isIOS,isAndroid,checkUpdate}=window.FuchsPWA;
  const STAND='29.12.2026';
  const FOX_PIN_SHA256='e58a1066468ccd6f8f67cedd05d0c8fdee462c57a52287b7118064cff510b7d1',MAX_TRIES=3,COOLDOWN=60000,GUARD_KEY='fuchs_boule_zentrale_guard_v1';
  const OWNER_N='ce1d8253cb51f141692e15415969a6af9838b1cae6db5b4b3ccf0a8f1ea90641f3a1f1f516bcf7efac842afec2ed892ce5943c85bf80b25315341bc241dabc50ffc2c225be63a81da332afbaa5e914690f12d1880288c40af3613340f69f6d42bf670299d8ff2160a359d2615489e709d8f4ec5e4ae62d64b77750927b4e73e67a334217a9a48bcfb933586c07ef8da51d5f34d17368854966bf45a315e15ab96d0947fdce9fffa2d8cc5ada51b98ec5b5262c87954b5e2b386c846881e918b9a194d1307b89912878a4097af34e67c993df8c3e884941a9eb3380cf5bbc174f95f8afd6dbb8887928dcbcd227c0dbd1e89545d98258abaa36d45c6433d595d7';
  const ROOT=new URL(test?'../':'./',location.href.split(/[?#]/)[0]).href;
  const TEST_CACHE='boule-spielanalyse_test',TEST_META='fuchs_boule_test_meta_v1',TEST_DATA='fuchs_boule_app_test_v1';
  const NEU=[['💾','Backup leichter finden','Nach dem Export steht da, wie die Datei heißt und wo sie meist liegt.'],['📄','Impressum und Datenschutz','Unten auf jeder Seite zu finden.'],['🦊','Fuchs-Zentrale','Fuchs oben links, geschützt durch Tippfolge und PIN.'],['ℹ️','Info-Knopf','Erklärt Setup, Live-Spiel und Historie.'],['📲','Installierbare App','Für Android, iPhone, iPad und Computer, auch ohne Internet.'],['📥','Datenübernahme','Backups aus der bisherigen HTML-Version lassen sich einlesen.']];
  const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
  const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
  const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
  const sha=async t=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));

  const css=document.createElement('style');
  css.textContent=`
  .headerTitle{display:flex;align-items:center;gap:6px}
  .foxSticker{width:28px;height:36px;object-fit:contain;flex:none;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;filter:drop-shadow(0 1px 2px #0006)}
  .headerTools{display:flex;gap:4px;align-items:center;justify-content:flex-end}
  .infoBtn{border:none;border-radius:50%;width:32px;height:32px;flex:none;padding:0;background:#fff;color:#1d4ed8;font:700 18px Georgia,serif;cursor:pointer}
  @media(max-width:460px){#liveView .headerTitle span{display:none}}
  @media(max-width:380px){#liveView#liveView .header .headerCenter button{min-width:0!important;flex:1 1 0!important;width:auto!important;padding:2px!important;font-size:10px!important}#liveView .headerTools>*{width:28px;height:30px}#liveView .foxSticker{width:25px}}
  .infoPunkt{display:flex;gap:10px;margin:0 0 12px}.infoPunkt i{font-style:normal;font-size:21px;line-height:1.2;flex:0 0 28px;text-align:center}
  .infoPunkt b{display:block;font-size:15px;color:#0f172a}.infoPunkt span{font-size:14px;line-height:1.45;color:#334155}
  .infoStand{font-size:13px;color:#475569;border-top:1px solid #dbe4f0;padding-top:10px}
  .zSlot{border:1px solid #dbe4f0;border-radius:14px;padding:12px;margin:0 0 10px;background:#f8fafc}.zSlot h3{margin:0 0 8px;font-size:16px}
  .zSlot p,.zSlot li{font-size:14px;margin:0 0 6px;overflow-wrap:anywhere}
  .pwaCard input.pin{letter-spacing:4px;text-align:center;font-size:20px}
  .legalLinks{text-align:center;padding:14px 8px 22px;font-size:13px;color:#475569}.legalLinks button{border:none;background:none;padding:8px;font:inherit;color:#1d4ed8;text-decoration:underline;cursor:pointer}
  .pwaCard a{color:#1d4ed8;overflow-wrap:anywhere}
  .testBar{position:sticky;top:0;z-index:21;background:#b45309;color:#fff;font-size:13px;font-weight:700;padding:6px 10px;display:flex;align-items:center;gap:8px}
  .testBar span{flex:1}.testBar button{border:none;border-radius:8px;padding:7px 10px;font-weight:800}
  .testBar~#setupView .header,.testBar~#liveView .header,.testBar~#historyView .header{top:41px}`;
  document.head.append(css);

  /* ---------- Info-Seiten ---------- */
  const INFO={
   setup:['So funktioniert das Setup',[
    ['1️⃣','Spiel wählen','Du kannst bis zu vier Spiele nebeneinander führen: Spiel 1 bis Spiel 4.'],
    ['2️⃣','Modus und Spielart','Beides ist Pflicht. Ort und Info kannst du freiwillig eintragen. Der Modus lässt sich ändern, solange noch keine Kugel und keine Notiz erfasst ist.'],
    ['3️⃣','Spieler auswählen','Mindestens ein Spieler muss gewählt sein. Du musst also nicht alle erfassen. Jeder Name darf nur einmal vorkommen.'],
    ['4️⃣','Spiel eröffnen','Danach geht es im Live-Spiel weiter.'],
    ['⚙️','Einstellungen','Dort pflegst du die Spielerliste, stellst die Farbgrenzen ein und machst Backups.']]],
   live:['So funktioniert das Live-Spiel',[
    ['🎯','Jede Kugel antippen','Beim Legen: An Eins, Gut oder Schlecht. Beim Schießen: Carreau, Treffer oder Loch.'],
    ['📊','Prozente','An Eins, Gut, Carreau und Treffer zählen als gelungen. Die Quote ist der Anteil gelungener Kugeln.'],
    ['🚦','Farben','Rot, Gelb und Grün richten sich nach den Grenzen in den Einstellungen.'],
    ['▾','Weitere Informationen','Zeigt mehr zum Spieler, zum Beispiel seinen Verlauf.'],
    ['🗑️','Falsch getippt?','Den Kreis im Verlauf etwa eine Sekunde gedrückt halten und auf die Mülltonne ziehen.'],
    ['📝','Notiz und Spielerwechsel','Zu jedem Spieler kannst du eine Notiz schreiben. Gewechselt wird während eines laufenden Spiels, nicht beim Tête.'],
    ['💾','Auto ✓ und Spiel sichern','„Auto ✓“ heißt: Der laufende Stand ist auf dem Gerät gespeichert. Mit „Spiel sichern“ schließt du das Spiel ab und legst es in die Historie, auf Wunsch mit Ergebnis.']]],
   history:['So funktioniert die Historie',[
    ['🔎','Filtern','Nach Modus, Spielart, Spieler, Ort, Zeitraum, Ergebnis und Favoriten.'],
    ['📂','Details','Öffnet die Auswertung des Spiels.'],
    ['⭐','Favoriten','Mit dem Stern markierst du wichtige Spiele.'],
    ['📤','Teilen','Erstellt eine Statuskarte als Bild.'],
    ['🗑️','Löschen','Einzeln oder mehrere Spiele auf einmal. Gelöschte Spiele kommen nur über ein Backup zurück.']]]};
  const punkte=l=>l.map(([i,t,x])=>`<div class="infoPunkt"><i aria-hidden="true">${i}</i><div><b>${t}</b><span>${x}</span></div></div>`).join('');
  function showInfo(kind){
    const [title,list]=INFO[kind];
    dialog(title,punkte(list)+punkte([['🔒','Deine Daten','Alles bleibt nur auf diesem Gerät. Mach regelmäßig ein Backup: ⚙️ und dann „Backup exportieren“.']])+`<p class="infoStand">Version ${version} · Stand ${STAND}</p>`,[['Verstanden',close=>close(),true]]);
  }

  /* ---------- Impressum und Datenschutz (Vorlage: Boule Arena) ---------- */
  const LEGAL={Impressum:`<p><strong>Anbieter und verantwortlich für den Inhalt</strong><br>Alexander Olenberg<br>Fritz-Helmut-Allee 2<br>32339 Espelkamp<br>Deutschland</p>
<p><strong>Kontakt</strong><br>E-Mail: <a href="mailto:Alexander_Olenberg@gmx.net">Alexander_Olenberg@gmx.net</a></p>
<p><strong>Privates, nicht kommerzielles Angebot</strong><br>Die Boule-App-Spielanalyse ist ein kostenloses Hobbyprojekt. Mit der App wird kein Geld verdient. Sie enthält keine Werbung und hat keine Sponsoren.</p>`,Datenschutz:`<p><strong>Kurz gesagt:</strong> Alles, was du einträgst, bleibt auf deinem Gerät. Es gibt kein Benutzerkonto, keine Werbung und keine Auswertung deines Verhaltens durch Alexander.</p>
<p><strong>Verantwortlich</strong><br>Alexander Olenberg, Fritz-Helmut-Allee 2, 32339 Espelkamp<br>E-Mail: <a href="mailto:Alexander_Olenberg@gmx.net">Alexander_Olenberg@gmx.net</a></p>
<p><strong>Daten auf deinem Gerät</strong><br>Spielernamen, Spiele, Ergebnisse, Orte, Notizen und Einstellungen werden nur im Speicher deines Browsers oder der installierten App abgelegt. Das ist nötig, damit die App funktioniert, auch ohne Internet. Die App überträgt diese Daten nicht, auch nicht an Alexander. Du löschst sie, indem du die Websitedaten der App im Browser löschst.</p>
<p><strong>Backup und Teilen</strong><br>Backup-Dateien und Statuskarten entstehen nur, wenn du sie selbst erstellst. Backups sind nicht verschlüsselt. Verschickst du eine Datei, gelten die Datenschutzregeln des Dienstes, den du dafür nutzt, zum Beispiel WhatsApp.</p>
<p><strong>Namen anderer Personen</strong><br>Trägst du Mitspieler ein, achte bitte darauf, dass sie damit einverstanden sind, besonders bevor du Backups oder Statuskarten weitergibst.</p>
<p><strong>Aufruf der App und Updates</strong><br>Die Programmdateien und Updates liegen bei GitHub Pages, einem Dienst der GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA. Beim Laden wird technisch bedingt deine IP-Adresse an GitHub übertragen und dort aus Sicherheitsgründen gespeichert. Dabei können Daten in die USA gelangen. Alexander hat auf diese Protokolle keinen Zugriff. Grundlage ist das berechtigte Interesse, die App sicher und zuverlässig bereitzustellen (Art. 6 Abs. 1 Buchst. f DSGVO). Mehr dazu: <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">Datenschutzhinweise von GitHub</a>.</p>
<p><strong>Kontakt per E-Mail</strong><br>Schreibst du eine E-Mail, werden deine Angaben nur zur Beantwortung genutzt (Art. 6 Abs. 1 Buchst. f DSGVO) und gelöscht, sobald sie nicht mehr gebraucht werden.</p>
<p><strong>Deine Rechte</strong><br>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit sowie auf Widerspruch gegen eine Verarbeitung aus berechtigtem Interesse. Schreib dazu einfach eine E-Mail. Du kannst dich außerdem bei einer Datenschutzaufsicht beschweren, zum Beispiel bei der Landesbeauftragten für Datenschutz und Informationsfreiheit Nordrhein-Westfalen.</p>
<p class="infoStand">Stand: 29.12.2026</p>`};
  document.addEventListener('click',e=>{const b=e.target.closest?.('[data-legal]');if(b)dialog(b.dataset.legal,LEGAL[b.dataset.legal],[['Schließen',close=>close(),true]])});
  const legalLinks='<button type="button" data-legal="Impressum">Impressum</button> · <button type="button" data-legal="Datenschutz">Datenschutz</button>';
  for(const id of ['setupView','liveView','historyView']){const f=document.createElement('footer');f.className='legalLinks';f.innerHTML=legalLinks;document.getElementById(id).append(f)}

  /* ---------- Fuchs und Info-Knopf in jede Kopfzeile ---------- */
  for(const [id,kind] of [['setupView','setup'],['liveView','live'],['historyView','history']]){
    const header=document.querySelector('#'+id+' .header'),title=header.querySelector('.headerTitle'),last=header.lastElementChild;
    const text=document.createElement('span');text.textContent=title.textContent;
    const fox=new Image();fox.src=ROOT+'fuchs.webp';fox.className='foxSticker';fox.alt='';fox.draggable=false;fox.addEventListener('click',()=>foxTap());
    title.replaceChildren(fox,text);
    const info=document.createElement('button');info.type='button';info.className='infoBtn';info.textContent='i';info.setAttribute('aria-label','Erklärung');info.onclick=()=>showInfo(kind);
    const tools=document.createElement('div');tools.className='headerTools';last.replaceWith(tools);
    tools.append(info);if(last.matches('button'))tools.append(last);
  }

  /* ---------- Tippfolge 3 – 2 – 1, gleich wie in der Boule Arena ---------- */
  const GAPS=[[0,500],[0,500],[700,1550],[0,500],[700,1550]];let step=0,last=0;
  function foxTap(now=performance.now()){
    if(document.querySelector('.pwaOverlay')){step=0;return}
    const gap=now-last;last=now;
    step=step&&gap>=GAPS[step-1][0]&&gap<=GAPS[step-1][1]?step+1:1;
    if(step===6){step=0;askPin()}
  }

  /* ---------- PIN: nur die Prüfsumme steht hier ---------- */
  let memGuard=null;
  const guard=()=>{const g=memGuard||read(GUARD_KEY)||{fails:0,until:0};return g.until&&g.until<=Date.now()?{fails:0,until:0}:g};
  const setGuard=g=>{memGuard=g;store(GUARD_KEY,g)};
  function askPin(){
    const o=dialog('Geschützter Bereich','<form><p><label for="foxPin">Bitte gib die PIN ein.</label></p><input class="pin" id="foxPin" type="password" inputmode="numeric" maxlength="8" autocomplete="off"/><p role="status" style="margin-top:10px"></p><button class="pwaBtn main" type="submit">Bestätigen</button></form>',[['Abbrechen',close=>close()]]);
    const input=o.querySelector('input'),status=o.querySelector('[role=status]');
    const locked=()=>{const s=Math.ceil((guard().until-Date.now())/1000);if(s>0){status.textContent='Zu viele falsche Eingaben. Bitte warte '+s+' Sekunden.';return true}return false};
    locked();input.focus();
    o.querySelector('form').onsubmit=async e=>{
      e.preventDefault();const pin=input.value;input.value='';
      if(locked())return;
      if(!/^[0-9]{1,8}$/.test(pin)){status.textContent='Bitte eine gültige PIN eingeben.';return}
      if(await sha(pin)===FOX_PIN_SHA256){setGuard({fails:0,until:0});o.remove();openCentre();return}
      const fails=guard().fails+1;
      setGuard(fails>=MAX_TRIES?{fails:0,until:Date.now()+COOLDOWN}:{fails,until:0});
      if(!locked())status.textContent='PIN falsch. Noch '+(MAX_TRIES-fails)+(MAX_TRIES-fails===1?' Versuch.':' Versuche.');
    };
  }

  /* ---------- Test-Zentrale ---------- */
  async function verifyPackage(p){
    if(p?.format!=='boule-spielanalyse-test'||p.protocol!==1)throw Error('Das ist keine Testdatei für diese App.');
    if(p.baseVersion!==version)throw Error('Die Testdatei passt zu Version '+p.baseVersion+', installiert ist '+version+'.');
    if(![p.id,p.created,p.changes,p.html,p.sha256,p.signature].every(x=>typeof x==='string')||p.html.length>12e6)throw Error('Testdatei ist unvollständig.');
    if(await sha(p.html)!==p.sha256)throw Error('Prüfsumme falsch. Die Testdatei wurde verändert.');
    const b64=s=>s.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
    const n=b64(btoa(String.fromCharCode(...OWNER_N.match(/../g).map(x=>parseInt(x,16)))));
    const key=await crypto.subtle.importKey('jwk',{kty:'RSA',n,e:'AQAB'},{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    const sig=Uint8Array.from(atob(p.signature.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    const msg='BouleSpielanalyse.TestPackage.v1:'+JSON.stringify([p.protocol,p.baseVersion,p.id,p.created,p.changes,p.sha256]);
    if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,sig,new TextEncoder().encode(msg)))throw Error('Unterschrift ungültig. Testdatei wird nicht geöffnet.');
  }
  async function installTest(file){
    if(!navigator.serviceWorker?.controller)throw Error('Bitte die App einmal schließen, neu öffnen und dann noch einmal versuchen.');
    if(file.size>18e6)throw Error('Die Datei ist zu groß.');
    let p;try{p=JSON.parse(await file.text())}catch(e){throw Error('Die Datei ist nicht lesbar.')}
    await verifyPackage(p);
    if(!confirm('Testversion '+p.id+' installieren?\n\n'+p.changes+'\n\nSie bekommt eine Kopie deiner Daten. Deine echten Daten bleiben unverändert.'))return false;
    localStorage.setItem(TEST_DATA,JSON.stringify(serializeAppState()));
    await (await caches.open(TEST_CACHE)).put(ROOT+'test/',new Response(p.html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
    store(TEST_META,{id:p.id,changes:p.changes});return true;
  }
  const removeTest=async()=>{await caches.delete(TEST_CACHE);[TEST_DATA,TEST_META].forEach(k=>localStorage.removeItem(k))};

  /* ---------- Fuchs-Zentrale ---------- */
  const HANDOVER=()=>`Boule-App-Spielanalyse, Version ${version}, Stand ${STAND}.\nAdresse: ${ROOT}\nQuellcode und Arbeitsanweisung (CLAUDE.md): GitHub Fuchs009/boule-spielanalyse-app.\nBitte zuerst CLAUDE.md lesen. Aussehen, Funktionen und gespeicherte Daten beibehalten und nur gewünschte Änderungen umsetzen.`;
  function openCentre(){
    const t=read(TEST_META),bytes=new Blob([localStorage.getItem(test?TEST_DATA:APP_STORAGE_KEY)||'']).size;
    const o=dialog('Fuchs-Zentrale',`
     <div class="zSlot"><h3>Aktive Version</h3><p><b>${test?'TEST '+esc(t?.id||''):'Boule-App-Spielanalyse '+version}</b> · Stand ${STAND}</p><p>Adresse: ${esc(ROOT)}</p>
      <p>Startmodus: ${isInstalled()?'Installierte App':'Browser'} · ${isAndroid?'Android':isIOS?'iPhone/iPad':'Anderes Gerät'}</p>
      <p>Gespeicherte Daten: ${(bytes/1000).toLocaleString('de-DE',{maximumFractionDigits:1})} kB · ${state.savedHistories.length} Spiele in der Historie · ${state.playerLibrary.length} Spieler</p>
      ${test?'':'<button class="pwaBtn" data-a="update" type="button">Nach Update suchen</button>'}</div>
     <div class="zSlot"><h3>Neu in dieser Version</h3>${punkte(NEU)}</div>
     <div class="zSlot"><h3>Test-Zentrale</h3><p>${test?'Du bist gerade in der Testversion.':t?'Installiert: <b>'+esc(t.id)+'</b><br>'+esc(t.changes):'Keine Testversion installiert.'}</p><p>Testversionen haben einen eigenen Speicher. Deine echten Daten bleiben unverändert.</p>
      ${test?'<button class="pwaBtn main" data-a="official" type="button">Zur offiziellen Version</button>':'<button class="pwaBtn" data-a="install" type="button">Testdatei installieren</button>'+(t?'<button class="pwaBtn main" data-a="open" type="button">Testversion öffnen</button><button class="pwaBtn" data-a="remove" type="button">Testversion löschen</button>':'')}<input type="file" hidden/></div>
     <div class="zSlot"><h3>Sicherung</h3><button class="pwaBtn" data-a="export" type="button">Backup exportieren</button><button class="pwaBtn" data-a="import" type="button">Backup importieren</button></div>
     <div class="zSlot"><h3>Weiterentwicklung</h3><p>Text für einen neuen Chat mit Claude.</p><button class="pwaBtn" data-a="copy" type="button">Text kopieren</button></div>`,[['Schließen',close=>close()]]);
    const file=o.querySelector('input[type=file]');
    file.onchange=async()=>{if(!file.files[0])return;try{if(await installTest(file.files[0])){o.remove();openCentre();showToast('Testversion installiert.')}}catch(e){alert(e.message)}finally{file.value=''}};
    const act={
      update:()=>{o.remove();checkUpdate()},install:()=>file.click(),
      open:()=>{savePersistentData();location.href=ROOT+'test/'},official:()=>{location.href=ROOT},
      remove:async()=>{if(confirm('Testversion und ihre Testdaten löschen?')){await removeTest();o.remove();openCentre()}},
      export:()=>{o.remove();window.exportAppBackup()},import:()=>{o.remove();document.getElementById('backupImportInput').click()},
      copy:async()=>{try{await navigator.clipboard.writeText(HANDOVER());showToast('Text kopiert.')}catch(e){prompt('Bitte kopieren:',HANDOVER())}}};
    o.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>act[b.dataset.a]());
  }

  if(test){
    const bar=document.createElement('div');bar.className='testBar';
    bar.innerHTML='<span></span><button type="button">Test beenden</button>';
    bar.firstChild.textContent='TESTVERSION '+(read(TEST_META)?.id||'');
    bar.lastChild.onclick=()=>{location.href=ROOT};document.body.prepend(bar);
  }
})();

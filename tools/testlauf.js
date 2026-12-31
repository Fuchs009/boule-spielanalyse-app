/* Kompletter Testlauf im Browser, nur mit erfundenen Namen. Aufruf im Projektordner:
     NODE_PATH=$(npm root -g) node tools/testlauf.js [Ordner für Bilder] [alter Stand, z. B. origin/main]
   Vor dem Hochladen ausführen. Der alte Stand ist die Version, die gerade veröffentlicht ist. Alle Teile laufen gleichzeitig. */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const NEU=path.resolve(__dirname,'..'),BILDER=path.resolve(process.argv[2]||fs.mkdtempSync(require('os').tmpdir()+'/testlauf-')),ALT=process.argv[3]||'origin/main';
const VERSION=/APP_VERSION='([^']+)'/.exec(fs.readFileSync(NEU+'/pwa.js','utf8'))[1];
const TYP={html:'text/html',js:'text/javascript',webp:'image/webp',png:'image/png',webmanifest:'application/manifest+json'};
const lies=(quelle,f)=>typeof quelle==='function'?quelle(f):fs.readFileSync(path.join(NEU,f));
const ausGit=ref=>f=>execFileSync('git',['show',ref+':'+f],{cwd:NEU,maxBuffer:3e7,stdio:['ignore','pipe','ignore']});
const kuenftig=f=>{let b=fs.readFileSync(path.join(NEU,f));if(['pwa.js','sw.js'].includes(f))b=b.toString().replace(`'${VERSION}'`,"'99.0.0'");
  if(f==='neuigkeiten.js')b=b.toString().replace('NEUIGKEITEN=[','NEUIGKEITEN=[["99.0.0","01.01.2099",[["neu","🧪","Punkt aus der Zukunft","Beispiel."]]],');return b};
function server(quelle){return new Promise(ok=>{const s={quelle};s.http=http.createServer((q,r)=>{const f=decodeURIComponent(q.url.split('?')[0]).slice(1)||'index.html';
  try{const b=lies(s.quelle,f);r.writeHead(200,{'Content-Type':TYP[f.split('.').pop()]||'text/plain','Cache-Control':'no-store'});r.end(b)}catch(e){r.writeHead(404);r.end()}}).listen(0,'127.0.0.1',()=>{s.url=`http://localhost:${s.http.address().port}/`;ok(s)})})}
let gut=0;const schlecht=[];
const ok=(name,x,mehr='')=>{x?gut++:schlecht.push(name+' '+(typeof mehr==='string'?mehr:JSON.stringify(mehr)))};
const SPIELER=['Anna','Bodo','Cleo','Dora','Emil','Frida','Gerd','Hanne'].map((n,i)=>({id:i+1,first:n,last:'Muster',nickname:n,teams:i%2?[1]:[2],roles:[['Leger'],['Milieu'],['Schießer']][i%3]}));

(async()=>{
  fs.mkdirSync(BILDER,{recursive:true});
  const b=await chromium.launch(),fest=await server(null);
  async function seite({breite=390,sw='block',url=fest.url,leer,ua}={}){
    const c=await b.newContext({viewport:{width:breite,height:800},isMobile:true,hasTouch:true,serviceWorkers:sw,acceptDownloads:true,...(ua?{userAgent:ua}:{})}),p=await c.newPage();
    p.setDefaultTimeout(6000);p.fehler=[];p.frage=true;p.fragen=[];
    p.on('pageerror',e=>p.fehler.push(e.message));p.on('dialog',d=>{p.fragen.push(d.message());p.frage?d.accept():d.dismiss()});
    await p.goto(url);if(leer)return p;
    await p.waitForSelector('#splash',{state:'hidden'});await p.waitForTimeout(700);
    await p.evaluate(l=>{document.querySelectorAll('.pwaOverlay').forEach(o=>o.remove());state.lineup=sanitizeLineup({players:l,present:[],matches:[]});state.playerLibrary=l.map(x=>x.nickname);savePersistentData();syncSetupUI()},SPIELER);
    return p;
  }
  // Ein laufendes Spiel mit einer Kugel, damit sich das Live-Spiel öffnen lässt.
  const laufend=p=>p.evaluate(()=>{const g=state.boards.game1=makeBoard(1);g.gameType='Pokalspiel';g.location='Musterstadt';g.players[0].name='Anna';g.initialized=true;setCurrentGameOnAllSelectors('game1');syncModeUI();render();addAction(0,'lege_gut')});
  const bild=(p,n,o={})=>p.screenshot({path:`${BILDER}/${n}.png`,...o});
  const quer=p=>p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  const ende=(name,p)=>{ok(name+': keine Fehlermeldung',!p.fehler.length,p.fehler);return p.context().close()};

  const TEILE={
    async Dateien(){
      const v=f=>fs.readFileSync(NEU+'/'+f,'utf8'),neu=v('neuigkeiten.js'),news=JSON.parse(neu.slice(neu.indexOf('=[')+1,neu.lastIndexOf(']')+1)),sw=v('sw.js'),index=v('index.html'),test=v('tools/testdatei.py');
      ok('Version in sw.js',sw.includes(`PREFIX+'${VERSION}'`));ok('Version in neuigkeiten.js',news[0][0]===VERSION,news[0][0]);
      for(const f of fs.readdirSync(NEU).filter(f=>f.endsWith('.js')&&f!=='sw.js'))ok(f+' überall eingetragen',index.includes(`./${f}"`)&&sw.includes(`'${f}'`)&&test.includes(`'${f}'`));
      ok('Neuigkeiten vollständig',news.every(([a,d,l])=>/^\d+\.\d+\.\d+$/.test(a)&&/^\d\d\.\d\d\.\d{4}$/.test(d)&&l.length&&l.every(x=>x.length===4&&['neu','anders','behoben'].includes(x[0])&&x.every(Boolean))));
    },
    async Aufstellung(){
      const p=await seite();await p.evaluate(()=>window.openLineupView('pool'));
      await p.fill('#auf_form [name=first]','Ida');await p.locator('#auf_form [name=role]').first().check();await p.click('#auf_form [type=submit]');
      ok('Spieler anlegen',await p.evaluate(()=>state.playerLibrary.includes('Ida')));await bild(p,'spielerpool');
      await p.click('[data-tab=da]');await p.click('[data-a=alleDa]');ok('Alle anwesend',await p.evaluate(()=>state.lineup.present.length===9));
      await p.click('[data-tab=teams]');
      const spiel=async(art,namen)=>{await p.click('[data-a=spiel]');await p.locator('.pwaOverlay button',{hasText:art}).first().click();
        for(const [n,t] of namen){await p.locator('[data-wahl]',{hasText:n}).click();await p.locator('#auf_spiele [data-team]').nth(t).locator('b').first().click()}};
      await spiel('Doublette',[['Anna',0],['Cleo',0],['Bodo',1],['Dora',1]]);
      ok('Teams füllen',await p.evaluate(()=>state.lineup.matches[0].teams.flat().every(Boolean)));
      const vorher=await p.evaluate(()=>state.lineup.matches[0].teams.flat().join());
      await p.locator('#auf_spiele .aName').nth(0).click();await p.locator('#auf_spiele .aName').nth(2).click();
      ok('Tauschen',await p.evaluate(v=>{const n=state.lineup.matches[0].teams.flat();return n.join()!==v&&new Set(n).size===4},vorher));
      await p.click('[data-fertig]');await spiel('Tête',[['Emil',0],['Frida',1]]);await p.click('[data-fertig]');
      ok('Zwei fertige Spiele',await p.locator('.aFertig').count()===2);await bild(p,'aufstellung',{fullPage:true});
      const kn=await p.evaluate(()=>[...document.querySelectorAll('.aFertigKnopf')].map(k=>[...k.children].map(x=>{const r=x.getBoundingClientRect();return [r.x,r.y]})));
      ok('Mülleimer unter dem Stift',kn.every(([s,m])=>s[0]===m[0]&&m[1]>s[1]),kn);
      await p.locator('[data-auf]').nth(1).click();ok('Stift öffnet wieder',await p.locator('.aFertig').count()===1);await p.click('[data-fertig]');
      p.frage=false;await p.locator('.aFertig [data-entf]').nth(1).click();ok('Abbrechen löscht nicht',await p.locator('.aFertig').count()===2);
      p.frage=true;await p.locator('.aFertig [data-entf]').nth(1).click();ok('Mülleimer löscht',await p.locator('.aFertig').count()===1);
      await p.evaluate(()=>{window.geteilt=[];navigator.canShare=()=>true;navigator.share=async d=>{window.geteilt.push(...d.files.map(f=>[f.name,f.type,f.size]))}});
      await p.click('[data-a=teilen]');await p.waitForTimeout(800);
      if(!await p.evaluate(()=>geteilt.length)){const k=p.locator('.pwaOverlay .pwaBtn.main');if(await k.count())await k.first().click();await p.waitForTimeout(600)}
      ok('Aufstellung als Bild',await p.evaluate(()=>geteilt.some(f=>f[1].startsWith('image/')&&f[2]>5000)),await p.evaluate(()=>geteilt));
      await p.evaluate(()=>document.querySelectorAll('.pwaOverlay').forEach(o=>o.remove()));
      await p.click('[data-a=runde]');await p.locator('.pwaOverlay button',{hasText:'Leere Begegnung'}).click();ok('Zweite Begegnung',await p.evaluate(()=>state.lineup.rounds===2&&state.lineup.round===2));
      await p.click('[data-runde="1"]');await p.click('[data-a=setup]');await p.locator('.pwaOverlay .pwaBtn.main').click();
      ok('Übernahme ins Setup',await p.evaluate(()=>state.boards.game1.players.filter(x=>x.name).length===4&&!document.getElementById('setupView').classList.contains('hidden')));
      await ende('Aufstellung',p);
    },
    async Spiel(){
      const p=await seite();await p.evaluate(()=>window.openSetupView());
      ok('Setup ohne Hinweis',!await p.locator('#setupModeHint').isVisible());await bild(p,'setup');
      await p.selectOption('#setupModeSelect','2');await p.selectOption('#setupTypeSelect','Pokalspiel');await p.fill('#setupLocationInput','Musterstadt');
      const wahl=p.locator('#setupPlayers select');for(let i=0;i<4;i++)await wahl.nth(i).selectOption({label:['Anna','Bodo','Cleo','Dora'][i]});
      await p.click('.startGameBtn');ok('Live-Spiel offen',await p.locator('#liveView').isVisible());
      for(const k of ['lege_an_eins','lege_gut','lege_schlecht','schuss_caro','schuss_treffer','schuss_loch'])await p.locator(`#players button[onclick="addAction(0,'${k}')"]`).click();
      ok('Sechs Kugeln',await p.evaluate(()=>state.boards.game1.players[0].history.length===6));ok('Quote stimmt',await p.locator('#teamPercent').textContent()==='67%'||await p.evaluate(()=>getStats(state.boards.game1.players[0]).percent===67));
      await p.locator('button',{hasText:'Letzte Kugel zurück'}).first().click();ok('Kugel zurücknehmen',await p.evaluate(()=>state.boards.game1.players[0].history.length===5));await bild(p,'live');
      await p.locator('#players .noteBtn').first().click();await p.fill('#playerNoteModalTextarea','Testnotiz');await p.locator('#playerNoteModal button',{hasText:'Speichern'}).click();ok('Notiz',await p.evaluate(()=>state.boards.game1.players[0].note==='Testnotiz'));
      await p.locator('button:visible',{hasText:/^(Spielerwechsel|Wechsel)$/}).first().click();ok('Position beim Auswechseln',await p.locator('#swapBody [data-name=Bodo]').locator('small').textContent()==='Milieu');await p.locator('#swapBody [data-name=Bodo]').click();await bild(p,'wechsel');
      if(!await p.locator('#swapBody [data-name=Emil]').count())await p.locator('#swapBody button',{hasText:'Weitere'}).click();
      await bild(p,'wechsel-rein');await p.locator('#swapBody [data-name=Emil]').click();await p.click('#swapOkBtn');ok('Spielerwechsel',await p.evaluate(()=>state.boards.game1.players.some(x=>x.name==='Emil')));
      await p.evaluate(()=>window.openSetupView());ok('Gesperrter Modus erklärt',(await p.locator('#setupModeHint').textContent()).includes('„Spiel löschen“ im Live-Spiel')&&await p.locator('#setupModeHint').isVisible());
      const live=()=>p.locator('#setupView .hauptNav button',{hasText:'Live-Spiel'}).click();
      await p.selectOption('#setupGameSelect','game4');await p.selectOption('#setupTypeSelect','Pokalspiel');await p.fill('#setupLocationInput','Teststadt');await live();
      ok('Leeres Spiel führt zum laufenden',await p.evaluate(()=>!document.getElementById('liveView').classList.contains('hidden')&&currentGameKey()==='game1'));
      ok('Eingaben in Spiel 4 bleiben',await p.evaluate(()=>state.boards.game4.location==='Teststadt'&&state.boards.game4.gameType==='Pokalspiel'));
      // Spiel 2 ist eröffnet, aber noch ohne Kugel, und wurde zuletzt gezeigt
      await p.evaluate(()=>{const g=state.boards.game2=makeBoard(1);g.gameType='Pokalspiel';g.players[0].name='Gerd';setCurrentGameOnAllSelectors('game2');syncModeUI();render()});
      await p.locator('#liveView .hauptNav button',{hasText:'Setup'}).click();await p.selectOption('#setupGameSelect','game3');await live();ok('Zuletzt gezeigtes Spiel',await p.evaluate(()=>currentGameKey()==='game2'));
      await p.evaluate(()=>{state.boards.game2=makeBoard(0);setCurrentGameOnAllSelectors('game1');syncModeUI();syncSetupUI();render()});
      await p.evaluate(()=>window.openLiveView());await p.click('.liveAktionen .sichern');await p.click('#scorePromptOverlay .scoreBtn');
      for(let i=0;i<13;i++)await p.locator('#scoreEntryOverlay .scoreStepBtn').nth(0).click();for(let i=0;i<8;i++)await p.locator('#scoreEntryOverlay .scoreStepBtn').nth(2).click();
      await p.locator('#scoreEntryOverlay .scoreBtn').click();await p.waitForTimeout(400);
      ok('Gesichert 13 zu 8',await p.evaluate(()=>{const s=state.savedHistories[0]?.board.score;return state.savedHistories.length===1&&s.own===13&&s.opponent===8&&s.result==='win'}));
      ok('Platz wieder frei',await p.evaluate(()=>!boardHasData(state.boards.game1)));
      await p.evaluate(()=>window.openHistoryView());await bild(p,'historie',{fullPage:true});
      const karten=()=>p.locator('.historyFavoriteBtn').count();ok('Karte in der Historie',await karten()===1);
      await p.selectOption('#historyModeFilter','3');ok('Filter blendet aus',await karten()===0);await p.selectOption('#historyModeFilter','2');ok('Filter zeigt',await karten()===1);
      const gruen=()=>p.evaluate(()=>[...document.querySelectorAll('.historyFilters .filterField>:is(select,button,input[type=date])')].filter(x=>getComputedStyle(x).backgroundColor==='rgb(220, 252, 231)').map(x=>x.id).join());
      ok('Ein Filter ist grün',await gruen()==='historyModeFilter',await gruen());
      await p.selectOption('#historyGameTypeFilter','Pokalspiel');await p.selectOption('#historyLocationFilter','Musterstadt');await p.selectOption('#historyResultFilter','win');await p.fill('#historyDateFrom','2020-01-01');await p.fill('#historyDateTo','2099-01-01');
      await p.click('#playerFilterBtn');await p.locator('#historyPlayerCheckboxList label',{hasText:'Anna'}).click();await p.locator('#historyPlayerModal button:visible',{hasText:/Übernehmen|Anwenden|OK|Fertig/}).last().click();
      await p.locator('.historyFavoriteBtn').click();await p.selectOption('#historyFavoriteFilter','fav');ok('Alle acht Filter grün',(await gruen()).split(',').length===8,await gruen());await bild(p,'filter');
      await p.evaluate(()=>{document.querySelectorAll('.historyFilters select,.historyFilters input[type=date]').forEach(x=>x.value='');renderHistory()});ok('Nur Spielername noch grün',await gruen()==='playerFilterBtn',await gruen());
      await p.click('#playerFilterBtn');await p.locator('#historyPlayerCheckboxList label',{hasText:'Anna'}).click();await p.locator('#historyPlayerModal button:visible',{hasText:/Übernehmen|Anwenden|OK|Fertig/}).last().click();ok('Alle Filter wieder weiß',await gruen()==='',await gruen());
      // Teilen: mehrere Spieler, Notiz nur mit Haken
      await p.click('.historyShare');const teil=p.locator('.historyPlayerShareOk'),hak=p.locator('.historyPlayerShareNote');
      ok('Ohne Auswahl gesperrt',await teil.isDisabled());await p.locator('.historyPlayerShareOption',{hasText:'Cleo'}).click();ok('Ohne Notiz kein Haken',!await hak.isVisible()&&await teil.textContent()==='Karte teilen');
      await p.click('.historyPlayerShareAll');ok('Alle ausgewählt',await teil.textContent()==='5 Karten teilen'&&await hak.isVisible()&&!await hak.locator('input').isChecked());await bild(p,'teilen-auswahl');
      const laden=[];p.on('download',d=>laden.push(d));await teil.click();await p.waitForTimeout(1500);ok('Fünf Karten',new Set(laden.map(d=>d.suggestedFilename())).size===5,laden.map(d=>d.suggestedFilename()));
      for(const d of laden)await d.saveAs(BILDER+'/karte-'+d.suggestedFilename());
      ok('Notiz macht die Karte länger',await p.evaluate(async()=>{const h=async note=>(await createImageBitmap(historyShareCard(state.savedHistories[0].id,{playerName:'Anna',note}))).height;return await h(true)>await h(false)}));
      await p.click('.historyShare');ok('Haken ist wieder aus',!await hak.locator('input').isChecked());await p.locator('.historyPlayerShareOption',{hasText:'Anna'}).click();await hak.click();
      const [mit]=await Promise.all([p.waitForEvent('download'),teil.click()]);await mit.saveAs(BILDER+'/karte-mit-notiz.png');
      await p.evaluate(()=>{window.geteilt=null;Object.assign(FuchsPWA,{isAndroid:true});navigator.canShare=()=>true;navigator.share=async d=>{window.geteilt=d.files.length}});
      await p.click('.historyShare');await p.click('.historyPlayerShareAll');await teil.click();await p.waitForTimeout(800);ok('Android teilt alle auf einmal',await p.evaluate(()=>geteilt)===5);
      await p.locator('.historyCheckbox').first().check();await p.evaluate(()=>{FuchsPWA.isAndroid=false});const [sk]=await Promise.all([p.waitForEvent('download'),p.locator('.historyActionBtn.export').click()]);await sk.saveAs(BILDER+'/statuskarte.png');
      ok('Favorit',await p.evaluate(()=>state.savedHistories[0].favorite));
      await p.click('.statKnopf');await p.locator('.stInhalt [data-p]').first().click();ok('Statistik',(await p.locator('.stInhalt').textContent()).includes('Entwicklung'));await bild(p,'statistik');
      await ende('Spiel',p);
    },
    async Backup(){
      const p=await seite();
      await laufend(p);await p.evaluate(()=>window.saveAllBoards());
      ok('Alle sichern',await p.evaluate(()=>state.savedHistories.length===1));
      await p.evaluate(()=>window.openSettings());const [d]=await Promise.all([p.waitForEvent('download'),p.locator('button',{hasText:'Backup exportieren'}).first().click()]);
      const datei=BILDER+'/backup.json';await d.saveAs(datei);const inhalt=JSON.parse(fs.readFileSync(datei));ok('Backup Format',JSON.stringify(inhalt).includes('"version":1'),Object.keys(inhalt));
      const q=await seite();await q.evaluate(()=>{state.lineup=sanitizeLineup({players:[{id:1,first:'Zoe',nickname:'Zoe',note:'x',roles:['Leger']}]});state.playerLibrary=['Zoe'];savePersistentData()});
      await q.setInputFiles('#backupImportInput',datei);await q.locator('.pwaOverlay button',{hasText:/usammenführen/}).click();await q.waitForTimeout(500);
      ok('Zusammenführen',await q.evaluate(()=>state.savedHistories.length===1&&state.playerLibrary.includes('Zoe')&&state.playerLibrary.includes('Anna')),q.fragen);
      await q.evaluate(()=>document.querySelectorAll('.pwaOverlay').forEach(o=>o.remove()));
      await q.setInputFiles('#backupImportInput',datei);await q.locator('.pwaOverlay button',{hasText:/rsetzen/}).click();await q.waitForTimeout(500);
      ok('Alles ersetzen',await q.evaluate(()=>state.savedHistories.length===1&&!state.playerLibrary.includes('Zoe')),q.fragen);
      await q.evaluate(()=>document.querySelectorAll('.pwaOverlay').forEach(o=>o.remove()));
      fs.writeFileSync(BILDER+'/kaputt.json','{kaputt');await q.setInputFiles('#backupImportInput',BILDER+'/kaputt.json');await q.waitForTimeout(500);ok('Kaputte Datei schadet nicht',await q.evaluate(()=>state.savedHistories.length===1));
      await q.reload();await q.waitForSelector('#splash',{state:'hidden'});ok('Nach Neustart alles da',await q.evaluate(()=>state.savedHistories.length===1&&state.playerLibrary.includes('Anna')));
      await ende('Backup',p);await ende('Import',q);
    },
    ...Object.fromEntries([320,360,390].map(w=>['Infos '+w,async()=>{
      const p=await seite({breite:w});await laufend(p);
      for(const [name,auf] of [['setup','openSetupView'],['live','openLiveView'],['history','openHistoryView'],['lineup','openLineupView'],['settings','openSettings']]){
        await p.evaluate(f=>window[f](),auf);if(name!=='settings')ok(name+' '+w+' nicht zu breit',await quer(p)<=0);
        await p.locator((name==='settings'?'#settingsOverlay':'#'+{history:'historyView',lineup:'lineupView',live:'liveView',setup:'setupView'}[name])+' .infoBtn').click();
        const r=await p.evaluate(()=>{const c=document.querySelector('.pwaCard');c.querySelectorAll('details').forEach(d=>d.open=true);return [c.querySelectorAll('details').length,c.scrollWidth-c.clientWidth,/undefined|NaN|\[object/.test(c.textContent)]});
        ok('Schaubilder '+name+' '+w+' passen',await p.evaluate(()=>[...document.querySelectorAll('.pwaCard .bild')].every(b=>b.scrollWidth<=b.clientWidth+1)));ok('Info '+name+' '+w,r[0]>4&&r[1]<=0&&!r[2],r);await p.locator('.pwaKreuz').click();
      }
      await p.locator('button',{hasText:'Was ist neu?'}).click();ok('Was ist neu '+w,await p.locator('.neuAuf').count()>5&&await p.evaluate(()=>{const c=document.querySelector('.pwaCard');return c.scrollWidth<=c.clientWidth}));await bild(p,'was-ist-neu-'+w);await p.locator('.pwaKreuz').click();
      await p.evaluate(()=>forceCloseSettings());
      for(const t of ['Impressum','Datenschutz']){await p.locator('#setupView,#historyView,#lineupView,#liveView').locator(`[data-legal=${t}]:visible`).first().click();ok(t+' '+w,await p.locator('.pwaCard').isVisible());await p.locator('.pwaKreuz').click()}
      await p.locator('[data-weiter]:visible').first().click();const wege=await p.$$eval('.pwaCard a',l=>l.map(a=>decodeURIComponent(a.href)));await bild(p,'weiterleiten-'+w);
      ok('Weiterleiten '+w,wege.length===2&&/^https:\/\/wa\.me\//.test(wege[0])&&/^mailto:\?/.test(wege[1])&&wege.every(x=>x.includes('https://spielanalyse.fuchs-boule.de/')&&!/Anna|Bodo/.test(x))&&await quer(p)<=0,wege);await p.locator('.pwaCard button',{hasText:'Schließen'}).click();
      await ende('Infos '+w,p);
    }])),
    async Installieren(){
      // Wer den weitergeleiteten Link öffnet: Der Knopf muss auch kommen, wenn der Browser sich erst nach der Anleitung meldet.
      const p=await seite({breite:360,leer:true,ua:'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36'});
      await p.locator('.pwaCard',{hasText:'Auf Android installieren'}).waitFor();
      await p.evaluate(()=>{const e=new Event('beforeinstallprompt');e.prompt=()=>{window.gefragt=true};e.userChoice=Promise.resolve({});dispatchEvent(e)});
      ok('Knopf ersetzt die Anleitung',await p.locator('.pwaCard').count()===1&&await p.locator('button',{hasText:'Jetzt installieren'}).isVisible());await bild(p,'installieren');
      await p.locator('button',{hasText:'Jetzt installieren'}).click();ok('Browser fragt nach der Installation',await p.evaluate(()=>window.gefragt===true));await ende('Installieren',p);
    },
    async Zentrale(){
      const p=await seite({breite:360});
      await p.evaluate(async()=>{const hex=b=>[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join(''),salt='00112233445566778899aabbccddeeff';const k=await crypto.subtle.importKey('raw',new TextEncoder().encode('987654321'),'PBKDF2',false,['deriveBits']);
        localStorage.setItem('fuchs_boule_zentrale_pin_v1',JSON.stringify({salt,hash:hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:310000,salt:Uint8Array.from(salt.match(/../g),x=>parseInt(x,16))},k,256))}))});
      await p.evaluate(async()=>{const f=[...document.querySelectorAll('.foxSticker')].find(x=>x.offsetParent),w=ms=>new Promise(r=>setTimeout(r,ms));for(const ms of [0,150,150,1000,150,1000]){await w(ms);f.click()}});
      await p.fill('#foxPin','111111');await p.locator('.pwaOverlay [type=submit]').click();await p.waitForFunction(()=>/PIN falsch/.test(document.querySelector('.pwaOverlay [role=status]').textContent));
      await p.fill('#foxPin','987654321');await p.locator('.pwaOverlay [type=submit]').click();await p.waitForSelector('.zSlot');
      const r=await p.evaluate(()=>{const c=document.querySelector('.pwaCard');c.querySelectorAll('details').forEach(d=>d.open=true);return [c.scrollWidth-c.clientWidth,/undefined|NaN/.test(c.textContent),c.textContent]});
      ok('Zentrale',r[0]<=0&&!r[1]&&r[2].includes('Boule-App-Spielanalyse '+VERSION),r.slice(0,2));await p.locator('.zSlot',{hasText:'Was ist neu?'}).last().screenshot({path:BILDER+'/zentrale-neu.png'});await ende('Zentrale',p);
    },
    async 'Update vom veröffentlichten Stand'(){
      const s=await server(ausGit(ALT)),p=await seite({sw:'allow',url:s.url}),alt=await p.evaluate(()=>FuchsPWA.version);
      if(alt===VERSION){ok('Alter Stand ist älter',false,alt+' – bitte anderen alten Stand angeben');return}
      await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await p.waitForSelector('#splash',{state:'hidden'});
      s.quelle=null;await p.evaluate(async()=>{await (await navigator.serviceWorker.getRegistration()).update()});
      await p.waitForTimeout(3500);await p.evaluate(()=>document.querySelectorAll('.pwaOverlay').forEach(o=>{if(!/Neues Update/.test(o.textContent))o.remove()}));
      const k=p.locator('.pwaUpdate:not(.backupBar) button, .neuFuss .main').first();await k.waitFor();const gross=await p.locator('.neuFuss').count();
      await Promise.all([p.waitForNavigation(),k.click()]);await p.waitForSelector('#splash',{state:'hidden'});
      ok('Neue Version läuft',await p.evaluate(()=>FuchsPWA.version)===VERSION);ok('Daten noch da',await p.evaluate(()=>state.playerLibrary.includes('Anna')));
      const raeum=()=>p.evaluate(()=>document.querySelectorAll('.pwaOverlay').forEach(o=>{if(!o.querySelector('.neuCard'))o.remove()}));await p.waitForTimeout(700);await raeum();
      if(!gross){await p.waitForSelector('.neuCard');ok('Update fertig: Versionen',/bisher/.test(await p.locator('.neuWeg').textContent())&&(await p.locator('.neuWeg').textContent()).includes(alt));await bild(p,'update-fertig');await p.locator('.neuFuss button').click()}
      await p.reload();await p.waitForSelector('#splash',{state:'hidden'});await p.waitForTimeout(700);await raeum();await p.waitForTimeout(1800);ok('Nur einmal gezeigt',await p.locator('.neuCard').count()===0);
      await p.context().setOffline(true);s.http.closeAllConnections();s.http.close();await p.reload();ok('Offline startet die App',await p.evaluate(()=>FuchsPWA.version)===VERSION);
      await ende('Update',p);
    },
    ...Object.fromEntries([320,390].map(w=>['Großes Update-Fenster '+w,async()=>{
      const s=await server(null),p=await seite({breite:w,sw:'allow',url:s.url,ua:w===390?'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36':undefined});
      await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await p.waitForSelector('#splash',{state:'hidden'});await p.waitForTimeout(700);
      const raeum=()=>p.evaluate(()=>document.querySelectorAll('.pwaOverlay').forEach(o=>{if(!o.querySelector('.neuCard'))o.remove()}));await raeum();
      await p.waitForTimeout(1500);ok('Erstinstallation zeigt kein Update-Fenster',await p.locator('.neuCard').count()===0);
      await laufend(p);await p.evaluate(()=>window.openLiveView());ok('Live-Spiel ist offen',await p.locator('#liveView').isVisible());s.quelle=kuenftig;await p.evaluate(async()=>{await (await navigator.serviceWorker.getRegistration()).update()});
      await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting);await p.waitForTimeout(1600);ok('Stört das Live-Spiel nicht',await p.locator('.neuCard').count()===0);
      await p.evaluate(()=>window.openSetupView());await p.waitForSelector('.neuCard');
      ok('Versionen von und auf',/bisher.*neu99\.0\.0/.test(await p.locator('.neuWeg').textContent())&&(await p.locator('.neuWeg').textContent()).includes(VERSION));await bild(p,'update-fenster-'+w);
      await p.locator('.neuAuf summary').click();ok('Liste klappt auf',await p.locator('.neuPunkt').first().isVisible()&&(await p.locator('.neuPunkt').first().textContent()).includes('Punkt aus der Zukunft')&&await p.locator('.neuPunkt').count()===1);
      ok('Passt in den Bildschirm',await p.evaluate(()=>{const c=document.querySelector('.pwaCard'),r=c.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&c.scrollWidth<=c.clientWidth}));await bild(p,'update-fenster-offen-'+w);
      if(w===390)await p.goBack();else await p.locator('.neuFuss button',{hasText:'Später'}).click();
      await p.waitForTimeout(1500);ok('Später schließt',await p.locator('.neuCard').count()===0);
      await p.evaluate(()=>window.openSettings());await p.locator('button',{hasText:'Nach Update suchen'}).click();await p.waitForSelector('.neuCard');ok('Selbst suchen zeigt es wieder',await p.locator('.neuCard').count()===1);
      await Promise.all([p.waitForNavigation(),p.locator('.neuFuss .main').click()]);await p.waitForSelector('#splash',{state:'hidden'});await p.waitForTimeout(700);await raeum();await p.waitForTimeout(1800);
      ok('Update läuft durch',await p.evaluate(()=>FuchsPWA.version)==='99.0.0');ok('Danach nicht doppelt',await p.locator('.neuCard').count()===0);
      s.http.closeAllConnections();s.http.close();await ende('Update-Fenster '+w,p);
    }]))
  };
  await Promise.all(Object.entries(TEILE).map(([n,f])=>f().then(()=>console.log('✓ durchgelaufen:',n)).catch(e=>schlecht.push(n+' abgebrochen: '+e.message.split('\n').slice(0,4).join(' ')+(e.stack.match(/testlauf\.js:\d+/)||'')))));
  await b.close();fest.http.closeAllConnections();fest.http.close();
  console.log(`\n${gut} Prüfungen bestanden, ${schlecht.length} nicht.`);schlecht.forEach(x=>console.log('✗ '+x));console.log('Bilder: '+BILDER);process.exit(schlecht.length?1:0);
})();

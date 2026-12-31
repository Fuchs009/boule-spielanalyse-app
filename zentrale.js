'use strict';
/* Fuchs oben links, Info-Seiten und Fuchs-Zentrale (nach dem Vorbild der Boule Arena). */
(function(){
  const {version,test,dialog,isInstalled,isIOS,isAndroid,checkUpdate}=window.FuchsPWA;
  const NEWS=window.FUCHS_NEUIGKEITEN,STAND=NEWS[0][1];
  const FOX_PIN_SHA256='e58a1066468ccd6f8f67cedd05d0c8fdee462c57a52287b7118064cff510b7d1',MAX_TRIES=3,COOLDOWN=60000,GUARD_KEY='fuchs_boule_zentrale_guard_v1';
  const OWNER_N='ce1d8253cb51f141692e15415969a6af9838b1cae6db5b4b3ccf0a8f1ea90641f3a1f1f516bcf7efac842afec2ed892ce5943c85bf80b25315341bc241dabc50ffc2c225be63a81da332afbaa5e914690f12d1880288c40af3613340f69f6d42bf670299d8ff2160a359d2615489e709d8f4ec5e4ae62d64b77750927b4e73e67a334217a9a48bcfb933586c07ef8da51d5f34d17368854966bf45a315e15ab96d0947fdce9fffa2d8cc5ada51b98ec5b5262c87954b5e2b386c846881e918b9a194d1307b89912878a4097af34e67c993df8c3e884941a9eb3380cf5bbc174f95f8afd6dbb8887928dcbcd227c0dbd1e89545d98258abaa36d45c6433d595d7';
  const ROOT=new URL(test?'../':'./',location.href.split(/[?#]/)[0]).href;
  const TEST_CACHE='boule-spielanalyse_test',TEST_META='fuchs_boule_test_meta_v1',TEST_DATA='fuchs_boule_app_test_v1';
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
  .hauptNav{display:flex;gap:3px;min-width:0}.hauptNav button{flex:1 1 auto;min-width:0;height:38px;border:0;border-radius:9px;background:#dbeafe;color:#1e40af;padding:2px 4px;font-size:12px;font-weight:800;line-height:1.05;cursor:pointer}
  .hauptNav button[aria-current=page]{background:#15803d;color:#fff;box-shadow:inset 0 0 0 2px #bbf7d0}
  @media(max-width:374px){.hauptNav{gap:2px}.hauptNav button{font-size:10px;padding:2px}.headerTools>*{width:28px!important;min-width:28px!important}.foxSticker{width:24px}}
  .liveAktionen{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}.liveAktionen button{min-height:42px;border:1px solid #86efac;border-radius:12px;background:#dcfce7;color:#166534;font-size:14px;font-weight:800;cursor:pointer}.liveAktionen .loeschen{border-color:#fca5a5;background:#fee2e2;color:#991b1b}
  .spielerFehlt{display:block;width:100%;min-height:40px;margin-top:8px;border:0;background:none;color:#1d4ed8;font-size:13px;font-weight:700;text-decoration:underline;cursor:pointer}
  .infoPunkt{display:flex;gap:10px;margin:0 0 12px}.infoPunkt i{font-style:normal;font-size:21px;line-height:1.2;flex:0 0 28px;text-align:center}
  .infoPunkt b{display:block;font-size:15px;color:#0f172a}.infoPunkt span{font-size:14px;line-height:1.45;color:#334155}
  .bild{margin:0 0 14px;padding:12px;border:1px solid #dbe4f0;border-radius:14px;background:#f8fafc;text-align:center;font-size:13px;line-height:1.35;color:#334155}
  .bild h3{margin:0 0 10px;font-size:15px;color:#0f172a;text-align:left}.bild .unter{margin:10px 0 0;font-size:13px;text-align:left}
  .weg{display:flex;align-items:stretch;gap:3px}.weg>div{flex:1 1 0;min-width:0;background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:8px 2px;font-size:12px;overflow-wrap:break-word}
  .weg>div b{display:block;font-size:20px;line-height:1.3}.weg>i{font-style:normal;align-self:center;color:#2563eb;font-weight:800}.weg .gut{background:#dcfce7;border-color:#86efac}
  .modus{display:grid;grid-template-columns:1fr auto auto auto;gap:7px 10px;align-items:center;text-align:left}.modus b{font-size:14px;color:#0f172a}
  .kugeln{display:flex;gap:4px}.kugeln i{width:17px;height:17px;border-radius:50%;background:#2563eb}.kugeln.zwei i{background:#ea580c}
  .tasten{display:grid;grid-template-columns:auto repeat(3,1fr);gap:6px;align-items:center}.tasten span,.chipReihe i{border-radius:9px;padding:8px 2px;font-weight:700;font-size:13px}
  .g{background:#dcfce7;color:#166534}.y{background:#fef3c7;color:#92400e}.r{background:#fee2e2;color:#991b1b}
  .chipReihe{display:flex;gap:6px;align-items:center;justify-content:center;flex-wrap:wrap}.chipReihe i{font-style:normal;width:30px;height:30px;padding:0;line-height:30px;border-radius:50%}
  .chipReihe .punkt{width:22px;height:22px;background:#f97316}.chipReihe em{font-style:normal;font-size:12px;color:#475569;padding:0 5px}
  .ampel{display:flex;height:30px;border-radius:9px;overflow:hidden;font-weight:700;line-height:30px;font-size:12px}.ampel span{overflow:hidden;white-space:nowrap}
  .ampelZeile{text-align:left;margin:8px 0 3px;font-weight:700}
  .marke{display:inline-block;border-radius:9px;padding:5px 9px;font-weight:700;font-size:12px}.liste{display:grid;grid-template-columns:auto 1fr;gap:8px 10px;align-items:center;text-align:left}
  .karte{display:grid;grid-template-columns:auto 1fr auto;gap:8px;text-align:left;background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:10px;font-size:12px}.karte b{color:#0f172a}
  .nr{display:inline-block;width:18px;height:18px;line-height:18px;border-radius:50%;background:#1d4ed8;color:#fff;font-size:11px;font-weight:800;text-align:center}
  .hilfe{margin:0 0 10px;border:1px solid #bfdbfe;border-radius:10px;background:#eff6ff;padding:0 10px}.hilfe summary{cursor:pointer;padding:10px 0;font-weight:700;font-size:14px;color:#1d4ed8}.hilfe ol,.hilfe ul{padding-left:20px;margin:0 0 10px}
  .faqGruppe{margin:16px 0 6px;font-size:14px;color:#475569}.faq{border:1px solid #cbd5e1;border-radius:12px;background:#fff;margin:0 0 7px}.faq[open]{border-color:#2563eb}
  .faq summary{display:flex;align-items:center;gap:9px;min-height:48px;padding:7px 11px;cursor:pointer;font-size:15px;font-weight:700;line-height:1.3;color:#0f172a;list-style:none}.faq summary::-webkit-details-marker{display:none}.faq summary i{font-style:normal;flex:0 0 24px;text-align:center;font-size:18px}.faq summary span{flex:1}.faq summary::after{content:'▾';color:#1d4ed8;font-size:18px}.faq[open] summary::after{content:'▴'}
  .faq>div{padding:2px 11px 5px}.pwaCard .faq li{margin-bottom:5px}.faq .bild{margin-bottom:10px}
  .infoStand{font-size:13px;color:#475569;border-top:1px solid #dbe4f0;padding-top:10px}
  .zSlot{border:1px solid #dbe4f0;border-radius:14px;padding:12px;margin:0 0 10px;background:#f8fafc}.zSlot h3{margin:0 0 8px;font-size:16px}
  .zSlot p,.zSlot li{font-size:14px;margin:0 0 6px;overflow-wrap:anywhere}
  .pwaCard input.pin{letter-spacing:4px;text-align:center;font-size:20px}
  .legalLinks{text-align:center;padding:14px 0 22px;font-size:13px;color:#475569}.legalLinks button{border:none;background:none;padding:8px 5px;font:inherit;color:#1d4ed8;text-decoration:underline;cursor:pointer}.legalLinks .weiter{margin-left:2px;padding:8px 10px;border:1px solid #93b4f5;border-radius:11px;background:#eff6ff;color:#1e3a8a;font-weight:700;text-decoration:none;white-space:nowrap}
  a.pwaBtn{box-sizing:border-box;text-align:center;text-decoration:none}.pwaBtn.wa{background:#15803d;color:#fff}.weiterText{border-left:4px solid #93b4f5;border-radius:4px 11px 11px 4px;background:#eff6ff;padding:9px 11px;margin-bottom:10px;font-size:14px;line-height:1.4;white-space:pre-line;overflow-wrap:anywhere}
  .pwaCard a{color:#1d4ed8;overflow-wrap:anywhere}
  @media(max-width:374px){.modus{gap:7px 5px}.modus b{font-size:13px}.modus .kugeln{gap:2px}.modus .kugeln i{width:11px;height:11px}}
  /* Ab vier Schritten stehen sie auf dem Handy untereinander, sonst zerreißen die Wörter. */
  @media(max-width:480px){.weg:has(>div:nth-of-type(4)){flex-direction:column;gap:0}.weg:has(>div:nth-of-type(4))>div{display:flex;align-items:center;gap:10px;padding:5px 12px;font-size:14px;text-align:left}.weg:has(>div:nth-of-type(4))>i{transform:rotate(90deg);line-height:16px}}
  @media(max-width:374px){.tasten{gap:4px}.tasten span{font-size:11.5px}.tasten div,.tasten b{font-size:11.5px}.ampel{font-size:11px}}
  .testBar{position:sticky;top:0;z-index:21;background:#b45309;color:#fff;font-size:13px;font-weight:700;padding:6px 10px;display:flex;align-items:center;gap:8px}
  .testBar span{flex:1}.testBar button{border:none;border-radius:8px;padding:7px 10px;font-weight:800}
  .testBar~#setupView .header,.testBar~#liveView .header,.testBar~#historyView .header{top:41px}`;
  document.head.append(css);

  /* ---------- Info-Seiten mit Schaubildern ---------- */
  // Titel mit eigenem Symbol für die Fragenliste: '🎯|Titel'
  const bild=(titel,inhalt,unter)=>`<div class="bild"${titel.includes('|')?` data-icon="${titel.split('|')[0]}"`:''}><h3>${titel.split('|').pop()}</h3>${inhalt}${unter?`<p class="unter">${unter}</p>`:''}</div>`;
  const weg=(schritte,gut)=>`<div class="weg">${schritte.map(([i,t],n)=>`${n?'<i aria-hidden="true">›</i>':''}<div${n===schritte.length-1&&gut?' class="gut"':''}><b aria-hidden="true">${i}</b>${t}</div>`).join('')}</div>`;
  const kugeln=(n,zwei)=>`<span class="kugeln${zwei?' zwei':''}" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`;
  const chips=(l,extra='')=>`<div class="chipReihe">${l.map(([f,t])=>`<i class="${f}">${t}</i>`).join('')}${extra}</div>`;
  const ampel=(name,t)=>`<div class="ampelZeile">${name}</div><div class="ampel"><span class="r" style="flex:${t.redMax+1}">0–${t.redMax} %</span><span class="y" style="flex:${t.yellowMax-t.redMax}">bis ${t.yellowMax} %</span>${t.yellowMax<100?`<span class="g" style="flex:${100-t.yellowMax}">ab ${t.yellowMax+1} %</span>`:''}</div>`;
  const ampeln=()=>ampel('Legen',state.thresholds.lege)+ampel('Schießen',state.thresholds.schuss);
  const backupBild=()=>bild('💾|Wie kommt mein Stand auf ein anderes Handy?',weg([['📱','Backup expor&shy;tieren'],['📄','Datei mit Datum'],['💬','ver&shy;schicken oder aufheben'],['📲','Backup impor&shy;tieren']],true),'<b>In der Datei stecken:</b> alle Spielernamen, die ganze Historie mit Notizen und Favoriten, laufende Spiele, Spielerpool mit Trainer-Notizen, Aufstellungen und deine Farbgrenzen.');
  /* Fragen und Antworten: [Symbol, Frage, Schaubild, Schritte, Hinweis] */
  const an=x=>`<span class="marke" style="background:#1e3a8a;color:#fff">${x}</span>`;
  const frage=(icon,titel,inhalt)=>`<details class="faq"><summary><i aria-hidden="true">${icon}</i><span>${titel}</span></summary><div>${inhalt}</div></details>`;
  const gruppe=(name,l)=>`<h3 class="faqGruppe">${name}</h3>`+l.map(([icon,f,b,schritte,hinweis])=>frage(icon,f,`<div class="bild">${b}</div>${schritte.length?`<${schritte.length>1?'ol':'ul'}>${schritte.map(s=>`<li>${s}</li>`).join('')}</${schritte.length>1?'ol':'ul'}>`:''}${hinweis?`<p>${hinweis}</p>`:''}`)).join('');
  const muster=(a,b)=>`<div class="aDuell">${[a,b].map((team,t)=>`${t?'<em>gegen</em>':''}<div class="aTeam${t?' zwei':''}"><b>Team ${'AB'[t]}</b>${team.map(([r,n])=>`<div class="aPlatz"><i class="aPos ${r}">${r}</i><span class="aName${n?'':' frei'}">${n||'frei'}</span></div>`).join('')}</div>`).join('')}</div>`;
  // Die übrigen Info-Seiten bekommen dieselbe Form: Jedes Schaubild und jeder Punkt wird eine aufklappbare Frage.
  function alsFragen(html){
    const v=document.createElement('template');v.innerHTML=html;
    v.content.querySelectorAll('.bild').forEach(x=>{const h=x.querySelector('h3'),titel=h.innerHTML;h.remove();const w=document.createElement('template');w.innerHTML=frage(x.dataset.icon||'🖼️',titel,x.outerHTML);x.replaceWith(w.content)});
    v.content.querySelectorAll('.infoPunkt').forEach(x=>{const w=document.createElement('template');w.innerHTML=frage(x.querySelector('i').textContent,x.querySelector('b').innerHTML,(x.querySelector('.grafik')?`<div class="bild">${x.querySelector('.grafik').innerHTML}</div>`:'')+`<p>${x.querySelector(':scope>div>span').innerHTML}</p>`);x.replaceWith(w.content)});
    return v.innerHTML;
  }
  const m=(farbe,t)=>`<span class="marke${farbe.length===1?' '+farbe+'"':'" style="'+farbe+'"'}>${t}</span>`,liste=l=>`<div class="liste">${l.map(([f,t,x])=>m(f,t)+`<span>${x}</span>`).join('')}</div>`;
  const BLAU='background:#dbeafe;color:#1e40af',GRAU='background:#e2e8f0;color:#334155',WEISS='background:#fff;border:1px solid #cbd5e1',GELB='background:#fff7d6;color:#92400e';
  const INFO={
   setup:['Fragen zum Setup',()=>
    bild('🗺️|Wie ist der Weg durch die App?',weg([['👥','Auf&shy;stellung planen'],['⚙️','Setup: Spiel vor&shy;bereiten'],['🎯','Live: Kugeln antippen'],['💾','Spiel sichern'],['📚','Historie: auswerten']],true),'Die Aufstellung ist freiwillig. Du kannst auch direkt im Setup anfangen.')+
    bild('👥|Welche vier Modi gibt es?',`<div class="modus">${[['Tête',1,1],['Doublette',2,2],['Triplette',3,3],['Mischmasch',2,3]].map(([n,a,b])=>`<b>${n}</b>${kugeln(a)}<span>gegen</span>${kugeln(b,1)}`).join('')}</div>`,'Blau ist Mannschaft 1, Orange ist Mannschaft 2. Die Plätze heißen Leger, Milieu und Schießer, bei zwei Spielern nur Leger und Schießer.')+
    punkte([
    ['1️⃣','Spiel wählen','Du kannst bis zu vier Spiele nebeneinander führen: Spiel 1 bis Spiel 4.',`<div class="chipReihe">${an('Spiel 1')}${m(WEISS,'Spiel 2')}${m(WEISS,'Spiel 3')}${m(WEISS,'Spiel 4')}</div>`],
    ['2️⃣','Modus und Spielart','Beides ist Pflicht. Ort und Info (bis 100 Zeichen) sind freiwillig. Der Modus lässt sich ändern, solange noch keine Kugel und keine Notiz erfasst ist. Danach ist er gesperrt, bis du das Spiel im Live-Spiel sicherst oder löschst.',liste([['g','✏️ frei','noch keine Kugel, keine Notiz'],['r','🔒 gesperrt','sobald etwas erfasst ist']])],
    ['3️⃣','Spieler auswählen','Mindestens ein Spieler muss gewählt sein. Du kannst also auch nur einen einzigen beobachten, und die Gegner dürfen leer bleiben. Jeder Name darf nur einmal vorkommen.',liste([['g','✅ geht','mindestens ein Spieler gewählt'],['g','✅ geht','Gegner bleiben leer'],['r','❌ geht nicht','derselbe Name zweimal']])],
    ['4️⃣','Spiel eröffnen','Danach geht es im Live-Spiel weiter. Läuft das Spiel schon, kommst du einfach dorthin zurück.',weg([['⚙️','alles ausge&shy;wählt'],['🟢','Spiel er&shy;öffnen'],['🎯','Live-Spiel']],true)],
    ['🎯','Wie komme ich zum laufenden Spiel zurück?','Tippe oben auf „Live-Spiel“. Ist das gewählte Spiel noch nicht fertig vorbereitet, kommst du zu dem laufenden Spiel, das du zuletzt offen hattest. Was du schon eingetragen hast, bleibt stehen. Läuft noch gar kein Spiel, sagt dir ein Hinweis unten, was fehlt.',weg([['⚙️','Spiel 4 ist noch leer'],['👆','Live-Spiel antippen'],['🎯','Spiel 1 läuft weiter']],true)],
    ['➕','Ein Name fehlt?','Tippe unter den Mannschaften auf „Spieler fehlt? Im Spielerpool anlegen“.',weg([['➕','Spieler fehlt? antippen'],['📇','im Spieler&shy;pool anlegen'],['⚙️','im Setup wählen']],true)]])],
   live:['Fragen zum Live-Spiel',()=>
    bild('🎯|Wie erfasse ich eine Kugel?',`<div class="tasten"><b>Lege</b><span class="g">An Eins</span><span class="y">Gut</span><span class="r">Schlecht</span><b>Schuss</b><span class="g">Carreau</span><span class="y">Treffer</span><span class="r">Loch</span><b></b><div>✅ gelungen</div><div>✅ gelungen</div><div>❌ Fehler</div></div>`)+
    bild('📊|Wie entsteht die Quote?',chips([['g','L'],['y','L'],['r','S'],['g','S']],'<em>3 von 4 gelungen =</em><b>75 %</b>'),'<b>L</b> ist eine Legekugel, <b>S</b> ein Schuss. Grün: An Eins oder Carreau. Gelb: Gut oder Treffer. Rot: Schlecht oder Loch.')+
    bild('🚦|Was bedeuten die Farben der Kreise?',ampeln(),'Das sind deine jetzigen Grenzen. Du änderst sie unter ⚙️. Für den Kreis „Gesamt“ gelten die Grenzen vom Legen.')+
    bild('↶|Falsch getippt: Wie nehme ich eine Kugel zurück?',weg([['↶','Letzte Kugel zurück'],['✅','weg ist sie']],true)+'<p class="unter">War es eine frühere Kugel, dann so:</p>'+weg([['▾','Weitere Informationen'],['👆','Kreis 1 Sekunde halten'],['🗑️','auf die Mülltonne ziehen']]))+
    bild('🔁|Wie wechsle ich einen Spieler aus?',weg([['🔁','Spieler&shy;wechsel antippen'],['👆','Wer geht raus?'],['👆','Wer kommt rein?'],['✅','Wechseln']],true)+'<div class="liste" style="margin-top:12px"><span class="marke r">Alex raus</span><span>Wähle einen Spieler, der gerade spielt.</span><span class="marke g">Nils rein</span><span>Wähle den Ersatz. Wer heute da ist, steht oben, alle anderen unter „Weitere Spieler zeigen“.</span><span class="marke" style="background:#eff6ff;color:#1e3a8a;text-align:center">Nils<br><small>Leger</small></span><span>Unter jedem Namen steht seine Position aus dem Spielerpool. Kann er mehreres, steht dort zum Beispiel <b>L · M</b>: <b>L</b> Leger, <b>M</b> Milieu, <b>S</b> Schießer. Ein Strich heißt: nichts hinterlegt.</span></div>','Das geht, sobald die erste Kugel oder Notiz erfasst ist, nicht beim Tête. Die Werte des ausgewechselten Spielers bleiben erhalten. Er kann in diesem Spiel nicht zurückkommen. <b>Vertippt?</b> „Letzten Wechsel zurücknehmen“ geht, solange der Neue noch keine Kugel und keine Notiz hat.')+
    bild('🏷️|Was bedeuten die kleinen Schilder?','<div class="liste"><span class="marke g">Auto ✓</span><span>Der laufende Stand ist auf dem Gerät gespeichert, aber noch nicht in der Historie.</span><span class="marke" style="background:#e2e8f0">Bereit</span><span>Noch keine Kugel erfasst.</span><span class="marke r">Fehler!</span><span>Speichern hat nicht geklappt. App offen lassen und ein Backup machen.</span><span class="marke y">besser<br>stabil<br>schwächer</span><span>Vergleicht die letzten Kugeln: Bei sechs Kugeln die neuesten drei mit den drei davor. Unter vier Kugeln steht immer „stabil“.</span></div>')+
    punkte([
    ['📝','Notiz zum Spieler','Bis zu 300 Zeichen. Sie steht später auch in der Historie. Auf die Karte zum Teilen kommt sie nur, wenn du dort den Haken setzt.',weg([['📝','Notiz schrei&shy;ben'],['📚','steht in der Historie'],['☑️','auf die Karte nur mit Haken']])],
    ['✌️','Kugel markieren','Tippe einen Kreis im Verlauf zweimal an, um ihn hervorzuheben. Ein Tipp auf „Verlauf“ hebt das wieder auf.',chips([['g','L'],['y" style="outline:3px solid #1d4ed8','L'],['r','S']],'<em>👆👆 zweimal tippen</em>')],
    ['💾','Spiel sichern','Oben unter der Leiste. Schließt das Spiel ab und legt es in die Historie, auf Wunsch mit Ergebnis. Nur eine Mannschaft kann 13 Punkte haben. Gewonnen, Gleichstand oder Verloren setzt die App selbst, aus Sicht von Mannschaft 1.',weg([['💾','Spiel sichern'],['🔢','Ergebnis eingeben'],['📚','in der Historie']],true)],
    ['🗑️','Spiel löschen','Verwirft das laufende Spiel nach einer Rückfrage. Es kommt nicht in die Historie. Danach bist du wieder im Setup.',weg([['🗑️','Spiel löschen'],['❓','Rück&shy;frage'],['⚙️','zurück im Setup']])],
    ['💡','Geht der Bildschirm aus?','Nein, im Live-Spiel bleibt er an, wenn dein Handy das unterstützt. Auf den anderen Seiten geht er normal aus.',liste([['g','🎯 Live-Spiel','💡 bleibt an'],[GRAU,'andere Seiten','🌙 geht normal aus']])],
    ['⏸️','Unterbrochen?','Anruf oder App geschlossen: Beim Zurückkommen fragt die App, ob du weitermachen willst.',weg([['📞','Anruf'],['↩️','zurück zur App'],['▶️','weiter&shy;machen']],true)]])],
   lineup:['Fragen zur Aufstellung',()=>
    gruppe('Überblick',[
     ['🗓️','Wie läuft ein Spieltag ab?',weg([['✋','Anwe&shy;sende wählen'],['➕','Spiel anlegen'],['👥','Teams bilden'],['💬','ver&shy;schicken'],['⚙️','ins Setup']],true),
      ['Unter <b>„Heute da“</b> alle Anwesenden mit dem grünen Haken markieren.','Unter <b>„Mannschaften“</b> oben die Mannschaft wählen und auf <b>„+ Spiel“</b> tippen.','Spieler in die Teams ziehen und <b>„Spiel fertig“</b> tippen.','<b>„Aufstellung verschicken“</b> für die Spieler, <b>„Ins Setup übernehmen“</b> zum Erfassen der Kugeln.','Für das nächste Spiel des Tages auf <b>„+ Begegnung“</b> tippen.'],'Alles bleibt gespeichert, auch wenn du die App schließt.'],
     ['🔎','Was machen die Knöpfe „Vereinsspieler“ und „1. bis 4. Mannschaft“?',`<div class="liste">${[[['Vereinsspieler'],'alle'],[['Vereinsspieler','1.'],'1. Mannschaft und alle ohne feste Mannschaft'],[['1.'],'nur die 1. Mannschaft'],[['1.','2.'],'1. und 2. Mannschaft zusammen']].map(([k,x])=>`<span>${k.map(an).join(' ')}</span><span>${x}</span>`).join('')}</div>`,
      ['Antippen schaltet einen Knopf an, noch einmal antippen schaltet ihn aus.','Schaltest du alles aus, gilt wieder „Vereinsspieler“.'],'Unter „Mannschaften“ siehst du auch nur die Spiele der gewählten Mannschaften. Gibt es weitere, steht unten zum Beispiel „2 weitere Spiele anderer Auswahl zeigen“.']])+
    gruppe('Spieler',[
     ['➕','Wie bringe ich einen neuen Spieler ins System?',weg([['📇','Spieler&shy;pool öffnen'],['⌨️','Vorname ein&shy;tragen'],['☑️','Position an&shy;kreuzen'],['✅','Spieler speichern']],true),
      ['Oben auf <b>„Spielerpool“</b> tippen.','Den <b>Vornamen</b> eintragen. Nachname und Spitzname sind freiwillig.','Mindestens eine <b>Position</b> ankreuzen: Leger, Milieu oder Schießer.','Wenn er fest dazugehört, die <b>Mannschaft</b> ankreuzen.','Auf <b>„Spieler speichern“</b> tippen.'],'Danach steht er in der ganzen App zur Auswahl, alphabetisch einsortiert. Es passen 100 Personen hinein. Zwei Spieler dürfen nicht denselben Anzeigenamen haben, sonst würde die Statistik sie vermischen.'],
     ['🔢','Wie ordne ich einen Spieler einer Mannschaft zu?',weg([['📇','Spieler&shy;pool'],['✏️','Stift antippen'],['☑️','1. bis 4. an&shy;kreuzen'],['✅','Ände&shy;rungen speichern']],true),
      ['Im Spielerpool beim Spieler auf <b>✏️</b> tippen.','Eine oder <b>mehrere</b> Mannschaften ankreuzen.','Auf <b>„Änderungen speichern“</b> tippen.'],'Beim Namen steht dann zum Beispiel <i class="aMann">1</i> oder <i class="aMann">1+2</i>. Ohne Kreuz gehört er nur zum Verein.'],
     ['ℹ️','Wo finde ich Notiz und Statistik eines Spielers?',weg([['📇','Spieler&shy;pool öffnen'],['ⓘ','beim Spieler antippen'],['📝','Notiz lesen oder ändern'],['📊','Statistik ansehen']]),
      ['Oben auf <b>„Spielerpool“</b> tippen, dann beim Spieler auf <b>ⓘ</b>.','Die Notiz fasst 500 Zeichen. Nach dem Ändern auf <b>„Notiz speichern“</b> tippen.'],'Ein blaues ⓘ im Spielerpool heißt: Es gibt eine Notiz. Sie steht nie in der verschickten Aufstellung, aber im Backup.'],
     ['✏️','Wie ändere oder lösche ich einen Spieler?','<div class="liste"><span class="marke" style="background:#eff6ff">✏️</span><span>öffnet seine Angaben oben im Formular</span><span class="marke r">🗑️</span><span>löscht ihn nach einer Rückfrage</span></div>',[],'Laufende und gesicherte Spiele bleiben beim Löschen unverändert. <b>Vorsicht beim Spitznamen:</b> Änderst du ihn, zählt die Statistik einen neuen Spieler. Die App warnt dich vorher.']])+
    gruppe('Heute da',[
     ['✋','Wie trage ich ein, wer heute da ist?','<div class="chipReihe"><span class="marke g" style="outline:2px solid #166534">✓ da</span><span class="marke r">✕ nicht da</span></div>',
      ['Auf <b>„Heute da“</b> tippen.','Bei jedem Anwesenden auf <b>✓</b> tippen.','Schneller: neben der Überschrift auf <b>„Alle wählen“</b> tippen und nur bei den Fehlenden auf <b>✕</b>.','Nur eine Mannschaft? Vorher oben zum Beispiel <b>1.</b> antippen. „Alle wählen“ und „Alle abwählen“ gelten nur für die Spieler, die du gerade siehst.'],'Einmal am Tag reicht, auch bei mehreren Begegnungen.'],
     ['👋','Was ist, wenn jemand früher geht?',weg([['2️⃣','spätere Begeg&shy;nung wählen'],['✋','Heute da'],['✕','antippen']]),
      ['Unter „Mannschaften“ die Begegnung wählen, <b>ab der</b> er fehlt.','Unter „Heute da“ bei ihm auf <b>✕</b> tippen.'],'Er verschwindet aus dieser und allen späteren Begegnungen. In den früheren bleibt er stehen.'],
     ['🌅','Wie beginne ich einen neuen Spieltag?',weg([['✋','Heute da'],['🌅','Neuer Spieltag'],['✨','alles leer']],true),[],'Anwesenheit und alle Begegnungen werden geleert. Spielerpool, Setup und Historie bleiben.']])+
    gruppe('Aufstellen',[
     ['👥','Wie erstelle ich eine Mannschaft für ein Spiel?',muster([['L','Anna'],['S','Bodo']],[['L','Cleo'],['S','']]),
      ['Oben die Mannschaft wählen, zum Beispiel <b>1.</b>','Auf <b>„+ Spiel“</b> tippen und <b>Tête, Doublette, Triplette</b> oder <b>Mischmasch</b> wählen.','Einen Spieler aus der Liste auf einen Platz <b>ziehen</b>. Oder: Spieler antippen, dann das Team antippen.','Auf <b>„Spiel fertig“</b> tippen.'],'Beim <b>Ziehen</b> schwebt sein Name über dem Finger. Er kommt auf den Platz, über dem du den Namen siehst, dieser Platz ist blau umrandet. Beim <b>Antippen</b> sucht die App einen Platz, der zu seinen Positionen passt.'],
     ['🎯','Was bedeuten L, M und S?',`<div class="modus">${[['Tête',1,1],['Doublette',2,2],['Triplette',3,3],['Mischmasch',2,3]].map(([n,a,b])=>`<b>${n}</b>${kugeln(a)}<span>gegen</span>${kugeln(b,1)}`).join('')}</div><div class="liste" style="margin-top:12px"><span class="marke g">L</span><span>Leger</span><span class="marke y">M</span><span>Milieu, nur bei drei Spielern</span><span class="marke r">S</span><span>Schießer</span></div>`,[],'Über der Liste steht, wie viele Spieler noch frei sind und wie viele davon legen, Milieu spielen oder schießen können. Wer mehreres kann, zählt mehrfach.'],
     ['🔁','Wie tausche ich Spieler?',weg([['👆','ersten antippen'],['👆','zweiten antippen'],['🔁','ge&shy;tauscht']],true),
      ['<b>Zwei eingesetzte</b> Spieler nacheinander antippen: Sie tauschen die Plätze, auch zwischen zwei Spielen.','Einen <b>freien</b> Spieler auf einen besetzten Platz ziehen: Er ersetzt den anderen.','Einen eingesetzten Spieler <b>kurz gedrückt halten</b> und dann ziehen, das geht auch.','Mit <b>×</b> oder durch Ziehen zurück in die Liste nimmst du jemanden heraus.'],'Nach dem Tauschen sortiert die App dieses Team nicht mehr von selbst um.'],
     ['🗑️','Wie ändere oder lösche ich ein Spiel?','<div class="liste"><span class="marke" style="background:#fff;border:1px solid #cbd5e1">✏️</span><span>öffnet ein fertiges Spiel wieder</span><span class="marke r">🗑️</span><span>löscht das Spiel nach einer Rückfrage</span></div>',
      ['Fertige Spiele stehen unten unter <b>„Fertige Spiele“</b>. Rechts neben den Teams ist der Stift, darunter der Mülleimer.','<b>Ändern:</b> auf ✏️ tippen, Spieler tauschen und wieder auf <b>„Spiel fertig“</b> tippen.','<b>Löschen:</b> auf 🗑️ tippen und bestätigen. Bei einem Spiel, das noch nicht fertig ist, steht der Mülleimer oben rechts.'],'Die Spieler sind danach in dieser Begegnung wieder frei, die übrigen Spiele werden neu durchgezählt. Gelöscht wird nur die geplante Aufstellung: Was schon im Setup, im Live-Spiel oder in der Historie ist, bleibt.'],
     ['⬆️','Wie hole ich eine Aushilfe aus einer anderen Mannschaft?',`<div class="chipReihe">${an('1.')}<em>+</em>${an('2.')}<em>= Spieler aus beiden</em></div>`,
      ['Für die 1. Mannschaft aufstellen wie gewohnt.','Fehlt jemand, oben zusätzlich <b>2.</b> antippen.','Den Spieler ins Spiel der 1. Mannschaft ziehen.'],'Er bleibt fest in der 2. Mannschaft. Legst du ein Spiel an, während mehrere Mannschaften gewählt sind, fragt die App, für welche es ist.'],
     ['🏆','Wie stelle ich für mehrere Mannschaften auf?',weg([['1️⃣','1. wählen, Spiele anlegen'],['2️⃣','2. wählen, Spiele anlegen'],['💬','ver&shy;schicken']],true),[],'Die Spiele einer Begegnung werden durchgezählt: Spiel 1, Spiel 2 und so weiter. Für wen sie sind, siehst du an den Spielern und am Knopf oben. In einer Begegnung lässt sich jeder nur einmal einsetzen, auch über Mannschaften hinweg.'],
     ['🔄','Erst Triplette, dann Doublette: Wie plane ich mehrere Begegnungen?',`<div class="chipReihe">${an('1. Begegnung')}<span class="marke" style="background:#fff;border:1px solid #cbd5e1">2. Begegnung</span><span class="marke" style="background:#fff;border:1px dashed #1d4ed8;color:#1d4ed8">+ Begegnung</span></div>`,
      ['Für jede weitere Begegnung des Tages auf <b>„+ Begegnung“</b> tippen.','<b>„Leere Begegnung“</b> wählen oder die Teams einer früheren übernehmen, zum Beispiel „Wie 1. Begegnung (Triplette)“.','Oben zwischen den Begegnungen wechseln. Gibt es viele, wische die Reihe zur Seite.'],'In jeder Begegnung sind alle Anwesenden wieder frei. Der Mülleimer daneben löscht die gerade gewählte Begegnung.']])+
    gruppe('Verschicken und spielen',[
     ['💬','Wie verschicke ich die Aufstellung?',weg([['✓','Spiel fertig'],['💬','„Auf&shy;stellung ver&shy;schicken“'],['🔄','Begeg&shy;nung wählen'],['🖼️','Bild ver&shy;schicken']],true),
      ['Verschickt werden nur <b>fertige</b> Spiele.','Gibt es mehrere Begegnungen, wählst du eine davon oder den ganzen Spieltag.','Verschickt wird, was du gerade siehst: Bei „Vereinsspieler“ alle Spiele, bei <b>1.</b> nur die der 1. Mannschaft.','Die App macht daraus ein <b>Bild</b>. Danach suchst du dir aus, wohin es geht, zum Beispiel WhatsApp.'],'Im Bild ist Blau Team A und Orange Team B. Beim ganzen Spieltag mit mehr als vier Spielen entsteht ein Bild je Begegnung. Die Überschrift steht dann nur auf dem ersten Bild, die Erklärung zu L, M und S nur ganz unten auf dem letzten. Bietet dein Gerät kein Teilen an, liegt das Bild bei den Downloads.'],
     ['🆚','Was mache ich beim Ligaspiel mit dem Gegner?',muster([['L','Anna'],['S','Bodo']],[['L',''],['S','']]),['Nur <b>Team A</b> mit den eigenen Spielern füllen.','<b>Team B</b> ganz leer lassen und „Spiel fertig“ tippen.'],'Im verschickten Bild stehen dann nur eure eigenen Spieler.'],
     ['⚙️','Wie kommt die Aufstellung ins Setup?','<div class="liste"><span class="marke" style="background:#dbeafe;color:#1e40af">Team A</span><span>wird im Setup „Mannschaft 1“</span><span class="marke" style="background:#ffedd5;color:#9a3412">Team B</span><span>wird im Setup „Mannschaft 2“</span></div>',
      ['Die Begegnung wählen und auf <b>„Ins Setup übernehmen“</b> tippen.','Festlegen, welches der vier Setup-Spiele es wird.','Im Setup Ort und Spielart ergänzen und das Spiel eröffnen.'],'Das Setup hat vier Plätze, deshalb geht es Begegnung für Begegnung. Gesicherte Spiele machen ihren Platz wieder frei, laufende werden nie überschrieben. Änderst du danach die Aufstellung, übernimm sie noch einmal.'],
     ['📄','Wie kommt der Spielerpool auf ein anderes Handy?',weg([['📇','Spieler&shy;daten sichern'],['💬','Datei ver&shy;schicken'],['📲','Spieler&shy;daten einlesen']],true),['Die Datei heißt zum Beispiel <b>Spielanalyse-Spielerpool_2026-12-30_01</b>. Die Nummer am Ende zählt an jedem Tag neu, die höchste ist die neueste.','<b>„Ergänzen“</b> behält alle Spieler und fügt fehlende hinzu.','<b>„Alle ersetzen“</b> übernimmt nur die Datei und leert die Aufstellungen.'],'Dateien aus der früheren Mannschaftsaufstellung gehen auch. Die Datei enthält die Trainer-Notizen. Ein vollständiges Backup mit allen Spielen machst du unter ⚙️.']])],
   history:['Fragen zur Historie',()=>
    bild('🗂️|Was zeigt eine Karte in der Historie?','<div class="karte"><div><span class="nr">1</span> ☐<br><br><span class="nr">2</span> ⭐</div><div><b>Pokalspiel in Musterstadt – Doublette</b><br>01.05.2026, 15:30<br><br><span class="nr">3</span> M1 <b style="color:#166534">13</b> : M2 <b style="color:#991b1b">8</b></div><div><span class="nr">4</span> Details<br><br><span class="nr">5</span> löschen<br><br><span class="nr">6</span> Teilen</div></div>','<span class="nr">1</span> auswählen · <span class="nr">2</span> Favorit · <span class="nr">3</span> Ergebnis: Mannschaft 1 gegen Mannschaft 2, Sieger grün · <span class="nr">4</span> Auswertung öffnen · <span class="nr">5</span> löschen mit Rückfrage · <span class="nr">6</span> Karten für einen, mehrere oder alle Spieler')+
    bild('🔎|Wie finde ich ein Spiel?',weg([['📚','alle Spiele'],['🔎','Filter setzen'],['✅','nur passende Spiele']],true)+'<div class="liste" style="margin-top:12px"><span class="marke" style="background:#fff;border:1px solid #cbd5e1">Alle Orte</span><span>weiß: kein Filter</span><span class="marke" style="background:#dcfce7;border:1px solid #16a34a;color:#14532d">Musterstadt</span><span>hellgrün: Filter gesetzt, du siehst vielleicht nicht alle Spiele</span></div>','Zum Aufheben das hellgrüne Feld wieder auf „Alle“ stellen oder das Datum löschen. Filter wirken zusammen: Modus, Spielart, Spieler, Ort, Von, Bis, Ergebnis und Favoriten. Wählst du mehrere Spieler, müssen alle im selben Spiel dabei gewesen sein. Gewonnen und Verloren gelten aus Sicht von Mannschaft 1.')+
    bild('📈|Was zeigt die Spielerstatistik?','<div class="liste"><span class="marke" style="background:#eff6ff;color:#1d4ed8">📊</span><span>Vergleicht alle Spieler. Tippe auf einen Namen für Bilanz, Quoten und Kurve.</span></div><svg viewBox="0 0 300 92" width="100%" role="img" aria-label="Beispiel einer Kurve" style="margin-top:8px"><path d="M10 82H290M10 46H290M10 10H290" stroke="#e2e8f0"/><polyline points="20,58 105,44 190,36 275,20" fill="none" stroke="#2563eb" stroke-width="2"/><polyline points="20,74 105,60 190,66 275,50" fill="none" stroke="#ea580c" stroke-width="2"/></svg><div>Beispiel: <b style="color:#1d4ed8">●</b> Legen <b style="color:#ea580c">■</b> Schießen, links ältere Spiele, rechts neuere</div>','Sie zählt alle gesicherten Spiele, unabhängig von den Filtern. Tippe in die Kurve, um ein einzelnes Spiel zu sehen.')+
    bild('📤|Wie teile ich ein Ergebnis?',weg([['📤','Teilen'],['👥','Spieler antippen'],['🖼️','je Spieler eine Karte'],['💬','ver&shy;schicken']],true)+'<div style="height:12px"></div>'+liste([['g','Anna'],['g','Bodo'],[WEISS,'Cleo']].map(([f,n],i)=>[f,n,['gewählt','gewählt','nicht gewählt'][i]]).concat([['background:#16a34a;color:#fff','2 Karten teilen','zwei Bilder auf einmal'],[GELB,'☐ Notizen','ist immer aus, bis du den Haken setzt']])),'Tippe einen, mehrere oder mit „Alle auswählen“ alle Spieler an. Der Haken „Notizen mit auf die Karten“ erscheint nur, wenn es bei den gewählten Spielern Notizen gibt. Ohne Haken bleibt die Notiz privat. Auf dem Handy öffnet sich das Teilen-Fenster. Bietet dein Gerät keines an, liegen die Bilder bei den Downloads.')+
    punkte([
    ['☑️','Mehrere auf einmal','Haken setzen, dann „Alle Gewählten löschen“. Gelöscht werden nur ausgewählte Spiele, die du gerade siehst. Die Rückfrage nennt die Anzahl. „Statuskarte teilen“ geht mit genau einem Spiel und zeigt alle Spieler zusammen auf einem Bild.',liste([['g','☑ 1 Spiel','📤 Statuskarte teilen oder 🗑️ löschen'],['r','☑☑☑ mehrere','🗑️ nur löschen']])],
    ['🗑️','Gelöscht ist gelöscht','Gelöschte Spiele kommen nur über ein Backup zurück.',weg([['🗑️','ge&shy;löscht'],['📄','Backup einlesen'],['📚','wieder da']],true)]])],
   settings:['Fragen zu den Einstellungen',()=>
    backupBild()+
    bild('📥|Was passiert beim Import?',weg([['📄','Datei wählen'],['👀','Inhalt prüfen'],['🤔','Art wählen'],['✅','fertig']],true)+'<div class="liste" style="margin-top:12px"><span class="marke g">Zusammen&shy;führen</span><span>📱 + 📄 Alles hier bleibt, fehlende Spiele, Namen, Mannschaften, Positionen und Trainer-Notizen kommen dazu. Doppelte werden erkannt.</span><span class="marke r">Alles ersetzen</span><span>📄 statt 📱 Es gilt nur noch der Stand der Datei.</span></div>','<b>Zwei Handys abgleichen:</b> Auf beiden ein Backup machen, austauschen und jeweils „Zusammenführen“. Laufende Spiele, geplante Aufstellungen und Farbgrenzen kommen dabei nicht mit, sichere laufende Spiele also vorher.')+
    bild('🦊|Wie läuft ein Update ab?',weg([['🦊','Fuchs meldet sich'],['✨','Neues ansehen'],['👆','Jetzt aktua&shy;lisieren'],['✅','fertig']],true)+'<div class="liste" style="margin-top:12px"><span class="marke" style="background:#e2e8f0">bisher ➜ neu</span><span>Du siehst, von welcher Version es auf welche geht.</span><span class="marke" style="background:#eff6ff;color:#1e3a8a">✨ Was ist neu / anders?</span><span>Antippen klappt die Liste auf.</span></div>','<b>Deine Daten bleiben erhalten.</b> Mit „Später“ kommt das Fenster beim nächsten Start wieder. Während eines Live-Spiels stört es nicht, es wartet, bis du die Seite wechselst.')+
    bild('🚦|Wie stelle ich die Farbgrenzen ein?',ampeln(),'Mit den Reglern „Rot bis“ und „Gelb bis“ legst du fest, ab wann ein Wert gelb oder grün wird, getrennt für Legen und Schießen.')+
    punkte([
    ['⏰','Backup-Erinnerung','Unter „Backup und Import“ steht, wann du zuletzt gesichert hast. Sind neue Spiele 14 Tage lang nicht gesichert, meldet sich die App nach dem Start.',weg([['📚','neue Spiele'],['📅','14 Tage kein Backup'],['⏰','Erinne&shy;rung']])],
    ['📥','Alle Spielverläufe sichern','Legt den jetzigen Stand von Spiel 1 bis 4 in die Historie. Die Spiele laufen dabei weiter. Sicherst du später noch einmal, wird derselbe Eintrag aktualisiert.',weg([['🎯','Spiel 1 bis 4'],['📥','alle sichern'],['📚','Historie'],['▶️','Spiele laufen weiter']],true)],
    ['📲','App installieren','Danach startest du die App über das Fuchs-Symbol, auch ohne Internet.',weg([['📲','App instal&shy;lieren'],['🦊','Fuchs-Symbol'],['✈️','geht auch offline']],true)],
    ['🔄','Nach Update suchen','Schaut sofort nach, ob es eine neue Version gibt. Dafür brauchst du Internet.',weg([['📶','Internet an'],['🔄','suchen'],['✨','neue Version']],true)],
    ['✨','Was ist neu?','Zeigt unter „App und Updates“ für jede Version, was neu oder anders ist.',liste([['g','✨ neu','kam dazu'],[BLAU,'🔁 anders','wurde geändert'],['y','🔧 behoben','war ein Fehler']])],
    ['📤','App weiterleiten','Unten auf jeder Seite, neben Impressum und Datenschutz. Verschickt wird nur der Link zur App, nie deine Spiele oder Spieler.',weg([['📤','Weiter&shy;leiten'],['💬','WhatsApp oder E-Mail'],['🙋','Person wählen'],['🔗','nur der Link']],true)],
    ['🧹','Alle Daten löschen','Leert nach einer Rückfrage nur die laufenden Spiele 1 bis 4. Historie, Spielerpool und Aufstellungen bleiben.',liste([['r','🗑️ weg','laufende Spiele 1 bis 4'],['g','✅ bleibt','Historie, Spielerpool, Aufstellungen']])]])]};
  // Punkt: [Symbol, Frage, Text, Schaubild]
  const punkte=l=>l.map(([i,t,x,b])=>`<div class="infoPunkt"><i aria-hidden="true">${i}</i><div><b>${t}</b>${b?`<div class="grafik">${b}</div>`:''}<span>${x}</span></div></div>`).join('');
  function showInfo(kind){
    const [title,inhalt]=INFO[kind],form=kind==='lineup'?x=>x:alsFragen;
    dialog(title,'<p>Tippe auf eine Frage, um die Antwort zu sehen.</p>'+form(inhalt())+alsFragen(punkte([...(window.FuchsPWA.isAndroid?[['◀️','Was macht die „Zurück“-Taste am Handy?','Ist ein Fenster offen, schließt sie nur dieses Fenster. Ist keines offen, kommt erst ein Hinweis. Drückst du dann noch einmal, wird die App beendet.',weg([['🪟','Fenster offen'],['◀️','Zurück'],['📱','App bleibt offen']],true)]]:[]),['🔒','Wo liegen meine Daten?','Alles bleibt nur auf diesem Gerät. Löschst du die App oder die Browserdaten, ist es weg. Mach deshalb regelmäßig ein Backup: ⚙️ und dann „Backup exportieren“.',weg([['📱','nur auf diesem Gerät'],['💾','Backup expor&shy;tieren'],['🛟','sicher aufge&shy;hoben']],true)]]))+`<p class="infoStand">Version ${version} · Stand ${STAND}</p>`,[['Verstanden',close=>close(),true]],true);
  }

  /* ---------- Impressum und Datenschutz (Vorlage: Boule Arena) ---------- */
  const LEGAL={Impressum:`<p><strong>Anbieter und verantwortlich für den Inhalt</strong><br>Alexander Olenberg<br>Fritz-Helmut-Allee 2<br>32339 Espelkamp<br>Deutschland</p>
<p><strong>Kontakt</strong><br>E-Mail: <a href="mailto:Alexander_Olenberg@gmx.net">Alexander_Olenberg@gmx.net</a></p>
<p><strong>Privates, nicht kommerzielles Angebot</strong><br>Diese App ist ein kostenloses Hobbyprojekt. Mit ihr wird kein Geld verdient. Sie enthält keine Werbung und hat keine Sponsoren.</p>
<p><strong>Links zu anderen Seiten</strong><br>Die App enthält Links zu fremden Internetseiten. Für deren Inhalte sind die jeweiligen Betreiber verantwortlich.</p>`,Datenschutz:`<p><strong>Kurz gesagt:</strong> Alles, was du einträgst, bleibt auf deinem Gerät. Es gibt kein Benutzerkonto, keine Werbung, keine Cookies und keine Auswertung deines Verhaltens durch Alexander.</p>
<p><strong>Verantwortlich</strong><br>Alexander Olenberg, Fritz-Helmut-Allee 2, 32339 Espelkamp<br>E-Mail: <a href="mailto:Alexander_Olenberg@gmx.net">Alexander_Olenberg@gmx.net</a></p>
<p><strong>Daten auf deinem Gerät</strong><br>Vor-, Nach- und Spitznamen, Vereinsmannschaft, Positionen, Anwesenheit, Aufstellungen, Spiele, Ergebnisse, Orte, Notizen (auch Trainer-Notizen) und Einstellungen werden nur im Speicher deines Browsers oder der installierten App abgelegt. Das ist nötig, damit die App funktioniert, auch ohne Internet. Die App überträgt diese Daten nicht, auch nicht an Alexander. Du löschst sie, indem du die Websitedaten der App im Browser löschst.</p>
<p><strong>Backup und Teilen</strong><br>Backup-Dateien, Spielerdaten-Dateien, Statuskarten und verschickte Aufstellungen entstehen nur, wenn du sie selbst erstellst. Backups und Spielerdaten-Dateien sind nicht verschlüsselt und enthalten auch die Trainer-Notizen. Verschickst du etwas davon, gelten die Datenschutzregeln des Dienstes, den du dafür nutzt, zum Beispiel WhatsApp.</p>
<p><strong>Namen anderer Personen</strong><br>Trägst du Mitspieler ein, achte bitte darauf, dass sie damit einverstanden sind, besonders bevor du Dateien, Statuskarten oder Aufstellungen weitergibst.</p>
<p><strong>App weiterleiten</strong><br>Tippst du auf „Weiterleiten“, bereitet die App nur einen kurzen Text mit ihrem Link vor. Deine Daten aus der App sind nicht dabei. Verschickt wird erst, wenn du die Nachricht selbst absendest. Dafür öffnet sich der Dienst, den du auswählst, zum Beispiel WhatsApp oder dein E-Mail-Programm. Dort gelten dessen Datenschutzregeln.</p>
<p><strong>Aufruf der App und Updates</strong><br>Die Programmdateien und Updates liegen bei GitHub Pages, einem Dienst der GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA. Beim Öffnen und während der Nutzung prüft die App automatisch, ob es ein Update gibt. Beim Laden und bei dieser Prüfung wird technisch bedingt deine IP-Adresse an GitHub übertragen und dort aus Sicherheitsgründen gespeichert. Dabei können Daten in die USA gelangen. Alexander hat auf diese Protokolle keinen Zugriff. Grundlage ist das berechtigte Interesse, die App sicher und zuverlässig bereitzustellen (Art. 6 Abs. 1 Buchst. f DSGVO). Mehr dazu: <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">Datenschutzhinweise von GitHub</a>.</p>
<p><strong>Kontakt per E-Mail</strong><br>Schreibst du eine E-Mail, werden deine Angaben nur zur Beantwortung genutzt (Art. 6 Abs. 1 Buchst. f DSGVO) und gelöscht, sobald sie nicht mehr gebraucht werden.</p>
<p><strong>Deine Rechte</strong><br>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit sowie auf Widerspruch gegen eine Verarbeitung aus berechtigtem Interesse. Schreib dazu einfach eine E-Mail. Du kannst dich außerdem bei einer Datenschutzaufsicht beschweren, zum Beispiel bei der Landesbeauftragten für Datenschutz und Informationsfreiheit Nordrhein-Westfalen.</p>
<p class="infoStand">Stand: 31.12.2026</p>`};
  document.addEventListener('click',e=>{const b=e.target.closest?.('[data-legal]');if(b)dialog(b.dataset.legal,LEGAL[b.dataset.legal],[['Schließen',close=>close(),true]],true)});
  const legalLinks='<button type="button" data-legal="Impressum">Impressum</button> · <button type="button" data-legal="Datenschutz">Datenschutz</button> <button type="button" class="weiter" data-weiter>📤 Weiterleiten</button>';
  /* Weiterleiten: verschickt nur einen kurzen Text und die Adresse der App, nie Daten. Gleicher Ablauf wie in den anderen Fuchs-Apps (dort fuchsfenster.js). */
  function weiterleiten(){
    const url='https://spielanalyse.fuchs-boule.de/',titel='Boule-App-Spielanalyse',text='Schau dir mal die Boule-App-Spielanalyse an: Aufstellungen planen, Spiele live mitschreiben und auswerten. Kostenlos und auch ohne Internet:',alles=text+'\n'+url,q=encodeURIComponent;
    dialog('App weiterleiten',`<p>Diese Nachricht wird vorbereitet:</p><div class="weiterText">${alles}</div><div class="neuSicher"><span aria-hidden="true">🛡️</span><span>Verschickt wird nur der Link zur App. Deine Spiele und Spieler bleiben auf deinem Gerät.</span></div><a class="pwaBtn wa" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${q(alles)}">💬 Per WhatsApp</a><a class="pwaBtn main" href="mailto:?subject=${q(titel)}&amp;body=${q(alles.replace(/\n/g,'\r\n'))}">✉️ Per E-Mail</a>`,[
      ['🔗 Link kopieren',async()=>{try{await navigator.clipboard.writeText(url);showToast('Link kopiert.')}catch(e){showToast('Bitte den Link oben lange antippen und kopieren.')}}],
      ...(navigator.share?[['📤 Andere App wählen',()=>navigator.share({title:titel,text,url}).catch(e=>{if(e.name!=='AbortError')showToast('Teilen hat nicht geklappt.')})]]:[]),
      ['Schließen',close=>close()]]);
  }
  document.addEventListener('click',e=>{if(e.target.closest?.('[data-weiter]'))weiterleiten()});
  for(const id of ['setupView','liveView','historyView','lineupView']){const f=document.createElement('footer');f.className='legalLinks';f.innerHTML=legalLinks;document.getElementById(id).append(f)}

  /* ---------- Kopfzeile: auf jeder Seite gleich, die aktuelle Seite ist grün ---------- */
  let letztesLive=''; // zuletzt im Live-Spiel gezeigtes Spiel
  // Ist das gewählte Spiel noch nicht vorbereitet, geht es zum laufenden Spiel. Eingaben im Setup bleiben erhalten.
  function zumLive(from){
    const key=currentGameKey(),board=state.boards[key],imSetup=from==='setupView';
    if(imSetup&&!boardHasData(board)){
      board.gameType=document.getElementById('setupTypeSelect').value;
      board.location=document.getElementById('setupLocationInput').value;
      board.info=document.getElementById('setupInfoInput').value.slice(0,100);
    }
    const bereit=b=>!!b&&(boardHasData(b)||([1,2,3,4].includes(Number(b.mode))&&isGameInitialized(b)&&selectedPlayersAreValid(b)));
    if(!bereit(board)){
      const alle=Object.keys(state.boards),ziel=bereit(state.boards[letztesLive])?letztesLive:alle.find(k=>boardHasData(state.boards[k]))||alle.find(k=>bereit(state.boards[k]));
      if(ziel){setCurrentGameOnAllSelectors(ziel);syncModeUI();syncSetupUI();render();window.openLiveView();return}
    }
    imSetup?window.goToLiveFromSetup():window.openLiveView();
  }
  const SEITEN=[['lineupView','lineup','Aufstellung',()=>window.openLineupView()],['setupView','setup','Setup',()=>window.openSetupView()],
    ['liveView','live','Live-Spiel',zumLive],['historyView','history','Historie',()=>window.openHistoryView()]];
  const knopf=(cls,text,label,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;if(label)b.setAttribute('aria-label',label);b.onclick=fn;return b};
  for(const [id,kind] of SEITEN){
    const header=document.querySelector('#'+id+' .header'),title=header.querySelector('.headerTitle');
    const fox=new Image();fox.src=ROOT+'fuchs.webp';fox.className='foxSticker';fox.alt='';fox.draggable=false;fox.addEventListener('click',()=>foxTap());
    title.replaceChildren(fox);
    const nav=document.createElement('nav');nav.className='hauptNav';nav.setAttribute('aria-label','Seiten');
    SEITEN.forEach(([ziel,,name,open])=>{const b=knopf('',name,'',()=>{if(ziel===id)return;if(id==='liveView')letztesLive=currentGameKey();open(id)});if(ziel===id)b.setAttribute('aria-current','page');nav.append(b)});
    const tools=document.createElement('div');tools.className='headerTools';
    tools.append(knopf('infoBtn','i','Erklärung',()=>showInfo(kind)),knopf('gearBtn','⚙️','Einstellungen',()=>window.openSettings()));
    header.append(nav,tools);
  }

  { // Info-Knopf auch in den Einstellungen
    const x=document.querySelector('#settingsOverlay .settingsTop .noteClose'),info=document.createElement('button');
    info.type='button';info.className='infoBtn';info.textContent='i';info.setAttribute('aria-label','Erklärung');info.onclick=()=>showInfo('settings');
    info.style.cssText='margin-left:auto;margin-right:12px;border:2px solid #1d4ed8';x.before(info);
  }

  /* ---------- Tippfolge 3 – 2 – 1, gleich wie in der Boule Arena ---------- */
  const GAPS=[[0,500],[0,500],[700,1550],[0,500],[700,1550]];let step=0,last=0;
  function foxTap(now=performance.now()){
    if(document.querySelector('.pwaOverlay')){step=0;return}
    const gap=now-last;last=now;
    step=step&&gap>=GAPS[step-1][0]&&gap<=GAPS[step-1][1]?step+1:1;
    if(step===6){step=0;askPin()}
  }

  /* ---------- PIN: nur die Prüfsumme steht hier ----------
     Eine eigene, längere PIN liegt nur als gesalzene Prüfsumme auf dem Gerät und ersetzt dort die Standard-PIN. */
  const OWN_PIN='fuchs_boule_zentrale_pin_v1';
  const slowHash=async(pin,salt)=>hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:310000,salt:Uint8Array.from(salt.match(/../g),x=>parseInt(x,16))},await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']),256));
  const ownPin=()=>{const o=read(OWN_PIN);return o?.salt&&o?.hash?o:null};
  const pinOk=async pin=>{const o=ownPin();return o?await slowHash(pin,o.salt)===o.hash:await sha(pin)===FOX_PIN_SHA256};
  function setPin(){
    const o=dialog('Eigene PIN festlegen','<form><p>Mindestens 6 Ziffern, höchstens 12. Sie gilt nur auf diesem Gerät. Die bisherige PIN geht hier dann nicht mehr.</p><p><label for="pinA">Neue PIN</label></p><input class="pin" id="pinA" type="password" inputmode="numeric" maxlength="12" autocomplete="off"/><p style="margin-top:10px"><label for="pinB">Noch einmal</label></p><input class="pin" id="pinB" type="password" inputmode="numeric" maxlength="12" autocomplete="off"/><p role="status" style="margin-top:10px"></p><button class="pwaBtn main" type="submit">PIN speichern</button></form>',[['Abbrechen',close=>{close();openCentre()}]]);
    const [a,b]=o.querySelectorAll('input'),status=o.querySelector('[role=status]');a.focus();
    o.querySelector('form').onsubmit=async e=>{
      e.preventDefault();
      if(!/^[0-9]{6,12}$/.test(a.value)){status.textContent='Bitte 6 bis 12 Ziffern eingeben.';return}
      if(a.value!==b.value){status.textContent='Die beiden Eingaben sind verschieden.';return}
      const salt=hex(crypto.getRandomValues(new Uint8Array(16)));
      try{localStorage.setItem(OWN_PIN,JSON.stringify({salt,hash:await slowHash(a.value,salt)}))}catch(err){status.textContent='Die PIN konnte nicht gespeichert werden.';return}
      o.remove();openCentre();showToast('Eigene PIN gespeichert.');
    };
  }
  // Vergessen: Eine Testdatei mit gültiger Unterschrift hat nur der Eigentümer.
  async function resetPin(file){
    let p;try{p=JSON.parse(await file.text())}catch(e){throw Error('Die Datei ist nicht lesbar.')}
    await verifyPackage(p,true);
    localStorage.removeItem(OWN_PIN);setGuard({fails:0,until:0});
  }
  let memGuard=null;
  const guard=()=>{const g=memGuard||read(GUARD_KEY)||{fails:0,until:0};return g.until&&g.until<=Date.now()?{fails:0,until:0}:g};
  const setGuard=g=>{memGuard=g;store(GUARD_KEY,g)};
  function askPin(){
    const o=dialog('Geschützter Bereich','<form><p><label for="foxPin">Bitte gib die PIN ein.</label></p><input class="pin" id="foxPin" type="password" inputmode="numeric" maxlength="12" autocomplete="off"/><p role="status" style="margin-top:10px"></p><button class="pwaBtn main" type="submit">Bestätigen</button></form>'+(ownPin()?'<button class="pwaBtn" data-vergessen type="button">PIN vergessen?</button><input type="file" hidden/>':''),[['Abbrechen',close=>close()]]);
    const input=o.querySelector('input'),status=o.querySelector('[role=status]'),vergessen=o.querySelector('[data-vergessen]');
    if(vergessen){
      const datei=o.querySelector('input[type=file]');
      vergessen.onclick=()=>{if(confirm('Wähle eine beliebige Testdatei (.bau), die du von Claude bekommen hast. Sie beweist, dass du der Eigentümer bist. Danach gilt wieder die Standard-PIN.'))datei.click()};
      datei.onchange=async()=>{if(!datei.files[0])return;try{await resetPin(datei.files[0]);o.remove();askPin();showToast('Es gilt wieder die Standard-PIN.')}catch(e){alert(e.message)}finally{datei.value=''}};
    }
    const locked=()=>{const s=Math.ceil((guard().until-Date.now())/1000);if(s>0){status.textContent='Zu viele falsche Eingaben. Bitte warte '+s+' Sekunden.';return true}return false};
    locked();input.focus();
    o.querySelector('form').onsubmit=async e=>{
      e.preventDefault();const pin=input.value;input.value='';
      if(locked())return;
      if(!/^[0-9]{1,12}$/.test(pin)){status.textContent='Bitte eine gültige PIN eingeben.';return}
      if(await pinOk(pin)){setGuard({fails:0,until:0});o.remove();openCentre();return}
      const fails=guard().fails+1;
      setGuard(fails>=MAX_TRIES?{fails:0,until:Date.now()+COOLDOWN}:{fails,until:0});
      if(!locked())status.textContent='PIN falsch. Noch '+(MAX_TRIES-fails)+(MAX_TRIES-fails===1?' Versuch.':' Versuche.');
    };
  }

  /* ---------- Test-Zentrale ---------- */
  async function verifyPackage(p,anyVersion){
    if(p?.format!=='boule-spielanalyse-test'||p.protocol!==1)throw Error('Das ist keine Testdatei für diese App.');
    if(!anyVersion&&p.baseVersion!==version)throw Error('Die Testdatei passt zu Version '+p.baseVersion+', installiert ist '+version+'.');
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
    store(TEST_META,{id:p.id,changes:p.changes,base:p.baseVersion});return true;
  }
  const removeTest=async()=>{await caches.delete(TEST_CACHE);[TEST_DATA,TEST_META,'fuchs_boule_backup_info_v1_test'].forEach(k=>localStorage.removeItem(k))};

  /* ---------- Fuchs-Zentrale ---------- */
  const HANDOVER=()=>`Boule-App-Spielanalyse, Version ${version}, Stand ${STAND}.\nAdresse: ${ROOT}\nQuellcode und Arbeitsanweisung (CLAUDE.md): GitHub Fuchs009/boule-spielanalyse-app.\nBitte zuerst CLAUDE.md lesen. Erst eine Testdatei (.bau) bauen, veröffentlichen erst nach meinem ausdrücklichen Go. Für die Testdatei lade ich meine private Startdatei hoch (Boule_Spielanalyse_Startdatei_PRIVAT.txt). Neuigkeiten stehen in neuigkeiten.js, vor dem Hochladen tools/testlauf.js ausführen. Update-Fenster, Weiterleiten und Impressum sind in allen fünf Fuchs-Apps gleich gehalten: Änderungen dort überall übernehmen. Aussehen, Funktionen und gespeicherte Daten beibehalten und nur gewünschte Änderungen umsetzen.`;
  function openCentre(){
    const t=read(TEST_META),bytes=new Blob([localStorage.getItem(test?TEST_DATA:APP_STORAGE_KEY)||'']).size;
    const alt=t&&!test&&t.base&&t.base!==version;
    const hilfe=(titel,inhalt)=>`<details class="hilfe"><summary>${titel}</summary>${inhalt}</details>`;
    const o=dialog('Fuchs-Zentrale',`
     <p>Das ist dein Bereich als Eigentümer. Hier probierst du neue Versionen aus, bevor andere sie bekommen, und du sicherst deine Daten.</p>
     ${bild('Von der Idee zum Update für alle',weg([['💬','Wunsch an Claude'],['📦','Test&shy;datei .bau'],['🧪','hier aus&shy;pro&shy;bieren'],['👍','„Go“ schrei&shy;ben'],['🌍','Update für alle']],true),'Bis zu deinem „Go“ sieht niemand etwas davon. Die Testversion liegt nur auf diesem Gerät.')}
     ${bild('So kommst du hierher',chips([['punkt',''],['punkt',''],['punkt','']],'<em>1 Sek.</em><i class="punkt"></i><i class="punkt"></i><em>1 Sek.</em><i class="punkt"></i>'),'Tippe oben links auf den Fuchs: dreimal, kurz warten, zweimal, kurz warten, einmal. Dann die PIN eingeben (deine eigene, falls du eine festgelegt hast). Nach drei falschen PINs ist der Zugang eine Minute gesperrt. Es geht in Aufstellung, Setup, Live-Spiel und Historie.')}
     <div class="zSlot"><h3>🧪 Test-Zentrale</h3><p>${test?'Du bist gerade in der Testversion.':t?'Installiert: <b>'+esc(t.id)+'</b><br>'+esc(t.changes):'Keine Testversion installiert.'}</p>
      ${alt?'<p><b>Dieser Test gehört zur älteren Version '+esc(t.base)+'.</b> Du kannst ihn löschen.</p>':''}
      ${test?'<button class="pwaBtn main" data-a="official" type="button">Zur offiziellen Version</button>':'<button class="pwaBtn'+(t?'':' main')+'" data-a="install" type="button">Testdatei installieren</button>'+(t?'<button class="pwaBtn main" data-a="open" type="button">Testversion öffnen</button><button class="pwaBtn" data-a="remove" type="button">Testversion löschen</button>':'')}<input type="file" hidden/>
      <div style="height:10px"></div>
      ${hilfe('Schritt für Schritt testen','<ol><li>Claude schickt dir eine Datei, die auf <b>.bau</b> endet. Speichere sie auf dem Handy.</li><li>Tippe auf <b>„Testdatei installieren“</b> und wähle die Datei aus.</li><li>Lies, was sich ändert, und bestätige.</li><li>Tippe auf <b>„Testversion öffnen“</b>. Oben steht jetzt ein orangefarbener Balken.</li><li>Probiere alles aus. Mit <b>„Test beenden“</b> im Balken kommst du zurück.</li><li>Alles gut? Schreib Claude <b>„Go, veröffentlichen“</b>. Sonst schreib, was nicht passt.</li></ol>')}
      ${hilfe('Was du ausprobieren solltest','<ul><li>Spielerpool: Mannschaften ankreuzen, Info ansehen, dann oben filtern</li><li>Zwei Begegnungen für zwei Mannschaften aufstellen und als Bild verschicken, Spieler mit dem Finger ziehen</li><li>Aufstellung: Anwesende wählen, Teams bilden, verschicken, ins Setup übernehmen</li><li>Spiel im Setup eröffnen, ein paar Kugeln tippen</li><li>Spieler wechseln und Notiz schreiben</li><li>Im Setup ein leeres Spiel wählen und über „Live-Spiel“ zum laufenden springen</li><li>Spiel mit Ergebnis sichern und in der Historie öffnen</li><li>Filter setzen (werden hellgrün) und Spielerstatistik in der Historie ansehen</li><li>Ein Spiel für mehrere Spieler teilen, mit und ohne Notizen</li><li>Ganz unten „Weiterleiten“ antippen: Kommt der Link per WhatsApp und E-Mail richtig an?</li><li>Backup exportieren und wieder importieren</li><li>App schließen und neu öffnen: Ist alles noch da?</li></ul>')}
      ${hilfe('Ist das sicher?','<ul><li>Der Test bekommt eine <b>Kopie</b> deiner Daten. Deine echten Spiele bleiben unverändert.</li><li>Was du im Test einträgst, landet nicht in der echten App.</li><li>Es lassen sich nur Dateien mit deiner Unterschrift installieren.</li><li>„Testversion löschen“ entfernt nur den Test und die Kopie.</li></ul>')}
      ${hilfe('Wenn eine Meldung kommt','<ul><li><b>„Passt zu Version …“</b>: Zuerst „Nach Update suchen“. Hilft das nicht, eine neue Testdatei von Claude holen.</li><li><b>„Prüfsumme falsch“</b> oder <b>„Unterschrift ungültig“</b>: Datei noch einmal herunterladen.</li><li><b>„Bitte die App einmal schließen“</b>: App ganz schließen, neu öffnen, noch einmal versuchen.</li></ul>')}</div>
     <div class="zSlot"><h3>💾 Sicherung</h3><p>Auf diesem Gerät: <b>${backupSummary(state.savedHistories,state.playerLibrary)}</b>${test?' (Testdaten)':''}<br>Letztes Backup: <b>${window.FuchsExtras.lastBackupText()}</b></p>
      <button class="pwaBtn" data-a="export" type="button">Backup exportieren</button><button class="pwaBtn" data-a="import" type="button">Backup importieren</button><div style="height:10px"></div>
      ${hilfe('Was wird gesichert und wie geht es?','<ul><li><b>Exportieren</b> erstellt eine Datei mit Spielerpool samt Trainer-Notizen, Aufstellungen, Historie, laufenden Spielen und Einstellungen. Name und Datum stehen im Dateinamen.</li><li>Hebe sie außerhalb des Handys auf, zum Beispiel per E-Mail an dich selbst.</li><li><b>Importieren</b> zeigt erst, was in der Datei steckt. Dann wählst du: <b>Zusammenführen</b> ergänzt fehlende Spiele, Namen und Angaben, <b>Alles ersetzen</b> übernimmt genau den Stand der Datei.</li><li>Sind neue Spiele 14 Tage lang nicht gesichert, erscheint nach dem Start eine Erinnerung.</li><li>Dieselben Knöpfe findet jeder Nutzer unter ⚙️.</li></ul>')}</div>
     <div class="zSlot"><h3>🔑 Eigene PIN</h3><p>${ownPin()?'Auf diesem Gerät gilt deine eigene PIN.':'Es gilt die Standard-PIN mit vier Ziffern.'}</p>
      ${test?'<p>Ändern geht nur in der offiziellen Version.</p>':'<button class="pwaBtn" data-a="pin" type="button">'+(ownPin()?'Eigene PIN ändern':'Eigene PIN festlegen')+'</button>'+(ownPin()?'<button class="pwaBtn" data-a="unpin" type="button">Zurück zur Standard-PIN</button>':'')+'<div style="height:10px"></div>'}
      ${hilfe('Wofür ist das?','<ul><li>Der Programmcode der App ist öffentlich. Aus ihm lässt sich eine PIN mit vier Ziffern errechnen. Eine eigene PIN mit 6 bis 12 Ziffern schützt dein Gerät besser.</li><li>Sie gilt <b>nur auf diesem Gerät</b> und steckt nicht im Backup. Auf einem anderen Gerät legst du sie dort neu fest.</li><li><b>Vergessen?</b> Tippe bei der PIN-Abfrage auf „PIN vergessen?“ und wähle eine Testdatei (.bau) von Claude aus. Danach gilt wieder die Standard-PIN. Hebe deshalb eine Testdatei auf.</li></ul>')}</div>
     <div class="zSlot"><h3>📱 Aktive Version</h3><p><b>${test?'TEST '+esc(t?.id||''):'Boule-App-Spielanalyse '+version}</b> · Stand ${STAND}</p><p>Adresse: ${esc(ROOT)}</p>
      <p>Startmodus: ${isInstalled()?'Installierte App':'Browser'} · ${isAndroid?'Android':isIOS?'iPhone/iPad':'Anderes Gerät'}</p>
      <p>Belegter Speicher: ${(bytes/1000).toLocaleString('de-DE',{maximumFractionDigits:1})} kB</p>
      ${test?'':'<button class="pwaBtn" data-a="update" type="button">Nach Update suchen</button><div style="height:10px"></div>'}
      ${hilfe('Wofür ist das?','<ul><li>Hier siehst du, welche Version auf diesem Gerät läuft. Diese Angaben helfen Claude, wenn etwas nicht klappt.</li><li>Nach einer Veröffentlichung holt „Nach Update suchen“ die neue Version. Bei anderen erscheint von selbst das große Fenster „Neues Update ist da!“ mit dem Fuchs, der alten und der neuen Versionsnummer und allem, was neu ist.</li><li>Bei einem Update bleiben alle Daten erhalten.</li></ul>')}</div>
     <div class="zSlot"><h3>✨ Was ist neu?</h3><p>Dieselbe Liste sieht jeder Nutzer im Update-Fenster und unter ⚙️.</p>${window.FuchsPWA.newsHtml(NEWS)}</div>
     <div class="zSlot"><h3>🛠️ Weiterentwicklung</h3><p>Kopiert einen Text für einen neuen Chat mit Claude. Darin steht, wo die App liegt und dass zuerst eine Testdatei kommt. PIN und Schlüssel sind nicht enthalten.</p><button class="pwaBtn" data-a="copy" type="button">Text kopieren</button></div>`,[['Schließen',close=>close()]],true);
    const file=o.querySelector('input[type=file]');
    file.onchange=async()=>{if(!file.files[0])return;try{if(await installTest(file.files[0])){o.remove();openCentre();showToast('Testversion installiert.')}}catch(e){alert(e.message)}finally{file.value=''}};
    const act={
      update:()=>{o.remove();checkUpdate()},install:()=>file.click(),
      open:()=>{savePersistentData();location.href=ROOT+'test/'},official:()=>{location.href=ROOT},
      pin:()=>{o.remove();setPin()},unpin:()=>{if(confirm('Eigene PIN entfernen? Dann gilt wieder die Standard-PIN.')){localStorage.removeItem(OWN_PIN);o.remove();openCentre()}},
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

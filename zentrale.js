'use strict';
/* Fuchs oben links, Info-Seiten und Fuchs-Zentrale (nach dem Vorbild der Boule Arena). */
(function(){
  const {version,test,dialog,isInstalled,isIOS,isAndroid,checkUpdate}=window.FuchsPWA;
  const STAND='29.12.2026';
  const FOX_PIN_SHA256='e58a1066468ccd6f8f67cedd05d0c8fdee462c57a52287b7118064cff510b7d1',MAX_TRIES=3,COOLDOWN=60000,GUARD_KEY='fuchs_boule_zentrale_guard_v1';
  const OWNER_N='ce1d8253cb51f141692e15415969a6af9838b1cae6db5b4b3ccf0a8f1ea90641f3a1f1f516bcf7efac842afec2ed892ce5943c85bf80b25315341bc241dabc50ffc2c225be63a81da332afbaa5e914690f12d1880288c40af3613340f69f6d42bf670299d8ff2160a359d2615489e709d8f4ec5e4ae62d64b77750927b4e73e67a334217a9a48bcfb933586c07ef8da51d5f34d17368854966bf45a315e15ab96d0947fdce9fffa2d8cc5ada51b98ec5b5262c87954b5e2b386c846881e918b9a194d1307b89912878a4097af34e67c993df8c3e884941a9eb3380cf5bbc174f95f8afd6dbb8887928dcbcd227c0dbd1e89545d98258abaa36d45c6433d595d7';
  const ROOT=new URL(test?'../':'./',location.href.split(/[?#]/)[0]).href;
  const TEST_CACHE='boule-spielanalyse_test',TEST_META='fuchs_boule_test_meta_v1',TEST_DATA='fuchs_boule_app_test_v1';
  const NEU=[['👥','Neue Rubrik „Aufstellung“','Anwesenheit, Mannschaften und Spielerpool stecken jetzt in dieser App. Fertige Aufstellungen lassen sich verschicken und ins Setup übernehmen.'],['🔢','1. bis 4. Mannschaft','Jeder Spieler kann fest zu einer oder mehreren Mannschaften gehören. Mit den Knöpfen in der Aufstellung zeigst du den ganzen Verein, eine oder mehrere Mannschaften. Jede Mannschaft bekommt eigene Aufstellungen.'],['🟩','Feste Leiste oben','Die vier Seiten stehen immer an derselben Stelle. Die aktuelle ist grün. „Spiel sichern“ und „Spiel löschen“ stehen im Live-Spiel jetzt darunter.'],['ⓘ','Info-Seite je Spieler','Angaben, Notiz und Statistik auf einen Blick.'],['📇','Eine Spielerliste für alles','Der Spielerpool ersetzt die Namensliste in den Einstellungen. Alle bisherigen Namen sind dort, mit Platz für Nachname, Mannschaft, Positionen und Info.'],['💾','Alles in einem Backup','Spielerpool, Notizen und Aufstellungen sind im Backup enthalten. Alte Backups und Spielerdaten-Dateien lassen sich weiter einlesen.'],['📊','Spielerstatistik','In der Historie: alle Spieler im Vergleich, Bilanz und Entwicklung als Kurve.'],['🤝','Backups zusammenführen','Zwei Handys können ihre gesicherten Spiele austauschen, nichts geht verloren.'],['⏰','Backup-Erinnerung','Meldet sich, wenn neue Spiele 14 Tage lang nicht gesichert wurden.'],['↶','Zurücknehmen','Letzte Kugel und letzter Wechsel mit einem Tipp.'],['📤','Statuskarte','Fürs ganze Spiel ohne leere Fläche und mit Mannschaften.'],['🔑','Eigene PIN','In der Fuchs-Zentrale kannst du eine längere PIN festlegen.'],['🖼️','Info-Seiten mit Schaubildern','Auf jeder Seite und jetzt auch in den Einstellungen.'],['🛟','Schutz vor Datenverlust','Rückfrage vor dem Löschen laufender Spiele. Zwei offene Fenster überschreiben sich nicht mehr gegenseitig.'],['💾','Backup mit Datum','Der Dateiname enthält Datum und Uhrzeit. Vor dem Import siehst du, was in der Datei steckt. Beschädigte Dateien legen die App nicht mehr lahm.'],['🔎','Filter „Modus“ repariert','Die Historie blendete dabei passende Spiele aus.'],['🦊','Fuchs-Zentrale erklärt','Jeder Bereich sagt, wofür er da ist und wie es geht.']];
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

  /* ---------- Info-Seiten mit Schaubildern ---------- */
  const bild=(titel,inhalt,unter)=>`<div class="bild"><h3>${titel}</h3>${inhalt}${unter?`<p class="unter">${unter}</p>`:''}</div>`;
  const weg=(schritte,gut)=>`<div class="weg">${schritte.map(([i,t],n)=>`${n?'<i aria-hidden="true">›</i>':''}<div${n===schritte.length-1&&gut?' class="gut"':''}><b aria-hidden="true">${i}</b>${t}</div>`).join('')}</div>`;
  const kugeln=(n,zwei)=>`<span class="kugeln${zwei?' zwei':''}" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`;
  const chips=(l,extra='')=>`<div class="chipReihe">${l.map(([f,t])=>`<i class="${f}">${t}</i>`).join('')}${extra}</div>`;
  const ampel=(name,t)=>`<div class="ampelZeile">${name}</div><div class="ampel"><span class="r" style="flex:${t.redMax+1}">0–${t.redMax} %</span><span class="y" style="flex:${t.yellowMax-t.redMax}">bis ${t.yellowMax} %</span>${t.yellowMax<100?`<span class="g" style="flex:${100-t.yellowMax}">ab ${t.yellowMax+1} %</span>`:''}</div>`;
  const ampeln=()=>ampel('Legen',state.thresholds.lege)+ampel('Schießen',state.thresholds.schuss);
  const backupBild=()=>bild('So wandert dein Stand auf ein anderes Handy',weg([['📱','Backup expor&shy;tieren'],['📄','Datei mit Datum'],['💬','ver&shy;schicken oder aufheben'],['📲','Backup impor&shy;tieren']],true),'<b>In der Datei stecken:</b> alle Spielernamen, die ganze Historie mit Notizen und Favoriten, laufende Spiele, Spielerpool mit Trainer-Notizen, Aufstellungen und deine Farbgrenzen.');
  const INFO={
   setup:['So funktioniert das Setup',()=>
    bild('Der Weg durch die App',weg([['👥','Auf&shy;stellung planen'],['⚙️','Setup: Spiel vor&shy;bereiten'],['🎯','Live: Kugeln antippen'],['💾','Spiel sichern'],['📚','Historie: auswerten']],true),'Die Aufstellung ist freiwillig. Du kannst auch direkt im Setup anfangen.')+
    bild('Die vier Modi',`<div class="modus">${[['Tête',1,1],['Doublette',2,2],['Triplette',3,3],['Mischmasch',2,3]].map(([n,a,b])=>`<b>${n}</b>${kugeln(a)}<span>gegen</span>${kugeln(b,1)}`).join('')}</div>`,'Blau ist Mannschaft 1, Orange ist Mannschaft 2. Die Plätze heißen Leger, Milieu und Schießer, bei zwei Spielern nur Leger und Schießer.')+
    punkte([
    ['1️⃣','Spiel wählen','Du kannst bis zu vier Spiele nebeneinander führen: Spiel 1 bis Spiel 4.'],
    ['2️⃣','Modus und Spielart','Beides ist Pflicht. Ort und Info (bis 100 Zeichen) sind freiwillig. Der Modus lässt sich ändern, solange noch keine Kugel und keine Notiz erfasst ist.'],
    ['3️⃣','Spieler auswählen','Mindestens ein Spieler muss gewählt sein. Du kannst also auch nur einen einzigen beobachten, und die Gegner dürfen leer bleiben. Jeder Name darf nur einmal vorkommen.'],
    ['4️⃣','Spiel eröffnen','Danach geht es im Live-Spiel weiter. Läuft das Spiel schon, kommst du einfach dorthin zurück.'],
    ['➕','Ein Name fehlt?','Tippe unter den Mannschaften auf „Spieler fehlt? Im Spielerpool anlegen“.']])],
   live:['So funktioniert das Live-Spiel',()=>
    bild('Nach jeder Kugel eine Taste',`<div class="tasten"><b>Lege</b><span class="g">An Eins</span><span class="y">Gut</span><span class="r">Schlecht</span><b>Schuss</b><span class="g">Carreau</span><span class="y">Treffer</span><span class="r">Loch</span><b></b><div>✅ gelungen</div><div>✅ gelungen</div><div>❌ Fehler</div></div>`)+
    bild('So entsteht die Quote',chips([['g','L'],['y','L'],['r','S'],['g','S']],'<em>3 von 4 gelungen =</em><b>75 %</b>'),'<b>L</b> ist eine Legekugel, <b>S</b> ein Schuss. Grün: An Eins oder Carreau. Gelb: Gut oder Treffer. Rot: Schlecht oder Loch.')+
    bild('Was die Farben der Kreise bedeuten',ampeln(),'Das sind deine jetzigen Grenzen. Du änderst sie unter ⚙️. Für den Kreis „Gesamt“ gelten die Grenzen vom Legen.')+
    bild('Falsch getippt?',weg([['↶','Letzte Kugel zurück'],['✅','weg ist sie']],true)+'<p class="unter">War es eine frühere Kugel, dann so:</p>'+weg([['▾','Weitere Informationen'],['👆','Kreis 1 Sekunde halten'],['🗑️','auf die Mülltonne ziehen']]))+
    bild('Kleine Schilder erklärt','<div class="liste"><span class="marke g">Auto ✓</span><span>Der laufende Stand ist auf dem Gerät gespeichert, aber noch nicht in der Historie.</span><span class="marke" style="background:#e2e8f0">Bereit</span><span>Noch keine Kugel erfasst.</span><span class="marke r">Fehler!</span><span>Speichern hat nicht geklappt. App offen lassen und ein Backup machen.</span><span class="marke y">besser<br>stabil<br>schwächer</span><span>Vergleicht die letzten Kugeln: Bei sechs Kugeln die neuesten drei mit den drei davor. Unter vier Kugeln steht immer „stabil“.</span></div>')+
    punkte([
    ['📝','Notiz zum Spieler','Bis zu 300 Zeichen. Sie steht später auch in der Historie und auf der Statuskarte.'],
    ['✌️','Kugel markieren','Tippe einen Kreis im Verlauf zweimal an, um ihn hervorzuheben. Ein Tipp auf „Verlauf“ hebt das wieder auf.'],
    ['🔁','Spielerwechsel','Geht, sobald die erste Kugel oder Notiz erfasst ist, nicht beim Tête. Die Werte des ausgewechselten Spielers bleiben erhalten. Er kann in diesem Spiel nicht zurückkommen. Vertippt? „Letzten Wechsel zurücknehmen“ geht, solange der Neue noch keine Kugel und keine Notiz hat.'],
    ['💾','Spiel sichern','Oben unter der Leiste. Schließt das Spiel ab und legt es in die Historie, auf Wunsch mit Ergebnis bis 13 Punkte.'],
    ['🗑️','Spiel löschen','Verwirft das laufende Spiel nach einer Rückfrage. Es kommt nicht in die Historie.'],
    ['⏸️','Unterbrochen?','Anruf oder App geschlossen: Beim Zurückkommen fragt die App, ob du weitermachen willst.']])],
   lineup:['So funktioniert die Aufstellung',()=>
    bild('Dein Weg am Spieltag',weg([['✋','Heute da: Anwe&shy;sende'],['👥','Mann&shy;schaften bilden'],['💬','ver&shy;schicken'],['⚙️','ins Setup über&shy;nehmen']],true))+
    bild('Wer wird angezeigt?','<div class="liste"><span class="marke" style="background:#1e3a8a;color:#fff">Vereins&shy;spieler</span><span>alle, auch ohne feste Mannschaft</span><span class="marke" style="background:#1e3a8a;color:#fff">1.</span><span>nur die 1. Mannschaft</span><span><span class="marke" style="background:#1e3a8a;color:#fff">1.</span> <span class="marke" style="background:#1e3a8a;color:#fff">2.</span></span><span>beide zusammen</span></div>','<b>Jemanden hochziehen:</b> Fehlen in der 1. Mannschaft Leute, tippe die 2. dazu und setze von dort jemanden ein. Er gehört weiter fest zur 2. Mannschaft. Die Zahl beim Namen zeigt die feste Mannschaft, „1+2“ heißt beide.')+
    bild('So legst du die Mannschaft fest',weg([['📇','Spieler&shy;pool öffnen'],['✏️','Stift antippen'],['☑️','Mann&shy;schaft ankreu&shy;zen'],['✅','speichern']],true))+
    bild('Für mehrere Mannschaften aufstellen',weg([['1️⃣','oben Mann&shy;schaft wählen'],['➕','Spiel hinzu&shy;fügen'],['👥','Teams bilden'],['🔁','nächste Mann&shy;schaft']]),'Das neue Spiel gehört zur gewählten Mannschaft. Im Spiel lässt sich das ändern. Beim Verschicken wählst du, ob nur eine Mannschaft oder alle in die Nachricht kommen. Jeder Spieler lässt sich nur einmal einsetzen.')+
    bild('So setzt du Spieler ein',weg([['👆','Spieler antippen'],['🟦','Team antippen'],['✅','passende Position']],true)+'<div class="liste" style="margin-top:12px"><span class="marke g">L</span><span>Leger</span><span class="marke y">M</span><span>Milieu, nur bei drei Spielern</span><span class="marke r">S</span><span>Schießer</span></div>','Die App setzt jeden möglichst auf eine Position aus dem Spielerpool. Passt keine, nimmt sie den nächsten freien Platz.')+
    bild('So tauschst du',weg([['👆','ersten Spieler antippen'],['👆','zweiten antippen'],['🔁','ge&shy;tauscht']],true),'Das geht auch zwischen zwei Teams oder Spielen. Tippst du statt des zweiten Spielers einen freien Platz im selben Team an, wechselt er dorthin. Danach sortiert die App dieses Team nicht mehr um.')+
    bild('Vom Team ins Setup','<div class="liste"><span class="marke" style="background:#dbeafe;color:#1e40af">Team A</span><span>wird im Setup „Mannschaft 1“</span><span class="marke" style="background:#ffedd5;color:#9a3412">Team B</span><span>wird im Setup „Mannschaft 2“</span></div>','Gemeint sind die zwei Seiten des Spiels, nicht die 1. und 2. Mannschaft des Vereins. Du wählst, welches der vier Setup-Spiele es wird. Laufende Spiele sind gesperrt. Ort und Spielart ergänzt du danach im Setup.')+
    punkte([
    ['✓','Spiel fertig','Nur fertige Spiele lassen sich verschicken und übernehmen. Mit „Bearbeiten“ öffnest du sie wieder. Hast du danach etwas geändert, übernimm das Spiel noch einmal.'],
    ['📇','Spielerpool','Die eine Spielerliste für die ganze App, bis 100 Personen. Der Spitzname erscheint überall und darf nur einmal vorkommen. Änderst du ihn, zählt die Statistik einen neuen Spieler.'],
    ['ℹ️','Info zum Spieler','Tippe auf das „i“ beim Spieler. Dort stehen Angaben, Notiz (bis 500 Zeichen) und Statistik. Ein blaues „i“ im Spielerpool heißt: Es gibt eine Notiz. Sie steht nicht in der verschickten Aufstellung, aber im Backup und in der Spielerdaten-Datei.'],
    ['🌅','Neuer Spieltag','Leert Anwesenheit und Aufstellungen. Bis dahin bleibt alles gespeichert, auch wenn du die App schließt.'],
    ['📄','Alte Spielerdaten','Mit „Spielerdaten einlesen“ holst du die Datei aus der bisherigen Mannschaftsaufstellung hierher.']])],
   history:['So funktioniert die Historie',()=>
    bild('Eine Karte in der Historie','<div class="karte"><div><span class="nr">1</span> ☐<br><br><span class="nr">2</span> ⭐</div><div><b>Pokalspiel in Musterstadt – Doublette</b><br>01.05.2026, 15:30<br><br><span class="nr">3</span> M1 <b style="color:#166534">13</b> : M2 <b style="color:#991b1b">8</b></div><div><span class="nr">4</span> Details<br><br><span class="nr">5</span> löschen<br><br><span class="nr">6</span> Teilen</div></div>','<span class="nr">1</span> auswählen · <span class="nr">2</span> Favorit · <span class="nr">3</span> Ergebnis: Mannschaft 1 gegen Mannschaft 2, Sieger grün · <span class="nr">4</span> Auswertung öffnen · <span class="nr">5</span> löschen mit Rückfrage · <span class="nr">6</span> Statuskarte für einen Spieler')+
    bild('So findest du ein Spiel',weg([['📚','alle Spiele'],['🔎','Filter setzen'],['✅','nur passende Spiele']],true),'Filter wirken zusammen: Modus, Spielart, Spieler, Ort, Von, Bis, Ergebnis und Favoriten. Wählst du mehrere Spieler, müssen alle im selben Spiel dabei gewesen sein. Gewonnen und Verloren gelten aus Sicht von Mannschaft 1.')+
    bild('Spielerstatistik','<div class="liste"><span class="marke" style="background:#eff6ff;color:#1d4ed8">📊</span><span>Vergleicht alle Spieler. Tippe auf einen Namen für Bilanz, Quoten und Kurve.</span></div><svg viewBox="0 0 300 92" width="100%" role="img" aria-label="Beispiel einer Kurve" style="margin-top:8px"><path d="M10 82H290M10 46H290M10 10H290" stroke="#e2e8f0"/><polyline points="20,58 105,44 190,36 275,20" fill="none" stroke="#2563eb" stroke-width="2"/><polyline points="20,74 105,60 190,66 275,50" fill="none" stroke="#ea580c" stroke-width="2"/></svg><div>Beispiel: <b style="color:#1d4ed8">●</b> Legen <b style="color:#ea580c">■</b> Schießen, links ältere Spiele, rechts neuere</div>','Sie zählt alle gesicherten Spiele, unabhängig von den Filtern. Tippe in die Kurve, um ein einzelnes Spiel zu sehen.')+
    bild('So teilst du ein Ergebnis',weg([['📤','Teilen'],['👤','Spieler wählen'],['🖼️','Bild entsteht'],['💬','ver&shy;schicken']],true),'Auf dem iPhone öffnet sich das Teilen-Fenster. Sonst liegt das Bild bei den Downloads.')+
    punkte([
    ['☑️','Mehrere auf einmal','Haken setzen, dann „Alle Gewählten löschen“. „Statuskarte teilen“ geht mit genau einem Spiel und zeigt alle Spieler.'],
    ['🗑️','Gelöscht ist gelöscht','Gelöschte Spiele kommen nur über ein Backup zurück.']])],
   settings:['So funktionieren die Einstellungen',()=>
    backupBild()+
    bild('Was beim Import passiert',weg([['📄','Datei wählen'],['👀','Inhalt prüfen'],['🤔','Art wählen'],['✅','fertig']],true)+'<div class="liste" style="margin-top:12px"><span class="marke g">Zusammen&shy;führen</span><span>📱 + 📄 Alles hier bleibt, fehlende Spiele, Namen, Mannschaften, Positionen und Trainer-Notizen kommen dazu. Doppelte werden erkannt.</span><span class="marke r">Alles ersetzen</span><span>📄 statt 📱 Es gilt nur noch der Stand der Datei.</span></div>','<b>Zwei Handys abgleichen:</b> Auf beiden ein Backup machen, austauschen und jeweils „Zusammenführen“. Laufende Spiele, geplante Aufstellungen und Farbgrenzen kommen dabei nicht mit, sichere laufende Spiele also vorher.')+
    bild('Farbgrenzen',ampeln(),'Mit den Reglern „Rot bis“ und „Gelb bis“ legst du fest, ab wann ein Wert gelb oder grün wird, getrennt für Legen und Schießen.')+
    punkte([
    ['⏰','Backup-Erinnerung','Unter „Backup und Import“ steht, wann du zuletzt gesichert hast. Sind neue Spiele 14 Tage lang nicht gesichert, meldet sich die App nach dem Start.'],
    ['📥','Alle Spielverläufe sichern','Legt den jetzigen Stand von Spiel 1 bis 4 in die Historie. Die Spiele laufen dabei weiter.'],
    ['📲','App installieren','Danach startest du die App über das Fuchs-Symbol, auch ohne Internet.'],
    ['🔄','Nach Update suchen','Lädt eine neue Version. Deine Daten bleiben erhalten.'],
    ['🧹','Alle Daten löschen','Leert nach einer Rückfrage nur die laufenden Spiele 1 bis 4. Historie, Spielerpool und Aufstellungen bleiben.']])]};
  const punkte=l=>l.map(([i,t,x])=>`<div class="infoPunkt"><i aria-hidden="true">${i}</i><div><b>${t}</b><span>${x}</span></div></div>`).join('');
  function showInfo(kind){
    const [title,inhalt]=INFO[kind];
    dialog(title,inhalt()+punkte([['🔒','Deine Daten','Alles bleibt nur auf diesem Gerät. Löschst du die App oder die Browserdaten, ist es weg. Mach deshalb regelmäßig ein Backup: ⚙️ und dann „Backup exportieren“.']])+`<p class="infoStand">Version ${version} · Stand ${STAND}</p>`,[['Verstanden',close=>close(),true]]);
  }

  /* ---------- Impressum und Datenschutz (Vorlage: Boule Arena) ---------- */
  const LEGAL={Impressum:`<p><strong>Anbieter und verantwortlich für den Inhalt</strong><br>Alexander Olenberg<br>Fritz-Helmut-Allee 2<br>32339 Espelkamp<br>Deutschland</p>
<p><strong>Kontakt</strong><br>E-Mail: <a href="mailto:Alexander_Olenberg@gmx.net">Alexander_Olenberg@gmx.net</a></p>
<p><strong>Privates, nicht kommerzielles Angebot</strong><br>Die Boule-App-Spielanalyse ist ein kostenloses Hobbyprojekt. Mit der App wird kein Geld verdient. Sie enthält keine Werbung und hat keine Sponsoren.</p>`,Datenschutz:`<p><strong>Kurz gesagt:</strong> Alles, was du einträgst, bleibt auf deinem Gerät. Es gibt kein Benutzerkonto, keine Werbung und keine Auswertung deines Verhaltens durch Alexander.</p>
<p><strong>Verantwortlich</strong><br>Alexander Olenberg, Fritz-Helmut-Allee 2, 32339 Espelkamp<br>E-Mail: <a href="mailto:Alexander_Olenberg@gmx.net">Alexander_Olenberg@gmx.net</a></p>
<p><strong>Daten auf deinem Gerät</strong><br>Vor-, Nach- und Spitznamen, Vereinsmannschaft, Positionen, Anwesenheit, Aufstellungen, Spiele, Ergebnisse, Orte, Notizen (auch Trainer-Notizen) und Einstellungen werden nur im Speicher deines Browsers oder der installierten App abgelegt. Das ist nötig, damit die App funktioniert, auch ohne Internet. Die App überträgt diese Daten nicht, auch nicht an Alexander. Du löschst sie, indem du die Websitedaten der App im Browser löschst.</p>
<p><strong>Backup und Teilen</strong><br>Backup-Dateien, Spielerdaten-Dateien, Statuskarten und verschickte Aufstellungen entstehen nur, wenn du sie selbst erstellst. Backups und Spielerdaten-Dateien sind nicht verschlüsselt und enthalten auch die Trainer-Notizen. Verschickst du etwas davon, gelten die Datenschutzregeln des Dienstes, den du dafür nutzt, zum Beispiel WhatsApp.</p>
<p><strong>Namen anderer Personen</strong><br>Trägst du Mitspieler ein, achte bitte darauf, dass sie damit einverstanden sind, besonders bevor du Dateien, Statuskarten oder Aufstellungen weitergibst.</p>
<p><strong>Aufruf der App und Updates</strong><br>Die Programmdateien und Updates liegen bei GitHub Pages, einem Dienst der GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA. Beim Laden wird technisch bedingt deine IP-Adresse an GitHub übertragen und dort aus Sicherheitsgründen gespeichert. Dabei können Daten in die USA gelangen. Alexander hat auf diese Protokolle keinen Zugriff. Grundlage ist das berechtigte Interesse, die App sicher und zuverlässig bereitzustellen (Art. 6 Abs. 1 Buchst. f DSGVO). Mehr dazu: <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">Datenschutzhinweise von GitHub</a>.</p>
<p><strong>Kontakt per E-Mail</strong><br>Schreibst du eine E-Mail, werden deine Angaben nur zur Beantwortung genutzt (Art. 6 Abs. 1 Buchst. f DSGVO) und gelöscht, sobald sie nicht mehr gebraucht werden.</p>
<p><strong>Deine Rechte</strong><br>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit sowie auf Widerspruch gegen eine Verarbeitung aus berechtigtem Interesse. Schreib dazu einfach eine E-Mail. Du kannst dich außerdem bei einer Datenschutzaufsicht beschweren, zum Beispiel bei der Landesbeauftragten für Datenschutz und Informationsfreiheit Nordrhein-Westfalen.</p>
<p class="infoStand">Stand: 29.12.2026</p>`};
  document.addEventListener('click',e=>{const b=e.target.closest?.('[data-legal]');if(b)dialog(b.dataset.legal,LEGAL[b.dataset.legal],[['Schließen',close=>close(),true]])});
  const legalLinks='<button type="button" data-legal="Impressum">Impressum</button> · <button type="button" data-legal="Datenschutz">Datenschutz</button>';
  for(const id of ['setupView','liveView','historyView','lineupView']){const f=document.createElement('footer');f.className='legalLinks';f.innerHTML=legalLinks;document.getElementById(id).append(f)}

  /* ---------- Kopfzeile: auf jeder Seite gleich, die aktuelle Seite ist grün ---------- */
  const SEITEN=[['lineupView','lineup','Aufstellung',()=>window.openLineupView()],['setupView','setup','Setup',()=>window.openSetupView()],
    ['liveView','live','Live-Spiel',from=>from==='setupView'?window.goToLiveFromSetup():window.openLiveView()],['historyView','history','Historie',()=>window.openHistoryView()]];
  const knopf=(cls,text,label,fn)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;if(label)b.setAttribute('aria-label',label);b.onclick=fn;return b};
  for(const [id,kind] of SEITEN){
    const header=document.querySelector('#'+id+' .header'),title=header.querySelector('.headerTitle');
    const fox=new Image();fox.src=ROOT+'fuchs.webp';fox.className='foxSticker';fox.alt='';fox.draggable=false;fox.addEventListener('click',()=>foxTap());
    title.replaceChildren(fox);
    const nav=document.createElement('nav');nav.className='hauptNav';nav.setAttribute('aria-label','Seiten');
    SEITEN.forEach(([ziel,,name,open])=>{const b=knopf('',name,'',()=>{if(ziel!==id)open(id)});if(ziel===id)b.setAttribute('aria-current','page');nav.append(b)});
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
  const HANDOVER=()=>`Boule-App-Spielanalyse, Version ${version}, Stand ${STAND}.\nAdresse: ${ROOT}\nQuellcode und Arbeitsanweisung (CLAUDE.md): GitHub Fuchs009/boule-spielanalyse-app.\nBitte zuerst CLAUDE.md lesen. Erst eine Testdatei (.bau) bauen, veröffentlichen erst nach meinem ausdrücklichen Go. Für die Testdatei lade ich meine private Boule-Arena-Startdatei hoch. Aussehen, Funktionen und gespeicherte Daten beibehalten und nur gewünschte Änderungen umsetzen.`;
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
      ${hilfe('Was du ausprobieren solltest','<ul><li>Spielerpool: Mannschaften ankreuzen, Info ansehen, dann oben filtern</li><li>Für zwei Mannschaften aufstellen und verschicken</li><li>Aufstellung: Anwesende wählen, Teams bilden, verschicken, ins Setup übernehmen</li><li>Spiel im Setup eröffnen, ein paar Kugeln tippen</li><li>Spieler wechseln und Notiz schreiben</li><li>Spiel mit Ergebnis sichern und in der Historie öffnen</li><li>Filter, Statuskarte und Spielerstatistik in der Historie</li><li>Backup exportieren und wieder importieren</li><li>App schließen und neu öffnen: Ist alles noch da?</li></ul>')}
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
      ${hilfe('Wofür ist das?','<ul><li>Hier siehst du, welche Version auf diesem Gerät läuft. Diese Angaben helfen Claude, wenn etwas nicht klappt.</li><li>Nach einer Veröffentlichung holt „Nach Update suchen“ die neue Version. Bei anderen erscheint unten von selbst der Hinweis „Neue Version verfügbar“.</li><li>Bei einem Update bleiben alle Daten erhalten.</li></ul>')}</div>
     <div class="zSlot"><h3>✨ Neu in dieser Version</h3>${punkte(NEU)}</div>
     <div class="zSlot"><h3>🛠️ Weiterentwicklung</h3><p>Kopiert einen Text für einen neuen Chat mit Claude. Darin steht, wo die App liegt und dass zuerst eine Testdatei kommt. PIN und Schlüssel sind nicht enthalten.</p><button class="pwaBtn" data-a="copy" type="button">Text kopieren</button></div>`,[['Schließen',close=>close()]]);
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

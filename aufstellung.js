'use strict';
/* Rubrik „Aufstellung“: Anwesenheit, Mannschaften, Spielerpool und Übernahme ins Setup.
   Die Daten liegen in state.lineup (Datenkern in index.html) und werden mit dem Spielstand gespeichert. */
(function(){
  const {dialog,shareFile}=window.FuchsPWA,MAX_POOL=100,MAX_NOTE=500,CLUB=CLUB_TEAMS,GAMES=['game1','game2','game3','game4'];
  const LETTER={Leger:'L',Milieu:'M',Schießer:'S'},TEAM=['A','B'];
  const SLOTS={1:['Spieler'],2:['Leger','Schießer'],3:['Leger','Milieu','Schießer']};
  const esc=s=>escapeHtml(s??'').replace(/'/g,'&#39;');
  const css=document.createElement('style');
  css.textContent=`
  #lineupView{color:#142033}#lineupView button,#auf_form input,#auf_form textarea{font-family:inherit}#lineupView button{touch-action:manipulation;cursor:pointer}
  .aTabs{display:flex;gap:6px;margin-bottom:8px}.aTabs button{flex:1;min-width:0;min-height:42px;border:1px solid #bfdbfe;border-radius:11px;background:#fff;color:#1d4ed8;padding:8px 4px;font-size:13px;font-weight:800}.aTabs button[aria-selected=true]{background:#2563eb;border-color:#2563eb;color:#fff}
  #lineupView .card{padding:12px}#lineupView h2{font-size:18px;margin:0 0 8px}#lineupView h3{font-size:15px;margin:12px 0 8px}
  .aHint{font-size:13px;color:#334155;line-height:1.45;margin:0 0 11px}.aBar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:10px}.aCount{font-size:13px;color:#263548;font-weight:800}
  .aBtn{border:0;border-radius:11px;padding:10px 14px;min-height:44px;font-size:14px;font-weight:800;background:#e8edf4;color:#334155}.aBtn.p{background:#2563eb;color:#fff}.aBtn.g{background:#15803d;color:#fff}.aBtn.b{background:#dbeafe;color:#1e40af}.aBtn.r{background:#fee2e2;color:#991b1b}.aBtn.k{min-height:38px;padding:7px 10px;font-size:13px}.aBtn.w{width:100%}
  .aZwei{display:grid;grid-template-columns:1fr 1fr;gap:8px}.aZwei .aBtn{padding:9px 6px}
  .aDa{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.aPers{border:1px solid #dbe4ef;border-radius:11px;padding:7px;min-width:0}.aPers b{display:block;font-size:13px;line-height:1.2;overflow-wrap:anywhere}.aPers small{font-size:11px;color:#1d4ed8;font-weight:800}
  .aPers div{display:flex;gap:4px;margin-top:6px}.aPers button{flex:1;border:2px solid transparent;border-radius:8px;min-height:36px;padding:3px 1px;font-size:14px;font-weight:800;background:#dcfce7;color:#166534}.aPers button+button{background:#fee2e2;color:#991b1b}.aPers button[aria-pressed=true]{border-color:currentColor;box-shadow:inset 0 0 0 1px currentColor}
  .aRollen{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:8px 0}.aRollen span{display:flex;align-items:center;justify-content:center;gap:5px;border:1px solid #86efac;border-radius:12px;background:#ecfdf5;color:#166534;padding:7px 3px;font-size:12px;font-weight:700}.aRollen b{font-size:18px}.aRollen .M{background:#fffbeb;border-color:#fcd34d;color:#92400e}.aRollen .S{background:#fef2f2;border-color:#fca5a5;color:#991b1b}
  .aPos{flex:none;display:inline-flex;align-items:center;justify-content:center;width:21px;height:21px;border-radius:50%;font-size:11px;font-style:normal;font-weight:800;background:#e2e8f0;color:#334155}.aPos.L{background:#bbf7d0;color:#166534}.aPos.M{background:#fde68a;color:#854d0e}.aPos.S{background:#fecaca;color:#991b1b}
  .aWahl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.aWahl button{min-width:0;min-height:64px;border:1px solid #bfdbfe;border-radius:11px;background:#eff6ff;color:#1e40af;padding:7px 3px;font-weight:700}.aWahl span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;margin-bottom:6px}.aWahl .an{background:#2563eb;border-color:#2563eb;color:#fff}
  .aSpiele{display:grid;gap:10px;margin-top:12px}.aSpiel{border:1px solid #dbe4ef;border-radius:15px;padding:11px;background:#fff}.aKopf{display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:800;white-space:nowrap}.aKopf select{min-width:0;flex:0 1 150px}.aKopf select,.aZiel select{border:1px solid #cbd5e1;border-radius:9px;background:#fff;color:#0f172a;padding:8px;font-size:14px}
  .aTeam{border:2px dashed #93b4f5;border-radius:12px;padding:9px;margin-top:9px;background:#f8fbff}.aTeam.zwei{border-color:#fdba74;background:#fffaf5}.aTeam.ueber{border-style:solid;background:#dbeafe}.aTeam>b{font-size:13px}.aGegen{text-align:center;color:#475569;font-size:12px;font-weight:800;margin:6px 0 -3px}
  .aPlatz{display:flex;align-items:center;gap:7px;min-height:42px;margin-top:6px;border-radius:10px;background:#fff;border:1px solid #dbe4ef;padding:0 4px 0 8px;font-size:14px}.aPlatz.an{background:#2563eb;color:#fff;border-color:#2563eb}.aPlatz>button:not(.aRaus){flex:1;min-width:0;min-height:42px;border:0;background:none;color:inherit;text-align:left;padding:0;font-size:14px;font-weight:700;overflow-wrap:anywhere}.aPlatz .frei{color:#475569!important;font-weight:400!important}.aPlatz small{font-size:11px;opacity:.85}.aPlatz .aRaus{border:0;background:none;color:inherit;width:38px;min-height:42px;font-size:20px}
  .aFertig{background:#f8fbff;border:1px solid #cbd5e1;border-radius:13px;padding:11px;margin-top:9px}.aFertig .aKopf span{flex:1;font-size:13px;color:#475569;font-weight:400}.aFertig .aZwei>div{background:#fff;border:1px solid #e2e8f0;border-radius:9px;padding:8px;min-width:0;font-size:13px}.aFertig .aZwei{margin-top:9px}.aFertig p{display:flex;gap:7px;align-items:center;margin:5px 0 0;overflow-wrap:anywhere;min-width:0}.aFertig .aSent{font-size:12px;color:#166534;margin-top:8px}
  .aForm{display:grid;grid-template-columns:1fr 1fr;gap:9px}.aForm .weit{grid-column:1/-1}.aForm label{font-size:13px;color:#334155}.aForm input[type=text],.aForm textarea{display:block;width:100%;margin-top:4px;border:1px solid #cbd5e1;border-radius:10px;padding:10px;font-size:16px;color:#0f172a;background:#fff;resize:vertical}
  .aRolle{display:flex;gap:7px;flex-wrap:wrap}.aRolle label{display:flex;align-items:center;gap:6px;background:#eff6ff;border-radius:10px;padding:9px 10px;font-size:14px;font-weight:700;color:#0f172a}.aRolle input{width:18px;height:18px}
  .aFilter{display:grid;grid-template-columns:1.1fr repeat(4,1fr);gap:5px;margin-bottom:8px}.aFilter button{min-width:0;min-height:46px;border:1px solid #cbd5e1;border-radius:11px;background:#fff;color:#334155;padding:4px 1px;font-size:15px;font-weight:800;line-height:1.15}.aFilter small{display:block;font-size:10px;font-weight:700}.aFilter button[aria-pressed=true]{background:#1e3a8a;border-color:#1e3a8a;color:#fff}
  @media(max-width:359px){.aFilter{grid-template-columns:repeat(4,1fr)}.aFilter button:first-child{grid-column:1/-1;min-height:40px}}
  .aMann{padding:0 5px;flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;border-radius:5px;background:#1e3a8a;color:#fff;font-size:11px;font-style:normal;font-weight:800;vertical-align:middle}
  .aSymb{flex:none;width:42px;height:44px;border:1px solid #cbd5e1;border-radius:11px;background:#fff;font-size:18px;line-height:1;padding:0}.aSymb.aMuell{background:#fee2e2;border-color:#fca5a5;margin-left:8px}
  .aI{color:#1d4ed8;font:700 20px Georgia,serif!important}.aI.voll{background:#1d4ed8;border-color:#1d4ed8;color:#fff}
  .aPers{position:relative}.aPers>.aI{position:absolute;top:3px;right:3px;flex:none;width:34px;min-height:34px;height:34px;border-radius:50%;border:1px solid #bfdbfe;background:#fff;color:#1d4ed8;font-size:16px!important;padding:0}.aPers>b{padding-right:32px;min-height:32px}
  .aGruppe{grid-column:1/-1;margin:6px 0 0!important;padding:7px 10px;border-radius:9px;background:#1e3a8a;color:#fff}.aSpiel .aZwei select{width:100%;min-width:0;margin-top:9px;border:1px solid #cbd5e1;border-radius:9px;background:#fff;color:#0f172a;padding:9px 6px;font-size:14px}
  .aAngaben{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;font-size:14px;color:#0f172a;margin-bottom:12px}.aAngaben span:nth-child(odd){color:#475569}.aStat h3:first-child{margin-top:0}
  .aInfo{display:block;width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:10px;font:16px/1.4 inherit;font-family:inherit;color:#0f172a;background:#fff;resize:vertical}
  .aZeile{display:flex;align-items:center;gap:5px;border:1px solid #dbe4ef;border-radius:12px;padding:9px;margin-top:8px}.aZeile>div{flex:1;min-width:0;overflow-wrap:anywhere;font-size:14px}.aZeile small{display:block;color:#334155;font-size:12.5px;line-height:1.4}
  .aZiel{display:block;border:1px solid #dbe4f0;border-radius:12px;padding:10px;margin-bottom:8px;background:#f8fafc;font-size:14px}.aZiel select{display:block;width:100%;margin-top:7px;font-size:16px}
  @media(min-width:650px){.aSpiele{grid-template-columns:1fr 1fr}}
  .testBar~#lineupView .header{top:41px}`;
  document.head.append(css);

  const root=document.createElement('div');root.id='lineupView';root.className='hidden';
  root.innerHTML=`<div class="header"><div class="headerTitle">Aufstellung</div></div>
  <div class="wrap"><div class="aTabs" role="tablist"><button type="button" role="tab" data-tab="da">Heute da</button><button type="button" role="tab" data-tab="teams">Mannschaften</button><button type="button" role="tab" data-tab="pool">Spielerpool</button></div>
  <div class="aFilter" role="group" aria-label="Nach Mannschaft filtern"><button type="button" data-filter="0"><small>Vereins&shy;spieler</small></button>${CLUB.map(n=>`<button type="button" data-filter="${n}">${n}.<small>Mannschaft</small></button>`).join('')}</div>
  <section data-seite="da" class="card"><h2>Wer ist heute da?</h2><p class="aHint">Tippe bei jedem, der da ist, auf den grünen Haken. Nur diese Spieler stehen für die Mannschaften bereit. Die Auswahl bleibt gespeichert, bis du „Neuer Spieltag“ tippst.</p>
   <div class="aBar"><span class="aCount" id="auf_da"></span><button class="aBtn k" data-a="neu" type="button">Neuer Spieltag</button></div><div class="aDa" id="auf_liste"></div><button class="aBtn p w" style="margin-top:12px" data-a="weiter" type="button">Weiter zu den Mannschaften →</button></section>
  <section data-seite="teams" class="card"><h2>Mannschaften zusammenstellen</h2><p class="aHint">Tippe einen Spieler an und dann auf ein Team. Fehlen Leute, tippe oben eine weitere Mannschaft dazu. Zum Tauschen tippst du zwei eingesetzte Spieler nacheinander an.</p>
   <div class="aBar"><span class="aCount" id="auf_offen"></span><button class="aBtn b k" data-a="spiel" type="button">+ Spiel hinzufügen</button></div><div id="auf_wahl"></div><div class="aSpiele" id="auf_spiele"></div>
   <h3>Fertige Spiele</h3><div id="auf_fertig"></div><div class="aZwei" style="margin-top:12px"><button class="aBtn g" data-a="teilen" type="button">Aufstellung verschicken</button><button class="aBtn p" data-a="setup" type="button">Ins Setup übernehmen</button></div><button class="aBtn w" style="margin-top:8px" data-a="leeren" type="button">Teams leeren</button></section>
  <section data-seite="pool"><div class="card"><div class="aBar"><h2 style="margin:0">Spielerpool</h2><span class="aCount" id="auf_anzahl"></span></div><p class="aHint">Das ist die Spielerliste für die ganze App. Der Spitzname erscheint überall, auch im Setup und in der Statistik.</p>
   <form id="auf_form" class="aForm" autocomplete="off"><label>Vorname<input name="first" type="text" maxlength="30" required/></label><label>Nachname (freiwillig)<input name="last" type="text" maxlength="40"/></label><label class="weit">Spitzname (Anzeige in der App)<input name="nickname" type="text" maxlength="30"/></label>
    <div class="weit"><p class="aHint" style="margin-bottom:6px">Mögliche Positionen (mehrere möglich)</p><div class="aRolle">${LINEUP_ROLES.map(r=>`<label><input type="checkbox" name="role" value="${r}"/>${r}</label>`).join('')}</div></div>
    <div class="weit"><p class="aHint" style="margin-bottom:6px">Feste Mannschaft (freiwillig, auch mehrere). Zum Verein gehören alle.</p><div class="aRolle">${CLUB.map(n=>`<label><input type="checkbox" name="team" value="${n}"/>${n}.</label>`).join('')}</div></div>
    <label class="weit">Info / Trainer-Notiz <span id="auf_zeichen">0/500</span><textarea name="note" maxlength="500" rows="2" placeholder="z. B. muss noch Schießen üben"></textarea></label><button class="aBtn p" type="submit">Spieler speichern</button><button class="aBtn" data-a="abbrechen" type="button" hidden>Abbrechen</button></form></div>
   <div class="card"><h2>Gespeicherte Spieler</h2><div id="auf_pool"></div></div>
   <div class="card"><h2>Spielerdaten-Datei</h2><p class="aHint">Nur der Spielerpool, passend zur bisherigen Mannschaftsaufstellung. Im normalen Backup unter ⚙️ ist er schon enthalten.</p><div class="aZwei"><button class="aBtn g" data-a="sichern" type="button">Spielerdaten sichern</button><button class="aBtn" data-a="laden" type="button">Spielerdaten einlesen</button></div><input id="auf_datei" type="file" accept=".json,application/json" hidden/></div></section></div>`;
  document.getElementById('historyView').after(root);
  const $=id=>document.getElementById(id),form=$('auf_form');
  let tab='da',selected=null,editing=null;
  const filter=new Set(); // leer = Vereinsspieler, also alle
  const visible=p=>!filter.size||p.teams.some(n=>filter.has(n));
  const clubBadge=p=>p.teams.length?`<i class="aMann">${p.teams.join('+')}</i>`:'';
  const clubName=n=>n?n+'. Mannschaft':'Verein';

  /* ---------- Hilfen ---------- */
  const L=()=>state.lineup,player=id=>L().players.find(p=>p.id===id),match=id=>L().matches.find(m=>m.id===id);
  const badge=r=>r==='Spieler'?'<i class="aPos">•</i>':`<i class="aPos ${LETTER[r]}">${LETTER[r]}</i>`;
  const roles=p=>p.roles.map(r=>LETTER[r]).join('/')||'–';
  const buzz=ms=>{try{navigator.vibrate?.(ms)}catch(e){}};
  const slotOf=id=>{for(const m of L().matches)for(let t=0;t<2;t++){const i=m.teams[t].indexOf(id);if(i>=0)return {m,t,i}}return null};
  // Jede Mannschaft zählt ihre Spiele selbst: 1. Mannschaft Spiel 1, 2 …, 2. Mannschaft Spiel 1 …
  const number=m=>L().matches.filter(x=>x.club===m.club).indexOf(m)+1;
  const title=m=>(m.club?clubName(m.club)+', ':'')+'Spiel '+number(m);
  const grouped=(list,html)=>[...CLUB,0].map(n=>{const own=list.filter(m=>m.club===n);return own.length?`<h3 class="aGruppe">${clubName(n)}</h3>`+own.map(html).join(''):''}).join('');
  const touched=m=>{m.changed=true};
  function save(){state.playerLibrary=L().players.map(playerNick);const ok=savePersistentData();draw();return ok}
  function takeOut(id){const s=slotOf(id);if(s){s.m.teams[s.t][s.i]=null;touched(s.m)}}

  /* ---------- Positionen ---------- */
  const fits=(id,size,i)=>size===1||player(id).roles.includes(SLOTS[size][i]);
  // Beste Verteilung: möglichst viele auf einer eigenen Position, sonst so wenig wie möglich verschieben.
  function arrange(team){
    const size=team.length,ids=team.filter(id=>id!==null);let best=null,score=-1;
    const walk=(n,slots)=>{
      if(n===ids.length){
        const s=slots.reduce((sum,id,i)=>sum+(id===null?0:(fits(id,size,i)?10:0)+(team[i]===id?1:0)),0);
        if(s>score){score=s;best=slots.slice()}
        return;
      }
      for(let i=0;i<size;i++)if(slots[i]===null){slots[i]=ids[n];walk(n+1,slots);slots[i]=null}
    };
    walk(0,Array(size).fill(null));return best;
  }
  function assign(id,m,t){
    const team=m.teams[t],size=team.length,p=player(id);
    if(!p||m.completed||!L().present.includes(id))return;
    if(team.includes(id)){selected=null;draw();return}
    if(!team.includes(null)){showToast('Dieses Team ist schon voll. Zum Tauschen einen eingesetzten Spieler antippen.');return}
    takeOut(id);
    const free=team.map((x,i)=>x===null?i:-1).filter(i=>i>=0);
    team[free.find(i=>fits(id,size,i))??free[0]]=id;
    // Von Hand getauschte Teams nicht wieder umsortieren.
    if(!m.manual[t])m.teams[t]=arrange(team);
    touched(m);selected=null;buzz(55);save();
  }
  function swap(a,b){
    const x=slotOf(a),y=slotOf(b);if(!x||!y||x.m.completed||y.m.completed)return;
    x.m.teams[x.t][x.i]=b;y.m.teams[y.t][y.i]=a;
    [x,y].forEach(s=>{s.m.manual[s.t]=true;touched(s.m)});selected=null;buzz(45);save();
  }
  function tapSlot(m,t,i){
    const there=m.teams[t][i];
    if(there!==null){
      if(selected!==null&&selected!==there&&slotOf(selected))return swap(selected,there);
      selected=selected===there?null:there;buzz(35);draw();return;
    }
    if(selected===null){showToast('Tippe zuerst oben einen Spieler an.');return}
    const from=slotOf(selected);
    if(from&&from.m===m&&from.t===t){ // im selben Team auf einen bestimmten Platz
      m.teams[t][from.i]=null;m.teams[t][i]=selected;m.manual[t]=true;touched(m);selected=null;buzz(45);save();return;
    }
    assign(selected,m,t);
  }

  /* ---------- Anzeige ---------- */
  function draw(){
    const {players,present,matches}=L(),byId=new Map(players.map(p=>[p.id,p]));
    if(selected!==null&&(!present.includes(selected)||slotOf(selected)?.m.completed))selected=null;
    if(editing!==null&&!byId.has(editing))resetForm();
    root.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
    root.querySelectorAll('[data-seite]').forEach(s=>s.classList.toggle('hidden',s.dataset.seite!==tab));
    root.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.filter?filter.has(+b.dataset.filter):!filter.size));
    const seen=players.filter(visible),nobody='In dieser Auswahl ist noch niemand. Die Mannschaft stellst du im Spielerpool ein.';
    if(tab==='da'){
      $('auf_da').textContent=seen.filter(p=>present.includes(p.id)).length+' von '+seen.length+' anwesend';
      $('auf_liste').innerHTML=seen.map(p=>{const da=present.includes(p.id),n=esc(playerNick(p));return `<div class="aPers"><b>${n}</b><button type="button" class="aI" data-info="${p.id}" aria-label="Info zu ${n}">i</button>${clubBadge(p)} <small>${roles(p)}</small><div><button type="button" data-da="${p.id}" aria-pressed="${da}" aria-label="${n} ist da">✓</button><button type="button" data-weg="${p.id}" aria-pressed="${!da}" aria-label="${n} ist nicht da">✕</button></div></div>`}).join('')||'<p class="aHint" style="grid-column:1/-1">'+(players.length?nobody:'Noch keine Spieler. Lege sie zuerst im Spielerpool an.')+'</p>';
    }
    if(tab==='teams'){
      const used=new Set(matches.flatMap(m=>m.teams.flat())),all=players.filter(p=>present.includes(p.id)&&!used.has(p.id)),open=all.filter(visible);
      $('auf_offen').textContent=open.length+' noch nicht eingesetzt';
      $('auf_wahl').innerHTML=`<div class="aRollen">${LINEUP_ROLES.map(r=>`<span class="${LETTER[r]}"><b>${open.filter(p=>p.roles.includes(r)).length}</b>${r}</span>`).join('')}</div>`+
        (open.length?`<div class="aWahl">${open.map(p=>`<button type="button" draggable="true" data-wahl="${p.id}" aria-pressed="${selected===p.id}" class="${selected===p.id?'an':''}"><span>${esc(playerNick(p))}</span>${clubBadge(p)} ${p.roles.map(badge).join(' ')}</button>`).join('')}</div>`
          :`<p class="aHint">${all.length?'Aus dieser Auswahl ist niemand mehr frei. Tippe oben eine weitere Mannschaft oder „Vereinsspieler“ an.':present.length?'Alle Anwesenden sind eingesetzt.':'Noch niemand als anwesend markiert. Das geht unter „Heute da“.'}</p>`);
      $('auf_spiele').innerHTML=grouped(matches.filter(m=>!m.completed),m=>`<div class="aSpiel"><div class="aKopf">Spiel ${number(m)}<button class="aBtn r k" data-entf="${m.id}" type="button">Entfernen</button></div><div class="aZwei"><select data-klub="${m.id}" aria-label="Mannschaft für ${title(m)}">${[...CLUB,0].map(n=>`<option value="${n}"${n===m.club?' selected':''}>${clubName(n)}</option>`).join('')}</select><select data-art="${m.id}" aria-label="Modus für ${title(m)}">${Object.keys(LINEUP_SIZES).map(t=>`<option${t===m.type?' selected':''}>${t}</option>`).join('')}</select></div>${m.teams.map((team,t)=>`${t?'<div class="aGegen">GEGEN</div>':''}<div class="aTeam${t?' zwei':''}" data-team="${m.id}:${t}"><b>Team ${TEAM[t]} · ${team.filter(x=>x!==null).length}/${team.length}</b>${team.map((id,i)=>{
          const r=SLOTS[team.length][i],p=byId.get(id);
          return `<div class="aPlatz${id!==null&&selected===id?' an':''}">${badge(r)}<button type="button" data-platz="${m.id}:${t}:${i}"${p?' draggable="true"':' class="frei"'}>${p?esc(playerNick(p))+` ${clubBadge(p)} <small>${roles(p)}</small>`:r+' frei'}</button>${p?`<button type="button" class="aRaus" data-raus="${id}" aria-label="${esc(playerNick(p))} herausnehmen">×</button>`:''}</div>`}).join('')}</div>`).join('')}<button class="aBtn g w" style="margin-top:10px" data-fertig="${m.id}" type="button">✓ Spiel fertig</button></div>`);
      $('auf_fertig').innerHTML=grouped(matches.filter(m=>m.completed),m=>`<div class="aFertig"><div class="aKopf">Spiel ${number(m)}<span>${m.type}</span><button class="aBtn b k" data-auf="${m.id}" type="button">Bearbeiten</button></div><div class="aZwei">${m.teams.map((team,t)=>`<div><b>Team ${TEAM[t]}</b>${team.map((id,i)=>`<p>${badge(SLOTS[team.length][i])}<span>${id===null?'–':esc(playerNick(byId.get(id)))}</span></p>`).join('')}</div>`).join('')}</div>${m.sent?`<div class="aSent">${m.changed?'Seit der Übernahme in Setup-Spiel '+m.sent.slice(4)+' geändert.':'✓ Übernommen als Setup-Spiel '+m.sent.slice(4)}</div>`:''}</div>`)||'<p class="aHint">Noch kein Spiel fertig. Tippe bei einer Aufstellung auf „Spiel fertig“.</p>';
    }
    if(tab==='pool'){
      $('auf_anzahl').textContent=players.length+' / '+MAX_POOL;
      $('auf_pool').innerHTML=seen.map(p=>{const full=(p.first+' '+p.last).trim(),n=playerNick(p);return `<div class="aZeile"><div><b>${esc(n)}</b> ${clubBadge(p)}<small>${full!==n?esc(full)+' · ':''}${p.roles.join(', ')||'Position offen'}</small></div><button class="aSymb aI${p.note?' voll':''}" data-info="${p.id}" type="button" aria-label="Info zu ${esc(n)}">i</button><button class="aSymb" data-bearb="${p.id}" type="button" aria-label="${esc(n)} bearbeiten">✏️</button><button class="aSymb aMuell" data-loesch="${p.id}" type="button" aria-label="${esc(n)} löschen">🗑️</button></div>`}).join('')||`<p class="aHint">${players.length?'In dieser Auswahl ist noch niemand. Tippe auf „Vereinsspieler“, dann bei einem Spieler auf den Stift und kreuze die Mannschaft an.':'Der Spielerpool ist noch leer.'}</p>`;
    }
  }

  /* ---------- Bedienung ---------- */
  const show=t=>{tab=t;selected=null;draw();window.scrollTo(0,0)};
  // Eingesetzte Spieler nur nach Rückfrage aus einem fertigen Spiel nehmen.
  const release=(id,why)=>{const s=slotOf(id);return !s?.m.completed||confirm(`${playerNick(player(id))} steht in der fertigen Aufstellung von ${title(s.m)}. ${why}`)};
  function reset(attendance){
    if(L().matches.length||(attendance&&L().present.length)){
      if(!confirm(attendance?'Neuen Spieltag beginnen? Anwesenheit und alle Aufstellungen werden geleert. Spielerpool, Setup und Historie bleiben.':'Alle Aufstellungen wirklich löschen? Auch fertige Spiele werden entfernt. Setup und Historie bleiben.'))return;
      L().matches=[];if(attendance)L().present=[];selected=null;save();
    }
  }
  const actions={
    neu:()=>reset(true),leeren:()=>reset(false),weiter:()=>show('teams'),teilen:shareLineup,setup:openTransfer,abbrechen:()=>resetForm(),
    // Neue Spiele gelten für die gerade gewählte Mannschaft, sonst für die zuletzt benutzte.
    spiel:()=>{L().matches.push({id:nextPoolId(L().matches),club:filter.size===1?[...filter][0]:L().matches.at(-1)?.club||0,type:'Doublette',completed:false,manual:[false,false],sent:'',changed:false,teams:[[null,null],[null,null]]});save()},
    sichern:exportPool,laden:()=>$('auf_datei').click()
  };
  const by={
    filter:v=>{
      if(!+v)filter.clear();else if(!filter.delete(+v))filter.add(+v);
      if(selected!==null&&!slotOf(selected))selected=null;
      draw();
    },
    info:v=>openInfo(player(+v)),
    tab:v=>show(v),a:v=>actions[v](),
    da:v=>{if(!L().present.includes(+v)){L().present.push(+v);save()}},
    weg:v=>{if(L().present.includes(+v)&&release(+v,'Trotzdem auf „nicht da“ setzen?')){takeOut(+v);L().present=L().present.filter(x=>x!==+v);save()}},
    wahl:v=>{selected=selected===+v?null:+v;buzz(35);draw()},
    raus:v=>{const s=slotOf(+v);takeOut(+v);if(s&&s.m.teams[s.t].every(x=>x===null))s.m.manual[s.t]=false;save()},
    entf:v=>{const m=match(+v);if(m.teams.flat().some(x=>x!==null)&&!confirm(`${title(m)} mit seiner Aufstellung entfernen?`))return;L().matches=L().matches.filter(x=>x!==m);save()},
    fertig:v=>{const m=match(+v);if(m.teams.flat().every(x=>x===null)){showToast('Bitte zuerst Spieler einsetzen.');return}if(m.teams.flat().includes(null)&&!confirm('Nicht alle Plätze sind besetzt. Spiel trotzdem als fertig markieren?'))return;m.completed=true;selected=null;save()},
    auf:v=>{match(+v).completed=false;save()},
    platz:v=>{const [m,t,i]=v.split(':').map(Number);tapSlot(match(m),t,i)},
    team:v=>{const [m,t]=v.split(':').map(Number);if(selected!==null)assign(selected,match(m),t)},
    bearb:v=>editPlayer(player(+v)),
    loesch:v=>{const p=player(+v);if(confirm(playerNick(p)+' wirklich aus dem Spielerpool löschen? Laufende und gesicherte Spiele bleiben unverändert.')){takeOut(p.id);L().present=L().present.filter(x=>x!==p.id);L().players=L().players.filter(x=>x!==p);save();syncSetupUI()}}
  };
  root.addEventListener('click',e=>{
    const el=e.target.closest(Object.keys(by).map(k=>`[data-${k}]`).join());if(!el||!root.contains(el))return;
    const k=Object.keys(by).find(x=>x in el.dataset);by[k](el.dataset[k]);
  });
  root.addEventListener('change',e=>{
    if(e.target.dataset.klub){match(+e.target.dataset.klub).club=+e.target.value;save();return}
    if(!e.target.dataset.art)return;const m=match(+e.target.dataset.art);
    if(m.teams.flat().some(x=>x!==null)&&!confirm('Beim Wechsel des Modus werden die Teams dieses Spiels geleert. Weiter?')){draw();return}
    m.type=e.target.value;m.teams=LINEUP_SIZES[m.type].map(n=>Array(n).fill(null));m.manual=[false,false];touched(m);save();
  });
  // Ziehen mit der Maus, auf dem Handy reicht Antippen.
  let dragged=null;
  const over=on=>root.querySelectorAll('.ueber').forEach(x=>x!==on&&x.classList.remove('ueber'));
  root.addEventListener('dragstart',e=>{const el=e.target.closest?.('[data-wahl],[data-platz]');if(!el)return;if(el.dataset.wahl)dragged=+el.dataset.wahl;else{const [m,t,i]=el.dataset.platz.split(':').map(Number);dragged=match(m).teams[t][i]}e.dataTransfer.setData('text/plain','')});
  root.addEventListener('dragover',e=>{const t=e.target.closest?.('[data-team]');over(t);if(t&&dragged!==null){e.preventDefault();t.classList.add('ueber')}});
  root.addEventListener('dragend',()=>{dragged=null;over(null)});
  root.addEventListener('drop',e=>{
    const t=e.target.closest?.('[data-team]');if(!t||dragged===null)return;e.preventDefault();
    selected=dragged;dragged=null;
    const s=e.target.closest('.aPlatz')?.querySelector('[data-platz]');
    if(s)by.platz(s.dataset.platz);else by.team(t.dataset.team);
    selected=null;draw();
  });

  /* ---------- Spielerpool ---------- */
  const count=()=>{$('auf_zeichen').textContent=form.elements.note.value.length+'/'+MAX_NOTE};
  form.elements.note.addEventListener('input',count);
  function resetForm(){editing=null;form.reset();count();form.querySelector('[type=submit]').textContent='Spieler speichern';form.querySelector('[data-a]').hidden=true}
  function editPlayer(p){
    editing=p.id;const f=form.elements;['first','last','nickname','note'].forEach(k=>f[k].value=p[k]);f.team.forEach(c=>c.checked=p.teams.includes(+c.value));f.role.forEach(c=>c.checked=p.roles.includes(c.value));count();
    form.querySelector('[type=submit]').textContent='Änderungen speichern';form.querySelector('[data-a]').hidden=false;window.scrollTo({top:0,behavior:'smooth'});
  }
  const hasName=(b,n)=>[...(b.players||[]),...(b.bench||[])].some(p=>nameKey(p.name)===nameKey(n));
  form.onsubmit=e=>{
    e.preventDefault();
    const f=form.elements,old=editing===null?null:player(editing);
    const p=sanitizePoolPlayer({id:old?old.id:nextPoolId(L().players),first:f.first.value,last:f.last.value,nickname:f.nickname.value,note:f.note.value,teams:[...f.team].filter(c=>c.checked).map(c=>+c.value),roles:[...f.role].filter(c=>c.checked).map(c=>c.value)});
    if(!p||!p.first){showToast('Bitte einen Vornamen eingeben.');return}
    if(!p.roles.length){showToast('Bitte mindestens eine Position auswählen.');return}
    if(!old&&L().players.length>=MAX_POOL){showToast('Der Spielerpool ist auf '+MAX_POOL+' Personen begrenzt.');return}
    const name=playerNick(p),others=L().players.filter(x=>x!==old);
    if(p.last&&others.some(x=>nameKey(x.first+' '+x.last)===nameKey(p.first+' '+p.last))){alert('Dieser Spieler ist schon eingetragen.');return}
    if(others.some(x=>nameKey(playerNick(x))===nameKey(name))){alert('Den Anzeigenamen „'+name+'“ gibt es schon. Bitte gib einen anderen Spitznamen ein, sonst vermischt die Statistik beide Spieler.');return}
    if(old&&playerNick(old)!==name){
      const before=playerNick(old),boards=Object.values(state.boards);
      if((state.savedHistories.some(h=>hasName(h.board,before))||boards.some(b=>boardHasData(b)&&hasName(b,before)))&&!confirm(`Bisherige Spiele stehen unter „${before}“. Mit dem neuen Namen „${name}“ zählt die Statistik einen neuen Spieler. Trotzdem ändern?`))return;
      // Nur vorbereitete, noch nicht begonnene Spiele übernehmen den neuen Namen.
      boards.filter(b=>!boardHasData(b)).forEach(b=>b.players.forEach(x=>{if(x.name===before)x.name=name}));
    }
    if(old)Object.assign(old,p);else L().players.push(p);
    if(!visible(p))filter.clear(); // sonst wäre der eben gespeicherte Spieler nicht zu sehen
    resetForm();if(save())showToast(name+' ist gespeichert.');syncSetupUI();
  };
  // Nach dem Dialog den Spieler neu suchen: Der Stand kann inzwischen aus einem anderen Fenster kommen.
  function openInfo(p){
    const id=p.id,o=dialog(playerNick(p),`<div class="aAngaben"><span>Name</span><span>${esc((p.first+' '+p.last).trim())}</span><span>Mannschaft</span><span>${p.teams.length?p.teams.map(n=>n+'.').join(' und '):'Verein, keine feste'}</span><span>Positionen</span><span>${p.roles.join(', ')||'offen'}</span></div><h3 style="font-size:15px;margin:0 0 6px">Notiz</h3><textarea class="aInfo" rows="4" placeholder="Zum Beispiel Stärken, Trainingsziele oder Absprachen" maxlength="${MAX_NOTE}" aria-label="Info"></textarea><p class="aHint" style="text-align:right;margin:4px 0 0"></p><h3 style="font-size:15px;margin:8px 0 6px">Statistik</h3><div class="aStat"></div>`,[['Notiz speichern',close=>{
      const q=player(id);if(q){q.note=text.value.trim();if(editing===id){form.elements.note.value=q.note;count()}if(save())showToast('Info gespeichert.')}
      close();
    },true],['Schließen',close=>{if(text.value.trim()===p.note||confirm('Die geänderte Notiz verwerfen?'))close()}]]);
    const text=o.querySelector('textarea'),left=o.querySelector('.aHint'),show=()=>{left.textContent=text.value.length+'/'+MAX_NOTE};
    text.value=p.note;text.oninput=show;show();
    window.FuchsExtras.renderStats(playerNick(p),o.querySelector('.aStat'));
  }
  const noteCount=()=>L().players.filter(p=>p.note).length;
  // Trainer-Notizen gehen mit der Datei mit: vorher darauf hinweisen.
  function warnNotes(go){
    const n=noteCount();if(!n)return go();
    dialog('Trainer-Notizen in der Datei',`<p>Die Datei enthält auch <b>${n===1?'eine Trainer-Notiz':n+' Trainer-Notizen'}</b> aus dem Spielerpool. Wer die Datei bekommt, kann sie lesen.</p>`,[['Verstanden, Datei erstellen',close=>{close();go()},true],['Abbrechen',close=>close()]]);
  }
  const plainExport=window.exportAppBackup;
  window.exportAppBackup=()=>warnNotes(()=>plainExport());
  function exportPool(){
    if(!L().players.length){showToast('Der Spielerpool ist noch leer.');return}
    warnNotes(()=>{
      const name='FUCHS_Boule_Spieldaten_'+localHistoryDate(new Date())+'.json';
      const file=new File([JSON.stringify({app:'FUCHS_Boule-Spielerpool',version:1,exportedAt:new Date().toISOString(),players:L().players},null,2)],name,{type:'application/json'});
      if(shareFile(file))return;
      const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
      showToast('Datei erstellt: '+name);
    });
  }
  $('auf_datei').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    try{
      let data;try{data=JSON.parse(await file.text())}catch(err){throw Error('Die Datei ist nicht lesbar.')}
      if(data?.savedHistories)throw Error('Das ist ein vollständiges Backup. Bitte lies es unter ⚙️ mit „Backup importieren“ ein.');
      const list=Array.isArray(data)?data:data?.players;
      if(!Array.isArray(list))throw Error('In der Datei ist keine Spielerliste.');
      const people=list.filter(p=>p&&typeof p==='object').map(sanitizePoolPlayer).filter(Boolean);
      if(!people.length)throw Error('In der Datei sind keine Spieler.');
      const apply=replace=>{
        const r=mergePool(replace?[]:L().players,people);
        if(r.result.length>MAX_POOL&&r.added){alert('Das wären mehr als '+MAX_POOL+' Spieler. Es wurde nichts geändert.');return}
        const before=JSON.stringify(L());
        setLineup(replace?{players:r.result,present:[],matches:[]}:{...L(),players:r.result},[]);
        resetForm();
        if(!save()){setLineup(sanitizeLineup(JSON.parse(before)),[]);draw();return}
        syncSetupUI();
        showToast((replace?r.result.length+' Spieler übernommen.':r.added+(r.added===1?' neuer Spieler':' neue Spieler')+', die übrigen wurden ergänzt.')+(r.renamed?' Bei doppelten Spitznamen steht jetzt der volle Name.':''));
      };
      dialog('Spielerdaten einlesen',`<p>In der Datei: <b>${people.length} Spieler</b><br>Auf diesem Gerät: <b>${L().players.length} Spieler</b></p><p><b>Ergänzen</b> behält alle Spieler hier, fügt fehlende hinzu und füllt leere Angaben auf.</p><p><b>Alle ersetzen</b> übernimmt nur die Spieler der Datei und leert die Aufstellungen. Gesicherte Spiele bleiben.</p>`,
        [['Ergänzen',close=>{close();apply(false)},true],['Alle ersetzen',close=>{close();apply(true)}],['Abbrechen',close=>close()]]);
    }catch(err){alert(err.message)}finally{e.target.value=''}
  };

  /* ---------- Verschicken ---------- */
  function shareLineup(){
    const done=L().matches.filter(m=>m.completed),clubs=[...CLUB,0].filter(n=>done.some(m=>m.club===n));
    if(!done.length){showToast('Noch keine fertige Aufstellung. Tippe zuerst auf „Spiel fertig“.');return}
    if(clubs.length===1)return send(done);
    dialog('Welche Aufstellung verschicken?','<p>Du hast fertige Spiele für mehrere Mannschaften.</p>',[
      ...clubs.map(n=>[clubName(n),close=>{close();send(done.filter(m=>m.club===n))}]),['Alle zusammen',close=>{close();send(clubs.flatMap(n=>done.filter(m=>m.club===n)))},true],['Abbrechen',close=>close()]]);
  }
  function send(list){
    const lines=[];let club=null;
    list.forEach(m=>{
      if(m.club!==club){ // Überschrift je Mannschaft
        if(lines.length)lines.push('');
        club=m.club;lines.push(club?`*SPIELAUFSTELLUNG ${club}. MANNSCHAFT*`:'*SPIELAUFSTELLUNG*');
      }else lines.push('────────────────────');
      lines.push(`*SPIEL ${number(m)} – ${m.type.toUpperCase()}*`);
      m.teams.forEach((team,t)=>{
        lines.push(`*TEAM ${TEAM[t]}*`,'```');
        team.forEach((id,i)=>lines.push((SLOTS[team.length][i]+':').padEnd(11)+(id===null?'–':playerNick(player(id)))));
        lines.push('```');
      });
    });
    const text=lines.join('\n');
    if(navigator.share)navigator.share({title:'Spielaufstellung',text}).catch(()=>{});
    else window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener');
  }

  /* ---------- Übernahme ins Setup ---------- */
  const prepared=b=>(b.players||[]).some(p=>p.name);
  function openTransfer(){
    const done=L().matches.filter(m=>m.completed);
    if(!done.length){showToast('Noch keine fertige Aufstellung. Tippe zuerst auf „Spiel fertig“.');return}
    const boards=state.boards,taken=new Set(),pick=new Map();
    // Vorschlag: gleiche Spielnummer, sonst das nächste leere Spiel. Vorbereitetes wird nie von selbst ersetzt.
    done.filter(m=>m.sent).forEach(m=>{const ok=m.changed&&!boardHasData(boards[m.sent])&&!taken.has(m.sent);pick.set(m,ok?m.sent:'');if(ok)taken.add(m.sent)});
    done.filter(m=>!m.sent).forEach(m=>{
      const free=k=>boards[k]&&!boardHasData(boards[k])&&!prepared(boards[k])&&!taken.has(k);
      const k=['game'+number(m),...GAMES].find(free)||'';pick.set(m,k);if(k)taken.add(k);
    });
    const label=k=>'Spiel '+k.slice(4)+(boardHasData(boards[k])?' – läuft, gesperrt':prepared(boards[k])?' – vorbereitet, wird ersetzt':' – frei');
    const names=t=>t.filter(x=>x!==null).map(x=>esc(playerNick(player(x)))).join(', ')||'–';
    const o=dialog('Ins Setup übernehmen',`<p>Wohin sollen die Aufstellungen? Laufende Spiele werden nie überschrieben.</p>${done.map(m=>`<label class="aZiel"><b>${title(m)} · ${m.type}</b><br>${names(m.teams[0])} <b>gegen</b> ${names(m.teams[1])}<select data-m="${m.id}"><option value="">Nicht übernehmen</option>${GAMES.map(k=>`<option value="${k}"${boardHasData(boards[k])?' disabled':''}${pick.get(m)===k?' selected':''}>${label(k)}</option>`).join('')}</select></label>`).join('')}<p role="status" style="color:#991b1b;font-weight:700"></p>`,[['Übernehmen',close=>{
      const jobs=[...o.querySelectorAll('select')].filter(s=>s.value).map(s=>[match(+s.dataset.m),s.value]),status=o.querySelector('[role=status]');
      if(!jobs.length){status.textContent='Bitte mindestens ein Spiel auswählen.';return}
      if(new Set(jobs.map(j=>j[1])).size!==jobs.length){status.textContent='Zwei Aufstellungen haben dasselbe Ziel. Bitte ändern.';return}
      if(jobs.some(([m,k])=>!m||boardHasData(state.boards[k]))){close();showToast('Der Stand hat sich geändert. Bitte noch einmal versuchen.');return}
      jobs.forEach(([m,k])=>{
        const old=state.boards[k],b=makeBoard(m.type==='Mischmasch'?4:m.teams[0].length);
        b.gameType=old.gameType;b.location=old.location;b.info=old.info;
        m.teams.flat().forEach((id,i)=>{b.players[i].name=id===null?'':playerNick(player(id))});
        state.boards[k]=b;m.sent=k;m.changed=false;
      });
      close();setCurrentGameOnAllSelectors(jobs[0][1]);syncModeUI();render();window.openSetupView();window.scrollTo(0,0);
      showToast((jobs.length===1?'Übernommen':jobs.length+' Spiele übernommen')+'. Jetzt noch Ort und Spielart eintragen.');
    },true],['Abbrechen',close=>close()]]);
  }

  window.openLineupView=function(t){
    if(typeof t==='string')tab=t;
    ['setupView','liveView','historyView'].forEach(id=>document.getElementById(id).classList.add('hidden'));
    root.classList.remove('hidden');selected=null;draw();window.scrollTo(0,0);savePersistentData();
  };
  window.FuchsLineup={refresh:()=>{if(!root.classList.contains('hidden'))draw()}};
})();

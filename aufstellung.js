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
  .aDa{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.aPers{border:1px solid #dbe4ef;border-radius:11px;padding:5px;min-width:0;display:flex;flex-direction:column;justify-content:space-between}.aPers b{padding:1px 3px 0;font-size:14px;line-height:1.2;overflow-wrap:anywhere}
  .aPers div{display:flex;gap:4px;margin-top:4px}.aPers button{flex:1;border:2px solid transparent;border-radius:8px;min-height:36px;padding:3px 1px;font-size:14px;font-weight:800;background:#dcfce7;color:#166534}.aPers button+button{background:#fee2e2;color:#991b1b}.aPers button[aria-pressed=true]{border-color:currentColor;box-shadow:inset 0 0 0 1px currentColor}
  .aRollen{display:flex;gap:5px;flex:1;min-width:0}.aRollen span{display:inline-flex;align-items:center;gap:4px;border-radius:8px;background:#ecfdf5;color:#166534;padding:4px 7px;font-size:15px;white-space:nowrap;font-weight:700}.aRollen .M{background:#fffbeb;color:#92400e}.aRollen .S{background:#fef2f2;color:#991b1b}.aRollen .alle{background:#e8edf4;color:#1e293b}
  .aPos{flex:none;display:inline-flex;align-items:center;justify-content:center;width:21px;height:21px;border-radius:50%;font-size:11px;font-style:normal;font-weight:800;background:#e2e8f0;color:#334155}.aPos.L{background:#bbf7d0;color:#166534}.aPos.M{background:#fde68a;color:#854d0e}.aPos.S{background:#fecaca;color:#991b1b}
  .aFrei{position:sticky;top:0;z-index:6;margin:0 -12px;padding:6px 12px 8px;background:#fff;border-bottom:1px solid #dbe4ef}.aFreiKopf{display:flex;align-items:center;gap:6px}.aFrei.viele{position:static}#lineupView .viele .aWahl button{touch-action:manipulation}
  .aWahl{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-top:6px}#lineupView .aWahl button{min-width:0;height:37px;border:1px solid #93b4f5;border-radius:9px;background:#eff6ff;color:#1e3a8a;padding:1px 3px;font-weight:700;line-height:1.15;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.aWahl span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}.aWahl small{display:block;white-space:nowrap;font-size:12.5px;font-weight:600;color:#475569}#lineupView .aWahl .an{background:#2563eb;border-color:#2563eb;color:#fff}.aWahl .an small{color:#fff}
  .aOben{display:flex;align-items:center;gap:5px;margin-bottom:8px}#lineupView .aOben h2{flex:1;margin:0;font-size:17px;white-space:nowrap}.aOben .aBtn{flex:none;min-height:38px;padding:5px 8px;border-radius:9px;font-size:12px;white-space:nowrap}
  @media(max-width:389px){#lineupView .aOben h2{font-size:15px}.aOben .aBtn{padding:5px 6px}}@media(max-width:359px){#lineupView .aOben h2{font-size:13.5px}.aOben .aBtn{font-size:11px}}
  .aBtn.aAlle{background:#dcfce7;color:#166534}#lineupView .aPers div button:first-child[aria-pressed=true]{background:#4ade80;color:#14532d}
  .aRunden{display:flex;gap:5px;overflow-x:auto;margin-bottom:8px}.aRunden button{flex:none;min-height:40px;border:1px solid #cbd5e1;border-radius:10px;background:#fff;color:#334155;padding:3px 11px;font-size:13px;font-weight:800;line-height:1.1}.aRunden small{display:block;font-size:10px;font-weight:600}.aRunden [aria-pressed=true]{background:#1e3a8a;border-color:#1e3a8a;color:#fff}.aRunden{position:relative}.aRunden [data-a=rundeweg]{position:sticky;right:0;margin-left:auto;box-shadow:-6px 0 6px #fff}.aRunden .neu{border-style:dashed;color:#1d4ed8}
  .aSpiele{display:grid;gap:8px;margin-top:10px}.aSpiel{border:1px solid #cbd5e1;border-radius:13px;padding:8px;background:#fff}.aKopf{display:flex;align-items:center;gap:8px;font-size:17.5px;font-weight:800}.aKopf>span:first-child{flex:1;min-width:0}.aKopf small{font-size:15.5px;font-weight:600;color:#475569}
  .aDuell{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:4px;margin-top:6px;text-align:left}.aDuell>em{align-self:center;font-style:normal;font-size:10.5px;font-weight:700;color:#475569}
  .aTeam{border:2px dashed #93b4f5;border-radius:11px;padding:5px;background:#f8fbff}.aTeam.zwei{border-color:#fdba74;background:#fffaf5}.aTeam.ueber{border-style:solid;background:#dbeafe}.aTeam>b{display:block;padding:0 2px;font-size:12px}
  .aPlatz{display:flex;align-items:center;gap:5px;min-height:38px;margin-top:4px;border-radius:9px;background:#fff;border:1px solid #dbe4ef;padding:0 0 0 5px;color:#142033}.aPlatz.an{background:#2563eb;color:#fff;border-color:#2563eb}.aPlatz.ziel{border-color:#1d4ed8;box-shadow:0 0 0 2px #1d4ed8}
  .aName{flex:1;min-width:0;min-height:38px;border:0;background:none;color:inherit;text-align:left;padding:2px 0;font-size:13px;font-weight:700;line-height:1.15;overflow-wrap:anywhere;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}span.aName{min-height:0}.aName.frei{color:#64748b;font-weight:400}.aPlatz .aRaus{flex:none;border:0;background:none;color:inherit;width:30px;min-height:38px;padding:0;font-size:19px}
  .aGeist{position:fixed;z-index:99990;left:0;top:0;pointer-events:none;background:#1d4ed8;color:#fff;border-radius:10px;padding:9px 14px;font-size:14px;font-weight:800;box-shadow:0 8px 22px #0006}
  .aMehr{display:block;width:100%;min-height:38px;border:0;background:none;color:#1d4ed8;font-size:13px;font-weight:700;text-decoration:underline}
  .aArten{display:grid;grid-template-columns:1fr 1fr;gap:8px}.aArten button{min-height:58px;border:2px solid #93b4f5;border-radius:13px;background:#eff6ff;color:#1e3a8a;font-size:16px;font-weight:800;cursor:pointer}.aArten small{display:block;font-size:12px;font-weight:600;color:#475569}
  .aFertig{background:#f8fbff;border:1px solid #cbd5e1;border-radius:13px;padding:11px;margin-top:9px}.aFertig .aZwei>div{background:#fff;border:1px solid #e2e8f0;border-radius:9px;padding:8px;min-width:0;font-size:13px}.aFertig .aZwei{margin-top:9px}.aFertigZeile{display:flex;gap:8px;align-items:flex-end}.aFertigZeile>div:first-child{flex:1;min-width:0}.aFertigKnopf{flex:none;display:grid;gap:8px}.aFertigKnopf .aSymb.aMuell{margin-left:0}.aFertig p{display:flex;gap:7px;align-items:center;margin:5px 0 0;overflow-wrap:anywhere;min-width:0}.aFertig .aSent{font-size:12px;color:#166534;margin-top:8px}
  .aForm{display:grid;grid-template-columns:1fr 1fr;gap:9px}.aForm .weit{grid-column:1/-1}.aForm label{font-size:13px;color:#334155}.aForm input[type=text],.aForm textarea{display:block;width:100%;margin-top:4px;border:1px solid #cbd5e1;border-radius:10px;padding:10px;font-size:16px;color:#0f172a;background:#fff;resize:vertical}
  .aRolle{display:flex;gap:7px;flex-wrap:wrap}.aRolle label{display:flex;align-items:center;gap:6px;background:#eff6ff;border-radius:10px;padding:9px 10px;font-size:14px;font-weight:700;color:#0f172a}.aRolle input{width:18px;height:18px}
  .aFilter{display:grid;grid-template-columns:1.1fr repeat(4,1fr);gap:5px;margin-bottom:8px}.aFilter button{min-width:0;min-height:46px;border:1px solid #cbd5e1;border-radius:11px;background:#fff;color:#334155;padding:4px 1px;font-size:15px;font-weight:800;line-height:1.15}.aFilter small{display:block;font-size:10px;font-weight:700}.aFilter button[aria-pressed=true]{background:#1e3a8a;border-color:#1e3a8a;color:#fff}
  @media(max-width:359px){.aFilter{grid-template-columns:repeat(4,1fr)}.aFilter button:first-child{grid-column:1/-1;min-height:40px}}
  .aMann{padding:0 5px;flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:19px;height:19px;border-radius:5px;background:#1e3a8a;color:#fff;font-size:11px;font-style:normal;font-weight:800;vertical-align:middle}
  .aSymb{flex:none;width:42px;height:44px;border:1px solid #cbd5e1;border-radius:11px;background:#fff;font-size:18px;line-height:1;padding:0}.aSymb.aMuell{background:#fee2e2;border-color:#fca5a5;margin-left:8px}
  .aI{color:#1d4ed8;font:700 20px Georgia,serif!important}.aI.voll{background:#1d4ed8;border-color:#1d4ed8;color:#fff}
  .aAngaben{display:grid;grid-template-columns:auto 1fr;gap:5px 12px;font-size:14px;color:#0f172a;margin-bottom:12px}.aAngaben span:nth-child(odd){color:#475569}.aStat h3:first-child{margin-top:0}
  .aInfo{display:block;width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:10px;font:16px/1.4 inherit;font-family:inherit;color:#0f172a;background:#fff;resize:vertical}
  .aZeile{display:flex;align-items:center;gap:5px;border:1px solid #dbe4ef;border-radius:12px;padding:9px;margin-top:8px}.aZeile>div{flex:1;min-width:0;overflow-wrap:anywhere;font-size:14px}.aPoolName{font-size:18px;line-height:1.25}.aZeile small{display:block;color:#334155;font-size:12.5px;line-height:1.4}
  .aZiel{display:block;border:1px solid #dbe4f0;border-radius:12px;padding:10px;margin-bottom:8px;background:#f8fafc;font-size:14px}.aZiel select{border:1px solid #cbd5e1;border-radius:9px;background:#fff;color:#0f172a;padding:8px;display:block;width:100%;margin-top:7px;font-size:16px}
  @media(min-width:650px){.aSpiele{grid-template-columns:1fr 1fr}.aWahl{grid-template-columns:repeat(6,minmax(0,1fr))}}
  /* Der Seitenkörper ist sonst selbst ein Scrollbereich, darin würde die Spielerliste nicht oben stehen bleiben. Kopfzeile scrollt wie auf den anderen Seiten mit. */
  body:has(#lineupView:not(.hidden)){overflow-x:clip!important;overflow-y:visible!important}#lineupView .header,.testBar:has(~#lineupView:not(.hidden)){position:relative;top:auto}
  @media(max-width:389px){#lineupView .aSpiel{padding:6px}#lineupView .aDuell{gap:2px}.aTeam{padding:4px 3px}.aPlatz{gap:3px;padding-left:3px}.aPlatz .aPos{width:18px;height:18px}.aPlatz .aRaus{width:24px}.aName{font-size:12px;hyphens:auto}.aDuell>em{font-size:9.5px}}`;
  document.head.append(css);

  const root=document.createElement('div');root.id='lineupView';root.className='hidden';
  root.innerHTML=`<div class="header"><div class="headerTitle">Aufstellung</div></div>
  <div class="wrap"><div class="aTabs" role="tablist"><button type="button" role="tab" data-tab="da">Heute da</button><button type="button" role="tab" data-tab="teams">Mannschaften</button><button type="button" role="tab" data-tab="pool">Spielerpool</button></div>
  <div class="aFilter" role="group" aria-label="Nach Mannschaft filtern"><button type="button" data-filter="0"><small>Vereins&shy;spieler</small></button>${CLUB.map(n=>`<button type="button" data-filter="${n}">${n}.<small>Mannschaft</small></button>`).join('')}</div>
  <section data-seite="da" class="card"><div class="aOben"><h2>Wer ist heute da?</h2><button class="aBtn aAlle" data-a="alleDa" type="button">Alle wählen</button><button class="aBtn r" data-a="alleWeg" type="button">Alle abwählen</button></div>
   <div class="aBar"><span class="aCount" id="auf_da"></span><button class="aBtn k" data-a="neu" type="button">Neuer Spieltag</button></div><div class="aDa" id="auf_liste"></div><button class="aBtn p w" style="margin-top:12px" data-a="weiter" type="button">Weiter zu den Mannschaften →</button></section>
  <section data-seite="teams" class="card"><div class="aRunden" id="auf_runden" role="group" aria-label="Begegnung wählen"></div>
   <div class="aFrei"><div class="aFreiKopf"><div class="aRollen" id="auf_rollen"></div><button class="aBtn b k" data-a="spiel" type="button">+ Spiel</button></div><div id="auf_wahl"></div></div><div class="aSpiele" id="auf_spiele"></div>
   <div id="auf_fertig"></div><div class="aZwei" style="margin-top:12px"><button class="aBtn g" data-a="teilen" type="button">Aufstellung verschicken</button><button class="aBtn p" data-a="setup" type="button">Ins Setup übernehmen</button></div><button class="aBtn w" style="margin-top:8px" data-a="leeren" id="auf_leeren" type="button"></button></section>
  <section data-seite="pool"><div class="card"><div class="aBar"><h2 style="margin:0">Spielerpool</h2><span class="aCount" id="auf_anzahl"></span></div>
   <form id="auf_form" class="aForm" autocomplete="off"><label>Vorname<input name="first" type="text" maxlength="30" required/></label><label>Nachname (freiwillig)<input name="last" type="text" maxlength="40"/></label><label class="weit">Spitzname (Anzeige in der App)<input name="nickname" type="text" maxlength="30"/></label>
    <div class="weit"><p class="aHint" style="margin-bottom:6px">Mögliche Positionen (mehrere möglich)</p><div class="aRolle">${LINEUP_ROLES.map(r=>`<label><input type="checkbox" name="role" value="${r}"/>${r}</label>`).join('')}</div></div>
    <div class="weit"><p class="aHint" style="margin-bottom:6px">Feste Mannschaft (freiwillig, auch mehrere)</p><div class="aRolle">${CLUB.map(n=>`<label><input type="checkbox" name="team" value="${n}"/>${n}.</label>`).join('')}</div></div>
    <label class="weit">Info / Trainer-Notiz <span id="auf_zeichen">0/500</span><textarea name="note" maxlength="500" rows="2" placeholder="z. B. muss noch Schießen üben"></textarea></label><button class="aBtn p" type="submit">Spieler speichern</button><button class="aBtn" data-a="abbrechen" type="button" hidden>Abbrechen</button></form></div>
   <div class="card"><h2>Gespeicherte Spieler</h2><div id="auf_pool"></div></div>
   <div class="card"><h2>Spielerdaten-Datei</h2><div class="aZwei"><button class="aBtn g" data-a="sichern" type="button">Spielerdaten sichern</button><button class="aBtn" data-a="laden" type="button">Spielerdaten einlesen</button></div><input id="auf_datei" type="file" accept=".json,application/json" hidden/></div></section></div>`;
  document.getElementById('historyView').after(root);
  const $=id=>document.getElementById(id),form=$('auf_form');
  let tab='da',selected=null,editing=null;
  // 0 = Vereinsspieler. Allein: alle. Zusammen mit Mannschaften: dazu nur die ohne feste Mannschaft.
  const filter=new Set([0]),chosen=()=>[...filter].filter(Boolean);
  const visible=p=>!chosen().length||p.teams.some(n=>filter.has(n))||(filter.has(0)&&!p.teams.length);
  const shown=m=>!chosen().length||filter.has(m.club);
  const clubBadge=p=>p.teams.length?`<i class="aMann">${p.teams.join('+')}</i>`:'';
  const clubName=n=>n?n+'. Mannschaft':'Verein';

  /* ---------- Hilfen ---------- */
  const L=()=>state.lineup,player=id=>L().players.find(p=>p.id===id),match=id=>L().matches.find(m=>m.id===id);
  const badge=r=>r==='Spieler'?'<i class="aPos">•</i>':`<i class="aPos ${LETTER[r]}">${LETTER[r]}</i>`;
  const buzz=ms=>{try{navigator.vibrate?.(ms)}catch(e){}};
  const now=()=>L().matches.filter(m=>m.round===L().round); // Spiele der gewählten Begegnung (in den Daten „round“)
  const slots=id=>L().matches.flatMap(m=>m.teams.flatMap((team,t)=>team.includes(id)?[{m,t,i:team.indexOf(id)}]:[]));
  const slotOf=id=>slots(id).find(s=>s.m.round===L().round)||null;
  // Durchgezählt in der Begegnung, über alle Mannschaften hinweg: So gibt es jede Nummer nur einmal.
  const number=m=>L().matches.filter(x=>x.round===m.round).indexOf(m)+1;
  const title=m=>'Spiel '+number(m);
  const place=m=>(L().rounds>1?m.round+'. Begegnung · ':'')+title(m);
  const touched=m=>{m.changed=true};
  function save(){sortPool(L().players);state.playerLibrary=L().players.map(playerNick);const ok=savePersistentData();draw();return ok}
  function takeOut(id,list=slots(id).filter(s=>s.m.round===L().round)){list.forEach(s=>{s.m.teams[s.t][s.i]=null;if(s.m.teams[s.t].every(x=>x===null))s.m.manual[s.t]=false;touched(s.m)})}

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
    if(!p||m.completed||slotOf(id)?.m.completed||(!slotOf(id)&&!L().present.includes(id)))return;
    if(team.includes(id)){selected=null;draw();return}
    if(!team.includes(null)){showToast('Dieses Team ist voll. Tippe auf den Spieler, der ersetzt werden soll.');return}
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
  // Auf genau diesen Platz: tauschen, ersetzen oder umsetzen.
  function putAt(id,m,t,i){
    const there=m.teams[t][i],from=slotOf(id);
    if(there===id||m.completed||from?.m.completed||(!from&&!L().present.includes(id))){selected=null;draw();return}
    if(there!==null&&from)return swap(id,there);
    takeOut(id);m.teams[t][i]=id;m.manual[t]=true;touched(m);selected=null;buzz(50);
    if(save()&&there!==null)showToast(playerNick(player(id))+' ersetzt '+playerNick(player(there))+'.');
  }
  function tapSlot(m,t,i){
    const there=m.teams[t][i],from=selected===null?null:slotOf(selected);
    if(selected===null){if(there===null)showToast('Zuerst oben einen Spieler antippen.');else{selected=there;buzz(35);draw()}return}
    if(there===selected){selected=null;draw();return}
    if(there!==null||(from&&from.m===m&&from.t===t))return putAt(selected,m,t,i);
    assign(selected,m,t);
  }

  /* ---------- Anzeige ---------- */
  function draw(){
    const {players,present,matches}=L(),byId=new Map(players.map(p=>[p.id,p]));
    if(selected!==null&&(slotOf(selected)?slotOf(selected).m.completed:!present.includes(selected)))selected=null;
    if(editing!==null&&!byId.has(editing))resetForm();
    root.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
    root.querySelectorAll('[data-seite]').forEach(s=>s.classList.toggle('hidden',s.dataset.seite!==tab));
    root.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',filter.has(+b.dataset.filter)));
    const seen=players.filter(visible),nobody='In dieser Auswahl ist noch niemand. Die Mannschaft stellst du im Spielerpool ein.';
    if(tab==='da'){
      $('auf_da').textContent=seen.filter(p=>present.includes(p.id)).length+' von '+seen.length+' anwesend';
      $('auf_liste').innerHTML=seen.map(p=>{const da=present.includes(p.id),n=esc(playerNick(p));return `<div class="aPers"><b>${n}</b><div><button type="button" data-da="${p.id}" aria-pressed="${da}" aria-label="${n} ist da">✓</button><button type="button" data-weg="${p.id}" aria-pressed="${!da}" aria-label="${n} ist nicht da">✕</button></div></div>`}).join('')||'<p class="aHint" style="grid-column:1/-1">'+(players.length?nobody:'Noch keine Spieler. Lege sie zuerst im Spielerpool an.')+'</p>';
    }
    if(tab==='teams'){
      const {rounds,round}=L(),mine=now(),used=new Set(mine.flatMap(m=>m.teams.flat())),all=players.filter(p=>present.includes(p.id)&&!used.has(p.id)),open=all.filter(visible);
      const kind=n=>{const k=[...new Set(matches.filter(m=>m.round===n).map(m=>m.type))];return k.length>1?'gemischt':k[0]||'leer'};
      $('auf_runden').innerHTML=Array.from({length:rounds},(_,i)=>`<button type="button" data-runde="${i+1}" aria-pressed="${i+1===round}">${i+1}. Begegnung<small>${kind(i+1)}</small></button>`).join('')+'<button type="button" class="neu" data-a="runde">+ Begegnung</button>'+(rounds>1?`<button type="button" data-a="rundeweg" aria-label="${round}. Begegnung löschen">🗑️</button>`:'');
      {const box=$('auf_runden'),an=box.querySelector('[aria-pressed=true]');if(an.offsetLeft<box.scrollLeft||an.offsetLeft+an.offsetWidth+55>box.scrollLeft+box.clientWidth)box.scrollLeft=an.offsetLeft-60}
      // Sehr viele Freie: Liste scrollt mit und wird erst nach kurzem Halten gezogen, sonst füllt sie den Bildschirm.
      $('auf_wahl').parentElement.classList.toggle('viele',open.length>24);
      $('auf_rollen').innerHTML=`<span class="alle">${open.length} frei</span>`+LINEUP_ROLES.map(r=>`<span class="${LETTER[r]}" aria-label="${r}: ${open.filter(p=>p.roles.includes(r)).length}">${open.filter(p=>p.roles.includes(r)).length} ${LETTER[r]}</span>`).join('');
      $('auf_wahl').innerHTML=open.length?`<div class="aWahl">${open.map(p=>{const pos=[p.teams.length?p.teams.join('+')+'.':'',p.roles.map(r=>LETTER[r]).join(' ')].filter(Boolean).join(' · ')||'–';return `<button type="button" data-wahl="${p.id}" aria-pressed="${selected===p.id}" class="${selected===p.id?'an':''}"><span>${esc(playerNick(p))}</span><small style="font-size:min(12.5px,${(37/pos.length).toFixed(1)}vw)">${pos}</small></button>`}).join('')}</div>`
        :all.length?'':present.length?'':'<button type="button" class="aMehr" data-tab="da">Noch niemand da. Anwesende auswählen</button>';
      const team=(m,ids,t)=>`<div class="aTeam${t?' zwei':''}" data-team="${m.id}:${t}"><b>Team ${TEAM[t]}</b>${ids.map((id,i)=>{
        const r=SLOTS[ids.length][i],p=byId.get(id);
        return `<div class="aPlatz${id!==null&&selected===id?' an':''}">${badge(r)}<button type="button" class="aName${p?'':' frei'}" data-platz="${m.id}:${t}:${i}"${p?'':` aria-label="${r} frei"`}>${p?esc(playerNick(p)):'frei'}</button>${p?`<button type="button" class="aRaus" data-raus="${id}" aria-label="${esc(playerNick(p))} herausnehmen">×</button>`:''}</div>`}).join('')}</div>`;
      const seenGames=mine.filter(shown),hidden=mine.length-seenGames.length,done=seenGames.filter(m=>m.completed);
      $('auf_spiele').innerHTML=seenGames.filter(m=>!m.completed).map(m=>`<div class="aSpiel"><div class="aKopf"><span>${title(m)} <small>${m.type}</small></span><button class="aSymb aMuell" data-entf="${m.id}" type="button" aria-label="${title(m)} löschen">🗑️</button></div><div class="aDuell">${team(m,m.teams[0],0)}<em>gegen</em>${team(m,m.teams[1],1)}</div><button class="aBtn g k w" style="margin-top:7px" data-fertig="${m.id}" type="button">✓ Spiel fertig</button></div>`).join('')
        +(hidden?`<button type="button" class="aMehr" data-alle="1">${hidden===1?'1 weiteres Spiel':hidden+' weitere Spiele'} anderer Auswahl zeigen</button>`:'');
      $('auf_fertig').innerHTML=(done.length?'<h3>Fertige Spiele</h3>':'')+done.map(m=>`<div class="aFertig"><div class="aFertigZeile"><div><div class="aKopf"><span>${title(m)} <small>${m.type}</small></span></div><div class="aZwei">${m.teams.map((ids,t)=>`<div><b>Team ${TEAM[t]}</b>${ids.map((id,i)=>`<p>${badge(SLOTS[ids.length][i])}<span>${id===null?'–':esc(playerNick(byId.get(id)))}</span></p>`).join('')}</div>`).join('')}</div></div><div class="aFertigKnopf"><button class="aSymb" data-auf="${m.id}" type="button" aria-label="${title(m)} bearbeiten">✏️</button><button class="aSymb aMuell" data-entf="${m.id}" type="button" aria-label="${title(m)} löschen">🗑️</button></div></div>${m.sent?`<div class="aSent">${m.changed?'Seit der Übernahme in Setup-Spiel '+m.sent.slice(4)+' geändert.':'✓ Übernommen als Setup-Spiel '+m.sent.slice(4)}</div>`:''}</div>`).join('');
      $('auf_leeren').textContent=rounds>1?round+'. Begegnung leeren':'Teams leeren';
    }
    if(tab==='pool'){
      $('auf_anzahl').textContent=players.length+' / '+MAX_POOL;
      $('auf_pool').innerHTML=seen.map(p=>{const full=(p.first+' '+p.last).trim(),n=playerNick(p);return `<div class="aZeile"><div><b class="aPoolName">${esc(n)}</b> ${clubBadge(p)}${full!==n?`<small>${esc(full)}</small>`:''}<small>${p.roles.join(', ')||'Position offen'}</small></div><button class="aSymb aI${p.note?' voll':''}" data-info="${p.id}" type="button" aria-label="Info zu ${esc(n)}">i</button><button class="aSymb" data-bearb="${p.id}" type="button" aria-label="${esc(n)} bearbeiten">✏️</button><button class="aSymb aMuell" data-loesch="${p.id}" type="button" aria-label="${esc(n)} löschen">🗑️</button></div>`}).join('')||`<p class="aHint">${players.length?'In dieser Auswahl ist noch niemand. Tippe auf „Vereinsspieler“, dann bei einem Spieler auf den Stift und kreuze die Mannschaft an.':'Der Spielerpool ist noch leer.'}</p>`;
    }
  }

  /* ---------- Bedienung ---------- */
  const show=t=>{tab=t;selected=null;draw();window.scrollTo(0,0)};
  function newDay(){
    if(!L().matches.length&&!L().present.length&&L().rounds===1)return;
    if(!confirm('Neuen Spieltag beginnen? Anwesenheit und alle Begegnungen werden geleert. Spielerpool, Setup und Historie bleiben.'))return;
    Object.assign(L(),{matches:[],present:[],rounds:1,round:1});selected=null;save();
  }
  function clearRound(){
    const n=now().length;if(!n)return;
    if(!confirm(`${L().rounds>1?L().round+'. Begegnung leeren':'Teams leeren'}? ${n===1?'1 Spiel wird':n+' Spiele werden'} gelöscht, auch fertige und die anderer Mannschaften. Setup und Historie bleiben.`))return;
    L().matches=L().matches.filter(m=>m.round!==L().round);selected=null;save();
  }
  function dropRound(){
    const n=L().round,own=now().length;
    if(own&&!confirm(`${n}. Begegnung mit ${own===1?'1 Spiel':own+' Spielen'} löschen?`))return;
    L().matches=L().matches.filter(m=>m.round!==n);L().matches.forEach(m=>{if(m.round>n)m.round--});
    L().rounds--;L().round=Math.min(n,L().rounds);selected=null;save();
  }
  const newGame=(type,club,round)=>({id:nextPoolId(L().matches),type,club,round,completed:false,manual:[false,false],sent:'',changed:false,teams:LINEUP_SIZES[type].map(n=>Array(n).fill(null))});
  // In einer neuen Begegnung sind alle Anwesenden wieder frei.
  function addRound(){
    if(L().rounds>=MAX_ROUNDS){showToast('Mehr als '+MAX_ROUNDS+' Begegnungen gehen nicht.');return}
    const from=[...new Set(L().matches.map(m=>m.round))].sort((a,b)=>b-a);
    const make=n=>{
      const round=++L().rounds,gone=new Set();
      L().matches.filter(m=>m.round===n).forEach(m=>L().matches.push({...newGame(m.type,m.club,round),manual:[...m.manual],
        teams:m.teams.map(team=>team.map(id=>{if(id===null||L().present.includes(id))return id;gone.add(id);return null}))}));
      L().round=round;selected=null;save();
      if(gone.size)showToast('Nicht mehr da und deshalb frei gelassen: '+[...gone].map(id=>playerNick(player(id))).join(', '));
    };
    if(!from.length)return make(0);
    dialog('Neue Begegnung','<p>In der neuen Begegnung sind alle Anwesenden wieder frei. Du kannst auch die Teams einer früheren Begegnung übernehmen und dann ändern.</p>',[
      ['Leere Begegnung',close=>{close();make(0)},true],
      ...from.map(n=>[`Wie ${n}. Begegnung (${[...new Set(L().matches.filter(m=>m.round===n).map(m=>m.type))].join(', ')})`,close=>{close();make(n)}]),['Abbrechen',close=>close()]]);
  }
  // Die zuerst angetippte Mannschaft bekommt das Spiel, weitere sind meist nur zum Aushelfen dazugeholt.
  function addGame(){
    const clubs=chosen();
    const o=dialog('Welches Spiel?',`${clubs.length>1?`<label class="aZiel">Für welche Mannschaft?<select>${clubs.map(n=>`<option value="${n}">${clubName(n)}</option>`).join('')}</select></label>`:`<p>${clubs.length?'Für die '+clubName(clubs[0]):'Für den Verein'}${L().rounds>1?', '+L().round+'. Begegnung':''}</p>`}<div class="aArten">${Object.entries(LINEUP_SIZES).map(([k,[a,b]])=>`<button type="button" data-k="${k}">${k}<small>${a} gegen ${b}</small></button>`).join('')}</div>`,[['Abbrechen',close=>close()]]);
    o.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{
      const club=clubs.length>1?+o.querySelector('select').value:clubs[0]||0;
      o.remove();L().matches.push(newGame(b.dataset.k,club,L().round));save();
    });
  }
  // Ab der gewählten Begegnung heraus, frühere bleiben: Wer mittags geht, hat morgens gespielt.
  function setAbsent(ids){
    const all=ids.flatMap(slots),later=all.filter(x=>x.m.round>=L().round),done=later.filter(x=>x.m.completed);
    const before=[...new Set(all.filter(x=>x.m.round<L().round).map(x=>x.m.round))].sort((a,b)=>a-b);
    if(!ids.length)return;
    if(ids.length>1){
      const n=new Set(later.map(x=>x.m.teams[x.t][x.i])).size;
      if(n&&!confirm(`${n===1?'Ein Spieler steht':n+' Spieler stehen'} schon in einer Aufstellung und ${n===1?'wird':'werden'} dort herausgenommen. Trotzdem alle abwählen?`))return;
    }else if(done.length&&!confirm(`${playerNick(player(ids[0]))} steht in einer fertigen Aufstellung (${done.map(x=>place(x.m)).join(', ')}). Trotzdem auf „nicht da“ setzen?`))return;
    takeOut(null,later);L().present=L().present.filter(x=>!ids.includes(x));save();
    if(before.length)showToast('Bleibt eingetragen in: '+before.map(n=>n+'. Begegnung').join(', '));
  }
  const actions={
    neu:newDay,alleDa:()=>{const list=L().players.filter(p=>visible(p)&&!L().present.includes(p.id));if(list.length){L().present.push(...list.map(p=>p.id));save()}},
    alleWeg:()=>setAbsent(L().players.filter(p=>visible(p)&&L().present.includes(p.id)).map(p=>p.id)),leeren:clearRound,runde:addRound,rundeweg:dropRound,spiel:addGame,weiter:()=>show('teams'),teilen:shareLineup,setup:openTransfer,abbrechen:()=>resetForm(),
    sichern:exportPool,laden:()=>$('auf_datei').click()
  };
  const by={
    filter:v=>{
      if(!filter.delete(+v))filter.add(+v);
      if(!filter.size)filter.add(0);
      if(selected!==null&&!slotOf(selected))selected=null;
      draw();
    },
    info:v=>openInfo(player(+v)),
    runde:v=>{L().round=+v;selected=null;save()},alle:()=>{filter.clear();filter.add(0);draw()},
    tab:v=>show(v),a:v=>actions[v](),
    da:v=>{if(!L().present.includes(+v)){L().present.push(+v);save()}},
    weg:v=>{if(L().present.includes(+v))setAbsent([+v])},
    wahl:v=>{selected=selected===+v?null:+v;buzz(35);draw()},
    raus:v=>{takeOut(+v);if(selected===+v)selected=null;save()},
    entf:v=>{const m=match(+v);if(m.teams.flat().some(x=>x!==null)&&!confirm(`${title(m)} mit seiner Aufstellung löschen?`))return;L().matches=L().matches.filter(x=>x!==m);save()},
    fertig:v=>{const m=match(+v);if(m.teams.flat().every(x=>x===null)){showToast('Bitte zuerst Spieler einsetzen.');return}if(m.teams.some(x=>x.includes(null)&&x.some(id=>id!==null))&&!confirm('Nicht alle Plätze sind besetzt. Spiel trotzdem als fertig markieren?'))return;m.completed=true;selected=null;save()},
    auf:v=>{match(+v).completed=false;save()},
    platz:v=>{const [m,t,i]=v.split(':').map(Number);tapSlot(match(m),t,i)},
    team:v=>{const [m,t]=v.split(':').map(Number);if(selected!==null)assign(selected,match(m),t)},
    bearb:v=>editPlayer(player(+v)),
    loesch:v=>{const p=player(+v);if(confirm(playerNick(p)+' wirklich aus dem Spielerpool löschen? Laufende und gesicherte Spiele bleiben unverändert.')){takeOut(p.id,slots(p.id));L().present=L().present.filter(x=>x!==p.id);L().players=L().players.filter(x=>x!==p);save();syncSetupUI()}}
  };
  root.addEventListener('click',e=>{
    const el=e.target.closest(Object.keys(by).map(k=>`[data-${k}]`).join());if(!el||!root.contains(el))return;
    const k=Object.keys(by).find(x=>x in el.dataset);by[k](el.dataset[k]);
  });
  /* ---------- Ziehen mit Finger oder Maus ----------
     Aus der Liste sofort, eingesetzte Spieler mit dem Finger nach kurzem Halten, damit Wischen weiter scrollt. */
  let drag=null,skipClick=false;
  const under=(x,y)=>document.elementFromPoint(x,y);
  // Entscheidend ist die Mitte des Namensschilds über dem Finger, nicht der Finger selbst.
  const aim=()=>[drag.cx,Math.max(1,drag.cy-14-drag.ghost.offsetHeight/2)];
  function mark(x,y){
    const el=under(x,y),slot=el?.closest('.aPlatz'),team=el?.closest('[data-team]');
    root.querySelectorAll('.ziel,.ueber').forEach(n=>{if(n!==slot&&n!==team)n.classList.remove('ziel','ueber')});
    if(team&&root.contains(team)){team.classList.add('ueber');slot?.classList.add('ziel')}
  }
  function lift(){
    drag.on=true;buzz(35);
    drag.ghost=document.createElement('div');drag.ghost.className='aGeist';drag.ghost.textContent=playerNick(player(drag.id));document.body.append(drag.ghost);
    const step=()=>{
      if(!drag?.on)return;
      drag.ghost.style.transform=`translate(${drag.cx-drag.ghost.offsetWidth/2}px,${drag.cy-drag.ghost.offsetHeight-14}px)`;
      const by=drag.cy>innerHeight-40?9:drag.cy<60?-9:0;if(by&&drag.moved)window.scrollBy(0,by);
      mark(...aim());requestAnimationFrame(step);
    };step();
  }
  function endDrag(){if(!drag)return;clearTimeout(drag.timer);drag.ghost?.remove();drag=null;root.querySelectorAll('.ziel,.ueber').forEach(n=>n.classList.remove('ziel','ueber'))}
  root.addEventListener('pointerdown',e=>{
    if(e.button||drag)return;
    const el=e.target.closest('[data-wahl],[data-platz]');if(!el)return;
    let id=+el.dataset.wahl;const list=!!id;
    if(!list){const [m,t,i]=el.dataset.platz.split(':').map(Number);id=match(m).teams[t][i];if(id===null)return}
    drag={id,list,pointer:e.pointerId,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY,hold:(!list||!!el.closest('.viele'))&&e.pointerType!=='mouse'};
    if(drag.hold)drag.timer=setTimeout(lift,260);
  });
  document.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.pointer)return;
    drag.cx=e.clientX;drag.cy=e.clientY;
    if(Math.hypot(drag.cx-drag.x,drag.cy-drag.y)>7){drag.moved=true;if(!drag.on){if(drag.hold)endDrag();else lift()}}
  });
  document.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.pointer)return;
    drag.cx=e.clientX;drag.cy=e.clientY;
    const {on,moved,id}=drag,[x,y]=on?aim():[0,0];endDrag();
    if(!on||!moved)return; // nur getippt
    skipClick=true;setTimeout(()=>{skipClick=false},60);
    const el=under(x,y),team=el?.closest('#lineupView [data-team]'),slot=el?.closest('.aPlatz')?.querySelector('[data-platz]');
    if(!player(id))return;
    if(team&&slot){const [m,t,i]=slot.dataset.platz.split(':').map(Number);putAt(id,match(m),t,i)}
    else if(team){const [m,t]=team.dataset.team.split(':').map(Number);assign(id,match(m),t)}
    else if(el?.closest('.aFrei')&&slotOf(id)){takeOut(id);selected=null;save()}
  });
  document.addEventListener('pointercancel',endDrag);
  document.addEventListener('touchmove',e=>{if(drag?.on&&e.cancelable)e.preventDefault()},{passive:false});
  root.addEventListener('contextmenu',e=>{if(e.target.closest('[data-wahl],[data-platz]'))e.preventDefault()});
  root.addEventListener('click',e=>{if(skipClick){e.stopPropagation();e.preventDefault()}},true);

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
    if(!visible(p)){filter.clear();filter.add(0)} // sonst wäre der eben gespeicherte Spieler nicht zu sehen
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
      // Laufende Nummer je Tag und Gerät, damit die neueste Datei sofort zu erkennen ist.
      const day=localHistoryDate(new Date()),key=APP_STORAGE_KEY+'_poolnummer';
      let last={};try{last=JSON.parse(localStorage.getItem(key))||{}}catch(e){}
      const nr=last.day===day&&last.nr>0?last.nr+1:1;try{localStorage.setItem(key,JSON.stringify({day,nr}))}catch(e){}
      const name=`Spielanalyse-Spielerpool_${day}_${String(nr).padStart(2,'0')}.json`;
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
  // Verschickt wird, was die Knöpfe oben gerade zeigen.
  function shareLineup(){
    // Fertige Spiele, deren Spieler inzwischen alle „nicht da“ sind, haben nichts zum Zeigen.
    const all=L().matches.filter(m=>m.completed&&m.teams.flat().some(x=>x!==null)),done=all.filter(shown),rounds=[...new Set(done.map(m=>m.round))].sort((a,b)=>a-b);
    if(!done.length){showToast(all.length?'In dieser Auswahl ist noch kein Spiel fertig.':'Noch keine fertige Aufstellung. Tippe zuerst auf „Spiel fertig“.');return}
    if(rounds.length===1)return send(done);
    const o=dialog('Aufstellung verschicken',`<label class="aZiel">Welche Begegnung?<select><option value="">Ganzer Spieltag</option>${rounds.map(n=>`<option value="${n}"${n===L().round?' selected':''}>${n}. Begegnung</option>`).join('')}</select></label>`,[['Verschicken',close=>{
      const n=+o.querySelector('select').value;close();send(done.filter(m=>!n||m.round===n));
    },true],['Abbrechen',close=>close()]]);
  }
  /* Verschickt wird ein Bild im Aussehen der App. Kurze Spieltage passen auf ein Bild, sonst gibt es eines je Begegnung.
     Bei mehreren Bildern steht die Überschrift nur auf dem ersten und die Erklärung zu L, M und S nur auf dem letzten. */
  const plural=(n,one,many)=>n===1?'1 '+one:n+' '+many;
  function lineupImage(list,all,first=true,last=true){
    const day=new Set(all.map(m=>m.round)).size,total=all.length;
    const W=400,clubs=new Set(all.map(m=>m.club)),rounds=[...new Set(list.map(m=>m.round))].sort((a,b)=>a-b);
    const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
    const COL={L:['#bbf7d0','#166534'],M:['#fde68a','#854d0e'],S:['#fecaca','#991b1b'],'•':['#e2e8f0','#334155']};
    const font=(size,bold=true)=>{c.font=`${bold?700:400} ${size}px Roboto,"Segoe UI",system-ui,Arial,sans-serif`};
    const box=(x,y,w,h,rad,fill,line)=>{c.beginPath();c.moveTo(x+rad,y);c.arcTo(x+w,y,x+w,y+h,rad);c.arcTo(x+w,y+h,x,y+h,rad);c.arcTo(x,y+h,x,y,rad);c.arcTo(x,y,x+w,y,rad);c.closePath();c.fillStyle=fill;c.fill();if(line){c.strokeStyle=line;c.lineWidth=1;c.stroke()}};
    // Lange Namen werden erst kleiner und dann gekürzt.
    const put=(s,x,y,size,color,{bold=true,max=W,align='left'}={})=>{
      let n=size;font(n,bold);while(c.measureText(s).width>max&&n>size*.75){n-=.5;font(n,bold)}
      if(c.measureText(s).width>max){while(s.length>1&&c.measureText(s+'…').width>max)s=s.slice(0,-1);s+='…'}
      c.fillStyle=color;c.textAlign=align;c.fillText(s,x,y);return c.measureText(s).width;
    };
    const dot=(l,x,y)=>{c.beginPath();c.arc(x,y,10,0,7);c.fillStyle=COL[l][0];c.fill();put(l,x,y+.5,11,COL[l][1],{align:'center'})};
    const slot=n=>(SLOTS[n]).map(s=>LETTER[s]||'•');
    const paint=H=>{
      c.textBaseline='middle';c.fillStyle='#eef4ff';c.fillRect(0,0,W,H);
      let y=10;
      if(first){
        const only=clubs.size===1?[...clubs][0]:0;c.fillStyle='#2563eb';c.fillRect(0,0,W,66);
        put('Spielaufstellung'+(only?' '+clubName(only):''),16,25,21,'#fff',{max:W-32});
        put((day>1?plural(day,'Begegnung','Begegnungen')+' · ':'')+plural(total,'Spiel','Spiele'),16,49,14,'#fff',{bold:false});y=76;
      }
      rounds.forEach(n=>{
        const games=list.filter(m=>m.round===n);
        if(L().rounds>1){box(10,y,W-20,32,8,'#1e3a8a');put(n+'. Begegnung',20,y+16.5,16,'#fff');put(plural(games.length,'Spiel','Spiele'),W-20,y+16.5,13,'#fff',{bold:false,align:'right'});y+=40}
        [...CLUB,0].forEach(k=>{
          const own=games.filter(m=>m.club===k);if(!own.length)return;
          if(clubs.size>1){put(clubName(k),14,y+9,14,'#1e3a8a');y+=22}
          own.forEach(m=>{
            // Steht der Gegner nicht in der App, zeigt das Bild nur die eigenen Spieler.
            const sides=m.teams.map((ids,t)=>({ids,t})).filter(s=>s.ids.some(id=>id!==null)),both=sides.length>1;
            const inner=7+Math.max(...sides.map(s=>s.ids.length))*26+3,h=34+inner+8;
            box(10,y,W-20,h,11,'#fff','#cbd5e1');
            const w=put('Spiel '+number(m),19,y+18,15,'#142033');put(m.type,19+w+6,y+18,14,'#475569',{bold:false});
            sides.forEach((s,i)=>{
              const bw=both?160:W-36,x=both&&i?W-18-bw:18;const v=y+41;
              box(x,y+34,bw,inner,9,s.t?'#fff1e4':'#e8f1ff');
              slot(s.ids.length).forEach((l,j)=>{dot(l,x+19,v+13+j*26-1);put(s.ids[j]===null?'–':playerNick(player(s.ids[j])),x+35,v+13+j*26,16,'#142033',{max:bw-42})});
            });
            if(both)put('gegen',W/2,y+34+inner/2,11,'#475569',{bold:false,align:'center'});
            y+=h+8;
          });
        });
        y+=4;
      });
      if(last&&all.some(m=>m.teams.some(x=>x.length>1))){let x=20;['Leger','Milieu','Schießer'].forEach(s=>{dot(LETTER[s],x+4,y+10);x+=20+put(s,x+19,y+10.5,13,'#334155',{bold:false})+16});y+=30}
      return y;
    };
    const H=paint(10),scale=Math.min(3,Math.sqrt(15e6/(W*H)));
    canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);c.scale(scale,scale);paint(H);
    // Ohne Warten erzeugt, sonst erlauben manche Handys das Teilen nach dem Antippen nicht mehr.
    const raw=atob(canvas.toDataURL('image/png').split(',')[1]),bytes=Uint8Array.from(raw,x=>x.charCodeAt(0));
    const name=`Spielaufstellung_${localHistoryDate(new Date())}${L().rounds>1&&rounds.length===1?'_Begegnung-'+rounds[0]:''}.png`;
    return new File([bytes],name,{type:'image/png'});
  }
  function send(list){
    const rounds=[...new Set(list.map(m=>m.round))].sort((a,b)=>a-b);
    const files=list.length>4&&rounds.length>1?rounds.map((n,i)=>lineupImage(list.filter(m=>m.round===n),list,!i,i===rounds.length-1)):[lineupImage(list,list)];
    const load=()=>{files.forEach(f=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000)});showToast(files.length===1?'Bild gespeichert. Du findest es bei den Downloads.':files.length+' Bilder gespeichert. Du findest sie bei den Downloads.')};
    if(navigator.canShare?.({files}))navigator.share({files}).catch(e=>{if(e.name!=='AbortError')load()});
    else load();
  }

  /* ---------- Übernahme ins Setup ---------- */
  const prepared=b=>(b.players||[]).some(p=>p.name);
  function openTransfer(){
    // Immer die gewählte Begegnung, die gerade gezeigten Mannschaften zuerst.
    const ready=now().filter(m=>m.completed),done=[...ready.filter(shown),...ready.filter(m=>!shown(m))];
    if(!done.length){showToast('In dieser Begegnung ist noch kein Spiel fertig. Tippe zuerst auf „Spiel fertig“.');return}
    const boards=state.boards,taken=new Set(),pick=new Map();
    // Vorschlag: gleiche Spielnummer, sonst das nächste leere Spiel. Vorbereitetes wird nie von selbst ersetzt.
    done.filter(m=>m.sent).forEach(m=>{const ok=m.changed&&!boardHasData(boards[m.sent])&&!taken.has(m.sent);pick.set(m,ok?m.sent:'');if(ok)taken.add(m.sent)});
    done.filter(m=>!m.sent).forEach(m=>{
      const free=k=>boards[k]&&!boardHasData(boards[k])&&!prepared(boards[k])&&!taken.has(k);
      const k=['game'+number(m),...GAMES].find(free)||'';pick.set(m,k);if(k)taken.add(k);
    });
    const label=k=>'Spiel '+k.slice(4)+(boardHasData(boards[k])?' – läuft, gesperrt':prepared(boards[k])?' – vorbereitet, wird ersetzt':' – frei');
    const names=t=>t.filter(x=>x!==null).map(x=>esc(playerNick(player(x)))).join(', ')||'–';
    const o=dialog('Ins Setup übernehmen',`<p>${L().rounds>1?'<b>'+L().round+'. Begegnung:</b> ':''}Wohin sollen die Aufstellungen? Laufende Spiele werden nie überschrieben.</p>${done.map(m=>`<label class="aZiel"><b>${title(m)} · ${m.type}</b><br>${names(m.teams[0])} <b>gegen</b> ${names(m.teams[1])}<select data-m="${m.id}"><option value="">Nicht übernehmen</option>${GAMES.map(k=>`<option value="${k}"${boardHasData(boards[k])?' disabled':''}${pick.get(m)===k?' selected':''}>${label(k)}</option>`).join('')}</select></label>`).join('')}<p role="status" style="color:#991b1b;font-weight:700"></p>`,[['Übernehmen',close=>{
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

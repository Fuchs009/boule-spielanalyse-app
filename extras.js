'use strict';
/* Spielerstatistik über alle Spiele und Backup-Erinnerung. */
(function(){
  const {dialog,test}=window.FuchsPWA,DAY=864e5,MAX_GAMES=20;
  const css=document.createElement('style');
  css.textContent=`
  .statKnopf{width:100%;border:1px solid #bfdbfe;border-radius:14px;background:#eff6ff;color:#1d4ed8;font-size:16px;font-weight:800;padding:12px;cursor:pointer}
  .st select{width:100%;padding:11px;border:1px solid #cbd5e1;border-radius:12px;background:#fff;font-size:16px;color:#0f172a}
  .st h3{margin:16px 0 8px;font-size:15px;color:#0f172a}.st table{width:100%;border-collapse:collapse;font-size:13px;color:#334155;font-variant-numeric:tabular-nums}
  .st th,.st td{padding:8px 3px;border-bottom:1px solid #e2e8f0;text-align:right}.st th:first-child,.st td:first-child{text-align:left;overflow-wrap:anywhere}
  .st td button{border:0;background:none;padding:4px 0;font:inherit;font-weight:700;color:#1d4ed8;text-decoration:underline;text-align:left;cursor:pointer;overflow-wrap:anywhere}
  .stKacheln{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:10px}.stKacheln div{border:1px solid #dbe4f0;border-radius:12px;background:#f8fafc;padding:8px 4px;text-align:center;font-size:12px;color:#475569}.stKacheln b{display:block;font-size:20px;color:#0f172a}
  .stBalken{display:grid;grid-template-columns:62px 1fr 44px;gap:8px;align-items:center;font-size:14px;margin:7px 0;color:#0f172a}.stBalken>i{height:12px;border-radius:6px;background:#e2e8f0;overflow:hidden}.stBalken>i i{display:block;height:100%;border-radius:6px}.stBalken b{text-align:right}
  .stLegende{display:flex;gap:16px;font-size:13px;color:#334155;margin-bottom:4px}.stLegende i{display:inline-block;width:11px;height:11px;margin-right:6px;vertical-align:-1px}
  .st svg{display:block;width:100%;height:auto;touch-action:pan-y}.stWert{min-height:38px;font-size:13px;line-height:1.45;color:#334155;margin:6px 0}
  .st details{margin-top:8px}.st summary{cursor:pointer;padding:8px 0;font-weight:700;font-size:14px;color:#1d4ed8}
  .backupBar{flex-wrap:wrap}.backupBar span{flex:1 1 100%}.backupBar button{flex:1}`;
  document.head.append(css);

  /* ---------- Auswertung ---------- */
  const key=n=>String(n||'').trim().toLowerCase();
  function teamOf(board,p,i,onBench){
    if(p.team===1||p.team===2)return p.team;
    return onBench?null:i<Number((board.teamSizes||[])[0])?1:2;
  }
  function outcome(board,team){
    const s=board.score;if(!s)return '';
    if(Number(board.schemaVersion)!==2)return s.result||'';
    if(!team)return '';
    const d=(s.own-s.opponent)*(team===1?1:-1);return d>0?'win':d<0?'loss':'draw';
  }
  function collect(){
    const all=new Map();
    // Älteste Spiele zuerst, damit die Kurve von links nach rechts läuft.
    state.savedHistories.slice().sort((a,b)=>historyTime(a)-historyTime(b)).forEach(e=>{
      const seen=new Set(),add=(p,i,onBench)=>{
        const k=key(p.name);if(!k||seen.has(k))return;seen.add(k);
        if(!all.has(k))all.set(k,{name:p.name.trim(),games:[],history:[],win:0,draw:0,loss:0});
        const x=all.get(k),r=outcome(e.board,teamOf(e.board,p,i,onBench));
        x.name=p.name.trim();x.history.push(...p.history);if(['win','draw','loss'].includes(r))x[r]++;
        x.games.push({date:e.savedAt,title:[e.board.gameType,e.board.location].filter(Boolean).join(' in '),s:getStats(p),n:kinds(p.history)});
      };
      (e.board.players||[]).forEach((p,i)=>add(p,i,false));(e.board.bench||[]).forEach((p,i)=>add(p,i,true));
    });
    return [...all.values()].map(x=>({...x,s:getStats(x),n:kinds(x.history)})).sort((a,b)=>b.games.length-a.games.length||a.name.localeCompare(b.name,'de'));
  }
  const kinds=h=>({lege:h.filter(k=>actionMap[k]?.kind==='lege').length,schuss:h.filter(k=>actionMap[k]?.kind==='schuss').length});
  const pct=(v,n)=>n?v+' %':'–';

  /* ---------- Kurve ---------- */
  const SERIES=[['lege','Legen','#2563eb','legePercent'],['schuss','Schießen','#ea580c','schussPercent']];
  function chart(games){
    const W=340,H=170,L=34,R=10,T=10,B=22,x=i=>games.length<2?(L+W-R)/2:L+8+i*(W-L-R-16)/(games.length-1),y=v=>T+(100-v)*(H-T-B)/100;
    const grid=[0,50,100].map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="#e2e8f0"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end">${v}%</text>`).join('');
    const lines=SERIES.map(([k,,c,f])=>{
      const pts=games.map((g,i)=>g.n[k]?[x(i),y(g.s[f])]:null).filter(Boolean);
      const mark=([a,b])=>k==='lege'?`<circle cx="${a}" cy="${b}" r="4.5" fill="${c}" stroke="#fff" stroke-width="2"/>`:`<rect x="${a-4.5}" y="${b-4.5}" width="9" height="9" fill="${c}" stroke="#fff" stroke-width="2"/>`;
      return `<polyline points="${pts.map(p=>p.join()).join(' ')}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>${pts.map(mark).join('')}`;
    }).join('');
    return `<div class="stLegende"><span><i style="background:#2563eb;border-radius:50%"></i>Legen</span><span><i style="background:#ea580c"></i>Schießen</span></div>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Quote je Spiel, Werte stehen in der Tabelle darunter" font-size="11" fill="#64748b" font-family="Arial">${grid}<line class="stFaden" y1="${T}" y2="${H-B}" stroke="#94a3b8" visibility="hidden"/>${lines}<text x="${L}" y="${H-5}">${games.length>1?'älter':''}</text><text x="${W-R}" y="${H-5}" text-anchor="end">${games.length>1?'neuer':''}</text></svg>
      <div class="stWert" aria-live="polite">Tippe in die Kurve, um ein Spiel zu sehen.</div>`;
  }
  function bindChart(root,games){
    const svg=root.querySelector('svg');if(!svg)return;
    const show=ev=>{
      const b=svg.getBoundingClientRect(),px=(ev.clientX-b.left)*340/b.width,i=games.length<2?0:Math.max(0,Math.min(games.length-1,Math.round((px-42)/((340-60)/(games.length-1)))));
      const g=games[i],cx=games.length<2?182:42+i*280/(games.length-1),f=svg.querySelector('.stFaden');
      f.setAttribute('x1',cx);f.setAttribute('x2',cx);f.setAttribute('visibility','visible');
      root.querySelector('.stWert').innerHTML=`<b>${escapeHtml(g.date)}</b>${g.title?' · '+escapeHtml(g.title):''}<br>Legen ${pct(g.s.legePercent,g.n.lege)} (${g.n.lege}) · Schießen ${pct(g.s.schussPercent,g.n.schuss)} (${g.n.schuss})`;
    };
    svg.addEventListener('pointerdown',show);svg.addEventListener('pointermove',show);
  }

  /* ---------- Fenster ---------- */
  const bar=(label,v,n,kind)=>`<div class="stBalken"><span>${label}</span><i><i style="width:${n?v:0}%;background:var(--${band(v,kind)})"></i></i><b>${pct(v,n)}</b></div>`;
  function overview(list){
    return `<h3>Alle Spieler</h3><table><thead><tr><th>Name</th><th>Spiele</th><th>Legen</th><th>Schuss</th><th>Gesamt</th></tr></thead><tbody>${list.map((p,i)=>`<tr><td><button type="button" data-p="${i}">${escapeHtml(p.name)}</button></td><td>${p.games.length}</td><td>${pct(p.s.legePercent,p.n.lege)}</td><td>${pct(p.s.schussPercent,p.n.schuss)}</td><td>${pct(p.s.percent,p.s.total)}</td></tr>`).join('')}</tbody></table>`;
  }
  function detail(p){
    const s=p.s,games=p.games.slice(-MAX_GAMES),n=p.win+p.draw+p.loss;
    return `<div class="stKacheln"><div><b>${p.games.length}</b>${p.games.length===1?'Spiel':'Spiele'}</div><div><b>${s.total}</b>Kugeln</div><div><b>${n?p.win+' – '+p.draw+' – '+p.loss:'–'}</b>Siege – Unentschieden – Niederlagen</div></div>
      <h3>Quote über alle Spiele</h3>${bar('Legen',s.legePercent,p.n.lege,'lege')}${bar('Schießen',s.schussPercent,p.n.schuss,'schuss')}${bar('Gesamt',s.percent,s.total,'lege')}
      <table style="margin-top:10px"><tbody><tr><td>An Eins</td><td>${s.legeAnEins}</td><td>Carreau</td><td>${s.schussKaro}</td></tr><tr><td>Gut</td><td>${s.legeGut}</td><td>Treffer</td><td>${s.schussTreffer}</td></tr><tr><td>Schlecht</td><td>${s.legeSchlecht}</td><td>Loch</td><td>${s.schussLoch}</td></tr></tbody></table>
      <h3>Entwicklung${p.games.length>MAX_GAMES?' in den letzten '+MAX_GAMES+' Spielen':' von Spiel zu Spiel'}</h3>${chart(games)}
      <details><summary>Werte als Tabelle</summary><table><thead><tr><th>Spiel</th><th>Legen</th><th>Schuss</th></tr></thead><tbody>${games.slice().reverse().map(g=>`<tr><td>${escapeHtml(g.date)}</td><td>${pct(g.s.legePercent,g.n.lege)}</td><td>${pct(g.s.schussPercent,g.n.schuss)}</td></tr>`).join('')}</tbody></table></details>`;
  }
  function openStats(){
    const list=collect();
    if(!list.length){showToast('Noch keine gesicherten Spiele. Sichere zuerst ein Spiel.');return}
    const o=dialog('Spielerstatistik',`<div class="st"><p>Zählt alle gesicherten Spiele der Historie. Die Filter gelten hier nicht.</p><select aria-label="Spieler wählen"><option value="">Alle Spieler</option>${list.map((p,i)=>`<option value="${i}">${escapeHtml(p.name)}</option>`).join('')}</select><div class="stInhalt"></div></div>`,[['Schließen',close=>close()]]);
    const select=o.querySelector('select'),body=o.querySelector('.stInhalt');
    const draw=()=>{const p=list[select.value];body.innerHTML=select.value===''?overview(list):detail(p);if(select.value!=='')bindChart(body,p.games.slice(-MAX_GAMES));o.querySelector('.pwaCard').scrollTop=0};
    select.onchange=draw;body.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){select.value=b.dataset.p;draw()}});draw();
  }
  const card=document.createElement('div');card.className='card';
  card.innerHTML='<button type="button" class="statKnopf">📊 Spielerstatistik</button>';card.firstChild.onclick=openStats;
  document.querySelector('#historyView .wrap').prepend(card);

  /* ---------- Letztes Backup: Anzeige und Erinnerung ---------- */
  function lastBackupText(){
    const at=getBackupInfo().at;if(!at)return 'noch nie';
    const day=t=>new Date(t).setHours(0,0,0,0),d=Math.round((day(Date.now())-day(at))/DAY);
    return d<=0?'heute':d===1?'gestern':'vor '+d+' Tagen';
  }
  const label=document.createElement('div');label.className='pwaVersion';
  const refresh=()=>{label.textContent='Letztes Backup: '+lastBackupText();document.querySelector('.backupBar')?.remove()};
  document.getElementById('backupImportInput').before(label);refresh();
  document.addEventListener('fuchs-backup-info',refresh);
  function backupDue(){
    const info=getBackupInfo(),times=state.savedHistories.map(historyTime).filter(Boolean);
    if(!state.savedHistories.length||info.snooze>Date.now())return false;
    if(info.at&&!info.dirty&&!times.some(t=>t>info.at))return false;
    const since=info.at||(times.length?Math.min(...times):Date.now());
    return Date.now()-since>=14*DAY;
  }
  function remind(){
    if(document.querySelector('.pwaUpdate')||!document.getElementById('liveView').classList.contains('hidden')||!backupDue())return;
    const b=document.createElement('div');b.className='pwaUpdate backupBar';
    b.innerHTML='<span></span><button type="button">Später</button><button type="button">Backup machen</button>';
    b.firstChild.textContent='Letztes Backup: '+lastBackupText()+'. Sichere deine neuen Spiele.';
    const [later,now]=b.querySelectorAll('button');
    later.onclick=()=>setBackupInfo({...getBackupInfo(),snooze:Date.now()+7*DAY});
    now.onclick=()=>{b.remove();window.exportAppBackup()};
    document.body.append(b);
  }
  if(!test)setTimeout(remind,3100);
  // Statistik eines Spielers in ein anderes Fenster zeichnen (Info-Seite im Spielerpool).
  function renderStats(name,el){
    const p=collect().find(x=>key(x.name)===key(name));
    if(!p){el.innerHTML='<p>Noch keine gesicherten Spiele.</p>';return}
    el.classList.add('st');el.innerHTML=detail(p);bindChart(el,p.games.slice(-MAX_GAMES));
  }
  window.FuchsExtras={lastBackupText,openStats,renderStats};
})();

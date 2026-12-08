// Duell: macht ein Zwei-Spieler-Spiel (ein iPad) zu einem Spiel über zwei Geräte.
// Braucht netz.js (+ supabase-config.js, supabase.js, qrcode.js). Beide Geräte rechnen mit demselben Spielcode;
// wer am Zug ist, zieht lokal und schickt den ganzen Spielstand. Der höhere Zähler _n gewinnt.
// Nutzung im Spiel:
//   Duell.init({spiel:'muehle', fresh:()=>neuerStand, get:()=>S, set:s=>{S=s}, draw});
//   in tap(): if(!Duell.myTurn(S.turn))return;   nach jedem Zug: Duell.push();
(function () {
  const $ = id => document.getElementById(id);
  const FARBE = ['Weiß', 'Grün'];
  let G, raum = null, host = false, net = null, peers = [], gast = null, status = '', helloT = 0, wartet = true;

  const css = `.dl-over{position:fixed;inset:0;background:rgba(4,20,12,.88);display:flex;align-items:center;justify-content:center;padding:24px;z-index:30}
.dl-over>div{background:var(--green,#1d9053);border-radius:20px;padding:26px 28px;text-align:center;max-width:440px;width:100%}
.dl-over h2{margin:0 0 10px;font-size:28px;font-weight:800;line-height:1.1}.dl-over p{margin:0 0 14px}
.dl-big{width:100%;font-size:20px!important;padding:16px!important;background:#fff!important;color:#0b3b26!important;font-weight:700!important;margin-bottom:14px}
.dl-join{display:flex;gap:8px}.dl-join input{flex:1;font:700 26px Rubik,system-ui,sans-serif;letter-spacing:.25em;text-transform:uppercase;text-align:center;border:0;border-radius:10px;padding:8px;min-height:52px;background:#0b3b26;color:#fff}
.dl-qr{background:#fff;border-radius:14px;padding:10px;width:min(60vw,240px);margin:0 auto 12px}.dl-qr svg{display:block;width:100%;height:auto}
.dl-code{font-size:42px;font-weight:800;letter-spacing:.18em;margin:0 0 6px}.dl-small{font-size:14px;opacity:.85}
.dl-note{background:#5a3b00;color:#ffe2a8;border-radius:10px;padding:8px 12px;font-size:14px;margin-top:12px}
#dl-conn{position:fixed;left:50%;bottom:calc(6px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);font-size:13px;color:#a9c7b5;background:rgba(7,42,27,.85);padding:3px 10px;border-radius:8px;z-index:5;white-space:nowrap}
.player.off{opacity:.5}`;

  function ui() {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    document.body.insertAdjacentHTML('beforeend', `
<div class="dl-over" id="dl-lobby"><div><h2>Gegen ein zweites iPad</h2>
<button class="dl-big" id="dl-create">Neues Spiel eröffnen</button>
<p>oder den Code vom anderen iPad eingeben</p>
<form class="dl-join" id="dl-form"><input id="dl-in" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CODE" aria-label="Spielcode"><button>Beitreten</button></form>
${Netz.online ? '' : '<div class="dl-note">Testmodus ohne Server: klappt nur zwischen zwei Tabs in diesem Browser.</div>'}
</div></div>
<div class="dl-over" id="dl-wait" hidden><div><h2>Warte auf Mitspieler</h2><p>Mit der Kamera des zweiten iPads scannen</p>
<div class="dl-qr" id="dl-qr"></div><div class="dl-code" id="dl-code"></div><p class="dl-small">oder diesen Code im selben Spiel unter „Beitreten“ eingeben</p>
<button id="dl-close" hidden>Schließen</button></div></div>
<div class="dl-over" id="dl-full" hidden><div><h2>Spiel ist schon voll</h2><p>In diesem Raum spielen bereits zwei iPads. Eröffne ein eigenes Spiel.</p><button id="dl-new">Neues Spiel</button></div></div>
<div id="dl-conn" hidden></div>`);
    $('dl-create').onclick = () => start(Netz.code(), true);
    $('dl-form').onsubmit = e => { e.preventDefault(); start($('dl-in').value, false); };
    $('dl-close').onclick = () => { $('dl-close').hidden = true; zeige(); };
    $('dl-new').onclick = () => { location.href = location.pathname; };
    // Knöpfe für ein iPad (Zurück, Neu) passen online nicht; stattdessen den Code zeigen
    ['undo', 'reset'].forEach(id => { const b = $(id); if (b) b.hidden = true; });
    const btns = document.querySelector('.top .btns');
    if (btns) { const b = document.createElement('button'); b.textContent = 'Code'; b.id = 'dl-share'; b.hidden = true; b.onclick = () => { $('dl-close').hidden = false; $('dl-wait').hidden = false; }; btns.appendChild(b); }
  }

  const me = () => (host ? 0 : 1);
  const key = () => 'spielzeit-duell-' + G.spiel + '-' + raum;
  const gegnerDa = () => (host ? !!gast && peers.includes(gast) : peers.length > 0);

  function zeige() {
    if (!raum) return;
    $('dl-wait').hidden = !((host && !gast) || !$('dl-close').hidden);
    const c = $('dl-conn'); c.hidden = false;
    c.textContent = status === 'fehler' ? 'Verbindung gestört. Seite neu laden.'
      : wartet && !host ? 'Verbinde mit dem anderen iPad …'
      : `Raum ${raum} · Du spielst ${FARBE[me()]} · ${gegnerDa() ? 'Mitspieler verbunden' : 'Mitspieler nicht verbunden'}`;
    document.querySelectorAll('.player').forEach(p => { const k = p.id === 'p0' ? 0 : p.id === 'p1' ? 1 : -1; p.classList.toggle('off', k >= 0 && k !== me() && !gegnerDa()); });
  }

  function senden() { const S = G.get(); try { if (host) localStorage.setItem(key(), JSON.stringify(S)); } catch (e) {} net.send('state', { S, gast }); }

  function onMsg(typ, d, von) {
    if (host && typ === 'hello') {
      if (!gast || gast === von || !peers.includes(gast)) { gast = von; senden(); zeige(); }
      else net.send('voll', { an: von });
      return;
    }
    if (typ === 'voll' && d.an === net.id) { clearInterval(helloT); $('dl-full').hidden = false; return; }
    if (typ === 'state') {
      if (host && von !== gast) return;
      if (!host) {
        if (d.gast !== net.id) { if (wartet) { clearInterval(helloT); $('dl-full').hidden = false; } return; }
        if (wartet) { wartet = false; clearInterval(helloT); }
      }
      const S = G.get();
      if (!S || (d.S._n || 0) > (S._n || 0) || wartet) { G.set(d.S); if (host) try { localStorage.setItem(key(), JSON.stringify(d.S)); } catch (e) {} G.draw(); }
      zeige();
    }
  }
  function onPeers(ids) {
    const neu = ids.some(i => !peers.includes(i)); peers = ids;
    if (neu && host && gast && ids.includes(gast)) senden(); // nach Verbindungsabbruch Stand abgleichen
    zeige();
  }
  function onStatus(s) {
    status = s;
    if (s === 'verbunden' && !host) { const hi = () => net.send('hello', {}); hi(); clearInterval(helloT); helloT = setInterval(hi, 2000); }
    zeige();
  }

  function start(code, neu) {
    raum = Netz.sauber(code); if (raum.length < 4) return;
    host = neu || sessionStorage.getItem('duell-rolle-' + G.spiel + raum) === 'host';
    if (host) {
      sessionStorage.setItem('duell-rolle-' + G.spiel + raum, 'host');
      let alt = null; try { alt = JSON.parse(localStorage.getItem(key()) || 'null'); } catch (e) {}
      G.set(alt && alt.b ? alt : Object.assign(G.fresh(0), { _n: 0 })); wartet = false;
    } else { G.set(Object.assign(G.fresh(0), { _n: -1 })); }
    history.replaceState(null, '', '?raum=' + raum);
    $('dl-lobby').hidden = true;
    if (host) { const url = location.href.split(/[?#]/)[0] + '?raum=' + raum; $('dl-qr').innerHTML = Netz.qr(url); $('dl-code').textContent = raum; $('dl-share').hidden = false; }
    document.body.classList.add('duell', host ? 'duell-weiss' : 'duell-gruen');
    const h = document.querySelector('#p' + me() + ' h2'); if (h) h.textContent = 'Du · ' + FARBE[me()];
    net = Netz.join(G.spiel, raum, { onMsg, onPeers, onStatus });
    G.draw(); zeige();
  }

  window.Duell = {
    init(g) {
      G = g; ui();
      const q = new URLSearchParams(location.search).get('raum');
      if (q) start(q, false); else { G.set(Object.assign(G.fresh(0), { _n: -1 })); G.draw(); }
    },
    get me() { return raum ? me() : -1; },
    myTurn(t) { return !!raum && !wartet && t === me(); },
    push() { const S = G.get(); S._n = (S._n || 0) + 1; senden(); zeige(); },
    // neue Runde: beide Geräte dürfen sie auslösen, das Ergebnis ist gleich
    nextRound(S) { if (!raum || wartet) return false; S._n = (G.get()._n || 0) + 1; G.set(S); senden(); G.draw(); return true; }
  };
})();

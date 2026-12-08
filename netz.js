// Netz: Räume für Spiele über zwei oder mehr Geräte. Keine Logins, keine Tabellen, keine Personendaten.
// Online über Supabase Realtime (Broadcast + Presence), ohne Konfiguration im Testmodus über BroadcastChannel
// (nur Tabs desselben Browsers). Nutzung:
//   const r = Netz.join('vier', 'K7QX', {onMsg:(typ,daten,von)=>{}, onPeers:ids=>{}, onStatus:s=>{}});
//   r.send('move', {c:3});  r.id  r.leave()
(function () {
  const cfg = window.LABOR_SUPABASE || {};
  const online = !!(cfg.url && cfg.key && window.supabase);
  const ZEICHEN = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // ohne 0/O, 1/I/L
  let client = null;
  // Geräte-Kennung nur für diese Sitzung, zufällig, nicht personenbezogen
  let id = sessionStorage.getItem('netz-id');
  if (!id) { id = Math.random().toString(36).slice(2, 10); sessionStorage.setItem('netz-id', id); }

  function code(n = 4) { let s = ''; const a = new Uint32Array(n); crypto.getRandomValues(a); for (const v of a) s += ZEICHEN[v % ZEICHEN.length]; return s; }
  function sauber(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); }

  function joinOnline(name, h) {
    client = client || window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: false, autoRefreshToken: false } });
    const ch = client.channel(name, { config: { broadcast: { self: false }, presence: { key: id } } });
    ch.on('broadcast', { event: 'm' }, ({ payload }) => { if (payload && payload.von !== id) h.onMsg(payload.typ, payload.d, payload.von); });
    ch.on('presence', { event: 'sync' }, () => h.onPeers(Object.keys(ch.presenceState()).filter(k => k !== id)));
    ch.subscribe(async st => {
      if (st === 'SUBSCRIBED') { await ch.track({ t: Date.now() }); h.onStatus('verbunden'); }
      else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') h.onStatus('fehler');
      else if (st === 'CLOSED') h.onStatus('getrennt');
    });
    return {
      send: (typ, d) => ch.send({ type: 'broadcast', event: 'm', payload: { typ, d, von: id } }),
      leave: () => client.removeChannel(ch)
    };
  }

  function joinTest(name, h) {
    const bc = new BroadcastChannel(name), peers = new Map();
    const post = (typ, d) => bc.postMessage({ typ, d, von: id });
    const melden = () => h.onPeers([...peers.keys()]);
    bc.onmessage = e => {
      const { typ, d, von } = e.data || {};
      if (!von || von === id) return;
      const neu = !peers.has(von); peers.set(von, Date.now());
      if (typ === '_ping') { if (neu) { melden(); post('_ping'); } return; }
      if (typ === '_bye') { peers.delete(von); melden(); return; }
      if (neu) melden();
      h.onMsg(typ, d, von);
    };
    const takt = setInterval(() => {
      post('_ping'); const jetzt = Date.now(); let weg = false;
      for (const [k, t] of peers) if (jetzt - t > 6000) { peers.delete(k); weg = true; }
      if (weg) melden();
    }, 2000);
    const bye = () => post('_bye');
    addEventListener('pagehide', bye);
    setTimeout(() => { h.onStatus('verbunden'); post('_ping'); }, 50);
    return { send: post, leave: () => { bye(); clearInterval(takt); bc.close(); } };
  }

  window.Netz = {
    online, id, code, sauber,
    join(spiel, raum, h) {
      const name = 'spielzeit-' + spiel + '-' + sauber(raum);
      const r = (online ? joinOnline : joinTest)(name, { onMsg() {}, onPeers() {}, onStatus() {}, ...h });
      r.id = id; return r;
    },
    // QR-Code als SVG-Text (qrcode.js muss geladen sein)
    qr(text) { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
  };
})();

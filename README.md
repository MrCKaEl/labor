# Labor

Testbereich für neue Werkzeuge der Schul-Website, bevor sie nach Spielzeit wandern. Für Schüler-iPads nicht freigegeben.

- `entry.html`: Entry-Ticket, kurze Eingangsumfrage (Live mit QR, Handzeichen, Weitergeben).
- `vier-online.html`: Viererreihe über zwei iPads, Beitritt per QR-Code.
- `schiffe.html`: Schiffe versenken gegen den Computer oder über zwei iPads. Online gehen nur Schüsse und Ergebnisse übers Netz, die Flotte bleibt bis Rundenende auf dem eigenen Gerät.
- `zelle.html`: Versteckspiel in der Pflanzenzelle (Biologie Oberstufe), Teams per QR-Code oder ein Gerät am Beamer. Fachinhalt in `zelle-daten.js`.
- `zelle-3d.html`: dasselbe Spiel in einer begehbaren 3D-Zelle (`zelle-welt.js`, three.js r128 lokal als `three.min.js`). Über das Netz gehen nur Verstecke und Suchversuche, keine laufenden Positionen.

Ohne Anmeldung und ohne Erhebung personenbezogener Daten. Online-Räume laufen über Supabase Realtime (Broadcast, Region Frankfurt), ohne Tabellen. Der Publishable Key in `supabase-config.js` ist öffentlich gedacht.
Bibliotheken lokal: supabase-js (MIT, `supabase.js`), qrcode-generator (MIT, `qrcode.js`). Schrift Rubik lokal (SIL Open Font License).

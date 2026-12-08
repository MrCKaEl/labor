# Labor

Testbereich für neue Werkzeuge der Schul-Website, bevor sie nach Spielzeit wandern. Für Schüler-iPads nicht freigegeben.

- `entry.html`: Entry-Ticket, kurze Eingangsumfrage (Live mit QR, Handzeichen, Weitergeben).
- `vier-online.html`: Viererreihe über zwei iPads, Beitritt per QR-Code.
- `zelle.html`: Versteckspiel in der Pflanzenzelle (Biologie Oberstufe), Teams per QR-Code oder ein Gerät am Beamer. Fachinhalt in `zelle-daten.js`.

Ohne Anmeldung und ohne Erhebung personenbezogener Daten. Online-Räume laufen über Supabase Realtime (Broadcast, Region Frankfurt), ohne Tabellen. Der Publishable Key in `supabase-config.js` ist öffentlich gedacht.
Bibliotheken lokal: supabase-js (MIT, `supabase.js`), qrcode-generator (MIT, `qrcode.js`). Schrift Rubik lokal (SIL Open Font License).

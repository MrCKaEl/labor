// 3D-Welt des Zell-Versteckspiels: begehbare Pflanzenzelle (Low-Poly, three.js r128), Ego-Steuerung für iPad und Tastatur.
// Nicht maßstabsgetreu: Die Spielfigur ist ein Nanoroboter, Organellen sind groß genug, um hineinzuschweben.
// Alle Geräte bauen dieselbe Welt aus einem festen Zufallswert, damit Orte und Strukturen überall gleich sind.
(function () {
  const T = THREE, D = window.ZELLE;
  const SITE = {}; D.areas.forEach(a => a.sites.forEach(s => SITE[s.id] = { ...s, area: a.id, areaName: a.name }));
  const STRUCT = {}; D.structs.forEach(s => STRUCT[s.id] = s);
  let seed = 7; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const V = (x, y, z) => new T.Vector3(x, y, z);

  // ---------- Aussehen der Strukturen ----------
  const G = {
    sphere: new T.SphereGeometry(.7, 10, 8), ico: new T.IcosahedronGeometry(.75, 0), dode: new T.DodecahedronGeometry(.75, 0),
    oct: new T.OctahedronGeometry(.85, 0), tetra: new T.TetrahedronGeometry(.95, 0), box: new T.BoxGeometry(1.1, 1.1, 1.1),
    barrel: new T.CylinderGeometry(.55, .55, 1.3, 8), cyl: new T.CylinderGeometry(.35, .35, 2, 8), cone: new T.ConeGeometry(.65, 1.5, 8),
    torus: new T.TorusGeometry(.6, .22, 6, 12), ring: new T.TorusGeometry(.7, .1, 4, 16), knot: new T.TorusKnotGeometry(.5, .16, 40, 6),
    rod: new T.CylinderGeometry(.14, .14, 3.4, 6), hex: new T.CylinderGeometry(.75, .75, .3, 6), ell: new T.SphereGeometry(.7, 10, 8).scale(1.7, .9, .9), flat: new T.BoxGeometry(1.6, .7, 1.1)
  };
  const STYLE = {
    cellulose: ['rod', 0xeaf7c0], pektin: ['dode', 0xe8c75a], desmotubulus: ['cyl', 0xe2b8cf], sterol: ['tetra', 0xfff3a0],
    hatpase: ['barrel', 0xff9f5a], aquaporin: ['torus', 0x7fd1ff], csc: ['oct', 0xb6f08a], kernpore: ['torus', 0xe3d4f7],
    chromatin: ['knot', 0xb48ee0], rnapol: ['dode', 0x8fe3c8], untereinheit: ['ico', 0xc39be8], ribo80: ['sphere', 0xff6f9e],
    ribo70: ['sphere', 0xffb0c8, .7], chaperon: ['cone', 0x9ad0ff], lipidenzym: ['box', 0xf3e3a0], glykosyl: ['cone', 0xf0c35a],
    porin: ['barrel', 0xffd2b8], atpsynthase: ['atp', 0xffe0a0], komplex4: ['box', 0xe0603a], citrat: ['ico', 0xffa060],
    ringdna: ['ring', 0xc6f06b], tpt: ['barrel', 0x5fd38a], ps2: ['flat', 0x2fbf5a], lhc: ['oct', 0x7be34f],
    plastocyanin: ['sphere', 0x4aa3ff, .6], rubisco: ['dode', 0x9bd66b], staerke: ['ell', 0xf4f0d8, 1.2], vatpase: ['barrel', 0x6fb7ff],
    anthocyan: ['sphere', 0xc040c8], osmotika: ['tetra', 0xffffff, .6], glykolyse: ['ico', 0xffe08a], aktin: ['rod', 0x9bd6c0],
    mikrotubulus: ['cyl', 0x7fe0d0, 1.2], katalase: ['oct', 0xe8a87c],
    phospholipid: ['lipid', 0xf6e7a0], chlorophyll: ['tetra', 0x34c759, .9], glucose: ['hex', 0xfff6c0], mrna: ['knot', 0x7ec8ff, .8],
    exportprotein: ['dode', 0xff9fd0, .9], sauerstoff: ['o2', 0xff6b6b]
  };
  function structMesh(id) {
    const [g, c, s = 1] = STYLE[id] || ['ico', 0xffffff];
    const mat = new T.MeshPhongMaterial({ color: c, emissive: 0x000000, flatShading: true, shininess: 50, specular: 0x333333 });
    let m;
    if (g === 'atp') { m = new T.Group(); const a = new T.Mesh(new T.CylinderGeometry(.2, .2, 1.4, 6), mat); a.position.y = -.3; const b = new T.Mesh(G.sphere, mat); b.position.y = .6; b.scale.setScalar(.85); m.add(a, b); }
    else if (g === 'lipid') { m = new T.Group(); const h = new T.Mesh(G.sphere, mat); h.position.y = .7; h.scale.setScalar(.75); m.add(h); [-.22, .22].forEach(x => { const t = new T.Mesh(new T.CylinderGeometry(.11, .11, 1.5, 5), mat); t.position.set(x, -.5, 0); m.add(t); }); }
    else if (g === 'o2') { m = new T.Group(); [-.45, .45].forEach(x => { const a = new T.Mesh(G.sphere, mat); a.position.x = x; a.scale.setScalar(.8); m.add(a); }); }
    else m = new T.Mesh(G[g], mat);
    m.scale.multiplyScalar(s); m.userData.mat = mat; m.userData.color = c;
    return m;
  }

  // ---------- Szene ----------
  let renderer, scene, cam, root, pickables = [], natives = [], slots = [], extra = {}, particles, memTex, sel = null;
  const B = { x: 59, y: 23, z: 37 };        // Innenraum (Zellmembran)
  const WALL = { x: 62.5, y: 26.5, z: 40.5 }; // Zellwand
  const NOOK = { y: 8, z: 12, x: 70 };       // Blick in die Wand auf der linken Seite

  // Phong mit flachen Flächen: Low-Poly-Look mit Glanzlichtern, auf iPads noch flüssig
  function mat(c, o = 1, side = T.FrontSide) { return new T.MeshPhongMaterial({ color: c, transparent: o < 1, opacity: o, side, depthWrite: o >= 1, flatShading: o >= 1, shininess: o < 1 ? 90 : 40, specular: o < 1 ? 0x556655 : 0x2a2a2a }); }
  function plane(w, h, m, pos, rot) { const p = new T.Mesh(new T.PlaneGeometry(w, h), m); p.position.copy(pos); p.rotation.set(...rot); root.add(p); return p; }
  function add(mesh, pos) { if (pos) mesh.position.copy(pos); root.add(mesh); return mesh; }
  function slot(site, pos) { slots.push({ site, pos }); }

  function canvasTex(n, draw) { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
  // Lipidköpfe in versetzten Reihen, weich gezeichnet, mit durchscheinendem Grund
  function lipidTexture() {
    return canvasTex(128, (x, n) => {
      x.fillStyle = 'rgba(120,140,80,.25)'; x.fillRect(0, 0, n, n);
      for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) {
        const cx = i * 16 + (j % 2) * 8, cy = j * 16 + 8, g = x.createRadialGradient(cx - 2, cy - 2, 1, cx, cy, 6.5);
        g.addColorStop(0, '#fbf3c8'); g.addColorStop(.6, '#cfc070'); g.addColorStop(1, 'rgba(200,180,90,0)');
        x.fillStyle = g; x.beginPath(); x.arc(cx, cy, 5.5, 0, 7); x.fill();
      }
    });
  }
  // Zellwand: gekreuzte Cellulosefibrillen in der grünlichen Matrix
  function wallTexture(base) {
    return canvasTex(128, (x, n) => {
      x.fillStyle = base; x.fillRect(0, 0, n, n); x.lineWidth = 3;
      for (let k = 0; k < 2; k++) for (let i = -n; i < 2 * n; i += 14) {
        x.strokeStyle = k ? 'rgba(230,245,190,.28)' : 'rgba(230,245,190,.18)'; x.beginPath();
        if (k) { x.moveTo(i, 0); x.lineTo(i + n * .6, n); } else { x.moveTo(0, i); x.lineTo(n, i - n * .3); } x.stroke();
      }
    });
  }
  function softDot() {
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.4, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c);
  }

  function buildWall() {
    const tw = wallTexture('#86a64b'), tw2 = wallTexture('#6f9140'); tw.repeat.set(5, 3); tw2.repeat.set(6, 4);
    const w = new T.MeshLambertMaterial({ map: tw }), w2 = new T.MeshLambertMaterial({ map: tw2 });
    const { x, y, z } = WALL;
    plane(2 * z, 2 * y, w, V(x, 0, 0), [0, -Math.PI / 2, 0]);
    plane(2 * x, 2 * z, w2, V(0, y, 0), [Math.PI / 2, 0, 0]);
    plane(2 * x, 2 * z, w2, V(0, -y, 0), [-Math.PI / 2, 0, 0]);
    plane(2 * x, 2 * y, w, V(0, 0, z), [0, Math.PI, 0]);
    plane(2 * x, 2 * y, w, V(0, 0, -z), [0, 0, 0]);
    // linke Wand mit Fenster in die Wandschichten
    const ny = NOOK.y, nz = NOOK.z;
    plane(2 * z, y - ny, w, V(-x, (y + ny) / 2, 0), [0, Math.PI / 2, 0]);
    plane(2 * z, y - ny, w, V(-x, -(y + ny) / 2, 0), [0, Math.PI / 2, 0]);
    plane(z - nz, 2 * ny, w, V(-x, 0, (z + nz) / 2), [0, Math.PI / 2, 0]);
    plane(z - nz, 2 * ny, w, V(-x, 0, -(z + nz) / 2), [0, Math.PI / 2, 0]);
    // Nische: Primärwand mit Cellulosefasern, dahinter die Mittellamelle (gelb), Plasmodesmos quer hindurch
    const nx = NOOK.x, d = nx - x, wn = mat(0x9dbb5c);
    plane(2 * nz, d, wn, V(-(x + nx) / 2, ny, 0), [Math.PI / 2, 0, Math.PI / 2]);
    plane(2 * nz, d, wn, V(-(x + nx) / 2, -ny, 0), [-Math.PI / 2, 0, Math.PI / 2]);
    plane(d, 2 * ny, wn, V(-(x + nx) / 2, 0, nz), [0, Math.PI, 0]);
    plane(d, 2 * ny, wn, V(-(x + nx) / 2, 0, -nz), [0, 0, 0]);
    plane(2 * nz, 2 * ny, mat(0xd8c06a), V(-nx, 0, 0), [0, Math.PI / 2, 0]);
    const fib = mat(0xeaf7c0);
    for (let i = 0; i < 9; i++) { const f = add(new T.Mesh(new T.CylinderGeometry(.18, .18, 2 * nz, 5), fib), V(-63.5 - (i % 3) * 1.6, -6 + i * 1.5, 0)); f.rotation.x = Math.PI / 2; f.rotation.y = (i % 2 ? .3 : -.3); }
    const pd = add(new T.Mesh(new T.CylinderGeometry(1.6, 1.6, nx - B.x + 2, 10, 1, true), mat(0x0f5434, 1, T.DoubleSide)), V(-(nx + B.x) / 2, -4, 7)); pd.rotation.z = Math.PI / 2;
    const dt = add(new T.Mesh(new T.CylinderGeometry(.35, .35, nx - B.x + 2, 6), mat(0xe2b8cf)), V(-(nx + B.x) / 2, -4, 7)); dt.rotation.z = Math.PI / 2;
    slot('w_primaer', V(-63.5, 3, -6)); slot('w_primaer', V(-65, -2, -2)); slot('w_primaer', V(-64, 5, 6));
    slot('w_mittel', V(-69, 3, -8)); slot('w_mittel', V(-69, -5, -3)); slot('w_mittel', V(-69, 5, 9));
    slot('w_plasmo', V(-63.5, -4, 7)); slot('w_plasmo', V(-67, -4, 7));
    // zweiter Plasmodesmos rechts, nur zur Anschauung
    const pd2 = add(new T.Mesh(new T.CylinderGeometry(1.2, 1.2, WALL.x - B.x + .4, 8, 1, true), mat(0x0f5434, 1, T.DoubleSide)), V((WALL.x + B.x) / 2, 6, -20)); pd2.rotation.z = Math.PI / 2;
    const dt2 = add(new T.Mesh(new T.CylinderGeometry(.3, .3, WALL.x - B.x + .4, 6), mat(0xe2b8cf)), V((WALL.x + B.x) / 2, 6, -20)); dt2.rotation.z = Math.PI / 2;
    slot('w_plasmo', V(60.5, 6, -20));
  }

  function buildMembrane() {
    memTex = lipidTexture(); memTex.repeat.set(16, 7);
    const m = new T.MeshLambertMaterial({ map: memTex, transparent: true, opacity: .45, depthWrite: false, side: T.FrontSide });
    const { x, y, z } = B; const X = x + 1, Y = y + 1, Z = z + 1;
    plane(2 * Z, 2 * Y, m, V(X, 0, 0), [0, -Math.PI / 2, 0]); plane(2 * Z, 2 * Y, m, V(-X, 0, 0), [0, Math.PI / 2, 0]);
    plane(2 * X, 2 * Z, m, V(0, Y, 0), [Math.PI / 2, 0, 0]); plane(2 * X, 2 * Z, m, V(0, -Y, 0), [-Math.PI / 2, 0, 0]);
    plane(2 * X, 2 * Y, m, V(0, 0, Z), [0, Math.PI, 0]); plane(2 * X, 2 * Y, m, V(0, 0, -Z), [0, 0, 0]);
    [V(59, 8, 10), V(59, -10, -22), V(-59, 14, 24), V(20, 23, 20), V(-20, -23, -10), V(35, -23, 25), V(10, 5, 37), V(-30, -6, -37), V(45, 15, -37)].forEach(p => slot('m', p));
  }

  function buildNucleus() {
    const c = V(-36, 0, 10);
    add(new T.Mesh(new T.SphereGeometry(11, 18, 12), mat(0x8e6fbf, .3, T.DoubleSide)), c);
    add(new T.Mesh(new T.SphereGeometry(3.5, 12, 8), mat(0x3a2560, .85)), V(-34, 2, 10));
    const ring = new T.TorusGeometry(.9, .25, 5, 10), rm = mat(0xd8c6f0);
    for (let i = 0; i < 26; i++) { const th = Math.acos(1 - 2 * (i + .5) / 26), ph = i * 2.4; const n = V(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)); const r = add(new T.Mesh(ring, rm), c.clone().addScaledVector(n, 11)); r.lookAt(c); }
    [V(1, .3, 0), V(-.4, .8, .4), V(.2, -.6, -.8), V(-.7, -.3, .6)].forEach(n => slot('k_huelle', c.clone().addScaledVector(n.normalize(), 11.6)));
    [V(-40, -4, 6), V(-31, -5, 14), V(-39, 4, 15)].forEach(p => slot('k_plasma', p));
    slot('k_nucleolus', V(-34, 5.8, 10)); slot('k_nucleolus', V(-30.4, 2, 11));
  }
  function buildER() {
    // raues ER: drei Zisternen aus je zwei Membranplatten, außen mit Ribosomen
    const pm = mat(0xd98fb0, .75, T.DoubleSide), rib = [];
    [-22.5, -19.5, -16.5].forEach((x, i) => {
      [-.7, .7].forEach(o => { const p = add(new T.Mesh(new T.BoxGeometry(.25, 15 - i * 2, 13 - i * 2), pm), V(x + o, 0, 10)); });
      for (let k = 0; k < 40; k++) rib.push(V(x + (k % 2 ? 1.05 : -1.05), -6 + rnd() * (12 - i * 2), 4.5 + i + rnd() * (11 - i * 2)));
      slot('r_lumen', V(x, -3 + i * 3, 8 + i));
    });
    const im = new T.InstancedMesh(new T.SphereGeometry(.28, 6, 4), mat(0x6e2246), rib.length), M = new T.Matrix4();
    rib.forEach((p, i) => { M.makeTranslation(p.x, p.y, p.z); im.setMatrixAt(i, M); }); root.add(im);
    [V(-24.2, 3, 7), V(-14.8, -2, 12), V(-17.8, 4, 6), V(-21, -6, 14)].forEach(p => slot('r_membran', p));
    // glattes ER: verzweigte Röhren
    const sm = mat(0xe2b8cf);
    [[V(-48, 14, -20), 0], [V(-42, 16, -14), 1.2], [V(-38, 12, -22), 2.1], [V(-46, 18, -26), .6]].forEach(([p, r]) => { const t = add(new T.Mesh(new T.TorusGeometry(4, .6, 6, 14, Math.PI * 1.3), sm), p); t.rotation.set(r, r * 2, 0); });
    [V(-48, 18, -20), V(-38, 12, -18), V(-44, 14, -27)].forEach(p => slot('s', p));
  }
  function buildGolgi() {
    const gm = mat(0xf0c35a, .9), c = V(-30, -13, -22);
    for (let i = 0; i < 5; i++) { const d = add(new T.Mesh(new T.CylinderGeometry(5.5 - Math.abs(i - 2) * .6, 5.5 - Math.abs(i - 2) * .6, .45, 14), gm), V(c.x, c.y + i * 1.6, c.z)); d.rotation.z = .15; }
    const vm = mat(0xf0c35a);
    const ves = [V(-24, -8, -20), V(-36, -7, -25), V(-25, -14, -27), V(-33, -16, -17), V(-22, -11, -15)];
    ves.forEach(p => add(new T.Mesh(new T.SphereGeometry(1.1, 8, 6), vm), p));
    [V(-30, -12.2, -21), V(-29, -9, -23), V(-31, -10.6, -20)].forEach(p => slot('g_zisterne', p));
    [V(-24, -6.3, -20), V(-36, -5.3, -25), V(-22, -9.3, -15)].forEach(p => slot('g_vesikel', p));
  }
  function buildMito(p, ry) {
    const g = new T.Group(); g.position.copy(p); g.rotation.y = ry; root.add(g);
    const outer = new T.Mesh(new T.SphereGeometry(1, 14, 10), mat(0xc8643b, .3, T.DoubleSide)); outer.scale.set(8, 3.6, 3.6); g.add(outer);
    const cm = mat(0xe88a5c, .9, T.DoubleSide);
    for (let i = -3; i <= 3; i++) { const c = new T.Mesh(new T.BoxGeometry(.3, 4, 4.4), cm); c.position.set(i * 2, i % 2 ? 1 : -1, 0); g.add(c); }
    const w = v => v.applyAxisAngle(V(0, 1, 0), ry).add(p);
    slot('mi_aussen', w(V(2.5, 3.6, 0))); slot('mi_innen', w(V(-1.6, -1.5, 0))); slot('mi_matrix', w(V(3, .5, 1.2)));
  }
  function buildChloro(p, ry) {
    const g = new T.Group(); g.position.copy(p); g.rotation.y = ry; root.add(g);
    const outer = new T.Mesh(new T.SphereGeometry(1, 16, 10), mat(0x2e8b3e, .28, T.DoubleSide)); outer.scale.set(10, 4.8, 5.6); g.add(outer);
    const tm = mat(0x1d6b28, .8), lm = mat(0x123f18);
    [-5, 0, 5].forEach((x, k) => {
      for (let i = 0; i < 5; i++) { const d = new T.Mesh(new T.CylinderGeometry(1.7, 1.7, .4, 10), tm); d.position.set(x, -1.6 + i * .8, k === 1 ? 1 : -.8); g.add(d); }
    });
    const st = new T.Mesh(new T.BoxGeometry(10, .15, .6), lm); st.position.set(0, 0, 0); g.add(st);
    const w = v => v.applyAxisAngle(V(0, 1, 0), ry).add(p);
    slot('c_huelle', w(V(0, 4.9, 0))); slot('c_thyl', w(V(-5, 2.1, -.8))); slot('c_thyl', w(V(2.1, 0, 1)));
    slot('c_lumen', w(V(5, .4, -.8))); slot('c_stroma', w(V(-2.5, 2.4, 2.5))); slot('c_stroma', w(V(2.5, -2.6, -2.5)));
  }
  function buildVacuole() {
    const c = V(18, 0, 4), r = V(26, 16, 22);
    const v = add(new T.Mesh(new T.SphereGeometry(1, 24, 16), mat(0x6fc3e0, .2, T.DoubleSide)), c); v.scale.copy(r);
    [V(1, 0, 0), V(-.5, .6, .4), V(.2, -.7, -.6), V(0, .3, 1)].forEach(n => { n.normalize(); slot('v_tono', V(c.x + n.x * r.x, c.y + n.y * r.y, c.z + n.z * r.z)); });
    [V(10, 4, 0), V(24, -5, 8), V(18, 6, 14), V(28, 2, -6)].forEach(p => slot('v_saft', p));
  }
  function buildCyto() {
    // Aktinkabel um die Vakuole, Mikrotubuli unter der Membran, Teilchen der Plasmaströmung
    const am = mat(0x9bd6c0), loop = [];
    for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; loop.push(V(18 + 35 * Math.cos(a), -4 + 3 * Math.sin(a * 2), 4 + 29 * Math.sin(a))); }
    const curve = new T.CatmullRomCurve3(loop, true);
    add(new T.Mesh(new T.TubeGeometry(curve, 96, .22, 5, true), am));
    const mt = mat(0x7fe0d0);
    for (let i = 0; i < 6; i++) { const t = add(new T.Mesh(new T.CylinderGeometry(.4, .4, 60, 6), mt), V(-10 + i * 9, 22, -8 + (i % 2) * 6)); t.rotation.set(Math.PI / 2, 0, .4); }
    slot('y_skelett', V(-1, 22, 8)); slot('y_skelett', V(53, -1, 4)); slot('y_skelett', V(18, -2, 33)); slot('y_skelett', V(26, 22, -20));
    [V(-10, 5, -28), V(0, -15, 15), V(45, 18, 5), V(-50, -10, -5), V(-10, 18, 30), V(50, -10, -12)].forEach(p => slot('y_sol', p));
    const n = 260, pos = new Float32Array(n * 3), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    particles = { pts: new T.Points(geo, new T.PointsMaterial({ color: 0xd8ffd0, size: .75, map: softDot(), transparent: true, opacity: .8, depthWrite: false, blending: T.AdditiveBlending })), curve, u: Array.from({ length: n }, () => rnd()), off: Array.from({ length: n }, () => V(rnd() * 4 - 2, rnd() * 4 - 2, rnd() * 4 - 2)) };
    root.add(particles.pts);
  }
  function buildPerox(p) { add(new T.Mesh(new T.SphereGeometry(2.4, 10, 8), mat(0xe8a87c, .35, T.DoubleSide)), p); slot('p', p.clone()); }

  // Zellverbund: Alle Zellen haben denselben Bauplan, ungerade Zellen sind gespiegelt, und jede Zelle bekommt
  // ihre eigenen Strukturen aus einem festen Zufallswert. Gezeichnet wird nur die Zelle, in der man gerade ist.
  let cell = 0, cells = 1, lk = false; // lk: Niveau Leistungskurs, sonst nur Strukturen der E-Phase
  const mz = c => c % 2 ? -1 : 1;
  const toWorld = (v, c = cell) => V(v.x, v.y, v.z * mz(c));
  const genCache = {};
  function gen(c) {
    if (genCache[c]) return genCache[c];
    let sd = 1000 + c * 7919; const r = () => { sd |= 0; sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const bySite = {}; D.structs.filter(s => lk || !s.lk).forEach(s => s.sites.forEach(si => (bySite[si] = bySite[si] || []).push(s.id)));
    const out = []; let n = 0;
    slots.forEach(sl => {
      const list = bySite[sl.site]; if (!list) return;
      const k = 1 + (r() < .5 ? 1 : 0);
      for (let i = 0; i < k; i++) {
        const st = list[(r() * list.length) | 0];
        const pos = sl.pos.clone().add(i ? V(r() * 2.4 - 1.2, r() * 2.4 - 1.2, r() * 2.4 - 1.2) : V(0, 0, 0));
        out.push({ id: 'c' + c + 'n' + n++, struct: st, site: sl.site, pos, rot: [r() * 6, r() * 6, r() * 6] });
      }
    });
    return genCache[c] = out;
  }
  function populate() {
    natives.forEach(n => { root.remove(n.mesh); }); pickables = pickables.filter(m => !natives.some(n => n.mesh === m));
    natives = gen(cell).map(o => { const m = structMesh(o.struct); m.position.copy(o.pos); m.rotation.set(...o.rot); m.userData.id = o.id; root.add(m); pickables.push(m); return { ...o, mesh: m }; });
  }
  function setCell(c) {
    cell = c; root.scale.z = mz(c); populate();
    for (const id in extra) extra[id].mesh.visible = extra[id].cell === cell;
    if (sel) select(null);
  }

  // ---------- Steuerung ----------
  const ctl = { yaw: Math.PI, pitch: 0, mv: V(0, 0, 0), keys: {}, on: true, orbit: false, orbitT: 0, look: null, joy: null };
  const SPAWN = V(-8, 2, -30);
  // Spielfigur: Position P, Kamera schwebt dahinter (Third Person)
  const P = SPAWN.clone(), BACK = V(0, 1.3, 5.2);
  let avatar = null, avatarForm = 'x', avatarOn = true, frozen = false;
  function botMesh(body = 0xf2f7f4) {
    const g = new T.Group(), w = new T.MeshLambertMaterial({ color: body }), c = new T.MeshBasicMaterial({ color: 0x40e0ff });
    g.add(new T.Mesh(new T.SphereGeometry(.55, 12, 8), w));
    const r = new T.Mesh(new T.TorusGeometry(.8, .08, 4, 18), new T.MeshLambertMaterial({ color: 0xc6f06b })); r.rotation.x = Math.PI / 2; g.add(r);
    const e = new T.Mesh(new T.BoxGeometry(.5, .16, .1), c); e.position.set(0, .12, -.52); g.add(e);
    [-1, 1].forEach(s => { const f = new T.Mesh(new T.ConeGeometry(.12, .5, 5), w); f.position.set(s * .5, -.45, .1); f.rotation.z = s * .5; g.add(f); });
    return g;
  }
  // Andere Spieler (nur Sucher), gemeldet etwa einmal pro Sekunde und weich nachgezogen
  const ghosts = {};
  let observe = null, obsT = 0;
  function setAvatar(form) {
    if (form === avatarForm && avatar) return; avatarForm = form;
    if (avatar) scene.remove(avatar);
    avatar = form ? structMesh(form) : botMesh(); avatar.userData.base = avatar.rotation.clone(); scene.add(avatar);
  }
  const joyEl = document.createElement('div'), knob = document.createElement('div');
  function bounds(p) {
    const inNook = Math.abs(p.y) < NOOK.y - 1 && Math.abs(p.z) < NOOK.z - 1;
    p.x = Math.min(B.x + 2.5, Math.max(inNook ? -NOOK.x + 1 : -B.x - 2.5, p.x));
    p.y = Math.min(B.y + 2.5, Math.max(-B.y - 2.5, p.y)); p.z = Math.min(B.z + 2.5, Math.max(-B.z - 2.5, p.z));
  }
  function setupControls(el) {
    joyEl.className = 'joy'; knob.className = 'knob'; joyEl.appendChild(knob); joyEl.hidden = true; el.appendChild(joyEl);
    el.addEventListener('pointerdown', e => {
      if (!ctl.on || e.target.closest('button,.blind')) return; el.setPointerCapture(e.pointerId);
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const t = { id: e.pointerId, x0: x, y0: y, x, y, t: performance.now(), moved: 0 };
      // Ein neuer Finger übernimmt immer seine Bildhälfte. So bleibt nichts hängen, wenn iOS
      // ein pointerup verschluckt (Systemgeste, Mitteilung, dritter Finger).
      if (x < r.width * .4 && e.pointerType !== 'mouse') { ctl.joy = t; joyEl.hidden = false; joyEl.style.left = (x - 60) + 'px'; joyEl.style.top = (y - 60) + 'px'; knob.style.transform = ''; ctl.mv.set(0, 0, 0); }
      else ctl.look = t;
      ctl.orbit = false; if (observe) { observe = null; API.onObserveEnd && API.onObserveEnd(); }
    });
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (ctl.joy && ctl.joy.id === e.pointerId) {
        let dx = x - ctl.joy.x0, dy = y - ctl.joy.y0; const l = Math.hypot(dx, dy), m = 50; if (l > m) { dx *= m / l; dy *= m / l; }
        knob.style.transform = `translate(${dx}px,${dy}px)`; ctl.mv.set(dx / m, 0, dy / m); ctl.joy.moved = Math.max(ctl.joy.moved, l);
      } else if (ctl.look && ctl.look.id === e.pointerId) {
        const dx = x - ctl.look.x, dy = y - ctl.look.y; ctl.look.x = x; ctl.look.y = y; ctl.look.moved += Math.abs(dx) + Math.abs(dy);
        ctl.yaw -= dx * .005; ctl.pitch = Math.max(-1.45, Math.min(1.45, ctl.pitch - dy * .005));
      }
    });
    const up = e => {
      const r = el.getBoundingClientRect();
      for (const k of ['joy', 'look']) {
        const t = ctl[k]; if (!t || t.id !== e.pointerId) continue;
        if (t.moved < 10 && performance.now() - t.t < 400) pick(e.clientX - r.left, e.clientY - r.top, r);
        if (k === 'joy') { joyEl.hidden = true; ctl.mv.set(0, 0, 0); }
        ctl[k] = null;
      }
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
    // Beim Verlassen der Seite oder einem Systemdialog alle Finger freigeben
    const reset = () => { ctl.joy = ctl.look = null; ctl.mv.set(0, 0, 0); joyEl.hidden = true; ctl.keys = {}; };
    addEventListener('blur', reset); document.addEventListener('visibilitychange', reset);
    el.addEventListener('gesturestart', e => e.preventDefault()); el.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('keydown', e => { if (e.target.tagName !== 'INPUT') ctl.keys[e.code] = true; });
    addEventListener('keyup', e => { ctl.keys[e.code] = false; });
  }
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  function pick(x, y, r) {
    ndc.set(x / r.width * 2 - 1, -(y / r.height) * 2 + 1); ray.setFromCamera(ndc, cam); ray.far = 27;
    const hit = ray.intersectObjects(pickables.filter(m => m.visible), true)[0];
    let o = hit && hit.object; while (o && !o.userData.id) o = o.parent;
    select(o || null);
  }
  function info(o) { const id = o.userData.id; const x = id[0] === 'n' ? natives.find(n => n.id === id) : extra[id]; return x ? { id, struct: x.struct, site: x.site, name: STRUCT[x.struct].name, siteName: SITE[x.site].name } : null; }
  function select(o) {
    if (sel) sel.userData.mat.emissive.setHex(sel.userData.mark === 'mine' ? 0x335500 : 0);
    sel = o; if (sel) sel.userData.mat.emissive.setHex(0x557700);
    API.onSelect(sel ? info(sel) : null);
  }

  // ---------- Schleife ----------
  let last = 0, inited = false;
  const fwd = V(0, 0, 0), right = V(0, 0, 0);
  function frame(ts) {
    const dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts;
    if (observe && !ctl.orbit) {
      obsT += dt;
      let tp = null, yaw = 0;
      if (observe.ghost && ghosts[observe.ghost]) { const g = ghosts[observe.ghost]; tp = g.mesh.position; yaw = g.mesh.rotation.y; cam.position.copy(tp).add(V(0, 2.2, 7).applyAxisAngle(V(0, 1, 0), yaw)); }
      else if (observe.spot) { tp = V(...observe.spot); const a = obsT * .3; cam.position.copy(tp).add(V(Math.cos(a) * 11, 4, Math.sin(a) * 11)); }
      if (tp) cam.lookAt(tp);
    } else if (ctl.orbit) {
      ctl.orbitT += dt * .08; scene.fog.near = 120; scene.fog.far = 320; cam.position.set(Math.cos(ctl.orbitT) * 110, 55, Math.sin(ctl.orbitT) * 110); cam.lookAt(0, 0, 0);
    } else {
      scene.fog.near = 40; scene.fog.far = 150;
      cam.rotation.set(ctl.pitch, ctl.yaw, 0, 'YXZ');
      const k = ctl.keys; let mx = ctl.mv.x, mz = ctl.mv.z, my = 0;
      if (ctl.on) { if (k.KeyW || k.ArrowUp) mz = -1; if (k.KeyS || k.ArrowDown) mz = 1; if (k.KeyA || k.ArrowLeft) mx = -1; if (k.KeyD || k.ArrowRight) mx = 1; if (k.KeyE || k.Space) my = 1; if (k.KeyQ) my = -1; }
      else { mx = mz = 0; }
      if (mx || mz || my) {
        if (!frozen) {
          cam.getWorldDirection(fwd); right.crossVectors(fwd, cam.up).normalize();
          const sp = 13 * dt; P.addScaledVector(fwd, -mz * sp).addScaledVector(right, mx * sp); P.y += my * sp; bounds(P);
          API.onMove && API.onMove();
        }
      }
      cam.position.copy(P).add(BACK.clone().applyEuler(cam.rotation));
    }
    if (particles && !still) {
      const a = particles.pts.geometry.attributes.position, tmp = V(0, 0, 0);
      for (let i = 0; i < particles.u.length; i++) { particles.u[i] = (particles.u[i] + dt * .012) % 1; particles.curve.getPointAt(particles.u[i], tmp).add(particles.off[i]); a.setXYZ(i, tmp.x, tmp.y, tmp.z); }
      a.needsUpdate = true;
      memTex.offset.x += dt * .05; memTex.offset.y = Math.sin(ts / 4000) * .3;
    }
    const now = performance.now();
    for (const id in ghosts) {
      const g = ghosts[id], k = Math.min(1, (now - g.t0) / g.dur);
      g.mesh.position.lerpVectors(g.from, g.to, k); g.mesh.rotation.y = g.yaw; g.mesh.visible = g.cell === cell;
    }
    if (avatar) { avatar.visible = avatarOn && !ctl.orbit && !observe; avatar.position.copy(P); avatar.rotation.set(avatarForm ? .4 : ctl.pitch * .5, ctl.yaw + (avatarForm ? ts / 3000 : 0), 0, 'YXZ'); }
    renderer.render(scene, cam); requestAnimationFrame(frame);
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resize() { const el = renderer.domElement.parentElement, w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }

  const API = {
    SITE, STRUCT, onSelect() { }, onMove: null,
    init(el) {
      if (inited) return; inited = true;
      renderer = new T.WebGLRenderer({ antialias: devicePixelRatio < 2, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5)); el.appendChild(renderer.domElement);
      scene = new T.Scene(); scene.fog = new T.Fog(0x1f6447, 40, 150);
      // Hintergrund mit Verlauf: oben heller, wie Licht von außen durch die Zellwand
      scene.background = (() => { const c = document.createElement('canvas'); c.width = 2; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#3f9a6e'); g.addColorStop(.55, '#1f6447'); g.addColorStop(1, '#0a3220'); x.fillStyle = g; x.fillRect(0, 0, 2, 256); return new T.CanvasTexture(c); })();
      cam = new T.PerspectiveCamera(70, 1, .1, 400); cam.position.copy(SPAWN); setAvatar(null);
      scene.add(new T.HemisphereLight(0xf2fff0, 0x23402f, .8)); const dl = new T.DirectionalLight(0xfff0d2, .7); dl.position.set(30, 50, 20); scene.add(dl);
      const fl = new T.DirectionalLight(0x9fd8ff, .25); fl.position.set(-30, -15, -25); scene.add(fl);
      root = new T.Group(); scene.add(root);
      buildWall(); buildMembrane(); buildNucleus(); buildER(); buildGolgi();
      buildMito(V(-8, 15, -26), .3); buildMito(V(42, -16, -28), -.5); buildMito(V(-48, -14, 28), 1.2);
      buildChloro(V(18, 17, -29), .1); buildChloro(V(2, -16, 30), -.2); buildChloro(V(44, -13, -28) .add(V(-2, 26, 2)), .4); buildChloro(V(46, 10, 30), -.3);
      buildPerox(V(31, 19, -31)); buildVacuole(); buildCyto(); populate();
      setupControls(el); resize(); addEventListener('resize', resize); new ResizeObserver(resize).observe(el);
      requestAnimationFrame(frame);
    },
    natives: () => natives, slots: () => slots.map(s => ({ site: s.site, pos: toWorld(s.pos) })),
    nativeInfo(id) { const m = /^c(\d+)n/.exec(id); if (!m) return null; const o = gen(+m[1]).find(n => n.id === id); return o ? { struct: o.struct, site: o.site, cell: +m[1] } : null; },
    cell: () => cell, cells: () => cells, isOrbit: () => ctl.orbit, setCells(n) { cells = n; if (cell >= n) setCell(0); },
    setLevel(l) { const v = l === 'lk'; if (v === lk) return; lk = v; for (const k in genCache) delete genCache[k]; if (inited) populate(); },
    setCell(c) { if (c !== cell) setCell(c); },
    // Ausgänge in der Nähe: Plasmodesmen links und rechts, Golgi-Vesikel für die Exocytose
    exits() {
      const out = [], L = toWorld(V(-60, -4, 7)), R = toWorld(V(60, 6, -20));
      if (P.distanceTo(L) < 5) out.push({ kind: 'plasmo', dir: -1 });
      if (P.distanceTo(R) < 5) out.push({ kind: 'plasmo', dir: 1 });
      if (slots.some(s => s.site === 'g_vesikel' && toWorld(s.pos).distanceTo(P) < 4.5)) out.push({ kind: 'exo' });
      return out;
    },
    goCell(c, kind, dir) {
      setCell(c);
      const a = kind === 'plasmo' ? (dir > 0 ? V(-56, -4, 7) : V(56, 6, -20)) : (dir > 0 ? V(-54, 10, -15) : V(54, -8, 15));
      P.copy(toWorld(a)); ctl.yaw = dir > 0 ? -Math.PI / 2 : Math.PI / 2; ctl.pitch = 0; ctl.orbit = false;
    },
    // versteckte Strukturen der Verstecker: [{k, struct, site, pos:[x,y,z]}]
    setExtra(list) {
      for (const id in extra) { scene.remove(extra[id].mesh); pickables = pickables.filter(m => m !== extra[id].mesh); }
      extra = {};
      (list || []).forEach(o => { const m = structMesh(o.struct), id = 'h' + o.k; m.position.set(...o.pos); m.rotation.set(o.k * 1.3, o.k * 2.1, o.k * .7); m.userData.id = id; m.visible = (o.cell || 0) === cell; scene.add(m); pickables.push(m); extra[id] = { cell: 0, ...o, mesh: m }; });
    },
    // Markierungen: gesucht (grau), gefunden (weißer Ring), mein Versteck (leuchtet)
    mark(id, how) {
      const o = id[0] === 'n' ? natives.find(n => n.id === id) : extra[id]; if (!o) return; const m = o.mesh, mt = m.userData.mat;
      m.userData.mark = how;
      mt.color.setHex(how === 'searched' ? 0x5c6b62 : m.userData.color); mt.emissive.setHex(how === 'mine' ? 0x335500 : how === 'found' ? 0x444444 : 0);
      if (how === 'found' && !m.userData.ring) { const r = new T.Mesh(new T.TorusGeometry(1.4, .12, 4, 16), new T.MeshBasicMaterial({ color: 0xffffff })); m.add(r); m.userData.ring = r; }
    },
    clearMarks() { natives.forEach(n => this.mark(n.id, null)); },
    nearest() { const p = P; let best = null; for (const s of slots) { const d = toWorld(s.pos).distanceTo(p); if (!best || d < best.d) best = { site: s.site, d }; } return best; },
    pos() { return [+P.x.toFixed(2), +P.y.toFixed(2), +P.z.toFixed(2)]; },
    setForm(f) { setAvatar(f || null); }, showAvatar(on) { avatarOn = on; }, freeze(on) { frozen = on; },
    controls(on) { ctl.on = on; if (!on) { ctl.mv.set(0, 0, 0); joyEl.hidden = true; ctl.joy = ctl.look = null; } },
    orbit(on) { ctl.orbit = on; if (!on) { P.copy(SPAWN); ctl.yaw = Math.PI; ctl.pitch = 0; } },
    spawn(c = cell) { if (c !== cell) setCell(c); P.copy(toWorld(SPAWN)); frozen = false; ctl.yaw = mz(c) > 0 ? Math.PI : 0; ctl.pitch = 0; ctl.orbit = false; },
    deselect() { select(null); },
    yaw: () => ctl.yaw,
    ghost(id, p, yaw, c, dur) {
      let g = ghosts[id];
      if (!g) { const m = botMesh(0xff9c7a); m.position.set(...p); scene.add(m); g = ghosts[id] = { mesh: m, from: V(...p), to: V(...p) }; }
      g.from = g.mesh.position.clone(); if (g.cell !== c) g.from.set(...p); g.to = V(...p); g.t0 = performance.now(); g.dur = dur; g.yaw = yaw; g.cell = c;
    },
    ghostDrop(id) { if (ghosts[id]) { scene.remove(ghosts[id].mesh); delete ghosts[id]; } },
    ghostIds: () => Object.keys(ghosts), ghostCell: id => ghosts[id] && ghosts[id].cell,
    observe(o) { observe = o; obsT = 0; if (o) ctl.orbit = false; }, observing: () => observe,
    teleport(p, yaw = ctl.yaw, pitch = 0) { P.set(...p); ctl.yaw = yaw; ctl.pitch = pitch; ctl.orbit = false; },
    camPos: () => P,
    resize
  };
  window.Welt = API;
})();

// Çok oyunculu oyun: oda ekranı, arkadaşların görünmesi, ortak eşya/hedef/uyarı/süre.
// Kurucunun cihazı okulu yürütür (görevliler, eşyalar, süre); katılanlar kendi hareketini yollar, okulu ondan alır.
{
const A = SK.ag, C = SK.cfg.ag, T = (...a) => SK.T(...a), $ = i => document.getElementById(i);
const RENK = ['#f6b420', '#57b6e8', '#ff8a70', '#8fe0b0'];
const LAF = ['Buraya gel!', 'Görevli geliyor!', 'Ben oyalarım!', 'Dolaba koş!', 'Süper!', '♪ Fiyuu!'], LAFD = ['Buraya gel!', 'Görevli geliyor!', 'Ben oyalarım!', 'Dolaba koş!', 'Süper!', 'Islık çal'];
const sayi = (v, a, b, d = 0) => typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d;
let K, oda = false, on = false, ben = 0, gun = 0, kat = 1, kisi = 1, R = {}, uyeler = [], yT = 0, son = 0, lafT = 0, lafC = 0, panel = false, durum = '', kes = false, puan = [0, 0, 0, 0], roleplay = false, hostRole = 'kantinci';
const ad = () => SK.set.ad || T('Oyuncu {0}', ben + 1), kurucu = () => A.kurucu;

/* ---------- oyuncu modelleri ---------- */
const GIYIM = i => ({ shirt: ['#7d2230', '#2f63a8', '#c4553d', '#2f7a63'][i], pants: '#4a5058', hair: ['#2b211b', '#6b3f22', '#1c1a1f', '#b9843f'][i], skin: ['#e8b48c', '#f0c7a4', '#b97a50', '#d89a6e'][i], pack: RENK[i], tie: '#2b3340', skirt: 0 });
function uye(slot) { // kanalın ötesindeki oyuncu
  if (R[slot]) return R[slot]; const m = SK.char(GIYIM(slot)), e = document.createElement('div'); e.className = 'ad'; e.style.color = RENK[slot]; e.append(document.createElement('b'), document.createElement('span')); $('adlar').append(e); K.scene.add(m); m.visible = false;
  return R[slot] = { slot, m, e, ad: T('Oyuncu {0}', slot + 1), x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, yaw: 0, tyaw: 0, cr: 0, h: 0, seat: false, hidden: null, running: false, n: 0, bos: 0, al: false, came: false, out: false, on: false, t: 0, dok: 0, sp: 0, laf: '', lafT: 0, ilk: true };
}
function sil(slot) { const r = R[slot]; if (!r) return; K.scene.remove(r.m); r.m.traverse(o => { if (o.geometry && o.geometry !== SK._sg) o.geometry.dispose(); }); r.e.remove(); delete R[slot]; }
// Oyuncunun kısa hâli: [x, y, z, yön, eğilme, sıçrama, bayraklar, çanta, boş yer, dolap yönü, saklanırken gören görevli]
function hal() { const P = K.P; return [+P.x.toFixed(2), +P.y.toFixed(2), +P.z.toFixed(2), +P.yaw.toFixed(2), +P.cr.toFixed(1), +P.h.toFixed(2), (P.seat ? 1 : 0) | (P.running ? 2 : 0) | (K.aliyor() ? 4 : 0) | (K.came() ? 8 : 0) | (SK.firar.out ? 16 : 0) | (K.st === 'play' ? 32 : 0) | (P.hidden ? 64 : 0), K.bag.length, K.yer(), P.hidden ? P.hidden.s : 0, P.hidden && P.hidden.by ? K.guards().indexOf(P.hidden.by) : -1]; }
function halAl(r, a) {
  if (!Array.isArray(a)) return; const f = sayi(a[6], 0, 127) | 0, g = K.guards()[sayi(a[10], -1, 9, -1)];
  Object.assign(r, { tx: sayi(a[0], -30, 125), ty: sayi(a[1], -1, 9), tz: sayi(a[2], -12, 46), tyaw: sayi(a[3], -1e4, 1e4), cr: sayi(a[4], 0, 1), h: sayi(a[5], 0, 4), seat: !!(f & 1), running: !!(f & 2), al: !!(f & 4), came: !!(f & 8), out: !!(f & 16), on: !!(f & 32), hidden: f & 64 ? { s: sayi(a[9], -1, 1) || 1, by: g } : null, n: sayi(a[7], 0, 10) | 0, bos: sayi(a[8], 0, 10) | 0, t: 0 });
  if (r.ilk || Math.hypot(r.tx - r.x, r.tz - r.z) + Math.abs(r.ty - r.y) > 4) { r.x = r.tx; r.y = r.ty; r.z = r.tz; r.yaw = r.tyaw; r.ilk = false; }
}
function cizR(dt) {
  const k = Math.min(1, dt * 11), P = K.P;
  for (const s in R) {
    const r = R[s], ox = r.x, oz = r.z; r.t += dt; r.dok -= dt; r.lafT -= dt; r.x += (r.tx - r.x) * k; r.y += (r.ty - r.y) * k; r.z += (r.tz - r.z) * k; r.yaw += Math.atan2(Math.sin(r.tyaw - r.yaw), Math.cos(r.tyaw - r.yaw)) * k;
    const v = dt > 0 ? Math.hypot(r.x - ox, r.z - oz) / dt : 0; r.sp += (v - r.sp) * Math.min(1, dt * 9); const hostIsRiza = r.slot === 0 && roleplay && hostRole === 'kantinci'; const gor = !hostIsRiza && !r.ilk && !r.hidden && r.t < 6 && Math.abs(r.y - P.y) < 4.5; r.m.visible = gor;
    if (gor) { r.m.position.set(r.x, r.y + r.h + (r.seat ? .45 - .84 + .03 : 0), r.z); r.m.rotation.y = r.seat ? -Math.PI / 2 : r.yaw + Math.PI; r.m.scale.y = 1 - r.cr * .3; r.m.userData.anim(dt, r.seat ? 0 : r.sp > .25 ? r.sp : 0, r.seat ? 'sit' : r.al ? 'work' : ''); }
    const d = Math.hypot(r.x - P.x, r.z - P.z), e = r.e; if (r.ilk || K.st !== 'play' || Math.abs(r.y - P.y) > 3 || d < .8) { e.style.opacity = 0; continue; }
    const l = r.lafT > 0 ? T(r.laf) : ''; if (e.firstChild.textContent !== r.ad) e.firstChild.textContent = r.ad; const t = l || (r.t > 4 ? T('bağlantı bekleniyor') : r.hidden ? T('saklanıyor') : d > 6 ? Math.round(d) + ' m' : ''); if (e.lastChild.textContent !== t) e.lastChild.textContent = t; e.classList.toggle('laf', !!l); K.proj(e, r.x, r.y + r.h + 2.2 - r.cr * .5 - (r.seat ? .4 : 0), r.z, false);
  }
}
function katlar() { // kat göstergesinde arkadaşların noktaları
  const k = Object.values(R).filter(r => !r.ilk).map(r => r.slot + '' + Math.round(sayi(r.y, 0, 8) / 4)).join(); const f = $('floors'); if (f.dataset.k === k) return; f.dataset.k = k;
  f.querySelectorAll('i').forEach(i => i.remove()); for (const s in R) { const r = R[s]; if (r.ilk) continue; const i = document.createElement('i'); i.style.background = RENK[s]; f.children[2 - Math.round(sayi(r.y, 0, 8) / 4)].append(i); }
}

/* ---------- kurucu ---------- */
const slotBul = id => uyeler.find(u => u.id === id);
const liste = () => uyeler.map(u => ({ s: u.slot, a: u.ad, r: u.r || (u.slot === 0 ? hostRole : 'ogrenci') }));
const ROL = { kantinci: 'Kantinci', ogrenci: 'Öğrenci', ogretmen: 'Öğretmen', mudur: 'Müdür' };
function terfiKontrol(u) { if (!roleplay || !u || u.slot === 0 || !['ogrenci','ogretmen'].includes(u.r)) return; const yeni = puan[u.slot] >= 1500 ? 'mudur' : puan[u.slot] >= 500 ? 'ogretmen' : 'ogrenci'; if (yeni === u.r) return; u.r = yeni; A.herkese({ k: 'pl', l: liste() }); const ad = u.ad; K.msg(T('{0}, {1} rütbesine terfi etti!', ad, ROL[yeni]), 4); }
function duyur() { A.herkese({ k: 'pl', l: liste() }); for (const u of uyeler) if (u.slot) uye(u.slot).ad = u.ad; K.koltuk(); ciz(); }
function kurucuMesaj(id, m) {
  const u = slotBul(id);
  if (m.k === 'gir') {
    if (u) return; if (m.v !== SK.cfg.version) { A.bir(id, { k: 'red', n: 'surum', v: SK.cfg.version }); return A.at(id); } const bos = [1, 2, 3].slice(0, C.max - 1).find(s => !uyeler.some(q => q.slot === s)); if (!bos) { A.bir(id, { k: 'red', n: 'dolu' }); return A.at(id); }
    uyeler.push({ id, slot: bos, ad: A.temizAd(m.a) || T('Oyuncu {0}', bos + 1), r: 'ogrenci' }); A.bir(id, { k: 'tam', s: bos, l: liste(), rp: roleplay, hr: hostRole }); duyur(); if (on) { A.bir(id, baslat()); K.msg(T('{0} oyuna katıldı!', uye(bos).ad)); } return;
  }
  if (!u) return; const r = uye(u.slot); if (m.k === 'ph') { const to = sayi(m.to, 0, 3) | 0; if (to === 0) K.phoneReceive(u.slot, String(m.kind || 'msg'), m.data || {}); else { const target = uyeler.find(q => q.slot === to); if (target) A.bir(target.id, { k: 'ph', from: u.slot, kind: m.kind, data: m.data || {} }); } return; } if (m.k === 'laf') { lafAl(u.slot, m.i); return A.herkese({ k: 'laf', s: u.slot, i: m.i }, id); }
  if (!on) return;
  if (m.k === 'p') halAl(r, m.h);
  else if (m.k === 'al') { const s = K.spots[m.i]; if (!s) return; if (s.item && s.item === m.id) K.put(s, null); else A.bir(id, { k: 'geri', id: m.id }); }
  else if (m.k === 'koy') { puan[u.slot] += sayi(m.v, 0, 3000) | 0; terfiKontrol(u); K.kazan(sayi(m.v, 0, 3000) | 0, sayi(m.n, 0, 10) | 0); skor(); K.msg(T('{0} dolaba {1}₺ koydu.', r.ad, sayi(m.v, 0, 3000) | 0), 2); }
  else if (m.k === 'ses') K.noise(r, sayi(m.r, 0, 16));
  else if (m.k === 'ceza') K.ceza(sayi(m.n, -1, 1) | 0);
  else if (m.k === 'cik') K.bitir();
  else if (m.k === 'ver') { const s = sayi(m.s, 0, 3) | 0; if (m.g) iade(s, m.id); else ver(u.slot, s, m.id); }
}
function baslat() { return { k: 'bas', gun, kat, kisi, t: +K.time.toFixed(2), e: K.spots.map(s => s.item || 0), sk: skorHal(), rp: roleplay, hr: hostRole, l: liste() }; }
const skorHal = () => [K.earned, K.strikes, K.adet, puan];
function skor() { if (on && kurucu()) A.herkese({ k: 'skor', s: skorHal() }); }
function basla() { if (!kurucu()) return; gun = K.save.day; kisi = uyeler.length; kat = 1 + (kisi - 1) * C.hedef; on = true; puan = [0, 0, 0, 0]; kes = true; K.startDay(); kes = false; A.herkese(baslat()); }
function ver(kimden, kime, id) { // eşya uzatma: kurucu yönlendirir
  if (!Object.prototype.hasOwnProperty.call(SK.items, id)) return; if (kime === 0) return K.verildi(id, kimden === ben ? '' : uye(kimden).ad) || iade(kimden, id); const u = uyeler.find(q => q.slot === kime); if (u) A.bir(u.id, { k: 'aldin', id, s: kimden }); else iade(kimden, id);
}
function iade(slot, id) { if (!Object.prototype.hasOwnProperty.call(SK.items, id)) return; if (slot === 0) K.verildi(id, ''); else { const u = uyeler.find(q => q.slot === slot); if (u) A.bir(u.id, { k: 'aldin', id, s: slot }); } }
function yayin() {
  const g = K.guards().map(q => [+q.x.toFixed(2), +q.y.toFixed(2), +q.z.toFixed(2), +q.r.toFixed(2), 'pkc'.indexOf(q.st === 'chase' ? 'k' : q.st === 'check' ? 'c' : 'p'), +Math.max(0, q.sus).toFixed(2), q.tp === K.P ? 0 : q.tp && q.tp.slot !== undefined ? q.tp.slot : -1, +(q.sp || 0).toFixed(1), q.md || '', q.sayT > 0 ? q.text : '', q.ph || '', q.at ? 1 : 0, +Math.min(9, q.seen || 0).toFixed(1)]);
  const p = { 0: hal() }; for (const s in R) if (!R[s].ilk) { const r = R[s]; p[s] = [r.tx, r.ty, r.tz, r.tyaw, r.cr, r.h, (r.seat ? 1 : 0) | (r.running ? 2 : 0) | (r.al ? 4 : 0) | (r.out ? 16 : 0) | (r.on ? 32 : 0) | (r.hidden ? 64 : 0), r.n, r.bos, 0, -1]; }
  A.herkese({ k: 'd', t: +K.time.toFixed(2), g, p });
}

/* ---------- katılan ---------- */
const ST = ['patrol', 'chase', 'check'];
function katilanMesaj(m) {
  son = 0;
  if (m.k === 'red') { const n = m.n === 'surum' ? T('Sürümler farklı. İkiniz de v{0} kurun.', String(m.v).slice(0, 8)) : T('Oda dolu.'); birak(); return ekran(n); }
  if (m.k === 'tam') { ben = sayi(m.s, 1, 3, 1) | 0; oda = true; durum = ''; roleplay = m.rp === true; hostRole = ['kantinci','mudur','ogretmen'].includes(m.hr) ? m.hr : 'kantinci'; }
  if (m.k === 'tam' || m.k === 'pl') { const l = Array.isArray(m.l) ? m.l.slice(0, 4) : []; uyeler = l.map(u => ({ slot: sayi(u && u.s, 0, 3) | 0, ad: A.temizAd(u && u.a) || '?', r: ['kantinci','ogrenci','ogretmen','mudur'].includes(u && u.r) ? u.r : (sayi(u && u.s, 0, 3) === 0 ? hostRole : 'ogrenci') })); for (const s in R) if (!uyeler.some(u => u.slot === +s)) sil(s); for (const u of uyeler) if (u.slot !== ben) uye(u.slot).ad = u.ad; K.koltuk(); return ciz(); }
  if (m.k === 'laf') return lafAl(sayi(m.s, 0, 3) | 0, m.i);
  if (m.k === 'ph') { K.phoneReceive(sayi(m.from, 0, 3) | 0, String(m.kind || 'msg'), m.data || {}); return; }
  if (m.k === 'bas') { roleplay = m.rp === true; hostRole = ['kantinci','mudur','ogretmen'].includes(m.hr) ? m.hr : 'kantinci'; if (Array.isArray(m.l)) uyeler = m.l.map(u => ({ slot: sayi(u && u.s, 0, 3) | 0, ad: A.temizAd(u && u.a) || '?', r: ['kantinci','ogrenci','ogretmen','mudur'].includes(u && u.r) ? u.r : 'ogrenci' })); gun = sayi(m.gun, 0, 9999) | 0; kat = sayi(m.kat, 1, 4, 1); kisi = sayi(m.kisi, 1, 4, 1) | 0; on = true; for (const s in R) R[s].ilk = true; K.startDay(); K.time = sayi(m.t, 0, 999); if (Array.isArray(m.e)) K.spots.forEach((s, i) => { const id = m.e[i]; K.put(s, id && Object.prototype.hasOwnProperty.call(SK.items, id) ? id : null); }); return K.skor(...skorOku(m.sk)); }
  if (!on) return;
  if (m.k === 'd') durumAl(m);
  else if (m.k === 'es') { const s = K.spots[m.i]; if (s) K.put(s, m.id && Object.prototype.hasOwnProperty.call(SK.items, m.id) ? m.id : null); }
  else if (m.k === 'skor') K.skor(...skorOku(m.s));
  else if (m.k === 'geri') K.geri(m.id);
  else if (m.k === 'yak') { const g = K.guards()[sayi(m.g, 0, 9) | 0]; if (g && K.st === 'play') K.caught(g); }
  else if (m.k === 'soru') K.soru();
  else if (m.k === 'aldin') { if (Object.prototype.hasOwnProperty.call(SK.items, m.id)) { const s = sayi(m.s, 0, 3) | 0; if (!K.verildi(m.id, s === ben ? '' : R[s] ? R[s].ad : '') && s !== ben) A.yolla({ k: 'ver', s, id: m.id, g: 1 }); } }
  else if (m.k === 'son') K.son(m.ok === true, sayi(m.n, 0, 2) | 0);
}
const skorOku = a => { a = Array.isArray(a) ? a : []; if (Array.isArray(a[3])) puan = [0, 1, 2, 3].map(i => sayi(a[3][i], 0, 99999) | 0); return [sayi(a[0], 0, 99999) | 0, sayi(a[1], 0, 9) | 0, sayi(a[2], 0, 9999) | 0]; };
function durumAl(m) {
  const t = sayi(m.t, 0, 999); if (t > K.time || K.time - t > 2) K.time = t; const G = K.guards();
  if (Array.isArray(m.g)) m.g.forEach((a, i) => { const g = G[i]; if (!g || !Array.isArray(a)) return; g.hx = sayi(a[0], -30, 125); g.hy = sayi(a[1], -1, 9); g.hz = sayi(a[2], -12, 46); g.hr = sayi(a[3], -1e4, 1e4); const st = ST[sayi(a[4] === 1 ? 1 : a[4] === 2 ? 2 : 0, 0, 2)], tp = a[6] === ben ? K.P : R[a[6]] || null; if (st === 'chase' && g.st !== 'chase' && tp === K.P) K.S.spot(); g.st = st; g.tp = tp; g.sus = sayi(a[5], 0, 1); g.sp = sayi(a[7], 0, 9); g.md = String(a[8]).slice(0, 6); if (a[9]) { g.text = String(a[9]).slice(0, 90); g.sayT = .4; } g.ph = String(a[10]).slice(0, 5); g.at = !!a[11]; g.seen = sayi(a[12], 0, 9); if (Math.hypot(g.hx - g.x, g.hz - g.z) + Math.abs(g.hy - g.y) > 3) { g.x = g.hx; g.y = g.hy; g.z = g.hz; g.r = g.hr; } });
  if (m.p && typeof m.p === 'object') for (const s of [0, 1, 2, 3]) if (s !== ben && m.p[s] && uyeler.some(u => u.slot === s)) halAl(uye(s), m.p[s]);
}
function gorevli(dt) { const k = Math.min(1, dt * 11); for (const g of K.guards()) { if (g.hx === undefined) continue; g.sayT -= dt; g.x += (g.hx - g.x) * k; g.y += (g.hy - g.y) * k; g.z += (g.hz - g.z) * k; g.r += Math.atan2(Math.sin(g.hr - g.r), Math.cos(g.hr - g.r)) * k; g.m.position.set(g.x, g.y, g.z); g.m.rotation.y = g.r; g.m.userData.anim(dt, g.sp, g.md); } }

/* ---------- seslenme ---------- */
function lafAl(slot, i) { i = sayi(i, 0, LAF.length - 1) | 0; const r = R[slot]; if (!r) return; r.laf = LAF[i]; r.lafT = 3.5; if (on && K.st === 'play') { K.S.hm(); if (Math.abs(r.y - K.P.y) > 3 || Math.hypot(r.x - K.P.x, r.z - K.P.z) > 14) K.msg(`${r.ad}: ${T(LAF[i])}`, 2.6); } }
function seslen(i) { panelAc(false); if (!on || lafC > 0 || !LAF[i]) return; lafC = i === 5 ? 6 : 1.5; K.pop(T(LAF[i])); const m = { k: 'laf', i, s: ben }; if (kurucu()) A.herkese(m); else A.yolla(m); if (i === 5) { K.S.whistle(); K.sesim(C.islik); } }
function panelAc(b = !panel) { panel = b && on && K.st === 'play'; if (panel) yaz(); $('laflar').hidden = !panel; }

/* ---------- akış ---------- */
function tick(dt) {
  if (!on) return; const badge = $('rolebadge'); if (badge) { const me = uyeler.find(u => u.slot === ben), myRole = me && me.r || (ben === 0 ? hostRole : 'ogrenci'), earned = puan[ben] || 0, next = myRole === 'ogrenci' ? 500 : myRole === 'ogretmen' ? 1500 : 0; badge.hidden = !roleplay; badge.textContent = roleplay ? 'Rol: ' + (ROL[myRole] || 'Öğrenci') + (next ? ' · Terfi: ' + earned + '/' + next + '₺' : '') : ''; } lafC -= dt; if (panel && K.st !== 'play') panelAc(false); $('blaf').hidden = false; cizR(dt); katlar(); if (!kurucu()) { gorevli(dt); if ((son += dt) > 4 && K.st === 'play') K.msg(T('Kurucu bekleniyor…'), .5); }
  if ((yT += dt) < 1 / C.hiz) return; yT = 0; if (kurucu()) yayin(); else A.yolla({ k: 'p', h: hal() });
}
function birak() { const v = oda || A.acik; on = oda = false; roleplay = false; hostRole = 'kantinci'; ben = 0; kat = kisi = 1; uyeler = []; for (const s in R) sil(s); panel = false; $('laflar').hidden = $('blaf').hidden = true; $('floors').dataset.k = ''; $('floors').querySelectorAll('i').forEach(i => i.remove()); A.kapat(); if (v) K.koltuk(); }
function macBitti() { on = false; panelAc(false); $('blaf').hidden = true; for (const s in R) { R[s].e.style.opacity = 0; R[s].m.visible = false; R[s].ilk = true; } $('floors').dataset.k = 'x'; katlar(); }

/* ---------- oda ekranı ---------- */
let yer = ''; // oda kartı ekrandaysa 'oda'
const HATA = { yok: 'Bu kodla açık oda bulunamadı.', sunucu: 'Bağlantı sunucusuna ulaşılamadı. İnternetini kontrol et.', kopuk: 'Bağlanılamadı. Aynı Wi-Fi ağında ya da başka internetle deneyin.', sayfa: 'Bu sayfa cihazların birbirine bağlanmasına izin vermiyor. Android uygulaması, Linux ya da bilgisayar sürümünde çalışır.' };
function ekran(not) {
  yer = 'giris'; const e = A.engel(); K.menu(); K.G.show(`<div class="card oda"><h2>${T('Arkadaşlarla oyna')}</h2><p>${T('2 ile 4 kişi aynı okulda oynar. Normal çok oyunculu mod veya kurucunun rol seçtiği Roleplay odası kurabilirsin.')}</p>
  ${e ? `<p class="uy">${T(HATA[e])}</p><p>${T('İndirme')}: <a href="https://github.com/Denizstyy/steal-from-kantin" target="_blank" rel="noopener">github.com/Denizstyy/steal-from-kantin</a></p>` : `<label for="o-ad">${T('Takma adın')}<input id="o-ad" maxlength="12" autocomplete="off" spellcheck="false"></label><label for="o-mod">Oda modu<select id="o-mod"><option value="normal">Normal çok oyunculu</option><option value="roleplay">Roleplay</option></select></label><label for="o-rol">Kurucunun rolü (yalnızca Roleplay)</label><select id="o-rol"><option value="kantinci">Kantinci</option><option value="mudur">Müdür</option><option value="ogretmen">Öğretmen</option></select><div class="iki"><button id="o-kur" class="red">${T('Oda kur')}</button><span>${T('veya')}</span><input id="o-kod" maxlength="${C.kod}" placeholder="${T('Kod')}" aria-label="${T('Oda kodu')}" autocomplete="off" autocapitalize="characters" spellcheck="false"><button id="o-kat">${T('Katıl')}</button></div><p id="o-not" class="uy" role="status"></p><p class="diag">${T('Gerçek adını yazma. Kodu yalnızca tanıdıklarınla paylaş: bağlanan cihazlar birbirinin internet adresini görebilir.')}</p>`}
  <div class="btns"><button id="bk" class="quiet">${T('Ana menü')}</button></div></div>`); K.G.on('bk', K.title); if (e) return;
  $('o-ad').value = SK.set.ad; if (not) $('o-not').textContent = not; const kaydet = () => { SK.set.ad = A.temizAd($('o-ad').value); SK.store.writeSettings(SK.set); };
  K.G.on('o-kur', () => { kaydet(); roleplay = $('o-mod').value === 'roleplay'; hostRole = ['kantinci','mudur','ogretmen'].includes($('o-rol').value) ? $('o-rol').value : 'kantinci'; bekle('Oda kuruluyor…'); A.kur({ acildi() { oda = true; ben = 0; uyeler = [{ id: 0, slot: 0, ad: ad(), r: hostRole }]; ciz(); }, geldi() { }, mesaj: kurucuMesaj, gitti(id) { const u = slotBul(id); if (!u) return; uyeler = uyeler.filter(q => q !== u); sil(u.slot); if (on) K.msg(T('{0} ayrıldı.', u.ad)); duyur(); }, hata: ters }); });
  const kat_ = () => { kaydet(); const k = A.temizKod($('o-kod').value); if (k.length !== C.kod) { $('o-not').textContent = T('Kod {0} harf ya da rakamdan oluşur.', C.kod); return; } bekle('Odaya bağlanılıyor…'); A.katil(k, { acildi() { A.yolla({ k: 'gir', a: SK.set.ad, v: SK.cfg.version }); }, mesaj: katilanMesaj, gitti() { birak(); K.koptu(); ekran(T('Kurucu odadan çıktı ya da bağlantı koptu.')); }, hata: ters }); };
  K.G.on('o-kat', kat_); $('o-kod').onkeydown = e => { if (e.key === 'Enter') kat_(); };
}
function ters(t) { birak(); ekran(T(HATA[t])); }
function bekle(t) { yer = 'bekle'; K.G.show(`<div class="card oda"><h2>${T(t)}</h2><div class="btns"><button id="bk" class="quiet">${T('Vazgeç')}</button></div></div>`); K.G.on('bk', () => { birak(); ekran(); }); }
function kisiler() { const rol = u => roleplay ? (ROL[u.r || (u.slot === 0 ? hostRole : 'ogrenci')] || 'Öğrenci') : (u.slot === 0 ? 'Kurucu' : 'Oyuncu'); return `<ul class="kisi">${uyeler.map(u => `<li><i style="background:${RENK[u.slot]}"></i>${K.esc(u.ad)}${u.slot === ben ? ` (${T('sen')})` : ''} · ${rol(u)}${puan[u.slot] ? ` · <b class="pu">${puan[u.slot]}₺</b>` : ''}</li>`).join('')}</ul>`; }
function ciz() { // oda kartı ya da gün sonu kartındaki liste
  if (on || !oda) return; if (K.st === 'end') { K.sonCiz(); return; } yer = 'oda'; K.menu();
  K.G.show(`<div class="card oda"><h2>${T('Oda')}</h2><p>${T('Oda kodu')}</p><div class="iki"><div class="kod" id="o-k"></div><button id="o-kop">${T('Kopyala')}</button></div>${kisiler()}<p>${kurucu() ? uyeler.length < 2 ? T('Arkadaşların bu kodu yazıp katılsın. Hepinizde aynı sürüm olmalı.') : T('Gün: {0}. Hazırsanız başlat.', K.gunAdi(K.save.day)) : T('Kurucunun başlatması bekleniyor…')}</p><div class="btns">${kurucu() ? `<button id="go" class="red" ${uyeler.length < 2 ? 'disabled' : ''}>${T('Başlat')}</button>` : ''}<button id="bk" class="quiet">${T('Odadan çık')}</button></div></div>`);
  $('o-k').textContent = A.kod; K.G.on('o-kop', () => { kopyala(A.kod); $('o-kop').textContent = T('Kopyalandı'); }); K.G.on('go', basla); K.G.on('bk', () => { birak(); ekran(); });
}
function kopyala(t) { // file:// sayfasında navigator.clipboard olmayabilir
  const eski = () => { const e = document.createElement('textarea'); e.value = t; e.style.cssText = 'position:fixed;opacity:0;user-select:text;-webkit-user-select:text'; document.body.append(e); e.select(); try { document.execCommand('copy'); } catch (x) { SK.sys.note('pano', x.message); } e.remove(); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).catch(eski); else eski();
}
function init(k) {
  K = k; const p = $('laflar'); LAFD.forEach((l, i) => { const b = document.createElement('button'); b.dataset.i = i; p.append(b); SK.sys.on(b, 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); seslen(i); }); }); yaz();
  SK.sys.on($('blaf'), 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); panelAc(); });
}
function yaz() { [...$('laflar').children].forEach((b, i) => b.textContent = (document.body.classList.contains('touch') ? '' : i + 1 + '. ') + T(LAFD[i])); }
SK.takim = {
  init, tick, ekran, birak, macBitti, basla, seslen, panelAc, kisiler, yaz, skor, uye: s => R[s], renk: RENK,
  get on() { return on; }, get oda() { return oda; }, get kurucu() { return !on && !oda || kurucu(); }, get misafir() { return on && !kurucu(); }, get gun() { return gun; }, get kat() { return kat; }, get kisi() { return kisi; }, get ben() { return ben; }, get panel() { return panel; }, get uyeler() { return uyeler; }, get roleplay() { return roleplay; }, get hostRole() { return hostRole; }, get kantinciKontrol() { return on && roleplay && kurucu() && hostRole === 'kantinci'; }, get oyuncuRolu() { return roleplay ? (ben === 0 ? hostRole : 'ogrenci') : ''; }, get digerleri() { return Object.values(R); },
  // görevlinin bakabileceği uzaktaki oyuncular
  hedefler: () => Object.values(R).filter(r => r.on && !r.out && !r.ilk && r.t < 2.5 && r.dok <= 0),
  esya(i, id) { if (on && kurucu() && !kes) A.herkese({ k: 'es', i, id: id || 0 }); },
  al(i, id) { A.yolla({ k: 'al', i, id }); }, koy(v, n) { A.yolla({ k: 'koy', v, n }); }, kazandim(v) { puan[ben] += v; skor(); }, get puan() { return puan; }, ses(r) { A.yolla({ k: 'ses', r }); }, ceza(n) { A.yolla({ k: 'ceza', n }); }, cik() { A.yolla({ k: 'cik' }); }, soru() { A.herkese({ k: 'soru' }); }, son(ok, n) { A.herkese({ k: 'son', ok, n }); },
  yakala(r, g) { const u = uyeler.find(q => q.slot === r.slot); r.dok = 3; if (u) A.bir(u.id, { k: 'yak', g: K.guards().indexOf(g) }); },
  ver(slot, id) { if (kurucu()) ver(0, slot, id); else A.yolla({ k: 'ver', s: slot, id }); },
  phoneSend(to, kind, data) { to = sayi(to, 0, 3) | 0; if (kurucu()) { if (to === 0) K.phoneReceive(0, kind, data || {}); else { const u = uyeler.find(q => q.slot === to); if (u) A.bir(u.id, { k: 'ph', from: 0, kind, data: data || {} }); } } else A.yolla({ k: 'ph', to, kind, data: data || {} }); }
};
}

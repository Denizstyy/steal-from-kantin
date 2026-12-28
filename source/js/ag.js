// Ağ katmanı: arkadaşların oda koduyla doğrudan birbirine bağlanması (WebRTC, PeerJS). Oyun kuralı içermez.
// Kurucu yıldızın ortasıdır: katılanlar yalnızca kurucuya bağlanır. Aracı sunucu sadece tanıştırır.
{
const C = SK.cfg.ag, HARF = 'ABCDEFGHJKLMNPRSTUVYZ23456789', ON = 'steal-from-kantin-';
let peer = null, kurucu = false, kod = '', uc = {}, host = null, H = {}, sayac = 0, bekci = 0;
const kodYap = () => [...crypto.getRandomValues(new Uint8Array(C.kod))].map(b => HARF[b % HARF.length]).join('');
const temizKod = s => String(s || '').toLocaleUpperCase('en').replace(/[^A-Z0-9]/g, '').slice(0, C.kod);
const temizAd = s => String(s || '').replace(/[^\p{L}\p{N} _.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12);
function secenek() { const o = { debug: 0 }; if (SK.cfg.test && SK.agTest) Object.assign(o, SK.agTest); return o; }
function yukle() { return window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/peerjs.js'; s.onload = ok; s.onerror = no; document.head.append(s); }); }
// Oda açılabilir mi? Bağlantı sayfası (claude.ai) dış bağlantıya izin vermez.
const engel = () => !window.RTCPeerConnection || window.claude && window.claude.use ? 'sayfa' : '';
function hata(e) { SK.sys.note('ağ', e && (e.type || e.message) || e); const t = e && e.type; if (H.hata) H.hata(t === 'peer-unavailable' ? 'yok' : t === 'browser-incompatible' ? 'sayfa' : t === 'webrtc' ? 'kopuk' : 'sunucu'); }
function kapat() { clearTimeout(bekci); const p = peer; peer = null; host = null; uc = {}; kod = ''; H = {}; if (p) try { p.destroy(); } catch (e) { SK.sys.note('ağ', e.message); } }
// Mesajlar düz nesnedir; k alanı türünü söyler.
const sagla = m => m && typeof m === 'object' && !Array.isArray(m) && typeof m.k === 'string';
async function kur(h, deneme = 0) { // h: {acildi(kod), geldi(id), gitti(id), mesaj(id, m), hata(tür)}
  kapat(); H = h; kurucu = true; try { await yukle(); } catch (e) { return hata({ type: 'sunucu' }); } if (H !== h) return;
  const k = kodYap(), p = peer = new Peer(ON + k, secenek());
  p.on('open', () => { if (peer === p && !kod) { kod = k; H.acildi(k); } });
  p.on('error', e => { if (peer !== p) return; if (e.type === 'unavailable-id' && deneme < 4) return kur(h, deneme + 1); if (kod) return SK.sys.note('ağ', e.type); hata(e); });
  p.on('disconnected', () => { if (peer === p && kod) setTimeout(() => { if (peer === p && !p.destroyed && p.disconnected) p.reconnect(); }, 3000); }); // oyun sürer, yalnızca yeni katılım bekler
  p.on('connection', c => {
    if (Object.keys(uc).length >= C.max + 2) return c.close(); const id = ++sayac;
    c.on('open', () => { if (peer !== p) return; uc[id] = c; H.geldi(id); });
    c.on('data', m => { if (peer === p && uc[id] && sagla(m)) H.mesaj(id, m); });
    const git = () => { if (peer === p && uc[id]) { delete uc[id]; H.gitti(id); } }; c.on('close', git); c.on('error', git); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') git(); });
  });
}
async function katil(k, h) { // h: {acildi(), mesaj(m), gitti(), hata(tür)}
  kapat(); H = h; kurucu = false; try { await yukle(); } catch (e) { return hata({ type: 'sunucu' }); } if (H !== h) return;
  const p = peer = new Peer(ON + 'k-' + kodYap() + kodYap(), secenek());
  bekci = setTimeout(() => { if (peer === p && !(host && host.open)) hata({ type: 'webrtc' }); }, C.bekle * 1000);
  p.on('error', e => { if (peer === p && !(host && host.open)) hata(e); });
  p.on('open', () => {
    if (peer !== p || host) return; const c = host = p.connect(ON + temizKod(k), { reliable: true, serialization: 'json' });
    c.on('open', () => { if (peer !== p) return; clearTimeout(bekci); kod = temizKod(k); H.acildi(); });
    c.on('data', m => { if (peer === p && sagla(m)) H.mesaj(m); });
    const git = () => { if (peer === p && kod) { kod = ''; H.gitti(); } }; c.on('close', git); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') git(); });
  });
}
const at = (c, m) => { if (c && c.open) try { c.send(m); return true; } catch (e) { SK.sys.note('ağ', e.message); } return false; };
SK.ag = {
  kur, katil, kapat, engel, temizAd, temizKod,
  yolla: m => at(host, m), // katılan -> kurucu
  bir: (id, m) => at(uc[id], m), herkese(m, haric) { for (const id in uc) if (+id !== haric) at(uc[id], m); },
  at(id) { const c = uc[id]; if (c) setTimeout(() => c.close(), 300); },
  get kod() { return kod; }, get kurucu() { return kurucu; }, get acik() { return !!peer; }
};
}

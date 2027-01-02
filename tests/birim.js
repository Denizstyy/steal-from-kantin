// Değerler, kayıt doğrulama, V3 kaydını taşıma, bozuk/kapalı/dolu depolama, eksik dosya
const { open, ok, exit, day, tick } = require('./lib');
const KEY = 'steal-from-kantin-1';
(async () => {
  let { p, cx, errs, close } = await open();
  const u = await p.evaluate(() => { const D = SK.data, c = SK.store.clean, g = SK.game; return {
    vals: Object.fromEntries(Object.entries(D.items).map(([k, v]) => [k, v[1]])), quota: [0, 1, 2, 3, 4, 5, 6, 50].map(g.quota),
    v3: c({ day: 3, money: 240, bag: 2, shoe: 1, stam: 0, pass: 1, done: false }), junk: c({ day: -4, money: 'çok', bag: 99, shoe: NaN, stam: null, pass: {} }), arr: c([1]), nul: c(null), inf: c({ day: 1e9, money: Infinity }),
    ids: D.quests.concat(D.extraQuests).every(q => !q.item || D.items[q.item]), story: D.story.length };
  });
  ok('eşya değerleri', u.vals.tost === 30 && u.vals.biftek === 100 && u.vals.altin === 500 && u.vals.kola === 20, JSON.stringify(u.vals));
  ok('günlük hedefler, ek mesai üst sınırlı', u.quota.slice(0, 5).join() === '120,220,330,450,800' && u.quota[7] <= 900, u.quota.join());
  ok('V3 kaydı aynen taşınıyor', u.v3.day === 3 && u.v3.money === 240 && u.v3.bag === 2 && u.v3.shoe === 1 && u.v3.pass === 1);
  ok('bozuk alanlar temizleniyor', [u.junk, u.arr, u.nul, u.inf].every(s => Object.values(s).every(v => typeof v === 'boolean' || v === '' || Number.isFinite(v)) && s.day >= 0 && s.bag <= 3 && s.money >= 0), JSON.stringify(u.junk));
  ok('görev eşyaları tanımlı', u.ids); ok('beş günün hikâyesi var', u.story === 5);
  // adil stok
  await p.evaluate(() => Object.assign(SK.game.save, { seen: 1023, tut: true }));
  const st = await p.evaluate(() => { let bad = 0, qi = 0; for (let i = 0; i < 40; i++) { SK.game.save.day = i % 6; SK.game.startDay(); if (SK.game.total() < SK.game.quota(i % 6)) bad++; const q = SK.quests.now; if (q.item && SK.game.spots.filter(s => s.item === q.item).length < q.n) qi++; } return [bad, qi]; });
  ok('40 günde stok hep hedefe yetiyor', st[0] === 0, st[0]); ok('görev eşyası hep rafta', st[1] === 0, st[1]);
  // gerçek V3 kaydıyla açılış
  await p.evaluate(k => { localStorage.clear(); localStorage.setItem(k, '{"day":2,"money":75,"bag":1,"shoe":0,"stam":1,"pass":0,"done":false}'); localStorage.setItem('baska', 'x'); }, KEY); await p.reload(); await p.waitForFunction(() => window.SK && SK.game);
  ok('V3 kaydıyla "Devam et: Çarşamba"', (await p.textContent('#go')).includes('Çarşamba'));
  ok('V3 oyuncusu öğreticiye zorlanmıyor', await p.evaluate(() => SK.game.save.tut)); 
  await p.click('#nw'); ok('yeni oyun önce onay istiyor', (await p.textContent('#nw')).includes('silinsin') && await p.evaluate(() => SK.game.save.day === 2)); await p.click('#nw');
  ok('yeni oyun kaydı sıfırladı, başka anahtara dokunmadı', await p.evaluate(() => SK.game.save.day === 0 && SK.game.save.money === 0 && localStorage.getItem('baska') === 'x'));
  await p.evaluate(k => localStorage.setItem(k, '{"day":2,"mon'), KEY); await p.reload(); await p.waitForFunction(() => window.SK && SK.game); ok('yarım JSON oyunu bozmuyor', await p.evaluate(() => SK.game.st === 'title' && SK.game.save.day === 0));
  ok('sayfa hatası yok', !errs.length, errs.join()); await close();
  for (const [n, code] of [['depolama kapalı', () => Object.defineProperty(window, 'localStorage', { get() { throw new Error('kapalı'); } })], ['depolama dolu', () => { Storage.prototype.setItem = () => { throw new DOMException('dolu', 'QuotaExceededError'); }; }]]) {
    const o = await open({ init: code }); await o.p.click('#go'); await o.p.click('#skip'); await o.p.click('#go'); ok(n + ': oyun yine oynanıyor', await o.p.evaluate(() => SK.game.st === 'play'), o.errs.join()); await o.close(); }
  { const o = await open({ raw: true, init: () => { HTMLCanvasElement.prototype.getContext = () => null; } }); await o.p.waitForTimeout(1500); const t = await o.p.textContent('body'); ok('WebGL yoksa açıklama çıkıyor', /3B grafik açılamadı/.test(t)); await o.close(); }
  { const o = await open({ raw: true, missing: ['/js/world.js'] }); await o.p.waitForTimeout(1500); ok('eksik dosya mesajı', /world\.js/.test(await o.p.textContent('body'))); await o.close(); }
  exit();
})();

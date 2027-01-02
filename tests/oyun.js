// V3 davranışları: çalma, altın tost, dolap, saklanma, yakalanma, mağaza, duraklatma, zil, kayıt; ayrıca ilk gün, görev, hikâye
const { open, ok, exit, day, tick, at, snap } = require('./lib');
(async () => {
  const { p, errs, close } = await open(), ev = f => p.evaluate(f);
  await p.click('#go'); ok('ilk oyunda hikâye açılıyor', await ev(() => SK.game.st === 'scene' && SK.story.active));
  for (let i = 0; i < 4; i++) await p.click('#next'); ok('diyalog bitince gün kartı', await p.isVisible('.card')); await p.waitForTimeout(300); await snap(p, 'kart');
  await p.click('#direct'); ok('oyun başladı, öğretici açık', await ev(() => SK.game.st === 'play' && SK.tut.on)); await tick(p, 60); ok('öğreticide süre durur', await ev(() => SK.game.time < .5)); await snap(p, 'ogretici');
  await p.keyboard.press('p'); await p.click('#tskip'); await tick(p, 30); ok('öğretici geçilebiliyor', await ev(() => !SK.tut.on && SK.game.save.tut && SK.game.time > .5));
  // hikâye ikinci kez zorlanmaz
  await ev(() => SK.game.title()); await p.click('#go'); ok('izlenen hikâye tekrar etmiyor', await ev(() => SK.game.st === 'title' && !SK.story.active));
  // ilk gün hoşgörüsü
  const yakala = async () => { await ev(() => { const g = SK.game, k = g.guards()[0]; g.bag.push('tost'); Object.assign(g.P, { x: 0, y: 8, z: 3.6, yaw: Math.PI, pitch: 0, hidden: null }); Object.assign(k, { x: 0, z: 6.3, r: Math.PI, wait: 3, i: 5, path: null }); }); for (let n = 0; n < 200; n++) { await tick(p, 4); if (await ev(() => SK.game.st) !== 'play') break; } await p.waitForTimeout(550); };
  await day(p, 0); await yakala(); ok('ilk gün ilk yakalanma uyarısız', await ev(() => SK.game.strikes === 0 && SK.game.bag.length === 0 && SK.game.st === 'play')); await yakala(); ok('ikincisi uyarı', await ev(() => SK.game.strikes === 1));
  // altın tost
  await day(p, 4); await ev(() => SK.game.guards().forEach(q => q.range = 0)); await at(p, { x: -6, y: 8, z: 9.2, yaw: Math.PI, pitch: -.35 }); await tick(p, 2); await snap(p, 'altin');
  ok('altın tost etiketi', /ALTIN TOST · 500₺/.test(await p.textContent('#ptxt')), await p.textContent('#ptxt')); await p.keyboard.down('e'); await tick(p, 85); await p.keyboard.up('e'); ok('altın tost çalındı', await ev(() => SK.game.bag[0] === 'altin'));
  await at(p, { x: -9.8, y: 0, z: 5.5, yaw: Math.PI / 2 }); await tick(p, 1); await p.keyboard.down('e'); await tick(p, 20); await p.keyboard.up('e'); ok('dolaba kondu: 500₺', await ev(() => SK.game.earned === 500));
  await ev(() => SK.game.bag.push('altin')); await tick(p, 1); await p.keyboard.down('e'); await tick(p, 20); await p.keyboard.up('e'); await at(p, { x: 0, y: 0, z: 28.6, yaw: Math.PI }); await tick(p, 1); await p.keyboard.down('e'); await tick(p, 40); await p.keyboard.up('e');
  ok('kapıdan çıkınca gün bitiyor, son seçimi açılıyor', await ev(() => SK.game.st === 'scene' && !!document.getElementById('sec0') && SK.game.save.day === 5 && SK.game.save.done)); await p.waitForTimeout(300); await snap(p, 'son');
  // final: seçim, iki söz, kaçış; kazansa da kaybetse de ek mesaiye geçilebilmeli
  await p.click('#sec0'); await p.click('#next'); await p.click('#next'); await p.click('.talk .red'); await ev(() => { for (let i = 0; i < 1500 && SK.game.st === 'finalrun'; i++) SK.game.tick(1 / 30); }); if (await p.$('#story-back')) { await p.click('#story-back'); await p.click('#extra'); } else await p.click('#post');
  ok('ek mesai kartı', /Ek mesai 1/.test(await p.textContent('.card h2'))); await p.click('#direct'); ok('ek mesai oynanıyor', await ev(() => SK.game.st === 'play'));
  // saklanma ve yan görev
  await day(p, 2); await ev(() => { const g = SK.game, h = SK.hides.find(h => h.y > 7); g.guards().forEach(q => q.range = 0); Object.assign(g.P, { x: h.x, y: h.y, z: h.z + h.s, yaw: h.s > 0 ? 0 : Math.PI }); }); const m0 = await ev(() => SK.game.save.money);
  await tick(p, 2); await p.keyboard.down('e'); await tick(p, 14); await p.keyboard.up('e'); ok('dolaba saklandı', await ev(() => !!SK.game.P.hidden)); ok('saklanma görevi ödendi', await ev(() => SK.quests.done) && await ev(() => SK.game.save.money) > m0);
  await tick(p, 2); await p.keyboard.down('e'); await tick(p, 8); await p.keyboard.up('e'); ok('dolaptan çıktı', await ev(() => !SK.game.P.hidden));
  await day(p, 0); await ev(() => SK.game.bag.push('simit')); await at(p, { x: -9.8, y: 0, z: 5.5, yaw: Math.PI / 2 }); await tick(p, 1); await p.keyboard.down('e'); await tick(p, 20); await p.keyboard.up('e'); ok('simit görevi', await ev(() => SK.quests.done));
  // yakalanmalar
  await day(p, 1); for (let i = 1; i <= 3; i++) { await yakala(); ok(`yakalanma ${i}`, await ev(() => SK.game.strikes) === i); } await p.waitForTimeout(400); ok('üç uyarı günü bitirir', await ev(() => SK.game.st === 'end' && SK.game.save.day === 1));
  await day(p, 1, { pass: 1 }); ok('izin kâğıdı affettiriyor', await ev(() => { const g = SK.game, k = g.guards()[0]; g.bag.push('tost'); Object.assign(g.P, { x: 0, y: 8, z: 3.6, yaw: Math.PI, pitch: 0 }); Object.assign(k, { x: 0, z: 6.3, r: Math.PI, wait: 3, i: 5, path: null }); for (let i = 0; i < 800 && g.st === 'play' && g.save.pass; i++) g.tick(1 / 30); return g.st === 'play' && g.strikes === 0 && g.save.pass === 0; }));
  // mağaza, duraklatma, zil
  await ev(() => { Object.assign(SK.game.save, { money: 300, day: 0, bag: 0 }); SK.game.title(); }); await p.click('#go'); await p.click('#u-bag'); ok('çanta alındı', await ev(() => SK.game.save.bag === 1 && SK.game.save.money === 220)); await p.click('#direct'); ok('6 göz', await ev(() => document.querySelectorAll('#bag div').length === 6));
  await p.keyboard.press('p'); const t0 = await ev(() => SK.game.time); ok('duraklat', await ev(() => SK.game.st === 'pause')); await p.click('#go'); ok('devam, süre atlamadı', await ev(() => SK.game.st === 'play') && await ev(() => SK.game.time) - t0 < .1);
  await ev(() => window.kantinPause()); ok('uygulama arkaya geçince duruyor', await ev(() => SK.game.st === 'pause')); await ev(() => window.kantinBack()); await ev(() => { if (SK.game.st === 'title') SK.game.startDay(); });
  await ev(() => { SK.cfg.veli.absent = 99; if (SK.game.st === 'pause') window.kantinBack(); /* fare kilidi geç düşerse oyun durur */ for (let i = 0; i < 11900 && SK.game.st === 'play'; i++) SK.game.tick(1 / 30); }); ok('zil günü bitirir', await ev(() => SK.game.st === 'end'), await ev(() => SK.game.st));
  await p.reload(); await p.waitForFunction(() => window.SK && SK.game && SK.game.st === 'title'); ok('kayıt yeniden açılışta duruyor', await ev(() => SK.game.save.bag === 1)); ok('sayfa hatası yok', !errs.length, errs.join('\n')); await close(); exit();
})();

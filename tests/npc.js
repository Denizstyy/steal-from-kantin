// Görüş, duvar, mesafe, yön, gürültü, kovalama, atlatma, devriye, merdiven ve duvar çarpışması
const { open, ok, exit, day, tick, at } = require('./lib');
(async () => {
  const { p, errs, close } = await open(), ev = (f, a) => p.evaluate(f, a); await day(p, 1);
  const goz = (P, k, r) => ev(([P, k, r]) => { const g = SK.game, q = g.guards()[0]; g.bag.length = 0; g.bag.push('tost'); Object.assign(g.P, { hidden: null, cr: 0, vx: 0, vz: 0 }, P); Object.assign(q, k, { r }); return g.sees(q); }, [P, k, r]);
  const K = { x: 0, y: 8, z: 0 };
  ok('önündekini görüyor', await goz({ x: 0, y: 8, z: 1.4 }, K, 0) > 0 || await goz({ x: 0, y: 8, z: 1.4 }, K, Math.PI) > 0);
  const s = await ev(() => { const g = SK.game, q = g.guards()[0]; Object.assign(q, { x: -10, y: 8, z: 0 }); Object.assign(g.P, { x: -6, y: 8, z: 0 }); const r = []; for (let a = 0; a < 6.28; a += .1) { q.r = a; r.push([a, g.sees(q)]); } return r; }), gor = s.filter(x => x[1] > 0);
  ok('görüş bir koni, arkası kör', gor.length > 3 && gor.length < s.length * .6, `${gor.length}/${s.length}`); const yon = gor[gor.length >> 1][0];
  ok('uzaktakini görmüyor', !(await goz({ x: 16, y: 8, z: 0 }, { x: -16, y: 8, z: 0 }, yon) > 0)); ok('başka kattakini görmüyor', !(await goz({ x: -6, y: 4, z: 0 }, { x: -10, y: 8, z: 0 }, yon) > 0));
  ok('duvar arkasını görmüyor', !(await ev(() => { const g = SK.game, q = g.guards()[0]; Object.assign(q, { x: 12, y: 8, z: 0 }); Object.assign(g.P, { x: 12, y: 8, z: -5 }); for (let a = 0; a < 6.28; a += .05) { q.r = a; if (g.sees(q) > 0) return true; } return false; })));
  ok('saklanınca görmüyor', !(await ev(y => { const g = SK.game, q = g.guards()[0]; Object.assign(q, { x: -10, y: 8, z: 0, r: y }); Object.assign(g.P, { x: -6, y: 8, z: 0, hidden: SK.hides[0] }); const r = g.sees(q); g.P.hidden = null; return r > 0; }, yon)));
  // kovalama ve atlatma
  await day(p, 1); const kov = await ev(y => { const g = SK.game, q = g.guards().find(a => a.kind === 't'); g.bag.push('tost'); Object.assign(g.P, { x: -6, y: 8, z: 0 }); Object.assign(q, { x: -9, y: 8, z: 0, r: y, wait: 9, path: null }); for (let i = 0; i < 120 && q.st !== 'chase'; i++) g.tick(1 / 30); const c = q.st; Object.assign(g.P, { x: 12, y: 0, z: 20 }); let n = 0; for (; n < 1200 && q.st === 'chase' && g.st === 'play'; n++) g.tick(1 / 30); return [c, q.st, (n / 30).toFixed(1)]; }, yon);
  ok('görünce kovalıyor', kov[0] === 'chase', kov[0]); ok('atlatılınca bırakıyor', kov[1] !== 'chase', kov[2] + ' sn');
  // iki dakika devriye: görevliler takılmıyor, haritadan çıkmıyor
  await day(p, 3); const dev = await ev(() => { const g = SK.game; g.P.x = 30; g.bag.length = 0; const a = g.guards().map(q => ({ d: 0, x: q.x, z: q.z, k: q.kind, bad: 0 })); for (let i = 0; i < 3600; i++) { g.tick(1 / 30); g.guards().forEach((q, j) => { const o = a[j]; o.d += Math.hypot(q.x - o.x, q.z - o.z); o.x = q.x; o.z = q.z; if (!Number.isFinite(q.x + q.y + q.z) || Math.abs(q.x) > 23.9 || Math.abs(q.z) > 34) o.bad++; }); } return a.map(o => [o.k, Math.round(o.d), o.bad]); });
  ok('devriye 2 dk sorunsuz', dev.every(o => o[2] === 0 && o[1] > 10), JSON.stringify(dev));
  // merdiven: girişten lise katına yürü
  await day(p, 0); const yol = await ev(() => { const g = SK.game, P = g.P; g.guards().forEach(q => q.range = 0); let path = SK.path(P.x, P.y, P.z, 0, 8, 4), i = 1, n = 0, top = 0; for (; n < 3000 && path && i < path.length; n++) { const q = path[i]; if (Math.hypot(q.x - P.x, q.z - P.z) < .35) { i++; continue; } P.yaw = Math.atan2(-(q.x - P.x), -(q.z - P.z)); g.key.KeyW = true; g.tick(1 / 30); top = Math.max(top, P.y); } g.key.KeyW = false; return [P.y, +(n / 30).toFixed(1), i >= path.length]; }); ok('bahçeden lise katına yürünüyor', yol[2] && yol[0] > 7.9, yol[1] + ' sn');
  // rastgele itiş: duvardan geçme, düşme yok
  const itis = await ev(() => { const g = SK.game, P = g.P; let bad = 0, r = 1; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647; for (let k = 0; k < 60; k++) { Object.assign(P, { x: rnd() * 28 - 14, y: Math.floor(rnd() * 3) * 4, z: rnd() * 2 - 1, vx: 0, vz: 0 }); g.guards().forEach(q => q.range = 0); P.yaw = rnd() * 6.28; g.key.KeyW = g.key.ShiftLeft = true; for (let i = 0; i < 120; i++) { if (i % 30 === 0) P.yaw += rnd() * 2 - 1; g.tick(1 / 20); if (!Number.isFinite(P.x + P.y + P.z) || Math.abs(P.x) > 36 || P.y < -.5 || P.y > 9 || P.z > 40 || P.z < -14 || (P.y > 3 && (Math.abs(P.x) > 23.9 || Math.abs(P.z) > 10.4))) { bad++; break; } } } g.key.KeyW = g.key.ShiftLeft = false; return bad; });
  ok('60 rastgele koşuda duvardan geçme yok', itis === 0, itis); ok('sayfa hatası yok', !errs.length, errs.join('\n')); await close(); exit();
})();

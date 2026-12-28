// Akşam: okuldan sonra ev. Yemek, ödev, babayla konuşma, yatıp uyuma. Evi ve anne babayı sabah.js'ten alır.
{
const T = (...a) => SK.T(...a), { YER } = SK.mahalle, C = SK.cfg.aksam, MASA = { x: 84.6, z: 23.9 }, YATAK = { x: 85.1, z: 21.6 };
let K, o = null, ev = null, t = 0, yemek = false, odev = -1, baba = false, uyku = false;
function basla(k, gun) { // k: {msg, S, P, menu(), don(), para(n), uyu(yedi)}, gun: {day, uyari, veli}
  K = k; o = gun; t = 0; yemek = baba = uyku = false; odev = -1; ev = SK.sabah.aksam({ tick, target, hud });
  const { mom, dadC, foodM } = ev; mom.position.set(94.4, 0, 26.3); mom.rotation.y = Math.PI / 2; dadC.position.set(84.72, .48 - .84 * 1.07 + .03, 27.5); dadC.rotation.y = Math.PI / 2; foodM.visible = true;
  Object.assign(K.P, { x: 89, y: 0, z: 28.8, yaw: -.75, pitch: -.05 }); document.body.classList.add('aksam'); SK.sky.material.color.set('#3b466f');
  ev.soyle(mom, o.veli ? 'Müdür bugün yine aradı... Önce ellerini yıka, sonra konuşuruz.' : 'Hoş geldin! Sofra hazır, çayın soğumasın.', 5);
}
function bitir() { if (!ev) return; ev.dadC.position.set(98.7, 0, 28.4); ev.dadC.rotation.y = -.6; ev.mom.position.set(94.6, 0, 26.4); ev = null; document.body.classList.remove('aksam'); SK.sky.material.color.set('#fff'); }
function target(test) {
  if (!yemek) test(ev.foodM.position.x, .8, ev.foodM.position.z, 2.2, () => ({ k: 'yemek', t: 1.1, lab: 'Ye', txt: T('Akşam yemeği ye'), fn() { yemek = true; ev.foodM.visible = false; K.S.crunch(); ev.soyle(ev.mom, 'Afiyet olsun! Ödevini de yap, erken yat.', 4); } }));
  if (odev < 0) test(MASA.x, 1, MASA.z, 2.3, () => ({ k: 'odev', t: .4, lab: 'Yaz', txt: T('Ödevini yap'), fn: ders }));
  if (!baba) test(ev.dadC.position.x, 1, ev.dadC.position.z, 2.5, () => ({ k: 'baba', t: .3, lab: 'Konuş', txt: T('Babanla konuş'), fn: konus }));
  test(YATAK.x, .7, YATAK.z, 2.5, () => ({ k: 'yatak', t: .7, lab: 'Yat', txt: T('Yat, yarın okul var'), fn() { if (uyku) return; uyku = true; K.uyu(yemek); } })); return null;
}
function konus() {
  baba = true; if (o.veli) return ev.soyle(ev.dadC, 'Okula çağrıldık diye işten izin aldım. Yarın düzgün dur.', 4.5); if (o.uyari) return ev.soyle(ev.dadC, 'Öğretmenin seni uyarmış. Harçlık bugün yok.', 4.5);
  K.para(C.harclik); K.S.bank(1); ev.soyle(ev.dadC, 'Bugün hiç şikâyet gelmedi, aferin. Al harçlığını.', 4.5);
}
function ders() { // bugünün iki dersinden üç soru
  const a = SK.school.lesson(o.day, 0).qs, b = SK.school.lesson(o.day, 1).qs, L = [a[0], b[0], a[1]]; let i = 0, d = 0, not = ''; K.menu();
  const sor = () => SK.story.pick(K.G, 'ece', not + T('Ödev {0}/{1}', i + 1, L.length) + ': ' + T(L[i].txt), L[i].opts, k => {
    const dogru = L[i].opts[k] === L[i].ok; if (dogru) d++; K.S[dogru ? 'right' : 'no'](); not = dogru ? T('Doğru!') + ' ' : T('Doğrusu: {0}.', T(L[i].ok)) + ' '; if (++i < L.length) return sor();
    odev = d; K.don(); if (d) K.para(d * C.odev); K.msg(not + T('Ödev bitti: {0}/{1} doğru, +{2}₺', d, L.length, d * C.odev), 4.5);
  }); sor();
}
function tick(dt) { t += dt; const P = K.P; for (const [m, md] of [[ev.mom, 'work'], [ev.dadC, 'sit']]) { const n = Math.hypot(P.x - m.position.x, P.z - m.position.z), y = md === 'work' && n < 3 ? Math.atan2(P.x - m.position.x, P.z - m.position.z) : Math.PI / 2; m.rotation.y += Math.atan2(Math.sin(y - m.rotation.y), Math.cos(y - m.rotation.y)) * Math.min(1, dt * 5); m.userData.anim(dt, 0, md === 'work' && n < 3 ? '' : md); if (md === 'work' && n < .55 && n > .01) { P.x += (P.x - m.position.x) / n * (.55 - n); P.z += (P.z - m.position.z) / n * (.55 - n); } } }
function hud(isaret, $) {
  const m = Math.min(1379, 1110 + t / 1.5); $('clock').textContent = `${m / 60 | 0}.${String(m % 60 | 0).padStart(2, '0')}`; $('clock').className = m > 1320 ? 'low' : ''; $('qbar').style.width = ((yemek ? 1 : 0) + (odev >= 0 ? 1 : 0) + (baba ? 1 : 0)) / 3 * 100 + '%';
  $('qtxt').textContent = !yemek ? T('Akşam yemeği masada') : odev < 0 ? T('Ödevin odanda, masada') : T('Yatağına yat'); $('quest').textContent = !baba ? T('İstersen babanla konuş') : ''; $('quest').className = '';
  const h = !yemek ? [ev.foodM.position.x, 1.3, ev.foodM.position.z, T('Yemek')] : odev < 0 ? [MASA.x, 1.4, MASA.z, T('Ödev')] : [YATAK.x, 1.2, YATAK.z, T('Yatak')]; isaret('mark', ...h, true); $('mark2').style.opacity = $('mark3').style.opacity = 0;
}
SK.aksam = { basla, bitir, get gun() { return o.day; }, get on() { return !!ev; }, get test() { return { yemek, odev, baba, t }; } };
}

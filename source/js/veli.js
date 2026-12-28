// Velinin okula çağrılması: telefon, velinin yürüyerek gelişi, müdür odasındaki görüşme.
{
const T = (...a) => SK.T(...a), ODA = { x: -14.2, y: 0, z: -6.6 }, C = SK.cfg.veli;
let K, s = '', t = 0, who = 'anne', late = false, npc = null, mudur = null, chars = {};
const dative = () => who === 'anne' ? 'Annen' : 'Baban';
function init(k) { K = k; const L = SK.data.looks; for (const w of ['anne', 'baba']) { chars[w] = SK.char(L[w]); chars[w].visible = false; K.scene.add(chars[w]); } mudur = SK.char(L.m); mudur.position.set(-15, 0, -8.75); mudur.visible = false; K.scene.add(mudur); }
function hide() { for (const k in chars) chars[k].visible = false; mudur.visible = false; npc = null; }
function reset() { s = ''; late = false; hide(); }
function call() { // günde en çok bir kez
  if (s) return false; s = 'ara'; t = C.phone; who = K.save.day % 2 ? 'baba' : 'anne'; late = false; K.S.phone(); return true;
}
function tick(dt, o) { // o: {ders, disari, mesgul}
  if (s === 'ara') { if ((t -= dt) > 0) return; s = 'yol'; npc = { m: chars[who], x: 0, y: 0, z: 29.2, r: Math.PI, st: 'patrol', sus: 0, sayT: 0, sp: 0, path: null }; npc.m.visible = true; K.msg(T(who === 'anne' ? 'Annen okula geldi, müdür odasına gidiyor.' : 'Baban okula geldi, müdür odasına gidiyor.'), 3.2); }
  if (!npc) return; npc.sayT -= dt;
  if (s === 'yol') { if (K.go(npc, ODA, C.walk, dt)) { s = 'bekle'; t = C.wait; npc.want = Math.PI; K.msg(T('Müdür odasına bekleniyorsun!'), 3.2); } else if (!npc.said && Math.abs(P().y) < 1 && Math.hypot(P().x - npc.x, P().z - npc.z) < 5) { npc.said = true; K.say(npc, T(o.ders ? 'Senin derste olman gerekmiyor mu?' : 'Müdür odasında konuşacağız!')); } }
  else if (s === 'git' && K.go(npc, { x: 0, y: 0, z: 29 }, C.walk, dt)) { hide(); s = 'bitti'; return; }
  else if (s === 'bekle') { npc.sp = 0; if (o.disari) late = true; else if (!o.ders && (t -= dt) <= 0 && !o.mesgul) { late = true; return meet(); } }
  npc.r += Math.atan2(Math.sin(npc.want - npc.r), Math.cos(npc.want - npc.r)) * Math.min(1, dt * 6); npc.m.position.set(npc.x, npc.y, npc.z); npc.m.rotation.y = npc.r; npc.m.userData.anim(dt, npc.sp, s === 'bekle' ? 'look' : '');
}
const P = () => K.P;
const target = test => { if (s === 'bekle' && P().y < 1 && P().x > -18 && P().x < -12 && P().z < -2.6) test(ODA.x, 1.3, ODA.z, 5, () => ({ k: 'veli', t: .3, lab: 'Konuş', txt: T('Görüşmeye katıl'), fn: meet })); };
function meet() {
  s = 'gorusme'; K.fade(() => {
    const m = chars[who]; m.visible = mudur.visible = true; m.position.set(ODA.x, 0, ODA.z); m.rotation.y = -2.7; mudur.rotation.y = .1; m.userData.anim(0, 0, ''); mudur.userData.anim(0, 0, '');
    const bag = K.emptyBag(), L = [['m', pick(['Hoş geldiniz. Çocuğunuz bugün iki kez yakalandı.', 'Sizi yine buraya yorduk. Kantinden şikâyet var.'])]];
    if (K.reason() === 'ders') L[0][1] = 'Hoş geldiniz. Çocuğunuz bugün derslere girmedi.'; if (bag) L.push(['m', 'Çantasından bunlar çıktı. Kantine geri gidiyor.']); if (late) L.push([who, 'Seni ne kadar bekledim, biliyor musun?']); L.push([who, 'Doğru mu bu? Ne diyeceksin?']);
    SK.story.say(K.G, 'mudur', L, () => SK.story.pick(K.G, who, 'Ne diyorsun?', ['Özür dilerim, bir daha olmaz.', 'Ben yapmadım!', 'Karnım açtı.'], answer));
  });
}
const pick = a => a[Math.random() * a.length | 0];
function answer(i, luck = Math.random()) {
  const fine = Math.min(K.save.money, (late ? C.fineLate : C.fine) * (i === 1 ? 2 : 1)); let L, r = {};
  if (i === 0) { r = { strike: -1, money: -fine }; L = [[who, 'Peki, bu seferlik affediyorum. Ama harçlığından {0}₺ kesiyorum.', [fine]], ['m', 'Bir uyarını siliyorum. Son şansın.']]; }
  else if (i === 1 && luck < C.believe && !late) { r = { strike: -1 }; L = [[who, 'Benim çocuğum yalan söylemez!'], ['m', 'Hmm... Peki. Bir uyarını siliyorum.']]; }
  else if (i === 1) { r = { money: -fine, wary: true }; L = [['m', 'Kamera kaydı öyle demiyor!'], [who, 'Bir de yalan mı? Harçlığından {0}₺ kesildi.', [fine]]]; }
  else if (late) { r = { money: 0 }; L = [[who, 'Karnın açtı da beni niye beklettin? Akşam konuşacağız.']]; }
  else { r = { money: C.gift }; L = [[who, 'Al sana {0}₺ harçlık. Kantinden parasıyla al.', [C.gift]], ['m', 'Uyarıları duruyor, haberiniz olsun.']]; }
  SK.story.say(K.G, 'mudur', L, () => { mudur.visible = false; s = 'git'; npc = npc || { m: chars[who], st: 'patrol', sus: 0, y: 0 }; Object.assign(npc, { x: ODA.x, z: ODA.z, r: -2.7, want: -2.7, path: null, sayT: 0, said: true }); K.save.veli = 1; K.done(r); });
}
SK.veli = { init, reset, call, tick, target, answer, hide, get state() { return s; }, get npc() { return npc; }, get late() { return late; }, get who() { return who; }, dative, get goal() { return s === 'bekle' ? { x: -14.8, y: 0, z: -4.6, n: T('Müdür odası') } : null; }, force() { t = 0; } };
}

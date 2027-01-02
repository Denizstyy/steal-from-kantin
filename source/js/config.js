// Oyun dengesi ve grafik ayarlarının tek merkezi. Sayı değiştirmek için yalnızca bu dosyaya bak.
window.SK = window.SK || {};
SK.cfg = {
  version: '8.7.0',
  test: /[?&]test\b/.test(location.search),   // yalnızca testlerde: SK.game açılır

  // plan: günün akışı, ['t' teneffüs | 'd' ders, saniye]; toplamı len olmalı
  day: { len: 390, warn: 30, plan: [['t', 45], ['d', 60], ['t', 95], ['d', 60], ['t', 130]], quota: [120, 220, 330, 450, 800], extraBase: 420, extraStep: 60, extraMax: 900, strikes: 3 },
  bag: [4, 6, 8, 10],
  up: { bag: [80, 160, 280], shoe: [100, 200], stam: [90, 180], pass: [120] },
  player: { walk: 3.3, run: 5.5, crouch: 1.75, crouchShoe: .3, stamSec: 5, stamPerLevel: 3, regenWalk: .13, regenIdle: .22, regenPerLevel: .05, radius: .3 },
  // v: ilk hız, g: yerçekimi (tepe = v²/2g ≈ 0,95 m), step: havadayken tırmanılan pay, cost: enerji
  jump: { v: 4.6, g: 11.2, step: .33, cost: .1, noise: 3.2, reach: 1.5 },
  noise: { run: 5.2, runShoe: 1.4, grab: 3.4, grabShoe: .8, gold: 14 },
  guard: { lose: 4, susGain: 1.15, susDecay: .3, dayBase: .72, dayStep: .1, dayMax: .6, firstDay: .6 },
  // pay: doğru cevap ödülü (₺), answer: cevap süresi, truant: ders kaçağına ek şüphe, watch: eşya alırken görülme çarpanı
  lesson: { questions: 3, pay: 10, answer: 10, grace: 14, truant: .38, watch: 4, away: 1.2, attend: .4, absent: .15, reach: 2.45 },
  // sabah: meal kahvaltının koşuya kattığı saniye, maxLate geç kalınca teneffüsten en çok düşülen saniye
  morning: { meal: 2, maxLate: 30 },
  // aksam: doğru ödev cevabı ve uyarısız günün harçlığı (₺)
  aksam: { odev: 5, harclik: 10 },
  // veli: phone telefondan gelişe kadar sn, wait odada bekleme, fine harçlık kesintisi (₺), believe inkâra inanma olasılığı
  veli: { phone: 6, walk: 2.4, wait: 40, fine: 20, fineLate: 50, gift: 15, believe: .5, absent: 2 },
  // firar: sokaktaki müdür yardımcısının hızı, şüphesi; hat şapkanın şüphe çarpanı
  firar: { chase: 4.6, lose: 4, sus: 1.1, hat: .7 },
  // ag: kod uzunluğu, en çok kişi, saniyedeki durum mesajı, bağlanma süresi (sn), kişi başına hedef artışı, ıslık menzili
  ag: { kod: 5, max: 4, hiz: 12, bekle: 20, hedef: .6, islik: 13 },
  // rol: tek kişilik nöbet. sure sn, hedef ilk nöbette yakalanacak kişi, kacan kaybettiren kaçış, calma suçun süresi, kos kaçış hızı (oyuncu koşusu 5,5)
  rol: { sure: 180, hedef: 3, hedefMax: 8, hedefMudur: 5, kacan: 3, kisiMax: 3, calma: 2.4, kos: 3.5, kosArt: .15, kosMax: 4.6, pay: 5, odul: 15 },
  scare: { gap: 25, hide: .15, wc: .6, lab: .5, far: 18 },
  shop: { stock: .8, minStockRatio: 1.5, restockSec: 8 },
  look: { touch: .0062, mouse: .0023, drag: .005 },

  // pr: piksel oranı sınırı, fx: ışık lekeleri/parçacık, stud: öğrenci sayısı
  quality: {
    low: { pr: .85, fx: false, fog: false, stud: 9, fps: 30 },
    med: { pr: 1.25, fx: true, fog: true, stud: 17, fps: 60 },
    high: { pr: 2, fx: true, fog: true, stud: 24, fps: 60 }
  }
};

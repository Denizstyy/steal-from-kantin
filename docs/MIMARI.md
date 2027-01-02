# Mimari

Çerçeve yok; sırayla yüklenen düz betikler `window.SK` altında konuşur. Yükleme sırası `index.html` içindedir.

| Dosya | Görevi |
|---|---|
| `config.js` | Bütün sayılar: gün süresi, hedefler, fiyatlar, hızlar, görüş, kalite profilleri |
| `system.js` | Hata günlüğü, takip edilen zamanlayıcı ve dinleyiciler, açılış hatası ekranı |
| `i18n.js` | `SK.T(metin, ...değerler)`. Anahtar Türkçe metindir, İngilizcesi sözlükte durur |
| `data.js` | Eşyalar, karakterler, konuşmalar, hikâye, görevler, etkinlikler, öğretici |
| `save.js` | Kayıt ve ayarlar; her alan doğrulanır |
| `world.js` | Bina, bahçe, çarpışma, yol bulma, görüş hattı, pişmiş ışık |
| `models.js` | Karakterler ve eşya modelleri (kodla çizilir) |
| `audio.js` | Kodla üretilen müzik ve efektler, iki ayrı ses kanalı |
| `story.js` `quests.js` `tutorial.js` `settings.js` | Diyaloglar, yan görev ve etkinlik, öğretici, ayarlar ekranı |
| `school.js` | Ders programı, soru seçimi, tahtaya yazı |
| `mahalle.js` | Ev, sokak, dükkânlar, park, araç modelleri. Koordinatlar okulla ortak; yalnız sabah çizilir |
| `sabah.js` | Evden okula: çanta, kahvaltı, servis, araba, trafik, saat. Bitince `game.js` içindeki `arrive` okul gününü başlatır |
| `aksam.js` | Okuldan sonra ev: yemek, ödev, baba, yatak. Evi `sabah.js`'ten alır |
| `veli.js` | Velinin çağrılması, gelişi, müdür odası görüşmesi |
| `firar.js` | Okuldan kaçış, arkadaşlar, dükkânlar, sokaktaki müdür yardımcısı. Trafik için `sabah.js` kullanılır |
| `ag.js` | Oda kodu ve bağlantı (WebRTC, PeerJS). Oyun kuralı bilmez |
| `takim.js` | Çok oyunculu: oda ekranı, arkadaş modelleri, mesajlar. Kurucu okulu yürütür, katılan yalnızca kendi hareketini yollar |
| `rol.js` | Tek kişilik roleplay: roller, yaramazlık yapan öğrenciler, yakalama, nöbet sonu. Dünya kurulumu `game.js` içindeki `hazirla` ile yapılır |
| `scare.js` | Jumpscare gösterimi, günlük sınır ve bekleme |
| `game.js` | Oyun döngüsü, oyuncu, görevliler, arayüz, girdiler |

## Durumlar
`load → title → (scene) → title/kart → play ⇄ pause → end`. `fade` yakalanma geçişi, `scare` jumpscare anıdır. Süre yalnızca `play` durumunda ve öğreticinin ilk beş adımı bittikten sonra ilerler.

## Sık yapılan değişiklikler
- **Yeni eşya:** `data.js` içinde `items`e adı, değeri, süresi; `models.js` içinde aynı anahtarla modeli; `i18n.js` içinde İngilizcesi.
- **Yeni görev:** `quests` listesine bir satır. Olaylar: `bank`, `sneak`, `hide`, `clean`, `right` (doğru cevap), `lesson` (derste çalma).
- **Yeni ders veya soru:** `data.js` içindeki `lessons`. İlk şık doğru olandır, oyun şıkları karıştırır.
- **Ders saatleri:** `config.js` içindeki `day.plan`; toplamı `day.len` ile aynı olmalı.
- **Odaya eşya:** `world.js` içinde `prop(kat, x, y, z, [olası eşyalar], bölge)`.
- **Yeni etkinlik:** `extraEvents` listesine eşya ve çarpan.
- **Yeni dil:** `i18n.js` içindeki `DICT`e sözlük ekle, `settings.js` içindeki dil listesine yaz.

## Çok oyunculu
Kurucu yıldızın ortasıdır. `0.peerjs.com` yalnızca cihazları tanıştırır, doğrudan bağlanamayanlar PeerJS'in aktarma sunucusundan geçer. Kurucu saniyede 12 kez `d` (süre, görevliler, oyuncular) yollar; eşya, hedef ve uyarı değişince `es` ve `skor`. Katılan `p` (kendi hâli), `al`, `koy`, `ver`, `ses`, `ceza`, `cik` yollar. Gelen her alan sınırlanır, adlar metin olarak yazılır. Görevliler `game.js` içindeki `W` oyuncusuna bakar; tek kişilikte `W` hep `P`dir.

## Kayıt
`localStorage` anahtarı V3 ile aynıdır: `steal-from-kantin-1`. Ayarlar `steal-from-kantin-ayar` anahtarındadır. Bozuk kayıt silinmez, `-bozuk` ekiyle kopyalanır ve oyun yeni kayıtla açılır. "Yeni oyun" yalnızca oyun kaydını siler.

## Android kabuğu
Tek etkinlik, tek WebView. Tek izin internettir, yalnızca "Arkadaşlarla oyna" kullanır. Cihaz dosyalarına ve içerik sağlayıcılara erişim kapalıdır, paket dışındaki adresler açılmaz. Uygulama arkaya geçince oyun duraklar. WebView çizim süreci kapanırsa oyun üç kez yeniden açılır; yine olmazsa açıklama gösterilir. JavaScript hataları `adb logcat -s Kantin` ile görülür.

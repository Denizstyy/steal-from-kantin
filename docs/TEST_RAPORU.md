# Test raporu: V8.8.0, 2 Ocak 2027

## Sonuç
Otomatik testlerin hepsi geçti. **Oyun gerçek bir telefonda denenmedi.** Telefondaki kare hızı, ısınma ve pil kullanımı bilinmiyor.

## Tarayıcıda geçenler (Chromium, ekransız, yazılımla çizim)
| Dosya | Neyi sınar |
|---|---|
| `okul.js` | Ders programı, soruların sağlamlığı, 14 yere yürünebilmesi, odalardaki her eşyaya erişim, oturma, soru ve cevap, öğretmen dönükken ve bakarken çalma, yoklama, karne, bütün jumpscare'ler ve kapatma ayarı |
| `takim.js` | İki ayrı tarayıcı arasında gerçek WebRTC: oda, yanlış kod, ortak raf/hedef/uyarı, eşya çakışması ve verme, ders, kovalama, gün sonu, bozuk mesaj, kopma. Tanıştırma sunucusu yereldir (`npm i peer`) |
| `son.js` | Üç son: klavyeyle seçim ve kaçış, her sonun kendi bitişi, mola, Sonlar menüsü, 8.5'te finalde kalan kayıt, İngilizce |
| `rol.js` | Tek kişilik roleplay: üç rolde başlama, masumun yakalanmaması, kazanma ve kaybetme, zorluk artışı, hikâye kaydının korunması, mola, menüye dönüş, iki dokunmatik ekran, İngilizce |
| `surum86.js` | Final kaçışı, Kantinci rolü iki tarayıcıda, telefonda yazı, 72 kamera açısı, iki ekranda düğme çakışması |
| `takim4.js` | Dört tarayıcıda rastgele oynayan botlar, oyun sürerken katılma ve ayrılma, raf/para/uyarı/sürenin herkeste aynı kalması |
| `aksam.js` | Eve gidiş, yemek, ödev, harçlık, yatıp ertesi güne geçiş, menüye dönüş |
| `kacis.js` | Velinin çağrılması ve üç cevabın sonucu, kaçış, dönüş, arkadaşlar, dükkânlar, sokakta yakalanma, sınırlar, İngilizce |
| `sabah.js` | Evden çıkış, çantasız çıkamama, kahvaltı, servis, araba, yürüme, geç kalma, trafiğin çarpmaması, sınırlar, atlama, İngilizce |
| `zipla.js` | Zıplama yüksekliği, masaya ve tezgâha çıkma, merdiven, 160 rastgele koşuda dışarı çıkmama ve sıkışmama, görevlinin masadakini yakalaması |
| `birim.js` | Eşya değerleri, hedefler, eski kaydı taşıma, bozuk kayıt, kapalı ve dolu depolama, WebGL yokluğu, eksik dosya, adil stok |
| `oyun.js` | Hikâye, öğretici, çalma, Altın Tost, dolap, saklanma, yakalanma, mağaza, duraklatma, zil, gün geçişi |
| `npc.js` | Görüş, kovalama, atlatma, devriye, duvardan geçmeme |
| `dokunmatik.js` | Altı ekran boyutunda dokunmatik kontrol, soru paneli ve düğmelerin çakışmaması |
| `uzun.js` | Bellek, 30 dakikalık benzetim, kalite profilleri, bağlam kaybı, İngilizce metinlerin tamlığı |

`bot.js` oyunu gerçek kurallarla oynar. Pazartesiyi neredeyse her seferinde, salı ve çarşambayı bazı denemelerde bitirdi. Perşembeyi seyrek bitirdi, cumayı hiç bitiremedi: bot saklanmayı ve kaçmayı bilmiyor. Son ders saatleriyle yalnızca pazartesi, salı ve çarşamba oynatıldı.

## Android
Gradle derlemesi geçti, imza önceki sürümlerle aynı, tek izin internet. V5 öykünücüde denenmedi: V4'te öykünücünün kendi WebView'i boş sayfada da çökmüştü.

## V4 ile karşılaştırma
Yazılımla çizim, yalnızca iki sürümü kıyaslar. Lobi 37-39 / 38-39 ms, kantin 16-17 / 16 ms, bahçe 41-42 / 43-44 ms, koridor 36-38 / 40-43 ms (V4 / V5).

## V6 çizim yükü
Sokakta yaklaşık 185 bin üçgen ve 243 çizim çağrısı var; bahçede 136 bin ve 233. Gerçek telefonda denenmedi.

## Çok oyunculuda denenmeyenler
Gerçek PeerJS sunucusunda oda kurma ve katılma iki tarayıcıyla denendi. Mobil veri, farklı ağlar ve iki telefon arası oyun denenmedi. Testler aynı bilgisayardaki iki tarayıcıyla yapıldı.

## Telefonda bakılması gerekenler
1. Eski kayıt duruyor mu?
2. Ders sırasında, sınıf doluyken akıcı mı? Değilse Ayarlar > Grafik > Düşük.
3. Soru şıklarına rahat dokunuluyor mu?
4. Jumpscare sesi çok mu yüksek?
5. Sabah sokakta yürürken akıcı mı?

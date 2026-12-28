# Test raporu: V7.0, 28 Aralık 2026

## Sonuç
Otomatik testlerin hepsi geçti. **Oyun gerçek bir telefonda denenmedi.** Telefondaki kare hızı, ısınma ve pil kullanımı bilinmiyor.

## Tarayıcıda geçenler (Chromium, ekransız, yazılımla çizim)
| Dosya | Neyi sınar |
|---|---|
| `okul.js` | Ders programı, soruların sağlamlığı, 14 yere yürünebilmesi, odalardaki her eşyaya erişim, oturma, soru ve cevap, öğretmen dönükken ve bakarken çalma, yoklama, karne, bütün jumpscare'ler ve kapatma ayarı |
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
Gradle derlemesi geçti, imza önceki sürümlerle aynı, izin yok. V5 öykünücüde denenmedi: V4'te öykünücünün kendi WebView'i boş sayfada da çökmüştü.

## V4 ile karşılaştırma
Yazılımla çizim, yalnızca iki sürümü kıyaslar. Lobi 37-39 / 38-39 ms, kantin 16-17 / 16 ms, bahçe 41-42 / 43-44 ms, koridor 36-38 / 40-43 ms (V4 / V5).

## V6 çizim yükü
Sokakta yaklaşık 185 bin üçgen ve 243 çizim çağrısı var; bahçede 136 bin ve 233. Gerçek telefonda denenmedi.

## Telefonda bakılması gerekenler
1. Eski kayıt duruyor mu?
2. Ders sırasında, sınıf doluyken akıcı mı? Değilse Ayarlar > Grafik > Düşük.
3. Soru şıklarına rahat dokunuluyor mu?
4. Jumpscare sesi çok mu yüksek?
5. Sabah sokakta yürürken akıcı mı?

# Steal from Kantin

Üç katlı bir okulda geçen 3D gizlilik oyunu. Teneffüste kantinden bir şeyler aşır, zil çalınca derse gir, öğretmen tahtaya dönünce sıraları yokla, yakalanmadan lobideki dolabına sakla. Türkçe ve İngilizce.

> Jumpscare içerir. Oyundaki Ayarlar'dan kapatılabilir.

## Sürüm eşitliği
Windows, Linux, Android ve Web/PWA aynı `source/` oyun dosyalarını ve tek sürüm numarasını kullanır. Masaüstü ve Android paket sürümleri ortak `source/js/config.js` dosyasından doğrulanır; sürüm uyuşmazlığında yayın derlemesi durur.

## Linux
Kurmak veya güncellemek için terminale yapıştır:
```bash
curl -fsSL https://raw.githubusercontent.com/Denizstyy/steal-from-kantin/main/kur.sh | bash
```
Sonra uygulama menüsünden **Steal from Kantin** aç ya da `steal-from-kantin` yaz.

- `sudo` gerekmez, yalnızca ev klasörüne yazar. x86_64 ve arm64 desteklenir.
- İlk kurulumda pencere motoru Electron resmî adresinden iner (yaklaşık 120 MB) ve SHA-256 ile doğrulanır.
- F11 tam ekran yapar.

Kaldırmak için (kaydın silinmez):
```bash
curl -fsSL https://raw.githubusercontent.com/Denizstyy/steal-from-kantin/main/kur.sh | bash -s -- --kaldir
```

## Android
[Steal-from-Kantin-v8.7.0.apk](https://github.com/Denizstyy/steal-from-kantin/releases/download/v8.7.0/Steal-from-Kantin-v8.7.0.apk) dosyasını telefona indirip aç. Android 8 veya üstü gerekir.

## Windows
GitHub Actions sekmesindeki **Build Windows app** çalışması tamamlanınca `Steal-from-Kantin-Windows` artifact'inden Windows kurulum dosyasını indirebilirsin. Yerel derleme için:
```powershell
Copy-Item -Recurse source linux/source
cd linux
npm install
npm run build:win
```
Kurulum dosyası `linux/dist/` klasörüne çıkar.

## iPhone ve iPad
GitHub Pages'i etkinleştirmek için depoda Settings > Pages > Deploy from a branch > main > /(root) seç. Site açıldığında ana sayfa otomatik olarak oyuna yönlendirir. iPhone'da siteyi Safari ile aç ve Paylaş > Ana Ekrana Ekle'ye dokun. Bu sürüm kurulabilir bir web uygulamasıdır (PWA); App Store'da yayımlanan yerel iOS uygulaması değildir. İlk çevrimdışı açılış için oyunu bir kez internet bağlantısıyla aç.

## Diğer bilgisayarlar
Depoyu zip olarak indir, `source/index.html` dosyasını Chrome, Edge veya Firefox'ta aç.

## Arkadaşlarla oyna
Ana menüden "Arkadaşlarla oyna" seçilir, biri oda kurup kodu söyler. En çok 4 kişi, hepsinde aynı sürüm. İnternet gerekir; cihazlar birbirine doğrudan bağlanır, tanıştırma için ücretsiz PeerJS sunucusu kullanılır.

### Roleplay
**Tek başına:** ana menüden **Roleplay**'i aç, Kantinci, Öğretmen, Müdür veya Öğrenci seç. İnternet gerekmez. Yaramazlık yapanları kaçmadan suçüstü yakala.

**Arkadaşlarla:** Oda kuran kişi **Normal çok oyunculu** veya **Roleplay** modunu seçebilir. Roleplay'de yalnızca kurucu Kantinci, Müdür veya Öğretmen rolünü seçer; odaya katılan herkes otomatik olarak Öğrenci olur. Normal çok oyunculu modun akışı korunur.

## Kontroller
WASD yürü · Fare bak · Shift koş · Boşluk zıpla · C eğil · E basılı tut: çal, otur, saklan · 1 2 3 cevapla · P durdur · V kamera · T telefon · G seslen (arkadaşlarla)

## Klasörler
| Klasör | İçinde ne var |
|---|---|
| `source/` | Oyunun kendisi |
| `linux/`, `kur.sh` | Linux penceresi ve kurulum betiği |
| `android/` | Gradle projesi: `./gradlew assembleRelease` (imza anahtarı olmadan imzasız derlenir) |
| `tests/` | Otomatik testler (Playwright) |
| `docs/` | Mimari, sürüm notları, test raporu, lisanslar |

# Gece günlüğü (28-29 Aralık 2026, bitiş Salı 17.00)

## Tur 1: V8.0
- Eklendi: "Arkadaşlarla oyna", oda kodu, 2-4 kişi, ortak hedef/uyarı/raf, eşya verme, seslenme, ıslık.
- Test: iki tarayıcı arası gerçek WebRTC, bütün eski testler geçti.
- Denenmedi: gerçek internet üzerinden bağlantı, iki telefon.

## Tur 2: V8.1
- Bakıldı: 740x360 telefon ekranında 19 sahne. Bulunan: işaretler düğme altında kalıyor, çalma düğmesinde eski yazı, öğreticiyle mesaj üst üste, iki işaret üst üste. Hepsi düzeltildi.
- Eklendi: okuldan sonra evde akşam.
- Gerçek PeerJS sunucusunda iki tarayıcı oda kurup buluştu (1,3 sn).

## Tur 3: V8.2
- Bakıldı: dört botla 85 sn'lik çok oyunculu oyun (39 karşılaştırmanın hepsinde raf, para, uyarı, süre aynı), işlemci profili.
- Bulunan: görüş hattı hesabı karenin çoğunu yiyordu (tick 1,1 ms -> 0,1 ms; 60 bin ışında sonuç eskisiyle birebir), koridorda gereksiz kat çizimi, geç katılanın sırası dolu görünüyordu.
- Eklendi: kod kopyalama, kişi başı kazanç.

## Sonraki turlar için fikirler
- Odaya mağaza ekranı; brifing metnini kısaltmak; öğreticide yeni özellikler; küçük ekranda mesaj çakışmaları
- Okul saatlerini gerçek saate yakınlaştırmak (08.30 başlangıç); düşük telefonda çizim yükü
- Birlikte sabah yolu; arkadaşı kurtarma

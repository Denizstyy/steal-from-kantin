// İçerik: ürünler, görevliler, replikler, hikâye, görevler, etkinlikler. Kod içermez.
// Metinler Türkçe yazılır; İngilizce karşılıkları i18n.js içindedir.
SK.data = {
  days: ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'],

  // ad, değer (₺), çalma süresi (sn)
  items: {
    sakiz: ['Sakız', 5, .5], simit: ['Simit', 10, .6], pogaca: ['Poğaça', 12, .6], su: ['Su', 8, .6], ayran: ['Ayran', 12, .6], cikolata: ['Çikolata', 15, .6], cips: ['Cips', 18, .7], kola: ['Kola', 20, .6], meyve: ['Meyve suyu', 14, .6],
    tost: ['Tost', 30, .9], hamburger: ['Hamburger', 45, 1.1], doner: ['Döner', 60, 1.3], biftek: ['Biftek', 100, 1.8], kasa: ['Kasa parası', 150, 3.2], altin: ['ALTIN TOST', 500, 2.6],
    kalem: ['Kalem', 5, .4], defter: ['Defter', 9, .5], hesap: ['Hesap makinesi', 25, .7], telefon: ['Telefon', 70, 1.2], sinav: ['Sınav kâğıtları', 60, 1.1], cay: ['Bardak çay', 6, .5], kitap: ['Kitap', 14, .6], kupa: ['Kupa', 90, 1.6],
    top: ['Basketbol topu', 24, .8], duduk: ['Düdük', 16, .5], boya: ['Boya takımı', 15, .6], deney: ['Deney şişesi', 22, .8], flut: ['Flüt', 28, .7], fener: ['El feneri', 18, .6], kaset: ['Eski kaset', 26, .6]
  },
  // en az değer, ad, sınıf
  rarity: [[90, 'Özel', 'rare'], [30, 'Değerli', 'fine'], [0, '', '']],

  looks: {
    k: { shirt: '#e9e3d6', pants: '#3b4654', hair: '#2b211b', stache: 1, apron: 1, fat: 1.28, style: 'cap', prop: 'spatula', skin: '#dca27a', angry: 1, size: 1.06 },
    t: { shirt: '#f3f3ef', jacket: '#6d5a48', pants: '#4c4a4f', hair: '#8b8580', glasses: 1, tie: '#2f63a8', prop: 'book', size: 1.08, angry: 1 },
    t2: { shirt: '#7a3f8f', pants: '#2f2d38', skirt: '#2f2d38', hair: '#7b3f22', glasses: 1, style: 'long', prop: 'book', size: 1.03, angry: 1 },
    m: { shirt: '#ffffff', jacket: '#2b3340', pants: '#2b3340', hair: '#4b4642', tie: '#d8322a', style: 'bald', stache: 1, fat: 1.15, angry: 1, size: 1.12 },
    d: { shirt: '#dfe9ee', jacket: '#33605a', pants: '#3a3f4a', hair: '#3a2a20', tie: '#f6b420', glasses: 1, prop: 'book', size: 1.07, angry: 1 },
    ece: { shirt: '#7d2230', pants: '#4a5058', skirt: '#4a5058', hair: '#8b5a2b', style: 'long', pack: '#f6b420', skin: '#f0c7a4', tie: '#2b3340' },
    anne: { shirt: '#c46a7a', pants: '#3b4654', skirt: '#4d6a78', hair: '#5a3420', style: 'long', skin: '#eec09a', size: 1.02 }, baba: { shirt: '#5f7f9c', pants: '#3a3f4a', hair: '#3a2a20', stache: 1, size: 1.07 }, sofor: { shirt: '#dfe3e6', jacket: '#2f4a6b', pants: '#2f2d38', hair: '#8b8580', style: 'cap', stache: 1, size: 1.05 }
  },
  // sokaktaki ve servisteki insanlar
  pupils: [
    { shirt: '#7d2230', pants: '#4a5058', hair: '#2b211b', pack: '#2f63a8', tie: '#2b3340' }, { shirt: '#7d2230', pants: '#4a5058', skirt: '#4a5058', hair: '#6b3f22', style: 'long', pack: '#d9772b', tie: '#2b3340' }, { shirt: '#7d2230', pants: '#4a5058', hair: '#8b5a2b', pack: '#2f8a4a', skin: '#f0c7a4', size: .95 }, { shirt: '#7d2230', pants: '#4a5058', skirt: '#4a5058', hair: '#1f1a18', style: 'long', pack: '#c1202b', glasses: 1, size: .95 },
    { shirt: '#7d2230', pants: '#4a5058', hair: '#3a2a20', pack: '#f6b420', size: .9 }, { shirt: '#4d7a78', pants: '#5a5348', hair: '#b9b4ae', stache: 1, glasses: 1 }, { shirt: '#d9a32b', pants: '#2b3340', hair: '#5a3420', style: 'long' }, { shirt: '#3d6b4a', pants: '#3b4654', hair: '#2b211b', size: 1.06 }
  ],
  names: { k: 'Rıza Usta', t: 'Nöbetçi öğretmen', t2: 'Nöbetçi öğretmen', m: 'Müdür yardımcısı', d: 'Ders öğretmeni', ece: 'Ece', anne: 'Annen', baba: 'Baban', sofor: 'Servisçi' },
  say: {
    k: { spot: ['Hop! Parasını ödedin mi?', 'Dur bakayım, o tost kimin?', 'Hırsız var! Yakalayın!'], hm: ['Hmm?', 'Kim var orada?'], lost: ['Nereye gitti bu?', 'Kantini boş bırakamam!'], got: 'Rıza Usta seni yakaladı!' },
    t: { spot: ['Sen! Gel buraya!', 'O çantada ne var?', 'Numaran kaç senin?'], hm: ['Koridorda koşma!', 'Ne o elindeki?'], lost: ['Bir daha görmeyeyim!', 'Kaçtı yine...'], got: 'Nöbetçi öğretmen seni yakaladı!' },
    m: { spot: ['Derhal odama!', 'Disiplin kurulu seni bekliyor!'], hm: ['Zil çaldı mı evladım?', 'Kravatın nerede?'], lost: ['Velini arayacağım!'], got: 'Müdür yardımcısı seni yakaladı!' },
    d: { spot: ['Ne yapıyorsun sen orada?', 'O senin mi?'], hm: ['Arka sıra, sessiz!', 'Yerine otur!'], lost: ['Seni gördüm!'], got: 'Ders öğretmeni seni yakaladı!' }
  },
  tips: ['Çantan boşken sıradan bir öğrencisin. Bir şey çaldıktan sonra sarı görüş alanlarına girme. Rıza Usta ızgaraya dönünce harekete geç.', 'Ortaokul katında da nöbetçi var artık. Tezgâhın önünde eğilirsen Rıza Usta seni göremez.', 'Müdür yardımcısı bütün katları dolaşıyor. Sarı dolaplara saklanabilirsin, ama girerken görülme.', 'Koşunca ses çıkar. İki merdiven var: biri tutulduysa diğerini kullan.', 'Bugün kermes var: ALTIN TOST vitrinde! Tezgâhın arkasında, solda. Değeri 500₺.'],
  tipExtra: 'Görevliler her gün biraz daha dikkatli.',

  // Hikâye: her gün başında (in) ve başarıyla bitince (out). [konuşan, metin]
  view: { bahce: [-3.5, 1.75, 27.6, .06, .13], lobi: [1, 1.6, 9.6, .3, -.03], kantin: [.3, 9.62, 6.15, Math.PI, -.02], mudur: [-16.5, 1.65, -3.7, -.36, -.08] },
  story: [
    { in: ['bahce', [['ece', 'Yeni öğrenci sensin demek! Ben Ece, 10-B.'], ['ece', 'Kantinci Rıza Usta her akşam kepengi indirip gizli gizli bir şey pişiriyor. Kimse ne olduğunu bilmiyor.'], ['ece', 'Tezgâhtan birkaç şey aşırıp lobideki kırmızı dolaba koy. Belki bir ipucu çıkar.'], ['ece', 'Zil çalınca 10-B\'ye gel, yan sıram boş. Öğretmen tahtaya dönünce sınıfta da neler aşırılır neler...']]],
      out: ['lobi', [['ece', 'Tostun kâğıdında bir not var: "ALTIN TOST. Cuma. Kimse bilmesin."'], ['ece', 'Altın Tost da ne ki? Yarın devam edelim.']]] },
    { in: ['kantin', [['k', 'Dün tostlarım eksildi. Kırk yıldır sayarım, hiç şaşmam!'], ['k', 'Nöbetçi öğretmene haber verdim. Bakalım kimmiş bu.']]],
      out: ['lobi', [['ece', 'Kolinin dibinde eski bir fotoğraf varmış: Genç Rıza Usta, elinde kupa.'], ['ece', 'Altında "1987 Okullararası Tost Şampiyonu" yazıyor!']]] },
    { in: ['kantin', [['m', 'Rıza Bey, cuma günü kantini kapatıp yerine otomat koyuyoruz.'], ['k', 'Kırk yıllık tezgâh bu! Cumaya kadar bekleyin, kermeste size bir şey tattıracağım.']]],
      out: ['lobi', [['ece', 'Demek kantini kurtarmak için pişiriyormuş. Biz de adamın tostlarını aşırıyoruz...'], ['ece', 'Bunu bir şekilde telafi etmeliyiz.']]] },
    { in: ['bahce', [['ece', 'Kötü haber: Müdür yardımcısı, Altın Tost jüriye ulaşmadan onu kaldırtacakmış!'], ['ece', 'Yarın önce biz almalıyız. Bugün provası olsun, merdivenleri iyi öğren.']]],
      out: ['lobi', [['ece', 'Hazırız. Yarın Altın Tost\'u al, lobideki dolaba getir. Jüriyi oraya çağırdım.']]] },
    { in: ['kantin', [['k', 'İşte oldu. Bunca yıl sonra yeniden: ALTIN TOST.'], ['m', 'O tost jüriye gitmeyecek Rıza Bey. Gözüm üstünde.'], ['ece', 'Duydun mu? Tost vitrinde, tezgâhın arkasında. Koş!']]],
      out: ['lobi', [['ece', 'Jüri tek lokma aldı ve ayağa kalkıp alkışladı! Kantin kapanmıyor!'], ['k', 'Demek bütün hafta tostlarımı aşıran sendin...'], ['k', 'Kantini kurtardın evlat. Ama borcun borç: bir hafta bulaşık sende!']]] }
  ],

  // İsteğe bağlı yan görevler. ev: hangi olay sayılır; ödül cüzdana eklenir, günlük hedefe sayılmaz.
  quests: [
    { txt: 'Ece acıkmış: dolaba 1 simit koy', ev: 'bank', item: 'simit', n: 1, pay: 30 },
    { txt: 'Eğilerek 3 eşya çal', ev: 'sneak', n: 3, pay: 40 },
    { txt: 'Sarı bir dolaba saklan', ev: 'hide', n: 1, pay: 50 },
    { txt: 'Dolaba 1 biftek koy', ev: 'bank', item: 'biftek', n: 1, pay: 80 },
    { txt: 'Günü hiç uyarı almadan bitir', ev: 'clean', n: 1, pay: 120 }
  ],
  extraQuests: [
    { txt: 'Derste 2 soruyu doğru bil', ev: 'right', n: 2, pay: 60 }, { txt: 'Ders sırasında 2 eşya aşır', ev: 'lesson', n: 2, pay: 90 },
    { txt: 'Dolaba 2 döner koy', ev: 'bank', item: 'doner', n: 2, pay: 90 }, { txt: 'Eğilerek 5 eşya çal', ev: 'sneak', n: 5, pay: 70 }, { txt: 'Okuldan kaçıp arkadaşlarına ısmarla', ev: 'ismarla', n: 1, pay: 110 },
    { txt: 'Dolaba 3 kola koy', ev: 'bank', item: 'kola', n: 3, pay: 70 }, { txt: 'Günü hiç uyarı almadan bitir', ev: 'clean', n: 1, pay: 120 }
  ],

  // Etkinlikler: Cuma kermesi ve ek mesai günlerinde sırayla dönen özel günler.
  fair: { name: 'Yılbaşı kermesi: Altın Tost vitrinde' },
  extraEvents: [{ name: 'Tost günü: tostlar 1,5 kat değerli', item: 'tost', mul: 1.5 }, { name: 'Sıcak gün: kola 1,5 kat değerli', item: 'kola', mul: 1.5 }, { name: 'Döner günü: döner 1,5 kat değerli', item: 'doner', mul: 1.5 }, { name: 'Maç günü: cips 1,5 kat değerli', item: 'cips', mul: 1.5 }],

  upgrades: [['bag', 'Büyük çanta'], ['shoe', 'Sessiz ayakkabı'], ['stam', 'Beden dersi'], ['pass', 'İzin kâğıdı']],

  // Dersler: tahtadaki yazı ve sorular. [soru, doğru şık, yanlış, yanlış]
  lessons: [
    { n: 'Matematik', board: ['a² + b² = c²', '3x = 21  →  x = ?', 'Ödev: sayfa 48'], q: [['12 × 8 kaç eder?', '96', '86', '108'], ['Üçgenin iç açıları toplamı?', '180°', '90°', '360°'], ['144\'ün karekökü?', '12', '14', '11'], ['3x = 21 ise x kaç?', '7', '6', '18']] },
    { n: 'Tarih', board: ['1071  Malazgirt', '1453  İstanbul\'un fethi', '1923  Cumhuriyet'], q: [['Cumhuriyet hangi yıl ilan edildi?', '1923', '1920', '1938'], ['İstanbul hangi yıl fethedildi?', '1453', '1071', '1517'], ['Malazgirt Savaşı hangi yıl oldu?', '1071', '1299', '1453'], ['İlk Meclis hangi şehirde açıldı?', 'Ankara', 'İstanbul', 'Sivas']] },
    { n: 'Fen Bilimleri', board: ['H₂O  =  su', 'F = m · a', 'Deney raporu yarına!'], q: [['Suyun formülü nedir?', 'H₂O', 'CO₂', 'O₂'], ['Güneş\'e en yakın gezegen?', 'Merkür', 'Venüs', 'Mars'], ['Kuvvetin birimi nedir?', 'Newton', 'Watt', 'Volt'], ['Bitkiler fotosentezde hangi gazı alır?', 'Karbondioksit', 'Oksijen', 'Azot']] },
    { n: 'Coğrafya', board: ['7 bölge, 81 il', 'En yüksek: Ağrı Dağı', 'Haritayı boyayın'], q: [['Türkiye\'nin en büyük gölü?', 'Van Gölü', 'Tuz Gölü', 'İznik Gölü'], ['Türkiye\'nin en yüksek dağı?', 'Ağrı Dağı', 'Erciyes', 'Uludağ'], ['Türkiye kaç coğrafi bölgeye ayrılır?', '7', '5', '9'], ['Hangisi Karadeniz kıyısındadır?', 'Trabzon', 'Antalya', 'İzmir']] },
    { n: 'Edebiyat', board: ['İsim, sıfat, zamir', 'Kitap özeti cumaya', 'Sessiz okuma: 10 dk'], q: [['İstiklal Marşı\'nın şairi kim?', 'Mehmet Akif Ersoy', 'Orhan Veli', 'Yahya Kemal'], ['"Cömert" sözcüğünün zıddı?', 'Cimri', 'Zengin', 'Cesur'], ['"Kürk Mantolu Madonna"yı kim yazdı?', 'Sabahattin Ali', 'Yaşar Kemal', 'Ömer Seyfettin'], ['Hangisi sıfattır?', 'Güzel', 'Koşmak', 'Masa']] },
    { n: 'İngilizce', board: ['go - went - gone', 'book = kitap', 'Repeat after me!'], q: [['"Go" fiilinin geçmiş zamanı?', 'went', 'goed', 'gone to'], ['"Book" ne demek?', 'Kitap', 'Defter', 'Çanta'], ['"Kapı" İngilizcede nedir?', 'door', 'window', 'desk'], ['"Happy" sözcüğünün zıddı?', 'sad', 'fast', 'tall']] }
  ],

  // Öğretici adımları: [kimlik, telefon metni, bilgisayar metni]
  tutorial: [
    ['look', 'Ekranın diğer yarısını kaydırarak etrafına bak', 'Fareyle etrafına bak'], ['move', 'Çubukla yürü', 'WASD ile yürü'], ['go', 'Sarı işareti izle: merdivenden lise katına, kantine çık', 'Sarı işareti izle: merdivenden lise katına, kantine çık'],
    ['crouch', '"Eğil" düğmesine bas: eğilince seni zor görürler', 'C tuşuyla eğil: eğilince seni zor görürler'], ['steal', 'Rıza Usta bakmıyorken bir ürüne yaklaş, "Çal"ı basılı tut', 'Rıza Usta bakmıyorken bir ürüne yaklaş, E\'yi basılı tut'],
    ['hide', 'Kovalanırsan sarı dolaplara saklanabilirsin', 'Kovalanırsan sarı dolaplara saklanabilirsin'], ['bank', 'Çaldıklarını lobideki kırmızı dolabına götür', 'Çaldıklarını lobideki kırmızı dolabına götür']
  ]
};

import { SupportProgram } from '../types';

export const INITIAL_SUPPORTS: SupportProgram[] = [
  {
    id: 'kosgeb-ileri',
    title: 'KOSGEB İleri Girişimci Destek Programı',
    category: 'Girişimcilik',
    description: 'İleri teknoloji veya imalat sektörlerinde faaliyet gösterecek girişimcilere yönelik makine, teçhizat ve yazılım desteklerini içeren kapsamlı hibe programı.',
    details: 'Bu program, imalat sanayisinde yer alan veya ileri teknoloji alanlarında şirket kurmak isteyen girişimcilerine can suyu sağlamaktadır. Destek kapsamında kuruluş desteği, makine-teçhizat-yazılım hibe desteği, personel giderleri teşviki ve mentorluk hizmetleri yer almaktadır.',
    amount: 1500000,
    ratio: 75,
    type: 'Geri Ödemesiz (Hibe)',
    sector: 'İmalat / Teknoloji',
    deadline: '15 Haziran 2026',
    institution: 'KOSGEB',
    officialUrl: 'https://www.kosgeb.gov.tr/site/tr/genel/detay/2330/ileri-girisimci-destek-programi',
    eligibilityCriteria: 'KOSGEB girişimcilik eğitimini tamamlamış olmak, şirketi son 1 yıl içinde kurmuş veya yeni kuracak olmak ve şirkette en az %50 kurucu ortaklık payına sahip olmak.',
    eligibilityRules: '1. KOSGEB İleri Girişimcilik Sertifikası sahibi olmak.\n2. Şirketin son 1 yıl içerisinde kurulmuş olması.\n3. Şirkette en az %50 kurucu ortaklık payına sahip olmak.\n4. KOSGEB Girişimci veri tabanına kayıtlı olmak.',
    requiredDocuments: [
      'KOSGEB Girişimcilik Belgesi',
      'İş Planı (KOSGEB Formatında)',
      'İmza Sirküleri ve Ticaret Sicil Gazetesi',
      'Makine-Teçhizat Proforma Faturaları'
    ],
    conditions: {
      entrepreneurOnly: true
    }
  },
  {
    id: 'tubitak-bigg',
    title: 'TÜBİTAK 1512 BİGG - Girişimcilik Destek Programı',
    category: 'Teknoloji & İnovasyon',
    description: 'Teknoloji ve yenilik odaklı iş fikirlerini nitelikli iş planlarına dönüştürmeyi hedefleyen, mentorluk ve fon sağlayan teknogirişim sermayesi hibe programı.',
    details: 'BİGG programı, teknolojik yenilik içeren projesi olan genç girişimcileri destekler. Kazanan fikirlere mentörlük, teknik doğrulama ve %100 oranında sermaye desteği sunularak inovatif firmaların kurulması teşvik edilir.',
    amount: 900000,
    ratio: 100,
    type: 'Sermaye Desteği',
    sector: 'Ar-Ge / Yazılım / Teknoloji',
    deadline: 'Sürekli Açık',
    institution: 'TÜBİTAK',
    officialUrl: 'https://bigg.tubitak.gov.tr/',
    eligibilityCriteria: 'Herhangi bir lisans programından mezun veya öğrenci olmak, daha önce TÜBİTAK Teknogirişim desteği almamış olmak ve kurulacak şirketin Ar-Ge odaklı olması.',
    eligibilityRules: '1. Üniversitelerin ön lisans, lisans, yüksek lisans veya doktora mezunu ya da son sınıf öğrencisi olmak.\n2. Daha önce TÜBİTAK Teknogirişim (BİGG) desteğinden yararlanmamış olmak.\n3. Teknopark veya Ar-Ge odaklı teknolojik iş fikrine sahip olmak.',
    requiredDocuments: [
      'Detaylı Ar-Ge İş Planı ve Sunumu',
      'Öğrenme Belgesi veya Üniversite Diploması',
      'Patent / Buluş Bildirim Belgeleri (Varsa)',
      'Akademik Referans Mektupları'
    ],
    conditions: {
      studentOnly: false
    }
  },
  {
    id: 'tarim-genc-ciftci',
    title: 'Kırsal Kalkınma Yatırımları & Genç Çiftçi Projesi',
    category: 'Tarım & Hayvancılık',
    description: 'Kırsal alanda tarım, hayvancılık, arıcılık ve yöresel ürün üretimine başlayacak gençlere yönelik makine-ekipman ve tesis kurulumu hibesi.',
    details: 'Kırsal kalkınmayı güçlendirmek amacıyla uygulanan bu hibe; küçükbaş-büyükbaş hayvancılık, mantar yetiştiriciliği, seracılık, tıbbi aromatik bitki üretimi ve benzer alanlarda üretim tesislerinin kurulmasını destekler.',
    amount: 1200000,
    ratio: 50,
    type: 'Geri Ödemesiz (Hibe)',
    sector: 'Tarım / Hayvancılık',
    deadline: '30 Eylül 2026',
    institution: 'Tarım Bakanlığı',
    officialUrl: 'https://www.tarimorman.gov.tr/',
    eligibilityCriteria: '18-40 yaş aralığında olmak, köy ve nüfusu yirmibin altındaki kırsal yerleşim yerlerinde ikamet etmeyi taahhüt etmek, çiftçi kayıt sistemine (ÇKS) kayıtlı olmak.',
    eligibilityRules: '1. Başvuru tarihi itibarıyla 18-40 yaş aralığında olmak.\n2. Kırsal alanda (nüfusu 20.000 altındaki köy/belde) ikamet etmeyi taahhüt etmek.\n3. Çiftçi Kayıt Sisteminde (ÇKS) aktif kaydı bulunmak.\n4. SGK kapsamında aktif ücretli veya bağımsız çalışan olmamak.',
    requiredDocuments: [
      'Çiftçi Kayıt Sistemi (ÇKS) Belgesi',
      'Arazi Tapusu veya Kira Sözleşmesi',
      'Uygulanacak Yatırım Projesi Planı',
      'Taahhütname ve Sabıka Kaydı'
    ],
    conditions: {
      minAge: 18,
      maxAge: 40,
      farmerOnly: true
    }
  },
  {
    id: 'kadin-girisimci-aile',
    title: 'Kadın Girişimci Mikro Kredi Desteği ve Teşvikleri',
    category: 'Girişimcilik',
    description: 'Kendi işini kurmak veya geliştirmek isteyen kadın girişimcilere yönelik çok düşük faizli veya hibe şeklinde sağlanan devlet destekli mikro finansman.',
    details: 'Evinde üretim yapan veya dükkan açarak ticari hayata katılmak isteyen kadınların ekonomik olarak bağımsızlaşmasını ve istihdam yaratmasını sağlayan, kolay şartlı finansman programıdır.',
    amount: 250000,
    ratio: 90,
    type: 'Geri Ödemesiz (Hibe)',
    sector: 'Tümü',
    deadline: 'Sürekli Açık',
    institution: 'Aile Bakanlığı',
    officialUrl: 'https://www.aile.gov.tr/',
    eligibilityCriteria: 'Kadın olmak, girişimcilik planına sahip olmak, hane halkı gelirinin belirli bir seviyenin altında olması veya yerel sosyal yardımlaşma vakıflarına kayıtlılık.',
    eligibilityRules: '1. Kadın girişimci statüsünde olmak.\n2. Somut ve sürdürülebilir bir mikro girişim projesine sahip olmak.\n3. Sosyal Yardımlaşma ve Dayanışma Vakfı (SYDV) sisteminde kayıtlı veya hane geliri asgari sınırda bulunmak.',
    requiredDocuments: [
      'Nüfus Cüzdanı Fotokopisi',
      'İkametgah',
      'Girişimci Başvuru Formu',
      'Hane Gelir Beyannamesi'
    ],
    conditions: {
      femaleOnly: true
    }
  },
  {
    id: 'engelli-girisimci-iskur',
    title: 'Engelli Girişimci Hibe Teşviki (İŞKUR)',
    category: 'Eğitim & İstihdam',
    description: 'Kendi işini kurmak isteyen engelli vatandaşların kuruluş, işletme ve demirbaş giderlerinin karşılanması amacıyla sağlanan hibe desteği.',
    details: 'Engelli bireylerin toplumsal ve ekonomik hayata entegrasyonu adına İŞKUR koordinatörlüğünde yürütülen projede; şirket kuruluşu, makine satın alımı ve işletme giderleri (kira, elektrik, vb.) karşılanmaktadır.',
    amount: 400000,
    ratio: 100,
    type: 'Geri Ödemesiz (Hibe)',
    sector: 'Tümü',
    deadline: '12 Temmuz 2026',
    institution: 'İŞKUR',
    officialUrl: 'https://www.iskur.gov.tr/isveren/engelli-ve-eski-hukumlu-projeleri/',
    eligibilityCriteria: 'En az %40 engelli sağlık kurulu raporuna sahip olmak, İŞKUR\'a kayıtlı işsiz olmak, 18 yaşını tamamlamış olmak ve kurulacak işe uygun mesleki bilgiye/sertifikaya sahip olmak.',
    eligibilityRules: '1. Yetkili sağlık kuruluşundan alınmış en az %40 engelli raporuna sahip olmak.\n2. İŞKUR web portali üzerinden kayıtlı \'İşsiz\' durumunda olmak.\n3. 18 yaşından büyük ve 65 yaşından gün almamış olmak.\n4. Kurulacak iş kolunda mesleki eğitime veya girişimcilik eğitim sertifikasına sahip olmak.',
    requiredDocuments: [
      'Engelli Sağlık Kurulu Raporu (En az %40)',
      'İŞKUR Kayıt Belgesi',
      'KOSGEB Girişimcilik Sertifikası',
      'Detaylı İş Planı Dosyası'
    ],
    conditions: {
      disabilityOnly: true
    }
  },
  {
    id: 'sosyal-yardim-vakif',
    title: 'Aile Destek Programı ve Vakıf Yardımları',
    category: 'Sosyal Yardım',
    description: 'Hane gelir seviyesi asgari ücretin belirli oranının altında kalan ailelere fatura, eğitim ve nakit gıda harcamaları için düzenli sosyal yardımlar.',
    details: 'Sosyal devlet ilkesiyle, ihtiyaç sahibi vatandaşların temel yaşam standartlarını iyileştirmek üzere elektrik tüketim desteği, ısınma/yakacak yardımı ve düzenli çocuk eğitim yardımı sunan devlet programıdır.',
    amount: 36000,
    ratio: 100,
    type: 'Sosyal Destek',
    sector: 'Tümü',
    deadline: 'Sürekli Açık',
    institution: 'Aile Bakanlığı',
    officialUrl: 'https://www.turkiye.gov.tr/aile-ve-sosyal-hizmetler-sosyal-yardim-basvurusu Hizmetler',
    eligibilityCriteria: 'T.C. vatandaşı olmak, hane içinde kişi başına düşen aylık gelirin asgari ücret net tutarının 1/3\'ünden az olması (Düşük Gelir Sınırı).',
    eligibilityRules: '1. Türkiye Cumhuriyeti (T.C.) vatandaşı olmak.\n2. Hane halkı toplam net gelirinin kişi başı düşen payının net asgari ücretin 1/3 oranından az olması.\n3. Sosyal güvenlik kurumlarından (SGK) herhangi bir emekli aylığı veya gelir almamak.',
    requiredDocuments: [
      'Kimlik Kartı Belgesi',
      'Gelir Durumu Beyan Formu',
      'Tapu Kaydı / Varlık İnceleme Formu',
      'Kira Kontratı (Varsa)'
    ],
    conditions: {
      maxIncome: 12000
    }
  },
  {
    id: 'kosgeb-is-gelistirme',
    title: 'KOSGEB İş Geliştirme Destek Programı',
    category: 'Girişimcilik',
    description: 'Kendi işini kurmuş ve birinci yılını tamamlamış KOBİ\'lerin iş geliştirme, pazarlama ve yazılım / patent yatırımlarına yönelik faizsiz finansman programı.',
    details: 'Zaten kurulu olan fakat üretim kapasitesini, Ar-Ge süreçlerini ya da ihracat yeteneğini genişletmek isteyen esnaf ve mikro işletmelere yönelik uzun vadeli, faizsiz ve geri ödemeli kredi/finansman kolaylığıdır.',
    amount: 1500000,
    ratio: 75,
    type: 'Faizsiz Kredi',
    sector: 'Esnaf / KOBİ',
    deadline: '30 Kasım 2026',
    institution: 'KOSGEB',
    officialUrl: 'https://www.kosgeb.gov.tr/',
    eligibilityCriteria: 'En az 1 yıldır ticari faaliyette bulunmak, son yıla ait mali tablolarında KOBİ tanımına uymak, aktif vergi levhasına sahip olmak.',
    eligibilityRules: '1. Şirketin en az 1 yıldır aktif ticari faaliyette bulunduğunu Ticaret Sicil Gazetesiyle tevsik etmek.\n2. Son mali yıl bilançosuna göre KOBİ tanımındaki mikro veya küçük ölçekte yer almak.\n3. Vergi ve SGK borcu yoktur yazısı sunabilmek.',
    requiredDocuments: [
      'Güncel Vergi Levhası ve Ticari İmza Sirküleri',
      'Son 2 Yıllık Bilanço ve Gelir Tabloları',
      'Proje Geliştirme Planı Dosyası',
      'KOBİ Beyannamesi'
    ],
    conditions: {}
  },
  {
    id: 'bursv-genc-ogrenci',
    title: 'Kredi ve Yurtlar Genel Müdürlüğü Burs ve Eğitim Teşvikleri',
    category: 'Eğitim & İstihdam',
    description: 'Üniversite öğrencilerinin eğitim masraflarının karşılanması ve akademik projelerin fonlanması için sunulan burs ve öğrenim kredisi programları.',
    details: 'Üniversitelerin ön lisans, lisans, yüksek lisans ve doktora seviyelerinde eğitim gören başarılı öğrencilere sağlanan geri ödemesiz nakit eğitim bursları ve konaklama destekleridir.',
    amount: 30000,
    ratio: 100,
    type: 'Sosyal Destek',
    sector: 'Eğitim/Tümü',
    deadline: '10 Kasım 2026',
    institution: 'Gençlik ve Spor Bakanlığı',
    officialUrl: 'https://www.turkiye.gov.tr/kyk-burs-kredi-basvurusu',
    eligibilityCriteria: 'Ön lisans veya Lisans seviyesinde aktif öğrenci olmak, akademik başarısı yüksek olmak veya maddi desteğe hak kazanacak gelir grubu sınırında bulunmak.',
    eligibilityRules: '1. Üniversitelerin örgün öğretim ön lisans veya lisans programlarında aktif öğrenci olmak.\n2. Genel not ortalamasının (GPA) belirlenen barajın üstünde olması.\n3. KYK sisteminde \'Burs\' tahsisi için gelir şartlarını karşılayabilmek.',
    requiredDocuments: [
      'Öğrenci Belgesi ve Transkript',
      'Hane Halkı Gelir ve Mal Varlığı Bildirgesi',
      'ÖSYM Sınav Sonuç Belgesi'
    ],
    conditions: {
      studentOnly: true
    }
  }
];

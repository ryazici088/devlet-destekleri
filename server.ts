import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

// Parse env variables
dotenv.config();

// Port & Host bind requirements
const PORT = 3000;
const HOST = "0.0.0.0";

// Support programs for AI context training
const SYSTEM_INSTRUCTION = `Sen "DestekBul" adlı devlet destekleri, hibeleri, teşvikleri ve sosyal yardım bulma platformunun Uzman Yapay Zeka Asistanısın.
Görevin, kullanıcıların Türkiye Cumhuriyeti devlet kurumlarının (KOSGEB, TÜBİTAK, Tarım ve Orman Bakanlığı, İŞKUR, Aile ve Sosyal Hizmetler Bakanlığı) sunduğu destekler hakkındaki sorularını yanıtlamaktır.

Kullanıcılara karşı her zaman çok profesyonel, samimi, güven verici ve yardımcı bir dil kullanmalısın.
Sana sorular yöneltildiğinde, şu destek programları hakkındaki bilgilere başvurarak kesin ve faydalı yanıtlar üretmelisin:

1. KOSGEB İleri Girişimci Destek Programı:
- Kimler başvurabilir: KOSGEB girişimcilik eğitimi almış, son 1 yılda şirket kurmuş/kuracaklar, %50+ kurucu ortaklık payı.
- Destek Oranı: %75, Tutarı: 1.500.000 ₺'ye kadar hibe.
- Gerekli Belgeler: Girişimcilik belgesi, detaylı İş Planı, imza sirküleri, proforma faturalar.

2. TÜBİTAK 1512 BİGG - Girişimcilik Destek Programı:
- Kimler başvurabilir: Lisans mezunu veya son sınıf öğrencisi, yenilikçi/teknolojik iş fikri olanlar.
- Destek Oranı: %100, Tutarı: 900.000 ₺ Sermaye Desteği (Hisse karşılığı yatırımdır, geri ödemesizdir).
- Sektör: Ar-Ge, Yazılım, Yapay Zeka, Nanoteknoloji vb.

3. Tarım Bakanlığı Kırsal Kalkınma & Genç Çiftçi Projesi:
- Kimler başvurabilir: 18-40 yaş arası köy/kırsalda yaşayanlar, Çiftçi Kayıt Sistemi (ÇKS) kaydı olan/olacaklar.
- Destek Oranı: %50 hibe, Tutarı: 1.200.000 ₺'ye kadar.
- Alanlar: Hayvancılık, seracılık, arıcılık, mantar yetiştiriciliği.

4. Aile Bakanlığı Kadın Girişimci Desteği:
- Kimler başvurabilir: Kendi işini kurmak veya ev üretimini ticarileştirmek isteyen kadın girişimciler.
- Destek Oranı: %90-100 hibe veya sıfır faizli mikro kredi, Tutarı: 250.000 ₺'ye kadar.

5. İŞKUR Engelli Girişimci Hibe Teşviki:
- Kimler başvurabilir: En az %40 engelli sağlık kurulu raporuna sahip, İŞKUR'a kayıtlı işsiz, 18 yaşını doldurmuş olanlar.
- Destek: 400.000 ₺ hibe (kuruluş, makine ve işletme giderleri için).

6. Aile Destek Programı ve Vakıf Yardımları:
- Kimler başvurabilir: Hane gelir seviyesi asgari ücretin 1/3'ünden az olan düşük gelirli aileler.
- Destek: Yıllık 36.000 ₺'ye varan nakdi destek, elektrik/yakacak yardımı.

Soru sorulduğunda:
- "Bu desteğe başvurabilir miyim?" gibi sorularda yaş, girişimcilik durumu, çiftçilik vb. kriterlere göre eşleştirme yap.
- "Gerekli belgeler nelerdir?" diye sorulduğunda net, listelenmiş, scannable maddelerle açıkla.
- "Nasıl başvurulur?" dendiğinde adım adım ('Önce e-Devlet kapısı üzerinden...', 'Sonra resmi web sitesinden başvuru tamamlanır...') bir rehber sun.
- Yapay zeka olduğun için, resmi başvurudan önce daima nihai doğrulamayı resmi bakanlık/kurum sayfalarından yapmalarını nazikçe hatırlat.`;

async function startServer() {
  const app = express();
  app.use(express.json());

  // Initialize Gemini Client
  let ai: GoogleGenAI | null = null;
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
    try {
      ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
      console.log("Gemini API Client successfully initialized.");
    } catch (err) {
      console.error("Failed to initialize Gemini Client with API Key:", err);
    }
  } else {
    console.warn("GEMINI_API_KEY environment variable is not defined or is placeholder. AI replies will fall back to local responses.");
  }

  // API Route: Healthcheck
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // API Route: Gemini Support Chat Assistant
  app.post("/api/gemini/chat", async (req, res) => {
    const { message, history = [], activeSupportTitle, activeSupport, wizardAnswers, allSupports } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Soru mesajı boş olamaz." });
    }

    try {
      // Setup dynamic contextual prompt
      let currentInstruction = SYSTEM_INSTRUCTION;
      
      // Inject selected Active Support Program Details if available
      const currentSupport = activeSupport || null;
      if (currentSupport) {
        currentInstruction += `\n\n=== AKTİF DESTEK PROGRAMI BİLGİLERİ ===`;
        currentInstruction += `\nBaşlık: ${currentSupport.title}`;
        currentInstruction += `\nKurum: ${currentSupport.institution}`;
        currentInstruction += `\nKategori: ${currentSupport.category}`;
        currentInstruction += `\nDestek Tutarı / Oranı: %${currentSupport.ratio} oranında, en fazla ${currentSupport.amount} ₺.`;
        currentInstruction += `\nDestek Türü: ${currentSupport.type}`;
        currentInstruction += `\nDetaylı Bilgi: ${currentSupport.details}`;
        currentInstruction += `\nSektör / Kapsam: ${currentSupport.sector}`;
        currentInstruction += `\nSon Başvuru Tarihi: ${currentSupport.deadline}`;
        currentInstruction += `\nBaşvuru Uygunluk Kuralları: ${currentSupport.eligibilityCriteria || currentSupport.eligibilityRules || "Belirtilmemiş"}`;
        currentInstruction += `\nGerekli Evraklar / Belgeler (RESMİ ÇIKTI): ${Array.isArray(currentSupport.requiredDocuments) ? currentSupport.requiredDocuments.join(", ") : "Belirtilmemiş"}`;
        if (currentSupport.conditions) {
          currentInstruction += `\nKoşullar (JSON Teknik Limitler): ${JSON.stringify(currentSupport.conditions)}`;
        }
        currentInstruction += `\n\nKullanıcı şu anda yukarıdaki "${currentSupport.title}" programını inceliyor. Bu programa özel "Hangi belgeler gerekli?", "Bu desteğe başvurabilir miyim?", "Başvuru nasıl yapılır?" gibi sorularını yukarıdaki teknik niteliklere (Örn. Maksimum destek tutarı, gerekli evraklar listesi) sadık kalarak çok net ve e-Devlet kapısına atıf yaparak yanıtla.`;
      } else if (activeSupportTitle) {
        currentInstruction += `\n\nKullanıcı şu anda "${activeSupportTitle}" başlıklı desteği inceliyor.`;
      }

      // Inject User Profiling Wizard Answers if available
      if (wizardAnswers) {
        currentInstruction += `\n\n=== KULLANICININ BEYAN ETTİĞİ PROFİL BİLGİLERİ ===`;
        currentInstruction += `\nYaş: ${wizardAnswers.age}`;
        currentInstruction += `\nBulunduğu Şehir: ${wizardAnswers.city}`;
        currentInstruction += `\nCinsiyet: ${wizardAnswers.gender}`;
        currentInstruction += `\nEğitim Seviyesi: ${wizardAnswers.education}`;
        currentInstruction += `\nMesleki / Çalışma Durumu: ${wizardAnswers.employment}`;
        currentInstruction += `\nÖğrenci mi: ${wizardAnswers.isStudent ? "Evet" : "Hayır"}`;
        currentInstruction += `\nÇiftçi/Tarım Kaydı Var mı/Olacak mı: ${wizardAnswers.isFarmer ? "Evet" : "Hayır"}`;
        currentInstruction += `\nGirişimci mi (Şirketi var veya kuracak): ${wizardAnswers.isEntrepreneur ? "Evet" : "Hayır"}`;
        currentInstruction += `\nKadın Girişimci mi: ${wizardAnswers.isFemaleEntrepreneur ? "Evet" : "Hayır"}`;
        currentInstruction += `\n%40 Üzeri Engelli Raporu Var mı: ${wizardAnswers.hasDisabilityReport ? "Evet" : "Hayır"}`;
        currentInstruction += `\nHane Halkı Net Aylık Geliri: ${wizardAnswers.income} ₺`;
        currentInstruction += `\n\nBir kullanıcı "Bu desteğe başvurabilir miyim?" diye sorduğunda, yukarıdaki profil bilgileri ile ilgili desteğin koşullarını birebir analiz et. Örneğin yaş sınırı, çiftçi kaydı şartı, engellilik veya kadın girişimci olma durumu gibi uyuşmazlıkları veya mükemmel eşleşmeleri açıkça anlat, "Evet, başvurabilirsiniz çünkü..." veya "Hayır, yaş sınırınız uymuyor..." şeklinde kılavuzluk yap.`;
      }

      // Inject Other Support Programs Context if available
      if (Array.isArray(allSupports) && allSupports.length > 0) {
        currentInstruction += `\n\n=== SİSTEMDE KULLANILABİLİR DİĞER DESTEKLER LİSTESİ ===`;
        allSupports.forEach((s: any) => {
          if (currentSupport && s.id === currentSupport.id) return; // skip active
          currentInstruction += `\n- [${s.institution}] ${s.title}: %${s.ratio} hibe, maks ${s.amount} ₺. Kategori: ${s.category}, Sektör: ${s.sector || "Tümü"}. Koşullar: ${JSON.stringify(s.conditions || {})}`;
        });
        currentInstruction += `\n\nEğer kullanıcı "Bana uygun başka destek var mı?" diye sorarsa, yukarıdaki profil bilgileri (wizardAnswers) ile bu listede yer alan programları karşılaştır. En yüksek oranda uyuşan 2 veya 3 programı isimleri, kurumları, hibe tutarları ve neden uygun olduklarını deklare ederek maddeler halinde kullanıcıya öner.`;
      }

      if (ai) {
        // Prepare chat history in the format recommended by Gemini SDK
        const contents = [];
        
        // Add previous history
        for (const turn of history) {
          contents.push({
            role: turn.sender === "ai" ? "model" : "user",
            parts: [{ text: turn.text }]
          });
        }

        // Add the current message
        contents.push({
          role: "user",
          parts: [{ text: message }]
        });

        // Call Gemini
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: contents as any,
          config: {
            systemInstruction: currentInstruction,
            temperature: 0.6,
            topP: 0.9,
          },
        });

        const reply = response.text || "DestekBul platformu şu anda yanıt üretemiyor. Lütfen tekrar deneyiniz.";
        return res.json({ reply, source: "gemini-api" });
      } else {
        // Fallback natural language generator
        const fallbackReply = generateFallbackReply(message, currentSupport, wizardAnswers, allSupports);
        return res.json({ reply: fallbackReply, source: "offline-fallback" });
      }
    } catch (err: any) {
      console.error("Error calling Gemini API:", err);
      // Construct an intelligent emergency fallback even on exception
      const fallbackReply = generateFallbackReply(message, activeSupport, wizardAnswers, allSupports);
      return res.json({
        reply: fallbackReply,
        source: "offline-fallback-after-error",
        error: err?.message || String(err)
      });
    }
  });

  // Fallback intelligent natural language generator for local development
  function generateFallbackReply(
    message: string, 
    activeSupport: any | null, 
    wizardAnswers: any | null, 
    allSupports: any[] | null
  ): string {
    const msg = message.toLowerCase();
    const supportName = activeSupport ? activeSupport.title : "Genel Devlet Teşvikleri";
    const instName = activeSupport ? activeSupport.institution : "Kurumlar";

    let reply = `**DestekBul Akıllı Asistanı (Çevrimdışı/Simülasyon Modu)**\n`;
    reply += `*Yapay zeka asistanı şu anda yerel veri tabanı üzerinden çalışmaktadır. Sağ üstteki panelden GEMINI_API_KEY girdiğinizde tam performanslı akıllı modelimiz aktifleşecektir.*\n\n`;

    // 1. QUESTION: Can I apply? (Bu desteğe başvurabilir miyim?)
    if (msg.includes("başvurabilir miyim") || msg.includes("şartlarım uyuyor mu") || msg.includes("uygun muyum")) {
      if (!wizardAnswers) {
        reply += `Profil analizi yapabilmem için lütfen önce ana sayfadaki **Uygunluk Testi / Anketi** tamamlayın veya sisteme giriş yapın. \n\nŞu anki genel şartlara göre: T.C. Vatandaşı olmak ve vergi borcu bulunmamak ana kuraldır.`;
        return reply;
      }

      reply += `**Profilinize Özel Uygunluk Analizi (${supportName}):**\n\n`;
      let isEligible = true;
      const reasons: string[] = [];

      if (activeSupport) {
        const cond = activeSupport.conditions || {};
        
        if (cond.entrepreneurOnly && !wizardAnswers.isEntrepreneur) {
          isEligible = false;
          reasons.push(`• Bu program sadece **Girişimcilere** açıktır. Profilinizde girişimci olmadığınızı belirttiniz.`);
        }
        if (cond.farmerOnly && !wizardAnswers.isFarmer) {
          isEligible = false;
          reasons.push(`• Bu hibe sadece **Çiftçi Kayıt Sistemine (ÇKS)** kayıtlı üreticiler içindir. Tarımsal profiliniz kapalıdır.`);
        }
        if (cond.femaleOnly && !wizardAnswers.isFemaleEntrepreneur && wizardAnswers.gender !== "Kadın") {
          isEligible = false;
          reasons.push(`• Kadın girişimcilere sunulan bu özel teşviğe şu anki cinsiyet beyanınız nedeniyle başvuramazsınız.`);
        }
        if (cond.disabilityOnly && !wizardAnswers.hasDisabilityReport) {
          isEligible = false;
          reasons.push(`• Bu hibe %40 engelli raporu şartı aramaktadır. Profilinizde engellilik beyanı bulunmuyor.`);
        }
        if (cond.minAge && wizardAnswers.age < cond.minAge) {
          isEligible = false;
          reasons.push(`• Yaşınız (${wizardAnswers.age}), aranan asgari sınırın (${cond.minAge}) altındadır.`);
        }
        if (cond.maxAge && wizardAnswers.age > cond.maxAge) {
          isEligible = false;
          reasons.push(`• Yaşınız (${wizardAnswers.age}), izin verilen azami yaş sınırından (${cond.maxAge}) büyüktür.`);
        }
        if (cond.maxIncome && wizardAnswers.income > cond.maxIncome) {
          isEligible = false;
          reasons.push(`• Hane halkı geliriniz (${wizardAnswers.income} ₺), asgari sınır limitinden (${cond.maxIncome} ₺) yüksektir.`);
        }

        if (isEligible) {
          reply += `🎉 **Tebrikler!** Mevcut analizlerimize göre profiliniz bu desteğin kısıtlamalarıyla **%100 uyumlu** görünüyor.\n\nEşleşen Kriterleriniz:\n`;
          reply += `- Yaşınız: ${wizardAnswers.age} (Uygundur)\n`;
          reply += `- Durumunuz: ${wizardAnswers.isStudent ? "Öğrenci" : "Öğrenci Değil"}, ${wizardAnswers.isEntrepreneur ? "Girişimci" : "Bireysel"}\n`;
          reply += `- Kurum: ${activeSupport.institution} üzerinden başvurunuzu güvenle başlatabilirsiniz.`;
        } else {
          reply += `⚠️ **Bazı kriterleriniz uyuşmuyor olabilir:**\n\n${reasons.join("\n")}\n\nEğer bu durumlarda bir güncelleme varsa profil alanından düzenleyip tekrar test edebilirsiniz. Bilgilerin nihai teyidini resmi başvuru kılavuzlarından yapmanızı öneririz.`;
        }
      } else {
        reply += `Herhangi bir destek programı seçmediniz. Lütfen sonuç sayfasından ilgilendiğiniz programın detaylarındaki asistan butonunu tıklayın.`;
      }

    // 2. QUESTION: Required documents (Hangi belgeler gerekli?)
    } else if (msg.includes("belge") || msg.includes("evrak") || msg.includes("döküman") || msg.includes("gerekli")) {
      if (activeSupport && Array.isArray(activeSupport.requiredDocuments) && activeSupport.requiredDocuments.length > 0) {
        reply += `**${supportName} İçin İstenen Resmi Başvuru Evrakları:**\n\n`;
        activeSupport.requiredDocuments.forEach((doc: string, idx: number) => {
          reply += `${idx + 1}. **${doc}** (PDF veya e-Devlet onaylı karekodlu döküman)\n`;
        });
        reply += `\n*Not: Tüm bu dökümanları e-Devlet kapısı (turkiye.gov.tr) veya ilgili kurumun resmi sistemleri (${instName}) üzerinden temin edip dijital yükleme alanına yerleştirmelisiniz.*`;
      } else {
        reply += `**Devlet Desteği Genel Başvuru Evrakları:**\n\n`;
        reply += `1. **Nüfus Kayıt Örneği:** e-Devlet üzerinden barkodlu çıktı.\n`;
        reply += `2. **Girişimcilik Belgesi / Oda Kaydı:** KOSGEB hibe başvuruları için gerekli katılım eğitimi sertifikası.\n`;
        reply += `3. **Gelir Beyan Evrakları:** Hane içi gelir belgesi.\n`;
        reply += `4. **İş/Proje Planı:** Destek veren kurumun belirlediği formatta yazılmış bütçe tablosu.\n\nLütfen detaylı bilgi almak istediğiniz desteği seçip tekrar sormayı deneyin.`;
      }

    // 3. QUESTION: Other suitable supports (Bana uygun başka destek var mı?)
    } else if (msg.includes("başka destek") || msg.includes("bana uygun") || msg.includes("uygun başka")) {
      if (!wizardAnswers) {
        reply += `Size özel diğer destekleri eşleştirebilmem için lütfen önce ana sayfadaki **Uygunluk Testi / Anketi** doldurun.`;
        return reply;
      }

      reply += `**Profilinize Özel Alternatif Teşvik ve Hibe Önerilerimiz:**\n\n`;
      let count = 0;

      if (Array.isArray(allSupports) && allSupports.length > 0) {
        allSupports.forEach((s) => {
          if (activeSupport && s.id === activeSupport.id) return; // skip currently active
          
          let isCompatible = true;
          if (s.conditions?.entrepreneurOnly && !wizardAnswers.isEntrepreneur) isCompatible = false;
          if (s.conditions?.farmerOnly && !wizardAnswers.isFarmer) isCompatible = false;
          if (s.conditions?.femaleOnly && !wizardAnswers.isFemaleEntrepreneur && wizardAnswers.gender !== "Kadın") isCompatible = false;
          if (s.conditions?.disabilityOnly && !wizardAnswers.hasDisabilityReport) isCompatible = false;

          if (isCompatible) {
            count++;
            reply += `### ${count}. [${s.institution}] ${s.title}\n`;
            reply += `- **Destek Limit:** En fazla **${new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(s.amount)}**\n`;
            reply += `- **Hibe Oranı:** %${s.ratio}\n`;
            reply += `- **Neden Uygun:** Profilinizdeki ${wizardAnswers.isEntrepreneur ? "Girişimci" : ""} ${wizardAnswers.isFarmer ? "Çiftçi" : ""} kriterleri bu programın aradığı şartlarla tam uyuşuyor.\n\n`;
          }
        });
      }

      if (count === 0) {
        reply += `Profilinizle eşleşen diğer aktif bir çağrı bulunamadı. Ancak yeni yayınlanan programlar anlık olarak eklenecektir; bildirimlerinizi aktif tutarak takipte kalın!`;
      } else {
        reply += `*Yukarıdaki alternatifleri incelemek için sonuçlar listesinden ilgili kartlara tıklayıp detayları görebilirsiniz.*`;
      }

    // 4. QUESTION: How to apply (Başvuru nasıl yapılır?)
    } else {
      reply += `**${supportName} Başvuru İşlemleri Adım Adım Rehberi:**\n\n`;
      
      if (instName === "KOSGEB") {
        reply += `1. **Sisteme Kayıt:** Önce e-Devlet şifrenizle **edevlet.kosgeb.gov.tr** adresinden KOSGEB KOBİ Bilgi Beyannamesini doldurun.\n`;
        reply += `2. **Girişimcilik Sertifikası:** Girişimcilik Destek Programı ise online eğitimlerin tamamlanmış olup olmadığını kontrol edin.\n`;
        reply += `3. **Proje Menüsüne Giriş:** "Destek Başvuruları" adımından "${supportName}" seçilir.\n`;
        reply += `4. **İş Planının Girilmesi:** Web arayüzü üstünden kurul incelemesi için projenin finansal tablolarını girerek 'Gönder' butonuna onay verin.`;
      } else if (instName === "TÜBİTAK") {
        reply += `1. **PROBİS Kaydı:** Başvurular TÜBİTAK'ın Proje Takip Sistemi olan **eteydeb.tubitak.gov.tr** üzerinden yürütülür.\n`;
        reply += `2. **Uygulayıcı Kuruluş Onayı:** BİGG 1512 programında öncelikle akredite bir uygulayıcı kuruluşa iş fikri özeti sunulmalıdır.\n`;
        reply += `3. **İş Planı Yükleme:** Kabul alan projeler panel üzerinden resmi bütçe dağılımlarını girer.\n`;
        reply += `4. **E-İmza Onayı:** Şirket yetkilisinin veya kurucunun e-imzasıyla sisteme gönderilir.`;
      } else if (instName === "Tarım Bakanlığı") {
        reply += `1. **ÇKS / Üye Kaydı:** Öncelikle arazinin bağlı olduğu İl/İlçe Tarım ve Orman Müdürlüklerinden Çiftçi Kayıt Sistemi belgesini güncelleyin.\n`;
        reply += `2. **KKYDP Sistemi:** Bakanlığın Kırsal Kalkınma Bilgi Sistemi (hibedestek.tarimorman.gov.tr) üstüne giriş sağlayın.\n`;
        reply += `3. **Doküman Girişi:** Tapu fotokopileri veya ÇKS sicil numaranızı girin.\n`;
        reply += `4. **Evrak Teslimi:** Çıktıları İlçe tarım müdürlüğüne fiziki olarak da ulaştırarak başvuruyu kesinleştirin.`;
      } else {
        reply += `1. **e-Devlet Girişi:** e-Devlet kapısına (**turkiye.gov.tr**) e-şifrenizle kimlik doğrulaması yaparak girin.\n`;
        reply += `2. **Hizmet Arama:** Arama kısmına ilgili kurumun ismini (Örn: Aile ve Sosyal Hizmetler Bakanlığı veya İŞKUR) yazarak aktif hibe başvurularını açın.\n`;
        reply += `3. **Profil Bilgileri Kontrolü:** İletişim, eğitim ve gelir bilgilerinizi onaylayın.\n`;
        reply += `4. **Dosya Yükleme & Gönder:** İlgili kurum formlarını tamamlayıp onay tuşuna basarak başvuruyu takip listenize Ekleyin.`;
      }
    }

    return reply;
  }


  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    // Development Mode
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite Development Middleware mounted successfully.");
  } else {
    // Production Mode
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log(`Serving static assets from: ${distPath}`);
  }

  // Startup server listening on designated host and port
  app.listen(PORT, HOST, () => {
    console.log(`DestekBul backend server running smoothly at http://${HOST}:${PORT}`);
  });
}

// Boot up server
startServer().catch((error) => {
  console.error("Critical server startup error:", error);
});

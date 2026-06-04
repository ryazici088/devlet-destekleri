-- =====================================================================
-- DESTEKBUL - SUPABASE DATABASE SCHEMAS & CONFIGURATIONS SQL BLUEPRINT
-- =====================================================================
-- Bu scripti Supabase Dashboard -> SQL Editor kısmına yapıştırarak 
-- gerekli tüm tabloları, RLS ilkelerini, trigger tetikleyicilerini ve 
-- talep edilen 4 ana örnek test verisini sıfırdan oluşturabilirsiniz.

-- Önce temizlik (Opsiyonel - sıfırdan kurmak istiyorsanız satırları kaldırabilirsiniz)
-- DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
-- DROP FUNCTION IF EXISTS public.handle_new_user;
-- DROP TABLE IF EXISTS public.notifications;
-- DROP TABLE IF EXISTS public.applications;
-- DROP TABLE IF EXISTS public.saved_supports;
-- DROP TABLE IF EXISTS public.support_programs;
-- DROP TABLE IF EXISTS public.profiles;
-- DROP TABLE IF EXISTS public.categories;


-- 1. TABLO: CATEGORIES (Destek Kategorileri)
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  icon TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- Politikalar
CREATE POLICY "Kategorileri herkes okuyabilir" ON public.categories
  FOR SELECT USING (true);


-- 2. TABLO: PROFILES (Kullanıcı Profil Bilgileri)
-- auth.users şemasını referans alarak otomatik olarak kullanıcı kaydedildikten sonra dolar.
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  wizard_answers JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Politikalar
CREATE POLICY "Profilleri herkes okuyabilir" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Kullanıcı kendi profilini düzenleyebilir" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);


-- 3. TABLO: SUPPORT_PROGRAMS (Teşvikler & Yardımlar)
CREATE TABLE IF NOT EXISTS public.support_programs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  category_name TEXT NOT NULL, -- Kolay filtreleme ve uyumluluk için kategori ismi
  description TEXT NOT NULL,
  details TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  ratio INTEGER NOT NULL CHECK (ratio >= 0 AND ratio <= 100),
  type TEXT NOT NULL,
  sector TEXT NOT NULL,
  deadline TEXT NOT NULL,
  institution TEXT NOT NULL,
  official_url TEXT NOT NULL,
  eligibility_criteria TEXT NOT NULL,
  eligibility_rules TEXT DEFAULT '',
  required_documents TEXT[] NOT NULL DEFAULT '{}',
  conditions JSONB DEFAULT '{}'::jsonb NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.support_programs ENABLE ROW LEVEL SECURITY;

-- Politikalar
CREATE POLICY "Destek programlarını herkes görebilir" ON public.support_programs
  FOR SELECT USING (true);

CREATE POLICY "Adminler destek ekleyebilir" ON public.support_programs
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Adminler destek güncelleyebilir" ON public.support_programs
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Adminler destek silebilir" ON public.support_programs
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );


-- 4. TABLO: SAVED_SUPPORTS (Kaydedilen Favori Destekler)
CREATE TABLE IF NOT EXISTS public.saved_supports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  program_id UUID REFERENCES public.support_programs(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, program_id)
);

ALTER TABLE public.saved_supports ENABLE ROW LEVEL SECURITY;

-- Politikalar
CREATE POLICY "Kullanıcılar kendi kaydettiklerini okuyabilir" ON public.saved_supports
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Kullanıcılar yeni favori ekleyebilir" ON public.saved_supports
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Kullanıcılar kendi favorisini silebilir" ON public.saved_supports
  FOR DELETE USING (auth.uid() = user_id);


-- 5. TABLO: APPLICATIONS (Aktif Başvuru Takibi)
CREATE TABLE IF NOT EXISTS public.applications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  program_id UUID REFERENCES public.support_programs(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'Başvuru Yapıldı' CHECK (status IN ('Başvuru Yapıldı', 'İncelemede', 'Onaylandı', 'Reddedildi')) NOT NULL,
  applied_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(user_id, program_id)
);

ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- Politikalar
CREATE POLICY "Kullanıcılar kendi başvurularını okuyabilir" ON public.applications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Kullanıcılar yeni başvuru ekleyebilir" ON public.applications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Kullanıcılar kendi başvurusunu güncelleyebilir" ON public.applications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Kullanıcılar kendi başvurusunu silebilir" ON public.applications
  FOR DELETE USING (auth.uid() = user_id);


-- 6. TABLO: NOTIFICATIONS (Kullanıcı Bildirimleri)
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false NOT NULL,
  type TEXT DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'alert')) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Politikalar
CREATE POLICY "Kullanıcılar kendi bildirimlerini okuyabilir" ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Kullanıcılar kendi bildirimlerini okundu yapabilir" ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id);


-- =====================================================================
-- PERFORMANCE INDEXES (Hızlı Veritabanı Sorgu İndeksleri)
-- =====================================================================
CREATE INDEX IF NOT EXISTS idx_support_programs_category ON public.support_programs(category_id);
CREATE INDEX IF NOT EXISTS idx_saved_supports_user ON public.saved_supports(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_supports_program ON public.saved_supports(program_id);
CREATE INDEX IF NOT EXISTS idx_applications_user ON public.applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_program ON public.applications(program_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read);


-- =====================================================================
-- AUTHENTICATION NEW SIGNUP TRIGGER (Otomatik Profil Oluşturucu)
-- =====================================================================
-- Yeni bir e-posta kaydı yapıldığında, Auth şemasından public.profiles tablosuna 
-- otomatik olarak eşleme yapar. Giriş yapan veya üye olan adminlerin rolleri buradan yönetilir.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    -- E-posta adresi "admin" ile başlıyorsa veya ryazici509@gmail.com ise otomatik admin rolü ata
    CASE 
      WHEN new.email LIKE 'admin%' OR new.email = 'ryazici509@gmail.com' THEN 'admin'
      ELSE 'user'
    END
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- =====================================================================
-- ADMIN ROLÜ MANUEL GÜNCELLEME VE YÖNETİM KOMUTLARI
-- =====================================================================
-- Herhangi bir kullanıcının rolünü elle sisteme yönetici (Admin) yapmak isterseniz 
-- alttaki SQL komutunu düzenleyerek çalıştırmanız yeterlidir:
-- 
-- UPDATE public.profiles 
-- SET role = 'admin' 
-- WHERE email = 'ornek-admin-eposta@gmail.com';


-- =====================================================================
-- ÖRNEK DESTEK PROGRAMI VE KATEGORİ SEED VERİLERİ (TALEP EDİLEN 4 PROGRAM)
-- =====================================================================

-- Kategorileri Ekle (Kayıt yoksa oluşturur)
INSERT INTO public.categories (id, name, description, icon)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'Girişimcilik', 'Yeni işletme kurma ve büyütme destekleri', 'Briefcase'),
  ('22222222-2222-2222-2222-222222222222', 'Tarım & Hayvancılık', 'Çiftçi, yetiştirici ve tarımsal sanayi destekleri', 'Sprout'),
  ('33333333-3333-3333-3333-333333333333', 'Teknoloji & İnovasyon', 'Ar-Ge, yazılım ve inovatif teknoloji fonları', 'Cpu'),
  ('44444444-4444-4444-4444-444444444444', 'Sosyal Yardım', 'Düşük gelirli, engelli ve dezavantajlı grup destekleri', 'Heart'),
  ('55555555-5555-5555-5555-555555555555', 'Eğitim & İstihdam', 'Nitelikli personel istihdamı, staj ve kurs destekleri', 'GraduationCap')
ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description;

-- Destek Programlarını Ekle (Önceki kayıtları sıfırlayıp yeni talep edilen 4 ana programı temizce yerleştirir)
DELETE FROM public.support_programs;

INSERT INTO public.support_programs (
  id,
  title, 
  category_id, 
  category_name, 
  description, 
  details, 
  amount, 
  ratio, 
  type, 
  sector, 
  deadline, 
  institution, 
  official_url, 
  eligibility_criteria, 
  eligibility_rules, 
  required_documents, 
  conditions
)
VALUES 
(
  'a1111111-1111-1111-1111-111111111111',
  'KOSGEB Girişimci Desteği',
  '11111111-1111-1111-1111-111111111111',
  'Girişimcilik',
  'Yeni iş kuracak girişimcilere yönelik kuruluş, makine-teçhizat ve ofis giderlerini karşılayan devlet hibe desteği.',
  'Bu hibe programı ile işini yeni kurmuş ya da kurma aşamasında olan girişimcilere hibe can suyu verilmektedir. Kuruluş giderleri desteği, kuracağınız şirketin türüne göre değişmekle birlikte ek olarak makine, techizat, yazılım hibe destekleri ve istihdam edilecek personellerin maaş katkısını da kapsamaktadır. Kadın veya genç kurucular için hibe limitleri ekstra %15 artırımlı uygulanır.',
  1500000,
  75,
  'Geri Ödemesiz (Hibe)',
  'İmalat / Perakende / Hizmet / Tümü',
  '15 Haziran 2026',
  'KOSGEB',
  'https://www.kosgeb.gov.tr/site/tr/genel/detay/2330/ileri-girisimci-destek-programi',
  'KOSGEB Girişimcilik eğitimlerini resmi e-Devlet kapısı üzerinden tamamlamış olmak, şirketi son 1 yıl içerisinde kurmuş veya kurulum aşamasında olmak ve şirkette en az %50 kurucu ortaklık payına sahip olmak.',
  'Başvuru sahibinin KOSGEB Girişimcilik Sertifikasına sahip olması gereklidir. Şirketin kuruluş tarihi son 1 yıldan eski olmamalıdır. Vergi ve SGK borcu olmamalı, ortaklık payı en az %50 olmalıdır.',
  ARRAY['KOSGEB Girişimcilik Sertifikası', 'Detaylı Proje İş Planı Formu', 'İmza Beyannamesi', 'Vergi Levhası (Varsa) veya Proforma Faturalar'],
  '{"entrepreneurOnly": true}'::jsonb
),
(
  'a2222222-2222-2222-2222-222222222222',
  'İŞKUR İşbaşı Eğitim Programı',
  '55555555-5555-5555-5555-555555555555',
  'Eğitim & İstihdam',
  'Nitelikli işgücü yetiştirilmesi amacıyla katılımcılara günlük harçlık ve genel sağlık sigortası desteği sağlayan mesleki deneyim programı.',
  'Sektörlerin nitelikli işgücü ihtiyacını karşılamak için İŞKUR tarafından tasarlanan bu eşsiz programda, işsiz vatandaşların işbaşında mesleki deneyim kazanması amaçlanır. Program süresince katılımcıların günlük cep harçlıkları, iş kazası ve meslek hastalığı sigortası ile genel sağlık sigortası primleri İŞKUR bütçesinden doğrudan ödenir.',
  180000,
  100,
  'Sosyal Destek',
  'Hizmet / Sanayi / Bilişim / Tümü',
  'Sürekli Açık',
  'İŞKUR',
  'https://www.iskur.gov.tr/isveren/isbasi-egitim-programi/',
  'İŞKUR''a kayıtlı işsiz olmak, en az 15 yaşını doldurmuş olmak, işverenin birinci veya ikinci derece kan hısmı veya eşi olmamak ve son 3 ayda o işverenin çalışanı olmamak.',
  'İŞKUR''a kayıtlı işsiz statüsünde bulunmak. 15-70 yaş aralığında yer almak. İşverenin eşi veya hısmı olmamak.',
  ARRAY['İŞKUR Kayıt Kaydı Profil Çıktısı', 'Öğrenim Belgesi / Diploma Fotokopisi', 'Sözleşme ve Taahhütname Formu', 'Kimlik Fotokopisi'],
  '{"studentOnly": false}'::jsonb
),
(
  'a3333333-3333-3333-3333-333333333333',
  'TÜBİTAK Bireysel Genç Girişimci',
  '33333333-3333-3333-3333-333333333333',
  'Teknoloji & İnovasyon',
  'Ar-Ge ve inovasyon odaklı teknoloji projelerini hibe sermaye ile büyüterek ticarileşmesini sağlayan prestijli teknogirişim programı.',
  'TÜBİTAK 1512 BİGG Programı, yenilikçi iş fikirleri bulunan üniversite mezunu ya da öğrencisi gençlerin yenilikçi iş fikirlerini katma değerli ürün ve hizmetlere dönüştürmeleri için mentorluk ve karşılıksız sermaye sağlar. Program aşamalı olarak ilerler; ön kuluçka eğitimleri sonucunda iş planı onaylanan lider girişimci adaylarına doğrudan şirket kurma ve Ar-Ge bütçesi tahsis edilir.',
  900000,
  100,
  'Sermaye Desteği',
  'Ar-Ge / Yazılım / Yapay Zeka / Teknoloji',
  'Sürekli Açık',
  'TÜBİTAK',
  'https://bigg.tubitak.gov.tr/',
  'Herhangi bir üniversite ön lisans, lisans, yüksek lisans veya doktora programından mezun veya öğrencisi olmak, daha önce bu hibe desteğinden yararlanmamış olmak.',
  'Ön lisans, lisans, yüksek lisans mezunu ya da son sınıf öğrencisi olmak. Önceki TÜBİTAK BİGG desteklerinden yararlanmamış olmak.',
  ARRAY['Ar-Ge İş Planı Dosyası', 'Eğitim Durum Belgesi veya Barkodlu Öğrenci Belgesi', 'Teknolojik Prototip Sunumu', 'Akademisyen Referans Belgesi (Varsa)'],
  '{"studentOnly": false, "entrepreneurOnly": true}'::jsonb
),
(
  'a4444444-4444-4444-4444-444444444444',
  'Tarım ve Orman Bakanlığı Genç Çiftçi Desteği',
  '22222222-2222-2222-2222-222222222222',
  'Tarım & Hayvancılık',
  'Kırsal kalkınmayı desteklemek adına tarım, arıcılık, hayvancılık ve bitkisel üretim projelerine yönelik geri ödemesiz hibe teşviki.',
  'Kırsal alanda yaşamayı tercih eden veya halihazırda tarımla uğraşan genç nüfusu desteklemek, tarımsal istihdamı artırmak ve gıda arz güvenliğini sağlamak için verilen karşılıksız kırsal kalkınma hibesidir. Proje kapsamında küçükbaş/büyükbaş hayvan alımı, örtü altı tarım (sera) kurulumu, tıbbi aromatik bitki bahçesi kurulması ve mantar yetiştiriciliği tam fonlanır.',
  1200000,
  50,
  'Geri Ödemesiz (Hibe)',
  'Tarım / Hayvancılık / Gıda Üretimi',
  '30 Eylül 2026',
  'Tarım Bakanlığı',
  'https://www.tarimorman.gov.tr/',
  '18-40 yaş aralığında Türkiye Cumhuriyeti vatandaşı olmak, Çiftçi Kayıt Sistemine (ÇKS) kayıtlı olmak veya kayıt taahhüdünde bulunmak, köy veya nüfusu 20.000''den az olan kırsal alanda yaşamak.',
  '18-40 yaş aralığında bulunmak. Yerleşik nüfusu 20 binden az olan kırsal bölge veya köyde ikamet etmek. Çiftçi Kayıt Sisteminde (ÇKS) aktif kaydı olmak.',
  ARRAY['Çiftçi Kayıt Sistemi (ÇKS) Aktif Belgesi', 'Nüfus Kayıt Örneği ve Yerleşim Yeri Belgesi', 'Yatırım Projelendirme Planı', 'Hibe Taahhütnamesi'],
  '{"minAge": 18, "maxAge": 40, "farmerOnly": true}'::jsonb
);

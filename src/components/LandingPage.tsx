import { useState, useEffect, FormEvent } from 'react';
import { 
  ArrowRight, Play, Sparkles, TrendingUp, HelpCircle, 
  ChevronRight, BrainCircuit, ShieldCheck, FileCheck, Coins, 
  Users, Landmark, Sprout, Briefcase, GraduationCap, Heart, 
  HelpCircle as HelpIcon, CheckCircle2, Flame, RefreshCw, 
  BarChart3, Fingerprint, Lock, Layers, Send 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserWizardAnswers } from '../types';

interface LandingPageProps {
  onStartWizard: () => void;
  onOpenAssistant: () => void;
  onWizardComplete: (answers: UserWizardAnswers) => void;
}

export default function LandingPage({ onStartWizard, onOpenAssistant, onWizardComplete }: LandingPageProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // Home interactive micro-wizard state
  const [wizardStep, setWizardStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState<'entrepreneur' | 'farmer' | 'student' | 'social' | 'female'>('entrepreneur');
  const [city, setCity] = useState('İstanbul');
  const [age, setAge] = useState(28);
  const [education, setEducation] = useState('Lisans');
  const [income, setIncome] = useState(18000);
  const [isCalculated, setIsCalculated] = useState(false);

  // Live Statistics counter effect simulating live registry
  const [liveApplicationsCount, setLiveApplicationsCount] = useState(142480);
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveApplicationsCount(prev => prev + Math.floor(Math.random() * 3) + 1);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Simulated AI Chat Preview interaction on homepage
  const [aiChatMessages, setAiChatMessages] = useState([
    { sender: 'ai', text: 'Merhaba! Ben Teşvik Rehberiniz. Profilinize en uygun KOSGEB veya Tarım Bakanlığı hibe oranını saniyeler içinde hesaplayabilirim. Hangi sektöre yatırım yapmayı planlıyorsunuz?' }
  ]);
  const [aiInput, setAiInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  const handleAiPreviewSend = (e: FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim()) return;

    const userText = aiInput;
    setAiChatMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setAiInput('');
    setIsAiLoading(true);

    setTimeout(() => {
      let replyText = "";
      const lower = userText.toLowerCase();
      if (lower.includes('kosgeb') || lower.includes('şirket') || lower.includes('girişim')) {
        replyText = "Harika! Teknoloji alanında yeni bir limit olan **KOSGEB İleri Girişimci** kapsamında makine, yazılım ve personel alımı için %90 oranında, 1.500.000 TL hibe alabilirsiniz. Sağdaki sihirbazı tamamlayarak net şansınızı öğrenin!";
      } else if (lower.includes('tarım') || lower.includes('çiftçi') || lower.includes('sera') || lower.includes('arı')) {
        replyText = "Tarım ve Orman Bakanlığı genç girişimcilere (40 yaş altı) kuracakları arıcılık, sera veya hayvancılık projeleri için %75 yatırımsız hibe desteği sağlıyor. Detaylar sihirbaza göre filtrelenmiştir.";
      } else if (lower.includes('istihdam') || lower.includes('kurs') || lower.includes('maaş') || lower.includes('işkur')) {
        replyText = "İŞKUR İşbaşı Eğitim Programı ile yeni istihdam edeceğiniz personelin maaş ve sigorta bütçesini 6 ila 9 ay boyunca tamamen devlet karşılıyor. Kurumsal panelimizden hemen başvurabilirsiniz.";
      } else {
        replyText = "Girdiğiniz alana ait en güncel hibeyi eşleştirdim. Özellikle yaşınız ve ikametinize göre hile limitleri değişmektedir. Detaylar için sağ üstteki sohbet balonundan bana dilediğinizi sorabilirsiniz!";
      }

      setAiChatMessages(prev => [...prev, { sender: 'ai', text: replyText }]);
      setIsAiLoading(false);
    }, 1200);
  };

  const submitQuickWizard = () => {
    const finalAnswers: UserWizardAnswers = {
      age,
      city,
      gender: selectedRole === 'female' ? 'Kadın' : 'Belirtmek İstemiyorum',
      education,
      employment: selectedRole === 'student' ? 'Çalışmıyor' : selectedRole === 'entrepreneur' ? 'Esnaf / Kendi İşi' : 'Özel Sektör',
      isStudent: selectedRole === 'student',
      isFarmer: selectedRole === 'farmer',
      isEntrepreneur: selectedRole === 'entrepreneur',
      isFemaleEntrepreneur: selectedRole === 'female',
      hasDisabilityReport: false,
      income
    };
    onWizardComplete(finalAnswers);
  };

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const FAQS = [
    {
      question: "DestekBul platformu hangi devlet kurumlarının teşviklerini gösteriyor?",
      answer: "Platformumuz başta KOSGEB, TÜBİTAK, Tarım ve Orman Bakanlığı, İŞKUR, Aile ve Sosyal Hizmetler Bakanlığı olmak üzere en güncel resmi hibe, sübvansiyon, faizsiz kredi ve nakit sosyal destek programlarını taramaktadır."
    },
    {
      question: "Eşleştirme testi / Destek bulma sihirbazı nasıl çalışır?",
      answer: "Yaş, şehir, eğitim düzeyi ve girişimci/çiftçi olma gibi demografik & ticari bilgilerinize göre tasarladığımız adımlı teste yanıt verirsiniz. Sistemimiz, veritabanındaki hibe şartlarını tarayarak size özel başarı olasılığını hesaplar."
    },
    {
      question: "AI Destek asistanı resmi başvuru evraklarında yardımcı olur mu?",
      answer: "Evet! AI Destek asistanımız, eşleşen veya tıkladığınız herhangi bir desteğin başvuru formunun nasıl doldurulacağını, hangi evrakların (ÇKS belgesi, imza sirküleri, iş planı dosyası vb.) gerekli olduğunu size detaylı ve adım adım açıklar."
    },
    {
      question: "Başvurularımı takip edebilir miyim?",
      answer: "DestekBul üyesi olduktan sonra dilediğiniz her desteği favorilere ekleyebilir, başvuru yaptığınızda durumunu 'İncelemede', 'Onaylandı' gibi statülerle panelinizden (Dashboard) anlık olarak yönetip takip edebilirsiniz."
    },
    {
      question: "Bilgilerimin güvenliği ve KVKK süreçleri nasıl işletiliyor?",
      answer: "Tüm kişisel beyanlarınız %100 yerli bulut altyapımızda, KVKK standartlarına uygun olarak şifreli saklanır. Sistemimiz resmi kurum prosedürlerini simüle etmekte olup, hiçbir bilginiz üçüncü taraflarla paylaşılmaz."
    }
  ];

  const POPULAR_CATEGORIES = [
    { name: "Girişimcilik", icon: Briefcase, color: "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100", count: "14 Aktif Hibe" },
    { name: "Tarım & Hayvancılık", icon: Sprout, color: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100", count: "9 Aktif Program" },
    { name: "Teknoloji & İnovasyon", icon: BrainCircuit, color: "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100", count: "6 Ar-Ge Teşviki" },
    { name: "Eğitim & İstihdam", icon: GraduationCap, color: "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100", count: "8 İş Başı Eğitim" },
    { name: "Sosyal Yardım", icon: Heart, color: "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100", count: "11 Vakıf Yardımı" },
  ];

  const TURKISH_CITIES = [
    'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Konya', 'Mersin', 'Gaziantep', 'Şanlıurfa', 
    'Kocaeli', 'Tekirdağ', 'Sakarya', 'Muğla', 'Aydın', 'Denizli', 'Eskişehir', 'Trabzon', 'Samsun', 'Diyarbakır'
  ];

  return (
    <div className="w-full bg-slate-50/50 text-slate-800 pb-16 overflow-hidden select-none">
      
      {/* Dynamic Hero Section */}
      <section className="relative pt-20 pb-20 overflow-hidden bg-gradient-to-b from-blue-50/40 via-white to-slate-50">
        
        {/* Background Mesh Grids & Glow circles */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a08_1px,transparent_1px),linear-gradient(to_bottom,#0f172a08_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
        <div className="absolute top-12 right-0 w-[500px] h-[500px] bg-blue-300/15 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-[400px] h-[400px] bg-emerald-200/10 rounded-full blur-[80px] pointer-events-none" />

        {/* Top verified trust ribbon */}
        <div className="w-full max-w-7xl mx-auto px-6 md:px-12 mb-8 relative z-10 flex flex-wrap gap-4 items-center justify-between">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-[10px] sm:text-xs font-semibold text-slate-700 shadow-xs">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-bold text-slate-800">Canlı Veri Sürümü:</span> 
            <span className="text-blue-600 font-bold uppercase">Haziran 2026 Mevzuatı Aktif</span>
          </div>

          <div className="flex items-center gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> %100 KVKK UYARLI</span>
            <span className="flex items-center gap-1"><Fingerprint className="w-3.5 h-3.5 text-blue-500" /> e-DEVLET ENTEGRE SİMÜLASYONU</span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 md:px-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-start relative z-10">
          
          {/* Dynamic Hero Left Content (6 Columns) */}
          <div className="lg:col-span-6 flex flex-col gap-6 text-left">
            <div className="space-y-4">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-600 bg-blue-50/80 px-3 py-1 rounded-md border border-blue-100 w-fit block">
                Türkiyenin Lider Kamu-Teşvik Portalı
              </span>
              <h1 className="font-sans text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.1]">
                Devlet Teşvikleri ve Çiftçi Destekleri Artik <span className="text-blue-600 relative inline-block">Cebinizde <span className="absolute bottom-0 left-0 w-full h-[5px] bg-blue-100 rounded-full -z-10" /></span>
              </h1>
              <p className="font-sans text-xs sm:text-sm md:text-base text-slate-500 leading-relaxed">
                KOSGEB girişimci sermayelerinden TÜBİTAK AR-GE fonlarına, İŞKUR personel desteklerinden Tarım Orman Bakanlığı genç çiftçi hibelerine kadar hakkınız olan tüm bütçeyi akıllı yapay zeka algoritmamızla dakikalar içinde eşleştirin.
              </p>
            </div>

            {/* Premium Trust badge block */}
            <div className="grid grid-cols-2 xs:grid-cols-3 gap-3.5 bg-white p-4.5 rounded-xl border border-slate-200/80 shadow-xs">
              <div className="flex flex-col">
                <span className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">Aktif Teşvikler</span>
                <span className="text-lg font-extrabold text-slate-900 mt-0.5">840+ Program</span>
              </div>
              <div className="flex flex-col border-l border-slate-100 pl-4">
                <span className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">Bugün Eşleşen</span>
                <span className="text-lg font-extrabold text-blue-600 mt-0.5">{liveApplicationsCount.toLocaleString('tr-TR')}</span>
              </div>
              <div className="flex flex-col border-l border-slate-100 pl-4 col-span-2 xs:col-span-1">
                <span className="text-slate-400 text-[9px] font-bold uppercase tracking-wider">Ortalama Hibe</span>
                <span className="text-lg font-extrabold text-emerald-600 mt-0.5">%85 Geri Ödemesiz</span>
              </div>
            </div>

            {/* Quick CTAs */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={onStartWizard}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-bold py-3.5 px-6 rounded-lg transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                Tüm Soruları Gösteren Büyük Sihirbaz
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={onOpenAssistant}
                className="bg-slate-900 hover:bg-slate-800 text-white font-sans text-xs font-bold py-3.5 px-5 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                Yapay Zekayı Başlat
              </button>
            </div>

            {/* Real Logo Trust List */}
            <div className="pt-6 border-t border-slate-200/80">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-3.5">
                VERİ SEKTÖRLERİ VE ENTEGRE KURUMLARIMIZ
              </span>
              <div className="flex flex-wrap gap-x-6 gap-y-3.5 opacity-65 grayscale hover:grayscale-0 transition-all duration-300">
                <div className="flex items-center gap-1 text-slate-800 font-extrabold text-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600" /> KOSGEB
                </div>
                <div className="flex items-center gap-1 text-slate-800 font-extrabold text-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> TÜBİTAK
                </div>
                <div className="flex items-center gap-1 text-slate-800 font-extrabold text-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> TARIM BAKANLIĞI
                </div>
                <div className="flex items-center gap-1 text-slate-800 font-extrabold text-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-600" /> İŞKUR
                </div>
              </div>
            </div>

          </div>

          {/* Dynamic Hero Right Content (6 Columns) - Interactive Eligibility Wizard Panel */}
          <div className="lg:col-span-6 space-y-6">
            
            {/* Embedded Micro Eligibility Wizard */}
            <div className="bg-white rounded-xl border border-slate-200/90 shadow-xl overflow-hidden relative" id="quick-wizard-card">
              
              {/* Premium Gradient bar */}
              <div className="h-1 py-1 px-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500" />
              
              {/* Header */}
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-sans text-sm font-bold text-slate-900">Doğrudan Eşleştirme Testi</h3>
                    <p className="font-sans text-[10px] text-slate-500">Ana sayfadan ayrılmadan şansınızı ölçün</p>
                  </div>
                </div>
                <div className="px-2.5 py-1 rounded bg-blue-100 text-blue-800 text-[9px] font-bold uppercase tracking-wider">
                  Adım {wizardStep}/3
                </div>
              </div>

              {/* Progress Bar indicator */}
              <div className="w-full bg-slate-100 h-1">
                <div 
                  className="bg-blue-600 h-1 transition-all duration-300"
                  style={{ width: `${(wizardStep / 3) * 100}%` }}
                />
              </div>

              {/* Form Workspace */}
              <div className="p-5 min-h-[220px] flex flex-col justify-between text-left">
                
                {/* STEP 1: Sectors / Profiles */}
                {wizardStep === 1 && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                        Hangi Profildesiniz? (En Temel Uyum Rolünüz)
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedRole('entrepreneur')}
                          className={`p-3 rounded-lg border text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                            selectedRole === 'entrepreneur' 
                              ? 'bg-blue-50/80 border-blue-600 text-blue-700 font-bold' 
                              : 'bg-slate-50/50 border-slate-200 hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <Briefcase className="w-4 h-4 text-blue-600" />
                          <div className="text-[11px]">
                            <p className="font-bold">Yeni Girişimci</p>
                            <p className="text-[9px] text-slate-400 font-normal">Şirket kuracak veya yeni açmış</p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedRole('farmer')}
                          className={`p-3 rounded-lg border text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                            selectedRole === 'farmer' 
                              ? 'bg-emerald-50/80 border-emerald-600 text-emerald-700 font-bold' 
                              : 'bg-slate-50/50 border-slate-200 hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <Sprout className="w-4 h-4 text-emerald-600" />
                          <div className="text-[11px]">
                            <p className="font-bold">Çiftçi / Tarım Personeli</p>
                            <p className="text-[9px] text-slate-400 font-normal">Sera, arıcılık, hayvancılık</p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedRole('student')}
                          className={`p-3 rounded-lg border text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                            selectedRole === 'student' 
                              ? 'bg-purple-50/80 border-purple-600 text-purple-700 font-bold' 
                              : 'bg-slate-50/50 border-slate-200 hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <GraduationCap className="w-4 h-4 text-purple-600" />
                          <div className="text-[11px]">
                            <p className="font-bold">Öğrenci / Genç</p>
                            <p className="text-[9px] text-slate-400 font-normal">Teşvik, staj, burs aramaları</p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedRole('female')}
                          className={`p-3 rounded-lg border text-left flex items-center gap-2.5 cursor-pointer transition-colors ${
                            selectedRole === 'female' 
                              ? 'bg-rose-50/80 border-rose-600 text-rose-700 font-bold' 
                              : 'bg-slate-50/50 border-slate-200 hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <Heart className="w-4 h-4 text-rose-600" />
                          <div className="text-[11px]">
                            <p className="font-bold">Kadın Girişimci</p>
                            <p className="text-[9px] text-slate-400 font-normal">%95'e varan pozitif ayrımcı hibe</p>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 2: Age and City */}
                {wizardStep === 2 && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Yaş Girdiniz</label>
                        <input
                          type="number"
                          min="18"
                          max="80"
                          value={age}
                          onChange={(e) => setAge(Number(e.target.value))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-blue-600 transition-colors"
                        />
                        <span className="text-[9px] text-slate-500 mt-1 block">Çoğu hibe için genç sınırı 18-35'tir.</span>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Bulunduğunuz Şehir</label>
                        <select
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-blue-600 transition-colors"
                        >
                          {TURKISH_CITIES.map((c, i) => <option key={i} value={c}>{c}</option>)}
                        </select>
                        <span className="text-[9px] text-slate-500 mt-1 block">Kırsal kalkınma bölgeleri önceliklidir.</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* STEP 3: Education and income limits */}
                {wizardStep === 3 && (
                  <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Mezuniyet Seviyeniz</label>
                        <select
                          value={education}
                          onChange={(e) => setEducation(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-blue-600 transition-colors"
                        >
                          <option value="Lise">Lise</option>
                          <option value="Ön Lisans">Ön Lisans</option>
                          <option value="Lisans">Lisans Mezunu</option>
                          <option value="Lisansüstü">Yüksek Lisans / Doktora</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Ortalama Aylık Net Gelir</label>
                        <input
                          type="number"
                          value={income}
                          onChange={(e) => setIncome(Number(e.target.value))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-xs focus:outline-none focus:border-blue-600 transition-colors"
                        />
                        <span className="text-[10px] text-blue-600 font-bold block mt-1">₺{(income).toLocaleString('tr-TR')} Net</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation Button Block */}
                <div className="flex justify-between items-center pt-4 border-t border-slate-100 mt-5">
                  <button
                    type="button"
                    onClick={() => setWizardStep(prev => prev - 1)}
                    disabled={wizardStep === 1}
                    className={`text-xs font-bold py-2 px-3.5 rounded-md transition-colors ${
                      wizardStep === 1 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-600 hover:bg-slate-100 cursor-pointer'
                    }`}
                  >
                    Geri
                  </button>

                  {wizardStep < 3 ? (
                    <button
                      type="button"
                      onClick={() => setWizardStep(prev => prev + 1)}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-bold py-2 px-4 rounded-md cursor-pointer transition-colors flex items-center gap-1"
                    >
                      Sonraki Adım
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={submitQuickWizard}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-sans text-xs font-bold py-2 px-4 rounded-md cursor-pointer transition-colors flex items-center gap-1.5 shadow-sm"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                      Eşleşmeleri Göster
                    </button>
                  )}
                </div>

              </div>

            </div>

            {/* AI Assistant Chat Preview Widget directly on homepage */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-xl overflow-hidden text-left" id="homepage-ai-preview">
              <div className="p-3.5 bg-slate-800 border-b border-slate-700/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] sm:text-xs font-bold text-white tracking-tight uppercase">Yapay Zeka DestekAsistan</span>
                </div>
                <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-950 px-2 py-0.5 rounded">ONLINE</span>
              </div>

              {/* Message Streams Limit to last 3 */}
              <div className="p-4 space-y-3 max-h-[160px] overflow-y-auto font-sans text-[11px] leading-relaxed">
                {aiChatMessages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`p-3 rounded-xl max-w-[85%] border ${
                      msg.sender === 'user' 
                        ? 'bg-blue-600 text-white border-blue-500/30 rounded-tr-none' 
                        : 'bg-slate-800 text-slate-200 border-slate-700/40 rounded-tl-none'
                    }`}>
                      <p>{msg.text}</p>
                    </div>
                  </div>
                ))}
                {isAiLoading && (
                  <div className="flex justify-start">
                    <div className="p-2 bg-slate-800 rounded-lg flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.1s]" />
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.3s]" />
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Send Preview */}
              <form onSubmit={handleAiPreviewSend} className="p-3 bg-slate-950/40 border-t border-slate-800/80 flex gap-2">
                <input
                  type="text"
                  placeholder="KOSGEB şartı nedir? Çiftçi desteği kimlere çıkar?.."
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  className="flex-grow bg-slate-800 rounded-md px-3 py-1.5 text-xs text-white placeholder-slate-550 border-none focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
                <button
                  type="submit"
                  className="p-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>

            </div>

          </div>

        </div>

      </section>

      {/* Embedded 4 Premium Floating support cards section with Grid details */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-12 relative">
        <div className="text-center mb-8">
          <span className="text-[10px] font-bold text-blue-600 tracking-widest uppercase block mb-1">PROGRAM HAVUZUMUZ</span>
          <h2 className="font-sans text-xl sm:text-2xl font-extrabold text-slate-900">En Çok Başvurulan 4 Temel Devlet Desteği</h2>
          <p className="font-sans text-xs text-slate-400 mt-1">İlişkili bakanlıkların son tebliğlerine göre bütçelendirilen amiral gemisi hibeler</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Card 1: KOSGEB */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs hover:-translate-y-1 transition-all flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-center">
                <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-100 text-[10px] font-bold text-blue-700 uppercase">KOSGEB</span>
                <span className="text-xs font-bold text-emerald-600">%90 Hibe Oranı</span>
              </div>
              <h3 className="font-sans text-sm font-bold text-slate-900 mt-4 leading-tight group-hover:text-blue-600 transition-colors">
                İleri Girişimci Destek Programı
              </h3>
              <p className="font-sans text-[11px] text-slate-500 leading-relaxed mt-2">
                Teknoloji, bilişim ve üretim sektöründe faaliyet gösterecek yeni işletmelere makine-teçhizat bütçesi olarak 1.500.000 TL hibe verilir.
              </p>
            </div>
            <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-700">₺1.500.000 Hibe</span>
              <button onClick={onStartWizard} className="text-blue-600 hover:underline font-bold">Uygunluğu Ölç</button>
            </div>
          </div>

          {/* Card 2: TÜBİTAK */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs hover:-translate-y-1 transition-all flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-center">
                <span className="px-2 py-0.5 rounded bg-purple-50 border border-purple-100 text-[10px] font-bold text-purple-700 uppercase">TÜBİTAK</span>
                <span className="text-xs font-bold text-emerald-600">%100 Geri Ödemesiz</span>
              </div>
              <h3 className="font-sans text-sm font-bold text-slate-900 mt-4 leading-tight group-hover:text-blue-600 transition-colors">
                1512 BİGG Girişimcilik Programı
              </h3>
              <p className="font-sans text-[11px] text-slate-500 leading-relaxed mt-2">
                Üniversite mezunu veya son sınıf olan gençlerin teknointellectual yenilikçi Ar-Ge projelerine 900.000 TL doğrudan şirket kurulum fonu sağlanır.
              </p>
            </div>
            <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-700">₺900.000 Ar-Ge</span>
              <button onClick={onStartWizard} className="text-blue-600 hover:underline font-bold">Uygunluğu Ölç</button>
            </div>
          </div>

          {/* Card 3: İŞKUR */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs hover:-translate-y-1 transition-all flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-center">
                <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-100 text-[10px] font-bold text-amber-700 uppercase">İŞKUR</span>
                <span className="text-xs font-bold text-slate-500">Maaş & SGK Koruma</span>
              </div>
              <h3 className="font-sans text-sm font-bold text-slate-900 mt-4 leading-tight group-hover:text-blue-600 transition-colors">
                İşbaşı Eğitim Teşvikleri
              </h3>
              <p className="font-sans text-[11px] text-slate-500 leading-relaxed mt-2">
                Şirketlerin yeni işe alacakları genç personelin maaşını ve sigorta maliyetlerini İŞKUR fonları 6 ay boyunca tamamen karşılamaktadır.
              </p>
            </div>
            <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-700">Milli İstihdam Verisi</span>
              <button onClick={onStartWizard} className="text-blue-600 hover:underline font-bold">Uygunluğu Ölç</button>
            </div>
          </div>

          {/* Card 4: TARIM BAKANLIĞI */}
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs hover:-translate-y-1 transition-all flex flex-col justify-between group">
            <div>
              <div className="flex justify-between items-center">
                <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-100 text-[10px] font-bold text-emerald-700 uppercase">TARIM BAKANLIĞI</span>
                <span className="text-xs font-bold text-emerald-600">%75 Ekipman Hibesi</span>
              </div>
              <h3 className="font-sans text-sm font-bold text-slate-900 mt-4 leading-tight group-hover:text-blue-600 transition-colors">
                Genç Çiftçi Yatırım Desteği
              </h3>
              <p className="font-sans text-[11px] text-slate-500 leading-relaxed mt-2">
                Kırsal kalkınma sınırları dahilinde arıcılık, tavukçuluk, traktör veya sera yatırımlarında ekipman faturalarının %75'i geri ödenir.
              </p>
            </div>
            <div className="pt-4 border-t border-slate-100 mt-4 flex items-center justify-between text-[11px]">
              <span className="font-bold text-slate-700">Tarım Finansmanı</span>
              <button onClick={onStartWizard} className="text-blue-600 hover:underline font-bold">Uygunluğu Ölç</button>
            </div>
          </div>

        </div>
      </section>

      {/* Popular Categories */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <div className="text-center mb-10">
          <span className="text-[10px] font-bold text-blue-600 tracking-widest uppercase block mb-1">TEŞVİK GRUPLARI</span>
          <h2 className="font-sans text-xl sm:text-2xl font-bold text-slate-900">
            Hizmet Verdiğimiz Popüler Kategoriler
          </h2>
          <p className="font-sans text-xs text-slate-400 mt-1 max-w-lg mx-auto">
            İhtiyacınıza uygun hibe programları ve destekler her sektör için özel olarak derlenmiştir.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {POPULAR_CATEGORIES.map((cat, i) => {
            const Icon = cat.icon;
            return (
              <div 
                key={i} 
                onClick={onStartWizard}
                className="bg-white border border-slate-200 p-5 rounded-xl hover:-translate-y-0.5 transition-all shadow-xs flex flex-col items-center text-center cursor-pointer group"
              >
                <div className={`w-11 h-11 rounded-lg flex items-center justify-center border mb-3 group-hover:scale-105 transition-transform ${cat.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-sans text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">
                  {cat.name}
                </h3>
                <span className="font-sans text-[10px] text-slate-400 mt-1 uppercase tracking-wider font-bold">
                  {cat.count}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works Timeline */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-12 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="text-center mb-12">
          <span className="text-xs font-bold text-blue-600 tracking-widest uppercase block mb-1">
            REHBERLİK SÜRECİMİZ
          </span>
          <h2 className="font-sans text-xl sm:text-2xl font-extrabold text-slate-900">
            DestekBul Nasıl Çalışır?
          </h2>
          <p className="font-sans text-xs text-slate-400 mt-1.5 max-w-md mx-auto">
            DestekBul, karmaşık bürokrasiyi 4 kolay adıma indirgeyerek finansmana ulaşmanızı sağlar.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative px-4">
          
          {/* Step 1 */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left relative">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 mb-4 font-sans text-sm font-bold">
              01
            </div>
            <h3 className="font-sans text-sm font-bold text-slate-800 mb-2">Profil Sorularını Yanıtlayın</h3>
            <p className="font-sans text-xs leading-relaxed text-slate-400">
              İşletmeniz, yaşınız, şehre ait bilgileriniz ve sektörel rolleriniz hakkında sihirbaz sorularını yanıtlayın.
            </p>
          </div>

          {/* Step 2 */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left relative">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 mb-4 font-sans text-sm font-bold">
              02
            </div>
            <h3 className="font-sans text-sm font-bold text-slate-800 mb-2">Yapay Zeka Analiz Etsin</h3>
            <p className="font-sans text-xs leading-relaxed text-slate-400">
              Gelişmiş analitik algoritmalarımız, tüm güncel KOSGEB, TÜBİTAK ve sosyal bakanlıkların veritabanını sizin için süzsün.
            </p>
          </div>

          {/* Step 3 */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left relative">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 mb-4 font-sans text-sm font-bold">
              03
            </div>
            <h3 className="font-sans text-sm font-bold text-slate-800 mb-2">Uyum Puanlarını İnceleyin</h3>
            <p className="font-sans text-xs leading-relaxed text-slate-400">
              Başarı ihtimali en yüksek hibelerin ve teşviklerin listesini uyumluluk yüzdeleri ve son tarihlerle birlikte inceleyin.
            </p>
          </div>

          {/* Step 4 */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left relative">
            <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 mb-4 font-sans text-sm font-bold">
              04
            </div>
            <h3 className="font-sans text-sm font-bold text-slate-800 mb-2">Yapay Zeka İle Başvurun</h3>
            <p className="font-sans text-xs leading-relaxed text-slate-400">
              Destek asistanımızla chat yaparak gerekli başvuru evraklarını, sistem kayıt formlarını anında öğrenin ve hazırlayın.
            </p>
          </div>

        </div>

        <div className="flex justify-center mt-12 pb-4">
          <button 
            onClick={onStartWizard}
            className="bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-bold px-8 py-3 rounded-md flex items-center gap-2 cursor-pointer transition-colors shadow-sm"
          >
            Süreci Şimdi Başlat
            <Play className="w-3.5 h-3.5 fill-white text-white" />
          </button>
        </div>
      </section>

      {/* Impact Statistics Cards Section */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <span className="font-sans text-3xl font-extrabold text-blue-600 block mb-1">₺4.2M+</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-sans block">Yönlendirilen Hibe</span>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <span className="font-sans text-3xl font-extrabold text-slate-800 block mb-1">142K+</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-sans block">Çiftçi & Girişimci</span>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <span className="font-sans text-3xl font-extrabold text-emerald-600 block mb-1">94%</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-sans block">Eşleştirme Başarısı</span>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <span className="font-sans text-3xl font-extrabold text-blue-600 block mb-1">₺250K+</span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-sans block">Ortalama Destek Limiti</span>
          </div>

        </div>
      </section>

      {/* Verification indicators and Trust Badges badges section */}
      <section className="max-w-7xl mx-auto px-6 md:px-12 py-4 text-center">
        <div className="bg-slate-900 text-white rounded-2xl p-6.5 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3.5 text-left">
            <div className="w-11 h-11 bg-slate-800 rounded-xl flex items-center justify-center text-blue-400 border border-slate-700">
              <Lock className="w-5.5 h-5.5" />
            </div>
            <div>
              <p className="font-sans text-sm font-bold text-white">Yüksek Güvenlik Standartları ve Tam Gizlilik</p>
              <p className="font-sans text-xs text-slate-400">Veritabanımız 256-bit SSL koruma altında ve KVKK mevzuatına birebir uygun taranmaktadır.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3.5 justify-center">
            <span className="px-3.5 py-1.5 rounded-lg bg-slate-800/80 text-[10px] uppercase font-bold text-slate-300 border border-slate-700/80">ISO 27001 BİLGİ GÜVENLİĞİ</span>
            <span className="px-3.5 py-1.5 rounded-lg bg-slate-800/80 text-[10px] uppercase font-bold text-emerald-400 border border-slate-700/80">e-DEVLET API OKUMA TEKNİK TESTİ</span>
            <span className="px-3.5 py-1.5 rounded-lg bg-slate-800/80 text-[10px] uppercase font-bold text-blue-400 border border-slate-700/80">TÜBİTAK %100 YERLİ ALTYAPI</span>
          </div>
        </div>
      </section>

      {/* FAQ SSS Section */}
      <section className="max-w-4xl mx-auto px-6 py-12">
        <div className="text-center mb-10">
          <HelpIcon className="w-8 h-8 text-blue-600 mx-auto mb-2 animate-bounce" />
          <h2 className="font-sans text-2xl font-extrabold text-slate-905">
            Sıkça Sorulan Sorular
          </h2>
          <p className="font-sans text-xs text-slate-400 mt-1">
            DestekBul hakkında en çok merak edilen konuları açıkladık.
          </p>
        </div>

        <div className="space-y-3.5 text-left">
          {FAQS.map((faq, i) => {
            const isOpen = openFaqIndex === i;
            return (
              <div 
                key={i}
                className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden transition-all"
                id={`faq-item-${i}`}
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(i)}
                  className="w-full flex items-center justify-between p-5 text-left font-sans text-xs sm:text-sm font-bold text-slate-800 hover:text-blue-600 transition-colors focus:outline-none cursor-pointer"
                  id={`faq-btn-${i}`}
                >
                  <span>{faq.question}</span>
                  <span className={`text-blue-600 transition-transform ${isOpen ? 'rotate-90' : ''}`}>
                    <ChevronRight className="w-5 h-5" />
                  </span>
                </button>
                
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 border-t border-slate-100 font-sans text-xs text-slate-500 leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Check, HelpCircle, ArrowRight, ArrowLeft, Sparkles, 
  Landmark, UserCheck, ShieldCheck, PlayCircle, BarChart3, Star
} from 'lucide-react';
import { trackEvent } from '../lib/analytics';

interface OnboardingTourProps {
  forceOpen?: boolean;
  onClose?: () => void;
}

export default function OnboardingTour({ forceOpen = false, onClose }: OnboardingTourProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);

  useEffect(() => {
    // Check if user has already seen onboarding or if it is being forced open
    const hasSeen = localStorage.getItem('destekbul_has_seen_onboarding');
    if (!hasSeen || forceOpen) {
      setIsOpen(true);
      trackEvent('onboarding', 'Onboarding walkthrough started', { forced: forceOpen });
    }
  }, [forceOpen]);

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
      trackEvent('onboarding', `Navigated to onboarding step ${currentStep + 1}`);
    } else {
      handleComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleComplete = () => {
    localStorage.setItem('destekbul_has_seen_onboarding', 'true');
    setIsOpen(false);
    trackEvent('onboarding', 'Onboarding walkthrough completed');
    if (onClose) onClose();
  };

  const steps = [
    {
      step: 1,
      title: "DestekBul Dünyasına Hoş Geldiniz!",
      subtitle: "Devlet Teşvikleri ve Çiftçi Destekleri Akıllı Rehberlik Platformu",
      description: "DestekBul; KOSGEB, TÜBİTAK, Tarım ve Orman Bakanlığı, İŞKUR ve diğer tüm kamu hibe programlarını işiniz ve demografik profilinizle akıllıca eşleştiren lider analiz platformudur.",
      icon: <Landmark className="w-10 h-10 text-blue-600" />,
      color: "from-blue-50 to-indigo-50",
      accent: "text-blue-600",
      bullets: [
        "Onlarca resmi bülteni okuma zahmetini bitirir.",
        "Özel profil detaylarına göre başarı şansınızı hesaplar.",
        "Prosedürleri sade ve anlaşılır kılar."
      ]
    },
    {
      step: 2,
      title: "Hibe Eşleştirme Sihirbazı",
      subtitle: "Hangi teşviklere dilediğinizce uygun olduğunuzu saniyeler içinde belirleyin",
      description: "Uyum Sihirbazı; yaşınız, mezuniyetiniz, ikamet ettiğiniz il ve iş hedeflerinize dair sorduğu sorularla resmi kurum mevzuatlarını arka planda tarar.",
      icon: <UserCheck className="w-10 h-10 text-emerald-600" />,
      color: "from-emerald-50 to-teal-50",
      accent: "text-emerald-600",
      bullets: [
        "Yaş, kadın girişimcilik önceliği ve kırsal bölge avantajlarını analiz eder.",
        "Doğru vergi levhası ve kuruluş kriterlerini karşılaştırır.",
        "Mevzuattaki hibe limit oranlarını hesaplar (%50-%90)."
      ]
    },
    {
      step: 3,
      title: "Başvuru Takibi ve Yönetim Paneli",
      subtitle: "Devlet hibelerinizi profesyonel bir şirket gibi takip edin",
      description: "Eşleşen hibe programlarını favorilere ekleyebilir, başvuru yaptığınızda durumunu 'İncelemede', 'Onaylandı' gibi statülerle panelinizden anlık olarak yönetip güncelleyebilirsiniz.",
      icon: <BarChart3 className="w-10 h-10 text-purple-600" />,
      color: "from-purple-50 to-indigo-50",
      accent: "text-purple-600",
      bullets: [
        "Kişisel hibe takviminizi otomatik oluşturur.",
        "Belge teslim süreçlerindeki aşamaları organize eder.",
        "Red veya onay durumlarına göre alternatif teşvik rotası çizer."
      ]
    },
    {
      step: 4,
      title: "Yapay Zeka Destek Asistanı",
      subtitle: "7/24 Kesintisiz Resmi Dilekçe ve Evrak Hazırlama Ortağınız",
      description: "AI Destek asistanımız, tıkladığınız hibe programının başvuru belgelerini, resmi kayıt formunu nereden alacağınızı ve iş planı metinlerini nasıl hazırlayacağınızı size detaylı olarak açıklar.",
      icon: <Sparkles className="w-10 h-10 text-amber-500" />,
      color: "from-amber-50 to-orange-50",
      accent: "text-amber-500",
      bullets: [
        "Proje bütçe tabloları oluşturmada rehberlik eder.",
        "Resmi evraklarda yapılan en yaygın hataları önler.",
        "Girişimci iş planı niyet mektubunu saniyeler içinde taslaklaştırır."
      ]
    }
  ];

  if (!isOpen) return null;

  const current = steps[currentStep - 1];

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 overflow-y-auto"
        id="onboarding-tour-overlay"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white rounded-3xl border border-slate-150 max-w-2xl w-full shadow-2xl overflow-hidden relative"
          id="onboarding-tour-card"
        >
          {/* Accent colored top strip */}
          <div className="h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500" />
          
          {/* Header */}
          <div className="p-5 flex justify-between items-center border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">Destekbul Hızlı Tur</span>
            </div>
            <button
              onClick={handleComplete}
              className="p-1 px-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-bold text-slate-500 hover:text-slate-800 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
              id="onboarding-skip-btn"
            >
              Turu Atla <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Stepper Dots Indicator (Mobile friendly top) */}
          <div className="px-6 pt-5 flex justify-center gap-1.5">
            {[1, 2, 3, 4].map(idx => (
              <div 
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  currentStep === idx ? 'w-8 bg-blue-600' : 'w-2.5 bg-slate-200'
                }`}
              />
            ))}
          </div>

          {/* Body Section */}
          <div className="p-6 sm:p-8 flex flex-col items-center text-center gap-5">
            <div className={`p-4.5 rounded-2xl bg-gradient-to-br ${current.color} shadow-inner`}>
              {current.icon}
            </div>

            <div className="space-y-2 max-w-lg">
              <h2 className="font-display text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                {current.title}
              </h2>
              <p className={`font-sans text-xs font-bold ${current.accent}`}>
                {current.subtitle}
              </p>
              <p className="font-sans text-xs text-slate-550 leading-relaxed text-slate-500 py-1">
                {current.description}
              </p>
            </div>

            {/* Bullets List */}
            <div className="w-full max-w-md bg-slate-50/80 border border-slate-150 rounded-2xl p-4.5 text-left space-y-2.5">
              {current.bullets.map((bullet, idx) => (
                <div key={idx} className="flex items-start gap-2.5 font-sans text-xs text-slate-700 font-medium">
                  <Check className={`w-4 h-4 mt-0.5 shrink-0 font-bold ${current.accent}`} />
                  <span>{bullet}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Footer controls */}
          <div className="p-5 sm:px-8 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center">
            <button
              onClick={handlePrev}
              disabled={currentStep === 1}
              className={`flex items-center gap-1 px-3 py-2 text-xs font-bold font-sans rounded-xl transition-colors ${
                currentStep === 1 
                  ? 'text-slate-350 bg-transparent cursor-not-allowed opacity-40' 
                  : 'text-slate-700 hover:bg-slate-100 bg-white border border-slate-200 cursor-pointer'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Geri
            </button>

            <span className="text-[10px] font-bold font-mono text-slate-400">
              ADIM {currentStep} / 4
            </span>

            <button
              onClick={handleNext}
              className="flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold font-sans rounded-xl bg-blue-600 hover:bg-blue-700 text-white cursor-pointer transition-colors shadow-sm"
              id="onboarding-next-btn"
            >
              {currentStep < 4 ? (
                <>
                  Sonraki <ArrowRight className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Başlayalım <Check className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

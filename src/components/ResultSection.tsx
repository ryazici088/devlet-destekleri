import { useState } from 'react';
import { 
  CheckCircle2, AlertCircle, Bookmark, Star, Calendar, 
  MapPin, Landmark, ArrowRight, Sparkles, ExternalLink, 
  ChevronRight, Info, Check, Eye, HelpCircle 
} from 'lucide-react';
import { SupportProgram, UserWizardAnswers, SavedProgram } from '../types';
import { trackEvent } from '../lib/analytics';

interface ResultSectionProps {
  supports: SupportProgram[];
  answers: UserWizardAnswers;
  savedPrograms: SavedProgram[];
  onToggleSave: (progId: string, actionType: 'favorite' | 'apply') => void;
  onSelectSupportForAI: (program: SupportProgram) => void;
  onOpenAssistant: () => void;
}

export default function ResultSection({
  supports,
  answers,
  savedPrograms,
  onToggleSave,
  onSelectSupportForAI,
  onOpenAssistant
}: ResultSectionProps) {
  
  const [selectedProgram, setSelectedProgram] = useState<SupportProgram | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'Girişimcilik':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Tarım & Hayvancılık':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Teknoloji & İnovasyon':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Eğitim & İstihdam':
        return 'bg-amber-100 text-amber-900 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  // Calculates contextual compatibility weights
  const calculateCompatibility = (prog: SupportProgram): number => {
    let score = 50; // base compatibility is 50%

    // Evaluate matching rules
    if (prog.conditions.entrepreneurOnly && answers.isEntrepreneur) score += 30;
    if (prog.conditions.farmerOnly && answers.isFarmer) score += 35;
    if (prog.conditions.femaleOnly && answers.isFemaleEntrepreneur) score += 40;
    if (prog.conditions.disabilityOnly && answers.hasDisabilityReport) score += 45;
    
    if (prog.conditions.maxIncome && answers.income < prog.conditions.maxIncome) {
      score += 25;
    } else if (prog.conditions.maxIncome && answers.income >= prog.conditions.maxIncome) {
      score -= 30;
    }

    if (prog.conditions.minAge && answers.age >= prog.conditions.minAge) score += 5;
    if (prog.conditions.maxAge && answers.age <= prog.conditions.maxAge) score += 5;

    // Boundary constraints
    if (score > 98) return 98;
    if (score < 15) return 15;
    return score;
  };

  // Helper to format currency
  const formatCur = (num: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(num);
  };

  // Analyze reasons why profile matched this program
  const getWhyMatchedReason = (prog: SupportProgram): string[] => {
    const reasons: string[] = [];
    if (prog.conditions.entrepreneurOnly && answers.isEntrepreneur) {
      reasons.push('Girişim fikrinizle eşleşti.');
    }
    if (prog.conditions.farmerOnly && answers.isFarmer) {
      reasons.push('Tarımsal / hayvancılık faaliyetlerinizle eşleşti.');
    }
    if (prog.conditions.femaleOnly && answers.isFemaleEntrepreneur) {
      reasons.push('Kadın girişimci ekstra hibe limitlerine uygundur.');
    }
    if (prog.conditions.disabilityOnly && answers.hasDisabilityReport) {
      reasons.push('Engelli hibe ve istihdam şartlarını karşılıyor.');
    }
    if (prog.conditions.maxIncome && answers.income < prog.conditions.maxIncome) {
      reasons.push(`Geliriniz hane sınırı (${formatCur(prog.conditions.maxIncome)}) altındadır.`);
    }
    if (prog.conditions.minAge && answers.age >= prog.conditions.minAge) {
      reasons.push(`Asgari yaş sınırından (${prog.conditions.minAge}) büyüktür.`);
    }
    if (prog.conditions.maxAge && answers.age <= prog.conditions.maxAge) {
      reasons.push(`Maksimum yaş sınırı (${prog.conditions.maxAge}) dâhilindedir.`);
    }
    
    // Default general check
    if (reasons.length === 0) {
      reasons.push('Yaş, şehir ve genel eğitim kriterleriyle uyum sağlandı.');
    }
    return reasons;
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-6 relative" id="results-canvas">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-800 text-white px-5 py-3.5 rounded-xl shadow-xl flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-4 duration-300 max-w-sm">
          <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse flex-shrink-0" />
          <p className="text-xs font-medium leading-relaxed">{toastMessage}</p>
        </div>
      )}
      
      {/* Header detailing matching answers */}
      <div className="bg-blue-600 rounded-3xl p-6.5 text-white mb-8 border border-blue-500/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl shadow-blue-600/10">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest bg-blue-500 px-3 py-1 rounded-full text-blue-100">
            Profiliniz Analiz Edildi
          </span>
          <h2 className="font-display text-xl md:text-2xl font-extrabold mt-2">
            Sizin İçin Uygun Destekler
          </h2>
          <p className="font-sans text-xs text-blue-100 mt-1 max-w-lg">
            Girdiğiniz bilgilere göre en yüksek uygunluk puanını alan <strong>devlet teşvikleri</strong> listelenmektedir.
          </p>
        </div>

        {/* Mini stats capsule */}
        <div className="flex flex-wrap gap-2 text-xs font-semibold font-mono">
          <span className="px-3 py-1.5 rounded-lg bg-blue-500/45 text-white">Yaş: {answers.age}</span>
          <span className="px-3 py-1.5 rounded-lg bg-blue-500/45 text-white">Şehir: {answers.city}</span>
          <span className="px-3 py-1.5 rounded-lg bg-blue-500/45 text-white">{answers.education}</span>
          {answers.isEntrepreneur && <span className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-900 font-sans">Girişimci</span>}
          {answers.isFarmer && <span className="px-3 py-1.5 rounded-lg bg-emerald-500 text-white font-sans">Çiftçi</span>}
        </div>
      </div>

      {/* Grid rendering results cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="results-supports-cards-grid">
        {supports.map((prog) => {
          const score = calculateCompatibility(prog);
          const savedInfo = savedPrograms.find(sp => sp.programId === prog.id);
          const isFav = savedInfo?.isFavorite || false;
          const status = savedInfo?.status || 'Destek Bulundu';

          return (
            <article 
              key={prog.id}
              className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 relative overflow-hidden flex flex-col justify-between group"
              id={`support-card-${prog.id}`}
            >
              {/* Compatibilty Pill */}
              <div className={`absolute top-0 right-0 font-sans text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider ${
                score >= 80 ? 'bg-blue-600 text-white' : 'bg-emerald-500 text-white'
              }`}>
                %{score} Uygunluk
              </div>

              {/* Top part */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded border text-[9px] uppercase font-bold tracking-wider ${getCategoryBadgeClass(prog.category)}`}>
                    {prog.category}
                  </span>
                  
                  {/* Applied or Saved indicator */}
                  {savedInfo && (
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-100 text-[9px] font-extrabold uppercase tracking-wider">
                      {status}
                    </span>
                  )}
                </div>

                <div className="flex items-start justify-between gap-2 pl-0.5">
                  <h3 className="font-display text-base font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-blue-600 transition-colors">
                    {prog.title}
                  </h3>
                </div>

                <p className="font-sans text-xs text-gray-400 leading-relaxed line-clamp-3">
                  {prog.description}
                </p>

                {/* Why matched reasons list */}
                <div className="bg-blue-50/30 p-2.5 rounded-xl border border-blue-100/35 flex flex-col gap-1">
                  <span className="block text-[8px] font-extrabold text-blue-600 uppercase tracking-widest">Eşleşme Gerekçesi</span>
                  <div className="flex flex-col gap-0.5">
                    {getWhyMatchedReason(prog).map((reason, idx) => (
                      <span key={idx} className="text-[10px] font-medium text-slate-700 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                        {reason}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Amount / Ratio capsule details */}
                <div className="grid grid-cols-2 gap-3 bg-gray-50/50 p-3 rounded-2xl border border-gray-100">
                  <div>
                    <span className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Maksimum Destek</span>
                    <span className="font-display text-sm font-extrabold text-blue-600">{formatCur(prog.amount)}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Hibe Oranı</span>
                    <span className="font-display text-sm font-extrabold text-slate-800">%{prog.ratio}</span>
                  </div>
                </div>

                {/* Additional metadata specs */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-gray-400 font-semibold pt-1 border-t border-gray-100/50">
                  <span className="flex items-center gap-1">
                    <Landmark className="w-3.5 h-3.5 text-blue-600" />
                    Kurum: {prog.institution}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                    Başvuru: {prog.deadline}
                  </span>
                </div>
              </div>

              {/* Action area */}
              <div className="flex gap-2.5 mt-6 pt-4 border-t border-gray-100/50">
                <button
                  onClick={() => {
                    setSelectedProgram(prog);
                    trackEvent('page_view', `Opened support program details: ${prog.title}`, { programId: prog.id });
                  }}
                  className="flex-grow bg-white border border-gray-200 hover:border-blue-600 hover:text-blue-600 text-slate-700 font-sans text-xs font-bold py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  id={`view-details-${prog.id}`}
                >
                  <Eye className="w-4 h-4" />
                  Kriterleri Gör
                </button>

                <button
                  onClick={() => {
                    onSelectSupportForAI(prog);
                    onOpenAssistant();
                  }}
                  className="p-2.5 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700 transition-colors"
                  title="Yapay Zeka ile Sorun"
                  id={`ai-ask-${prog.id}`}
                >
                  <Sparkles className="w-4 h-4 animate-pulse" />
                </button>

                <button
                  onClick={() => onToggleSave(prog.id, 'favorite')}
                  className={`p-2.5 rounded-xl border transition-all ${
                    isFav 
                      ? 'bg-red-50 text-red-500 border-red-200' 
                      : 'bg-white text-gray-400 border-gray-200 hover:text-red-500 hover:border-red-200'
                  }`}
                  title="Favorilerime Ekle"
                  id={`toggle-fav-${prog.id}`}
                >
                  <Star className="w-4 h-4" />
                </button>
              </div>

            </article>
          );
        })}
      </div>

      {/* DETAILED DIALOG MODAL VIEW */}
      {selectedProgram && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" id="details-modal-wrapper">
          <div onClick={() => setSelectedProgram(null)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" />
          
          <div 
            className="relative bg-white rounded-2.5xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 md:p-8 border border-gray-100 shadow-2xl flex flex-col gap-6"
            id="details-modal-card"
          >
            {/* Modal Exit Header */}
            <div className="flex justify-between items-start gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 border border-blue-100 px-3 py-1 rounded-full">
                  {selectedProgram.category} Desteği
                </span>
                <h3 className="font-display text-lg md:text-xl font-bold text-slate-800 mt-2">
                  {selectedProgram.title}
                </h3>
              </div>
              <button 
                onClick={() => setSelectedProgram(null)} 
                className="p-1 px-2 hover:bg-gray-100 rounded-lg text-gray-400 focus:outline-none text-sm font-bold block"
                id="close-details-modal-btn"
              >
                Kapat X
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex flex-col gap-5 text-left font-sans text-xs text-gray-500 leading-relaxed">
              
              {/* Context Summary Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                  <span className="block text-[9px] text-gray-400 font-semibold uppercase tracking-wider mb-0.5">Destek Sınırı</span>
                  <span className="font-display font-black text-slate-800 block text-[13px]">{formatCur(selectedProgram.amount)}</span>
                </div>
                <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                  <span className="block text-[9px] text-gray-400 font-semibold uppercase tracking-wider mb-0.5">Yararlanma Oranı</span>
                  <span className="font-display font-black text-slate-800 block text-[13px]">%{selectedProgram.ratio}</span>
                </div>
                <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                  <span className="block text-[9px] text-gray-400 font-semibold uppercase tracking-wider mb-0.5">Teşvik Türü</span>
                  <span className="font-display font-bold text-slate-800 block text-[11px] truncate">{selectedProgram.type}</span>
                </div>
                <div className="bg-gray-50 p-2.5 rounded-xl border border-gray-100">
                  <span className="block text-[9px] text-gray-400 font-semibold uppercase tracking-wider mb-0.5">Son Başvuru</span>
                  <span className="font-display font-bold text-slate-800 block text-[11px] truncate">{selectedProgram.deadline}</span>
                </div>
              </div>

              {/* Profile Match Reasons (Why Matched) */}
              <div className="space-y-2 flex flex-col pt-2 border-t border-gray-100">
                <h4 className="font-display text-xs font-bold text-slate-800 flex items-center gap-1.5 text-blue-600">
                  <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse shrink-0" />
                  Profilinize Özel Eşleşme Analizi (Neden Eşleşti?)
                </h4>
                <div className="bg-emerald-50/40 p-3.5 rounded-xl border border-emerald-100/50 flex flex-col gap-1.5">
                  {getWhyMatchedReason(selectedProgram).map((reason, index) => (
                    <div key={index} className="flex items-center gap-2 text-slate-700 font-semibold text-[11px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                      <span>{reason}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Program Overview */}
              <div className="space-y-1.5 flex flex-col pt-2 border-t border-gray-100 font-sans text-xs text-gray-500 leading-relaxed">
                <h4 className="font-display text-xs font-bold text-slate-800">1. Program Detayları ve Kapsamı</h4>
                <p>{selectedProgram.details}</p>
              </div>

              {/* Eligibility text criteria */}
              <div className="space-y-1.5 flex flex-col pt-2 border-t border-gray-100">
                <h4 className="font-display text-xs font-bold text-slate-800">2. Kimler Başvurabilir (Uygunluk Kriterleri)</h4>
                <div className="bg-blue-50/40 p-3 rounded-lg border border-blue-100/50 font-sans text-[11px] font-medium leading-relaxed text-blue-900 flex items-start gap-2">
                  <span className="font-bold shrink-0">💡 UYARI:</span>
                  <p className="whitespace-pre-wrap">
                    {selectedProgram.eligibilityRules && selectedProgram.eligibilityRules.trim() !== ''
                      ? selectedProgram.eligibilityRules
                      : 'Bu destek için kriter bilgisi henüz eklenmedi.'}
                  </p>
                </div>
              </div>

              {/* Required document checklists */}
              <div className="space-y-2 flex flex-col pt-2 border-t border-gray-100">
                <h4 className="font-display text-xs font-bold text-slate-800">3. Başvuruda İstenen Resmi Evraklar</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedProgram.requiredDocuments.map((doc, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 border border-gray-100 rounded-lg">
                      <Check className="w-3.5 h-3.5 text-blue-600" />
                      <span className="text-[10px] font-semibold text-slate-800 leading-snug">{doc}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Modal Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-100">
              {/* Ask to AI */}
              <button
                onClick={() => {
                  onSelectSupportForAI(selectedProgram);
                  onOpenAssistant();
                  setSelectedProgram(null);
                }}
                className="flex-grow bg-blue-50 border border-blue-100 text-blue-600 hover:bg-blue-100 font-sans text-xs font-bold py-3 px-4 rounded-xl flex justify-center items-center gap-2 cursor-pointer transition-colors"
                id="modal-trigger-ai"
              >
                <Sparkles className="w-4 h-4 animate-pulse" />
                Bu Desteğin Şartlarını AI'ya Sor
              </button>

              {/* Simulate official application */}
              <button
                onClick={() => {
                  onToggleSave(selectedProgram.id, 'apply');
                  triggerToast(`Harika! ${selectedProgram.title} başvurunuz takibe alındı. 'Panelim (Takip)' sekmesinden onay sürecinizi izleyebilirsiniz.`);
                  setSelectedProgram(null);
                }}
                className="flex-grow premium-btn text-white font-sans text-xs font-bold py-3 px-4 rounded-xl flex justify-center items-center gap-2 cursor-pointer hover:opacity-95 shadow-md shadow-blue-500/10"
                id="modal-trigger-apply"
              >
                Resmi Başvuruyu Başlat
                <ExternalLink className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

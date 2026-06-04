import { useState, useRef, DragEvent, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, Send, Sparkles, MessageSquare, AlertTriangle, ShieldCheck, 
  Upload, Check, Smile, Meh, Frown, Users, ThumbsUp, HelpCircle, FileText
} from 'lucide-react';
import { trackEvent } from '../lib/analytics';

export default function ContactSection() {
  const [activeSubTab, setActiveSubTab] = useState<'contact' | 'feedback' | 'bug'>('contact');
  
  // Loading & feedback alert states
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 1. Contact Inquiry State
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('Genel Destek Sorusu');
  const [contactMessage, setContactMessage] = useState('');

  // 2. Feedback Form State
  const [feedbackRating, setFeedbackRating] = useState<number>(5); // 1-5 Scale
  const [feedbackCategory, setFeedbackCategory] = useState<'general' | 'wizard' | 'ai' | 'speed'>('general');
  const [feedbackComments, setFeedbackComments] = useState('');

  // 3. Bug Report State
  const [bugTitle, setBugTitle] = useState('');
  const [bugSection, setBugSection] = useState('Anasayfa');
  const [bugSeverity, setBugSeverity] = useState('medium'); // low, medium, high, critical
  const [bugReplication, setBugReplication] = useState('');
  const [bugFile, setBugFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag and Drop simulation functions
  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      setBugFile(file);
      trackEvent('bug_report', 'File dropped for bug report', { name: file.name, size: file.size });
    }
  };

  const handleFileSelect = (e: any) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setBugFile(file);
      trackEvent('bug_report', 'File manually selected for bug report', { name: file.name, size: file.size });
    }
  };

  // 1. Submit Contact Inquiry Form
  const handleSubmitContact = async (e: FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setErrorMessage('Lütfen tüm gerekli alanları doldurunuz.');
      return;
    }

    setIsLoading(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    // Simulate Server Request Timeout 
    setTimeout(() => {
      setIsLoading(false);
      setSuccessMessage('Mesajınız başarıyla iletildi! Destek ekibimiz en kısa sürede dönüş yapacaktır.');
      
      // Log event to Analytics Telemetry
      trackEvent('feedback', 'Contact message sent', {
        name: contactName,
        email: contactEmail,
        subject: contactSubject,
        length: contactMessage.length
      });

      // Clear Form state
      setContactName('');
      setContactEmail('');
      setContactMessage('');
    }, 1500);
  };

  // 2. Submit Feedback Rating Form
  const handleSubmitFeedback = async (e: FormEvent) => {
    e.preventDefault();
    if (!feedbackComments.trim()) {
      setErrorMessage('Lütfen geri bildirim yorumunuzu yazın.');
      return;
    }

    setIsLoading(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    setTimeout(() => {
      setIsLoading(false);
      setSuccessMessage('Harika! Değerli geri bildiriminiz için teşekkür ederiz. Sistemimizi geliştirmek için kullanacağız.');
      
      const newFeedback = {
        id: 'fb-' + Math.random().toString(36).substr(2, 9),
        rating: feedbackRating,
        category: feedbackCategory,
        comments: feedbackComments,
        timestamp: new Date().toISOString()
      };

      // Aggregates locally so the Admin/Stats dashboard gathers actual stats!
      const currentFeedbacks = JSON.parse(localStorage.getItem('destekbul_feedbacks_data') || '[]');
      localStorage.setItem('destekbul_feedbacks_data', JSON.stringify([newFeedback, ...currentFeedbacks]));

      // Log to Analytics
      trackEvent('feedback', `Feedback submitted - Rating: ${feedbackRating}/5`, {
        rating: feedbackRating,
        category: feedbackCategory,
        commentLength: feedbackComments.length
      });

      setFeedbackComments('');
      setFeedbackRating(5);
    }, 1200);
  };

  // 3. Submit Bug Report Form
  const handleSubmitBug = async (e: FormEvent) => {
    e.preventDefault();
    if (!bugTitle.trim() || !bugReplication.trim()) {
      setErrorMessage('Lütfen hata başlığını ve adımlarını giriniz.');
      return;
    }

    setIsLoading(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    setTimeout(() => {
      setIsLoading(false);
      setSuccessMessage('Hata raporunuz sisteme kaydedildi. Mühendislerimiz bunu en yakın güncellemede inceleyecektir.');
      
      // Log event
      trackEvent('bug_report', `Bug report filed: ${bugTitle} [${bugSeverity.toUpperCase()}]`, {
        section: bugSection,
        severity: bugSeverity,
        hasScreenshot: !!bugFile
      });

      setBugTitle('');
      setBugReplication('');
      setBugFile(null);
    }, 1500);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-8 py-4 space-y-8 select-none" id="contact-section-root">
      
      {/* Title Header */}
      <div className="text-left space-y-2">
        <span className="text-[10px] font-bold text-blue-600 bg-blue-50/80 px-3 py-1 rounded border border-blue-100 uppercase tracking-widest w-fit block">
          Kullanıcı Deneyimi, Launch Desteği & İrtibat
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
          İletişim, Geri Bildirim ve SSS Çözüm Merkezi
        </h1>
        <p className="font-sans text-xs text-slate-500 max-w-2xl leading-relaxed">
          Uyum analizlerimizle ilgili sorularınız varsa, bir yazılım hatası bulduysanız veya genel sürüm deneyiminizi değerlendirmek istiyorsanız aşağıdaki ilgili formu kullanabilirsiniz.
        </p>
      </div>

      {/* Main Form Grids & Tabs layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column: Form Category Selector Controls */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-sans border-b border-slate-100 pb-2">
              İrtibat & Destek Kanalları
            </h3>

            <div className="flex flex-col gap-2">
              <button
                onClick={() => { setActiveSubTab('contact'); setSuccessMessage(null); setErrorMessage(null); }}
                className={`w-full p-4 rounded-xl border text-left flex items-start gap-3 transition-colors ${
                  activeSubTab === 'contact'
                    ? 'bg-blue-50/80 border-blue-600 text-blue-800'
                    : 'bg-slate-50/50 border-slate-200/80 hover:bg-slate-100 text-slate-600'
                }`}
                id="contact-tab-btn"
              >
                <Mail className="w-5 h-5 mt-0.5 shrink-0" />
                <div>
                  <p className="font-sans text-xs font-bold">Hızlı İletişim Formu</p>
                  <p className="font-sans text-[10px] text-slate-400 mt-0.5 font-normal">Genel sorular, teşvik talepleri ve ortaklıklar</p>
                </div>
              </button>

              <button
                onClick={() => { setActiveSubTab('feedback'); setSuccessMessage(null); setErrorMessage(null); }}
                className={`w-full p-4 rounded-xl border text-left flex items-start gap-3 transition-colors ${
                  activeSubTab === 'feedback'
                    ? 'bg-emerald-50/80 border-emerald-600 text-emerald-800'
                    : 'bg-slate-50/50 border-slate-200/80 hover:bg-slate-100 text-slate-600'
                }`}
                id="feedback-tab-btn"
              >
                <MessageSquare className="w-5 h-5 mt-0.5 shrink-0" />
                <div>
                  <p className="font-sans text-xs font-bold">Deneyim Geri Bildirimi</p>
                  <p className="font-sans text-[10px] text-slate-400 mt-0.5 font-normal">Sistem değerlendirmesi, takdir veya eleştirileriniz</p>
                </div>
              </button>

              <button
                onClick={() => { setActiveSubTab('bug'); setSuccessMessage(null); setErrorMessage(null); }}
                className={`w-full p-4 rounded-xl border text-left flex items-start gap-3 transition-colors ${
                  activeSubTab === 'bug'
                    ? 'bg-rose-50/80 border-rose-600 text-rose-800'
                    : 'bg-slate-50/50 border-slate-200/80 hover:bg-slate-100 text-slate-600'
                }`}
                id="bug-tab-btn"
              >
                <AlertTriangle className="w-5 h-5 mt-0.5 shrink-0" />
                <div>
                  <p className="font-sans text-xs font-bold">Yazılım Hata Raporlama</p>
                  <p className="font-sans text-[10px] text-slate-400 mt-0.5 font-normal">Teknik hatalar veya yanlış eşleşme bildirimleri</p>
                </div>
              </button>
            </div>

            {/* Quick response stats */}
            <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 space-y-2 text-left text-slate-500 text-[10px] font-medium leading-relaxed">
              <div className="flex justify-between">
                <span>ORTALAMA YANIT SÜRESİ:</span>
                <span className="font-bold text-slate-800">2 Saat (İş Günleri)</span>
              </div>
              <div className="flex justify-between">
                <span>E-POSTA DESTEK:</span>
                <span className="font-bold text-slate-800">bilgi@destekbul.com</span>
              </div>
              <div className="flex justify-between">
                <span>AKTİF SÜRÜM:</span>
                <span className="font-bold text-emerald-600 font-mono">v1.4.2-STABLE</span>
              </div>
            </div>
          </div>

          {/* Quick FAQ summary box */}
          <div className="bg-amber-50/80 border border-amber-200/60 rounded-2xl p-4.5 text-left text-amber-900 shadow-xs space-y-2">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">⚠️ Resmi Kurum Çekincesi</span>
            <p className="font-sans text-[11px] font-medium text-amber-700 leading-relaxed">
              Platformumuz hiçbir bakanlığın resmi tescili veya uzantısı değildir. Hibe ve kredi alımlarında nihai karar ilgili müdürlüklerin yetkisindedir. Başvuru öncesi bakanlık mevzuatını asıl kılınız.
            </p>
          </div>
        </div>

        {/* Right Column: Displaying Active Interactive Form Area with transitions */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm text-left">
          
          {/* Universal Success / Error messages indicator */}
          <AnimatePresence mode="wait">
            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center gap-2.5"
                id="contact-success-alert"
              >
                <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">✓</div>
                <span>{successMessage}</span>
              </motion.div>
            )}
            
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-xs font-medium flex items-center gap-2.5"
                id="contact-error-alert"
              >
                <div className="w-5 h-5 rounded-full bg-red-150 flex items-center justify-center text-red-700 font-bold font-mono">!</div>
                <span>{errorMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* FORM TYPE 1: CONTACT FORM */}
          {activeSubTab === 'contact' && (
            <form onSubmit={handleSubmitContact} className="space-y-5 animate-in fade-in duration-300" id="contact-inquiry-form">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-slate-800">Genel Destek ve İrtibat Formu</h3>
                <p className="font-sans text-xs text-slate-400">Devlet teşvikleri, sistem ve hibe güncellemeleri hakkında bizimle temas kurun.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-600">Adınız Soyadınız *</label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Örn: Ahmet Yılmaz"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-xs font-sans focus:outline-none focus:border-blue-600 transition-colors"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-600">E-Posta Adresiniz *</label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="Örn: ahmet@firmam.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-xs font-sans focus:outline-none focus:border-blue-600 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Başvuru Konusu</label>
                <select
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-3.5 text-xs font-sans focus:outline-none focus:border-blue-600 transition-colors"
                >
                  <option value="Genel Destek Sorusu">Genel Destek Sorusu</option>
                  <option value="Hibe Şartları Eşleşme Problemi">Hibe Şartları Eşleşme Problemi</option>
                  <option value="Şirket Kurulum Ortaklığı">Şirket Kurulum Ortaklığı</option>
                  <option value="Bakanlık API Entegrasyon Talebi">Bakanlık API Entegrasyon Talebi</option>
                  <option value="Başvuru Takvimi Hatırlatıcı İzni">Başvuru Takvimi Hatırlatıcı İzni</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Mesaj İçeriği *</label>
                <textarea
                  required
                  rows={5}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Detaylı sorunuzu veya açıklamanızı buraya ekleyin..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-xs font-sans resize-none focus:outline-none focus:border-blue-600 transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors shadow-sm"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-white animate-spin" />
                    Gönderiliyor...
                  </>
                ) : (
                  <>
                    Formatı Kaydet ve İlet <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* FORM TYPE 2: RATINGS FEEDBACK */}
          {activeSubTab === 'feedback' && (
            <form onSubmit={handleSubmitFeedback} className="space-y-6 animate-in fade-in duration-300" id="feedback-form">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-slate-800">Sürüm Geri Bildirim Formu</h3>
                <p className="font-sans text-xs text-slate-400">DestekBul deneyiminizi 1-5 puan arasında değerlendirin ve ekibin gelişim sürecine katkı sunun.</p>
              </div>

              {/* Interactive Smiley rating selector */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-650 text-slate-600">Platform Deneyiminiz Nasıl?</label>
                <div className="grid grid-cols-5 gap-3 max-w-sm">
                  {[1, 2, 3, 4, 5].map((num) => {
                    const isActive = feedbackRating === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setFeedbackRating(num)}
                        className={`py-3.5 px-2 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                          isActive 
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-800 font-extrabold shadow-sm ring-1 ring-emerald-400' 
                            : 'border-slate-200 hover:bg-slate-50 text-slate-400 hover:text-slate-650'
                        }`}
                      >
                        <span className="text-sm font-bold">{num}</span>
                        {num === 1 && <Frown className="w-5 h-5 shrink-0" />}
                        {num === 2 && <Meh className="w-5 h-5 shrink-0" />}
                        {num === 3 && <Smile className="w-5 h-5 shrink-0" />}
                        {num === 4 && <Smile className="w-5 h-5 shrink-0 text-emerald-600" />}
                        {num === 5 && <ThumbsUp className="w-5 h-5 shrink-0 text-emerald-605" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-600">Değerlendirilen Bölüm</label>
                  <select
                    value={feedbackCategory}
                    onChange={(e: any) => setFeedbackCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-3 text-xs font-sans focus:outline-none focus:border-blue-600 transition-colors"
                  >
                    <option value="general">Genel Tasarım ve Hız</option>
                    <option value="wizard">Hibe Eşleştirme Sihirbazı</option>
                    <option value="ai">Yapay Zeka Destek Asistanı</option>
                    <option value="speed">Evrak Yükleme ve Takip Dosyaları</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Yorum ve Görüşleriniz *</label>
                <textarea
                  required
                  rows={4}
                  value={feedbackComments}
                  onChange={(e) => setFeedbackComments(e.target.value)}
                  placeholder="Yapay zeka chatbot yanıtları, tasarım veya eşleşen bakanlık bütçeleri hakkında görüşlerinizi paylaşın..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-xs font-sans resize-none focus:outline-none focus:border-blue-600 transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-sans text-xs font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors shadow-sm animate-pulse"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-white animate-spin" />
                    İşleniyor...
                  </>
                ) : (
                  <>
                    Değerlendir ve Gönder <ThumbsUp className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* FORM TYPE 3: BUG REPORT FORM */}
          {activeSubTab === 'bug' && (
            <form onSubmit={handleSubmitBug} className="space-y-5 animate-in fade-in duration-300" id="bug-report-form">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-slate-800">Sistem Hata Raporlama (Bug Tracker)</h3>
                <p className="font-sans text-xs text-slate-400">Platformda saptadığınız görsel bozuklukları, kesintileri veya veri uyum hatalarını rapor edin.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-600">Hata Başlığı *</label>
                  <input
                    type="text"
                    required
                    value={bugTitle}
                    onChange={(e) => setBugTitle(e.target.value)}
                    placeholder="Örn: Butona basınca yükleme yarım kalıyor"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-xs font-sans focus:outline-none focus:border-blue-600 transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-600">Hatanın Görüldüğü Ekran</label>
                  <select
                    value={bugSection}
                    onChange={(e) => setBugSection(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-3 text-xs font-sans focus:outline-none focus:border-blue-600 transition-colors"
                  >
                    <option value="Anasayfa">Anasayfa / Hero Grubu</option>
                    <option value="Destek Sihirbazı">Destek Bulma Sihirbazı</option>
                    <option value="Uyum Kartları">Hibe Kartları ve Liste Sonuçları</option>
                    <option value="Kullanıcı Paneli">Sistem Takip Paneli (Dashboard)</option>
                    <option value="Chatbot">AI Asistan Chat Çekmecesi</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Hata Kritiklik Derecesi (Severity)</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { val: 'low', label: 'Düşük (Tasarım)', color: 'border-slate-200 text-slate-700 bg-slate-50 hover:bg-slate-100' },
                    { val: 'medium', label: 'Orta', color: 'border-yellow-200 text-yellow-800 bg-yellow-50 hover:bg-yellow-100' },
                    { val: 'high', label: 'Yüksek', color: 'border-orange-200 text-orange-850 bg-orange-50 hover:bg-orange-100' },
                    { val: 'critical', label: 'Kritik (Çökme)', color: 'border-red-200 text-red-800 bg-red-50 hover:bg-red-100' }
                  ].map((sev) => {
                    const isSelected = bugSeverity === sev.val;
                    return (
                      <button
                        key={sev.val}
                        type="button"
                        onClick={() => setBugSeverity(sev.val)}
                        className={`py-2 px-1 text-[10px] font-bold uppercase rounded-lg border text-center cursor-pointer transition-all ${
                          isSelected 
                            ? 'ring-2 ring-offset-1 ring-rose-500 scale-98 font-extrabold font-sans' 
                            : sev.color
                        }`}
                      >
                        {sev.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Hatayı Tetikleme Adımları *</label>
                <textarea
                  required
                  rows={3}
                  value={bugReplication}
                  onChange={(e) => setBugReplication(e.target.value)}
                  placeholder="1. Sihirbazı başlattım&#10;2. Yaşı 17 seçtim&#15;3. 'Tamamla' butonuna tıklayınca döngüde kaldı..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-xs font-sans resize-none focus:outline-none focus:border-blue-600 transition-colors"
                />
              </div>

              {/* Robust Drag and Drop simulated screenshot selector (Requirement 10 / UX Pattern) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-600">Hata Ekran Görüntüsü / Günlük Dosyası (İsteğe Bağlı)</label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-6.5 text-center flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors ${
                    isDragOver 
                      ? 'border-blue-500 bg-blue-50/50' 
                      : bugFile 
                        ? 'border-emerald-400 bg-emerald-50/20' 
                        : 'border-slate-200 hover:border-slate-350 bg-slate-50/40 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept="image/*,text/plain,.log"
                    className="hidden"
                  />
                  {bugFile ? (
                    <>
                      <Check className="w-8 h-8 text-emerald-500 shrink-0" />
                      <p className="font-sans text-xs font-bold text-slate-800">Dosya Eklendi!</p>
                      <p className="font-mono text-[10px] text-slate-400 font-semibold">{bugFile.name} ({(bugFile.size / 1024).toFixed(1)} KB)</p>
                    </>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-slate-350 shrink-0" />
                      <p className="font-sans text-xs font-semibold text-slate-600">Ekran görüntüsünü sürükleyin veya göz atın</p>
                      <p className="font-sans text-[10px] text-slate-400">PNG, JPG veya LOG dosyaları kabul edilir (Max: 4MB)</p>
                    </>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full sm:w-auto bg-rose-600 hover:bg-rose-700 text-white font-sans text-xs font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors shadow-sm"
              >
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-white animate-spin" />
                    Gönderiliyor...
                  </>
                ) : (
                  <>
                    Hata Dosyasını İlet <AlertTriangle className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>
          )}

        </div>

      </div>

    </div>
  );
}

import { useState, useEffect, FormEvent } from 'react';
import { 
  Heart, Star, Landmark, ChevronRight, ClipboardCheck, 
  HelpCircle, Sparkles, TrendingUp, Inbox, CheckCircle2, 
  Clock, AlertCircle, XCircle, Bell, Bot, User, Send, 
  Save, MapPin, Briefcase, GraduationCap, ShieldCheck, 
  Trash2, Sliders, RefreshCw, Mail, Settings
} from 'lucide-react';
import { SupportProgram, SavedProgram, User as UserType } from '../types';
import { supabase } from '../lib/supabase';

interface DashboardProps {
  currentUser: UserType | null;
  supports: SupportProgram[];
  savedPrograms: SavedProgram[];
  onToggleSave: (progId: string, actionType: 'favorite' | 'apply') => void;
  onUpdateStatus: (progId: string, status: SavedProgram['status']) => void;
  setActiveTab: (tab: string) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  date: string;
  isRead: boolean;
  type: 'info' | 'success' | 'warning' | 'alert';
}

export default function Dashboard({
  currentUser,
  supports,
  savedPrograms,
  onToggleSave,
  onUpdateStatus,
  setActiveTab,
  onOpenAuth
}: DashboardProps) {

  const [activeSubTab, setActiveSubTab] = useState<'tracking' | 'starred' | 'ai-chat' | 'notifications' | 'profile'>('tracking');
  
  // Local Notifications state
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  
  // Notification center settings/preferences
  const [prefDeadline, setPrefDeadline] = useState(true);
  const [prefNewSupport, setPrefNewSupport] = useState(true);
  const [prefSavedUpdates, setPrefSavedUpdates] = useState(true);
  const [prefEmailNotifs, setPrefEmailNotifs] = useState(true);
  const [notifFilterCategory, setNotifFilterCategory] = useState<'all' | 'reminders' | 'alerts' | 'updates'>('all');
  const [notifToast, setNotifToast] = useState<{ message: string; type: 'success' | 'info' | 'warning'; visible: boolean } | null>(null);
  const [isSimulatingEmail, setIsSimulatingEmail] = useState(false);

  // Dashboard profile form edit state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [age, setAge] = useState(28);
  const [city, setCity] = useState('Ankara');
  const [education, setEducation] = useState('Lisans');
  const [isStudent, setIsStudent] = useState(false);
  const [isFarmer, setIsFarmer] = useState(false);
  const [isEntrepreneur, setIsEntrepreneur] = useState(false);
  const [isFemaleEntrepreneur, setIsFemaleEntrepreneur] = useState(false);
  const [hasDisabilityReport, setHasDisabilityReport] = useState(false);
  const [income, setIncome] = useState(0);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // local AI chat box state
  const [aiInput, setAiInput] = useState('');
  const [chatMessages, setChatMessages] = useState<{sender: 'user' | 'ai', text: string, date: string}[]>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Load contextual dashboard details (e.g. initial notifications or prefill forms)
  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName || '');
      setEmail(currentUser.email || '');
      
      // Pull and update user wizard answers to prepopulate form if they completed the wizard already!
      const lastAnswers = localStorage.getItem('destekbul_wizard_answers');
      if (lastAnswers) {
        try {
          const parsed = JSON.parse(lastAnswers);
          setAge(parsed.age || 28);
          setCity(parsed.city || 'Ankara');
          setEducation(parsed.education || 'Lisans');
          setIsStudent(parsed.isStudent || false);
          setIsFarmer(parsed.isFarmer || false);
          setIsEntrepreneur(parsed.isEntrepreneur || false);
          setIsFemaleEntrepreneur(parsed.isFemaleEntrepreneur || false);
          setHasDisabilityReport(parsed.hasDisabilityReport || false);
          setIncome(parsed.income || 0);
        } catch (e) {
          console.error(e);
        }
      }

      // Initial Notifications seed loaded safely
      const savedNotifs = localStorage.getItem(`destekbul_notifications_${currentUser.id}`);
      if (savedNotifs) {
        setNotifications(JSON.parse(savedNotifs));
      } else {
        const initialSeedNotifs: NotificationItem[] = [
          {
            id: 'n-1',
            title: 'Yeni Destek Eşleşmesi!',
            message: 'Profil kriterlerinize tam uyum sağlayan "KOSGEB İleri Girişimci Destek Programı" için uygunluk analiziniz tamamlandı (%95).',
            date: 'Az önce',
            isRead: false,
            type: 'success'
          },
          {
            id: 'n-2',
            title: 'Başvuru İncelemede',
            message: 'Gönderdiğiniz TÜBİTAK BİGG ön projeleniz kurul tarafından ön incelemeye alınmıştır. Güncel gelişmeleri buradan izleyebilirsiniz.',
            date: 'Dün, 14:15',
            isRead: false,
            type: 'info'
          },
          {
            id: 'n-3',
            title: 'Sistem Güncellemesi',
            message: 'T.C. Tarım ve Orman Bakanlığı Genç Çiftçi teşvik limitleri güncellendi. Yeni limitlerle bir tıkla başvuru yapabilirsiniz.',
            date: '3 gün önce',
            isRead: true,
            type: 'warning'
          }
        ];
        setNotifications(initialSeedNotifs);
        localStorage.setItem(`destekbul_notifications_${currentUser.id}`, JSON.stringify(initialSeedNotifs));
      }

      // Load user preferences or default safely
      setPrefDeadline(localStorage.getItem(`destekbul_pref_deadline_${currentUser.id}`) !== 'false');
      setPrefNewSupport(localStorage.getItem(`destekbul_pref_new_support_${currentUser.id}`) !== 'false');
      setPrefSavedUpdates(localStorage.getItem(`destekbul_pref_saved_updates_${currentUser.id}`) !== 'false');
      setPrefEmailNotifs(localStorage.getItem(`destekbul_pref_email_notifs_${currentUser.id}`) !== 'false');

      // Pre-seed local dashboard chat with welcoming prompt
      if (chatMessages.length === 0) {
        setChatMessages([
          {
            sender: 'ai',
            text: `Merhaba ${currentUser.fullName}! DestekBul Panelinizdeki Yapay Zeka Teşvik Danışmanınıza hoş geldiniz.\n\nBugün hangi hibe programının başvuru detaylarını, e-Devlet yükleme süreçlerini veya vergi muafiyeti koşullarını incelemek istersiniz? Bana her şeyi sorabilirsiniz.`,
            date: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    }
  }, [currentUser]);

  // Handle saving profile changes
  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    setSaveSuccess(false);

    // Save profile metadata
    const updatedUser: UserType = {
      ...currentUser,
      fullName: fullName
    };
    localStorage.setItem('destekbul_user', JSON.stringify(updatedUser));
    
    // Save wizard answers linked to this profile to dynamically calibrate results pages as they search!
    const updatedAnswers = {
      age,
      city,
      education,
      isStudent,
      isFarmer,
      isEntrepreneur,
      isFemaleEntrepreneur,
      hasDisabilityReport,
      income
    };
    localStorage.setItem('destekbul_wizard_answers', JSON.stringify(updatedAnswers));
    localStorage.setItem('destekbul_saved_answers', JSON.stringify(updatedAnswers)); // backup sync
    
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      // Trigger temporary page reloading context by updating state manually inside parent, if needed.
      // But displaying immediate success toast is extremely reliable here on client.
    }, 3000);
  };

  // Mark specific notification as read
  const handleMarkNotifRead = (id: string) => {
    if (!currentUser) return;
    const updated = notifications.map(n => n.id === id ? { ...n, isRead: true } : n);
    setNotifications(updated);
    localStorage.setItem(`destekbul_notifications_${currentUser.id}`, JSON.stringify(updated));
  };

  // Clear all notifications
  const handleClearAllNotifs = () => {
    if (!currentUser) return;
    setNotifications([]);
    localStorage.setItem(`destekbul_notifications_${currentUser.id}`, JSON.stringify([]));
  };

  // Save Notifications Preferences
  const handleSaveNotifPreferences = () => {
    if (!currentUser) return;
    localStorage.setItem(`destekbul_pref_deadline_${currentUser.id}`, String(prefDeadline));
    localStorage.setItem(`destekbul_pref_new_support_${currentUser.id}`, String(prefNewSupport));
    localStorage.setItem(`destekbul_pref_saved_updates_${currentUser.id}`, String(prefSavedUpdates));
    localStorage.setItem(`destekbul_pref_email_notifs_${currentUser.id}`, String(prefEmailNotifs));

    setNotifToast({
      message: 'Bildirim tercihleri başarıyla güncellendi.',
      type: 'success',
      visible: true
    });
    setTimeout(() => setNotifToast(null), 3000);
  };

  // Simulate dynamic alerts (Deadline Reminders, New Supports, Saved support updates)
  const handleSimulateNotification = async (categoryType: 'deadline' | 'alert' | 'update') => {
    if (!currentUser) return;

    let title = '';
    let message = '';
    let notificationType: 'info' | 'success' | 'warning' | 'alert' = 'info';

    if (categoryType === 'deadline') {
      title = 'Yaklaşan Başvuru Tarihi Hatırlatması! 🕒';
      message = 'Sistemdeki "TÜBİTAK BİGG Girişimcilik Desteği" için son başvuru tarihine sadece 5 gün kaldı. Gerekli evraklarınızı hazırlayıp sisteme yüklemeyi unutmayın.';
      notificationType = 'warning';
    } else if (categoryType === 'alert') {
      title = 'Yeni Uygunluk Eşleşmesi! 🚀';
      message = 'Az önce yayınlanan "KOSGEB KOBİ Gelişim Destek Programı (KOBİGEL)" kriterlerinizle %92 oranında eşleşiyor. Detaylı analiz için tıklayın.';
      notificationType = 'success';
    } else {
      title = 'Başvuru Durum Güncellemesı! 📝';
      message = 'Yapmış olduğunuz "Tarım ve Orman Bakanlığı Genç Çiftçi Hibe Desteği" başvurusu "Sistem Ön İncelemesinden" başarıyla geçerek "Kurul Onayına" sevk edilmiştir.';
      notificationType = 'info';
    }

    const newNotif: NotificationItem = {
      id: 'n-sim-' + Math.random().toString(36).substr(2, 9),
      title,
      message,
      date: 'Az önce',
      isRead: false,
      type: notificationType
    };

    // Store inside Database/localStorage emulator
    await supabase.from('notifications').insert({
      id: newNotif.id,
      user_id: currentUser.id,
      title: newNotif.title,
      message: newNotif.message,
      is_read: false,
      type: newNotif.type
    });

    // Update state directly for real-time reactivity
    const updatedNotifs = [newNotif, ...notifications];
    setNotifications(updatedNotifs);

    // If global email notifications are active, trigger simulated e-mail dispatch alert
    let toastMsg = 'Yeni bildirim başarıyla simüle edildi ve gelen kutunuza eklendi!';
    if (prefEmailNotifs) {
      toastMsg += ` 📧 Ayrıca ${currentUser.email || 'kayıtlı'} adresine anlık e-posta uyarısı gönderildi!`;
    }

    setNotifToast({
      message: toastMsg,
      type: 'success',
      visible: true
    });
    setTimeout(() => setNotifToast(null), 4000);
  };

  // Email Digest dispatch simulation
  const handleSendEmailDigest = () => {
    if (!currentUser) return;
    setIsSimulatingEmail(true);
    setTimeout(() => {
      setIsSimulatingEmail(false);
      setNotifToast({
        message: `📧 ${currentUser.email} adresine tüm okunmamış hatırlatıcılarınızı içeren özet e-postası başarıyla ulaştırıldı!`,
        type: 'success',
        visible: true
      });
      setTimeout(() => setNotifToast(null), 5000);
    }, 1200);
  };

  // Submit local chat message to Gemini endpoint inside dashboard tab
  const handleSendDashboardChat = async (e: FormEvent) => {
    e.preventDefault();
    if (!aiInput.trim() || isAiLoading) return;

    const userText = aiInput;
    setAiInput('');
    setChatMessages(prev => [...prev, {
      sender: 'user',
      text: userText,
      date: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
    }]);

    setIsAiLoading(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: userText,
          history: chatMessages.map(m => ({ sender: m.sender, text: m.text }))
        })
      });

      if (!response.ok) throw new Error('API Hatası');
      const data = await response.json();

      setChatMessages(prev => [...prev, {
        sender: 'ai',
        text: data.reply || 'Bir sorun oluştu.',
        date: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      }]);

    } catch (err) {
      console.error(err);
      // fallback mock answers for local testing gracefully
      setTimeout(() => {
        setChatMessages(prev => [...prev, {
          sender: 'ai',
          text: `Çevrimdışı Modda simüle edilen yanıt:\n\nSorduğunuz "${userText}" konusu hakkındaki Türkiye Cumhuriyeti devlet teşvikleri e-Devlet kapısı ve ilgili bakanlık bütçeleriyle taranmaktadır.\n\nYapay zekayı aktifleştirmek için Settings -> Secrets alanından **GEMINI_API_KEY** girdiğinizden emin olun.`,
          date: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
        }]);
      }, 800);
    } finally {
      setIsAiLoading(false);
    }
  };

  // If user is not logged in, prompt Auth trigger immediately!
  if (!currentUser) {
    return (
      <div className="w-full max-w-xl mx-auto py-12 px-4 text-center">
        <div className="bg-white/80 backdrop-blur-md p-8 rounded-3xl border border-slate-200/60 shadow-xl flex flex-col items-center">
          <Landmark className="w-12 h-12 text-blue-600 mb-4 animate-pulse" />
          <h2 className="font-display text-xl font-extrabold text-slate-800">
            Kişisel Başvuru Takip Paneli
          </h2>
          <p className="font-sans text-xs text-slate-400 mt-2 mb-6 max-w-sm leading-relaxed">
            Kaydettiğiniz hibe programlarını görmek, başvuru süreçlerinizi takip etmek, bildirimlerinizi almak ve profil ayarlarınızı yapılandırmak için lütfen giriş yapın veya yeni kayıt oluşturun.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => onOpenAuth('login')}
              className="px-5 py-2.5 rounded-xl border border-blue-600 font-sans text-xs font-bold text-blue-600 hover:bg-blue-50/50 cursor-pointer"
              id="dashboard-gate-login"
            >
              Giriş Yap
            </button>
            <button
              onClick={() => onOpenAuth('register')}
              className="premium-btn text-white font-sans text-xs font-bold px-5 py-2.5 rounded-xl shadow-md cursor-pointer"
              id="dashboard-gate-register"
            >
              Hesap Oluştur
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Filter saved records
  const starredList = savedPrograms.filter(sp => sp.isFavorite);
  const trackingList = savedPrograms.filter(sp => sp.status !== 'Kaydedildi');
  const unreadNotifsCount = notifications.filter(n => !n.isRead).length;

  const getStatusBadge = (status: SavedProgram['status']) => {
    switch (status) {
      case 'Onaylandı':
        return { bg: 'bg-emerald-50 text-emerald-800 border-emerald-100', icon: CheckCircle2, label: 'Onaylandı - İmzaya Çağrıldı' };
      case 'Reddedildi':
        return { bg: 'bg-rose-50 text-rose-800 border-rose-100', icon: XCircle, label: 'Reddedildi' };
      case 'İncelemede':
        return { bg: 'bg-amber-50 text-amber-800 border-amber-100', icon: Clock, label: 'İnceleme Sürecinde' };
      default:
        return { bg: 'bg-blue-50 text-blue-800 border-blue-100', icon: Clock, label: 'Başvuru Gönderildi' };
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-4 px-4 sm:px-6 flex flex-col gap-6" id="dashboard-canvas">
      
      {/* Overview stats layout card */}
      <header className="bg-slate-900 rounded-2xl p-6 text-white flex flex-col md:flex-row justify-between gap-6 shadow-lg shadow-slate-900/10">
        <div>
          <span className="text-[10px] uppercase font-bold tracking-widest bg-blue-600 text-white px-3 py-1 rounded-full font-sans">
            Kullanıcı Kontrol Merkezi
          </span>
          <h2 className="font-display text-xl font-bold mt-3">
            Hoş geldiniz, {currentUser.fullName}
          </h2>
          <p className="font-sans text-xs text-slate-400 mt-1 pb-1">
            Girdiğiniz eşleşme kriterlerini dilediğiniz an düzenleyin, devlet hibe durumlarınızı takip edin ve asistan desteği alın.
          </p>
        </div>

        {/* Dynamic score block */}
        <div className="grid grid-cols-4 gap-2.5 text-center self-center md:self-auto w-full md:w-auto">
          <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 min-w-[75px] sm:min-w-[90px]">
            <span className="font-display text-lg font-bold text-blue-400 block">
              {trackingList.length}
            </span>
            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block mt-0.5">Takip</span>
          </div>
          <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 min-w-[75px] sm:min-w-[90px]">
            <span className="font-display text-lg font-bold text-rose-400 block">
              {starredList.length}
            </span>
            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block mt-0.5">Favori</span>
          </div>
          <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 min-w-[75px] sm:min-w-[90px]">
            <span className="font-display text-lg font-bold text-yellow-400 block">
              {unreadNotifsCount}
            </span>
            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block mt-0.5">Bildirim</span>
          </div>
          <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 min-w-[75px] sm:min-w-[90px]">
            <span className="font-display text-lg font-bold text-emerald-400 block">
              {savedPrograms.filter(sp => sp.status === 'Onaylandı').length}
            </span>
            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block mt-0.5">Onaylı</span>
          </div>
        </div>
      </header>

      {/* Selector subtabs bar (Scrollable on mobile) */}
      <div className="flex border-b border-gray-200 overflow-x-auto no-scrollbar gap-2 pb-px bg-white p-2 rounded-xl shadow-xs">
        <button
          onClick={() => setActiveSubTab('tracking')}
          className={`font-sans text-xs uppercase tracking-wider py-2.5 px-4 rounded-lg focus:outline-none transition-all flex items-center gap-2 flex-shrink-0 cursor-pointer ${
            activeSubTab === 'tracking' 
              ? 'bg-blue-600 text-white font-bold shadow-sm' 
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
          }`}
          id="tab-tracking-btn"
        >
          <ClipboardCheck className="w-4 h-4" />
          Başvuru Takibi ({trackingList.length})
        </button>

        <button
          onClick={() => setActiveSubTab('starred')}
          className={`font-sans text-xs uppercase tracking-wider py-2.5 px-4 rounded-lg focus:outline-none transition-all flex items-center gap-2 flex-shrink-0 cursor-pointer ${
            activeSubTab === 'starred' 
              ? 'bg-blue-600 text-white font-bold shadow-sm' 
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
          }`}
          id="tab-starred-btn"
        >
          <Heart className="w-4 h-4" />
          Kaydedilenler ({starredList.length})
        </button>

        <button
          onClick={() => setActiveSubTab('ai-chat')}
          className={`font-sans text-xs uppercase tracking-wider py-2.5 px-4 rounded-lg focus:outline-none transition-all flex items-center gap-2 flex-shrink-0 cursor-pointer ${
            activeSubTab === 'ai-chat' 
              ? 'bg-blue-600 text-white font-bold shadow-sm' 
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
          }`}
          id="tab-ai-chat-btn"
        >
          <Bot className="w-4 h-4" />
          Yapay Zeka Rehberi
        </button>

        <button
          onClick={() => setActiveSubTab('notifications')}
          className={`font-sans text-xs uppercase tracking-wider py-2.5 px-4 rounded-lg focus:outline-none transition-all flex items-center gap-2 flex-shrink-0 relative cursor-pointer ${
            activeSubTab === 'notifications' 
              ? 'bg-blue-600 text-white font-bold shadow-sm' 
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
          }`}
          id="tab-notifications-btn"
        >
          <Bell className="w-4 h-4" />
          Bildirimler ({unreadNotifsCount})
          {unreadNotifsCount > 0 && (
            <span className="absolute top-1 right-2 w-2 h-2 bg-red-500 rounded-full animate-ping" />
          )}
        </button>

        <button
          onClick={() => setActiveSubTab('profile')}
          className={`font-sans text-xs uppercase tracking-wider py-2.5 px-4 rounded-lg focus:outline-none transition-all flex items-center gap-2 flex-shrink-0 cursor-pointer ${
            activeSubTab === 'profile' 
              ? 'bg-blue-600 text-white font-bold shadow-sm' 
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
          }`}
          id="tab-profile-btn"
        >
          <User className="w-4 h-4" />
          Profil Bilgilerim
        </button>
      </div>

      {/* CONDITIONAL SUBTABS RENDERS */}

      {/* SUBTAB 1: Tracking List */}
      {activeSubTab === 'tracking' && (
        <section className="space-y-4" id="tracking-list-wrapper">
          {trackingList.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-200 shadow-xs">
              <ClipboardCheck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="font-display text-sm font-bold text-slate-700">Aktif Başvuru Takibiniz Bulunmuyor</h3>
              <p className="font-sans text-xs text-gray-400 max-w-xs mx-auto mt-1 mb-5">
                Destek bulma sihirbazını başlatıp size en uygun programı seçtikten sonra "Resmî Başvuru" butonunu kullanarak takip başlatabilirsiniz.
              </p>
              <button
                onClick={() => setActiveTab('wizard')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-bold rounded-xl cursor-pointer"
                id="empty-tracking-wizard-btn"
              >
                Sihirbazı Başlat
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {trackingList.map((st) => {
                const prog = supports.find(p => p.id === st.programId);
                if (!prog) return null;
                
                const badge = getStatusBadge(st.status);
                const BadgeIcon = badge.icon;

                return (
                  <div 
                    key={st.id} 
                    className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between gap-6 items-start md:items-center relative"
                    id={`tracking-row-${st.id}`}
                  >
                    <div className="flex-grow space-y-2 max-w-xl text-left">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 border border-slate-200 rounded text-[9px] uppercase font-bold tracking-wider">
                          {prog.category}
                        </span>
                        <span className={`px-2.5 py-0.5 text-[9px] font-bold rounded-full border flex items-center gap-1 ${badge.bg}`}>
                          <BadgeIcon className="w-3.5 h-3.5" />
                          {badge.label}
                        </span>
                      </div>

                      <h3 className="font-sans text-sm sm:text-base font-bold text-slate-800 leading-snug">
                        {prog.title}
                      </h3>

                      <div className="flex flex-wrap gap-4 text-[10px] text-slate-400 font-semibold pt-2 border-t border-slate-100">
                        <span>Kurum: <strong>{prog.institution}</strong></span>
                        <span>Sektör: <strong>{prog.sector}</strong></span>
                        <span>Maksimum Fon: <strong>{new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(prog.amount)}</strong></span>
                      </div>
                    </div>

                    {/* Status Simulator Interactive Toggles */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/80 flex flex-col gap-2 flex-shrink-0 w-full md:w-56 shadow-xs">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block text-center mb-1">
                        Dosya Sürecini Simüle Et
                      </span>
                      <div className="grid grid-cols-2 gap-1 px-0.5 text-[9px] font-bold">
                        <button
                          onClick={() => onUpdateStatus(prog.id, 'İncelemede')}
                          className={`p-1.5 rounded transition-all text-center cursor-pointer ${
                            st.status === 'İncelemede' ? 'bg-amber-500 text-white shadow-xs' : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          İncelemede
                        </button>
                        <button
                          onClick={() => onUpdateStatus(prog.id, 'Onaylandı')}
                          className={`p-1.5 rounded transition-all text-center cursor-pointer ${
                            st.status === 'Onaylandı' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          Onaylandı
                        </button>
                        <button
                          onClick={() => onUpdateStatus(prog.id, 'Reddedildi')}
                          className={`p-1.5 rounded transition-all text-center cursor-pointer ${
                            st.status === 'Reddedildi' ? 'bg-rose-600 text-white shadow-xs' : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          Reddedildi
                        </button>
                        <button
                          onClick={() => onToggleSave(prog.id, 'apply')}
                          className="p-1.5 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 text-center cursor-pointer border border-slate-300 flex items-center justify-center gap-1"
                        >
                          <Trash2 className="w-3 h-3 text-red-500" />
                          Kaldır
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* SUBTAB 2: Starred & Saved */}
      {activeSubTab === 'starred' && (
        <section className="space-y-4" id="starred-list-wrapper">
          {starredList.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-gray-200 shadow-xs">
              <Heart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="font-display text-sm font-bold text-slate-700">Favorilenmiş Kaydınız Yok</h3>
              <p className="font-sans text-xs text-gray-400 max-w-xs mx-auto mt-1 mb-5">
                Kriterlerinize uygun hibe programlarının yanındaki yıldız simgesine tıklayarak favorilerinize ekleyebilirsiniz.
              </p>
              <button
                onClick={() => setActiveTab('wizard')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-bold rounded-xl cursor-pointer"
              >
                Destekleri Listele
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {starredList.map((st) => {
                const prog = supports.find(p => p.id === st.programId);
                if (!prog) return null;

                return (
                  <div 
                    key={st.id}
                    className="bg-white border border-slate-200 p-5 rounded-2xl flex flex-col justify-between gap-4 shadow-sm hover:border-slate-300 transition-all text-left"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <span className="px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-[9px] font-bold text-slate-550 uppercase tracking-wider">{prog.category}</span>
                        <button 
                          onClick={() => onToggleSave(prog.id, 'favorite')}
                          className="text-yellow-500 hover:text-gray-300 transition-colors cursor-pointer"
                        >
                          <Star className="w-5 h-5 fill-yellow-500" />
                        </button>
                      </div>
                      
                      <h4 className="font-sans text-sm font-bold text-slate-800 mt-2">
                        {prog.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2 mt-1">
                        {prog.description}
                      </p>
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                      <div>
                        <span className="text-[8px] uppercase tracking-wider text-slate-400 block font-bold">Maksimum Hibe</span>
                        <span className="font-display font-bold text-sm text-blue-600">
                          {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(prog.amount)}
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          onToggleSave(prog.id, 'apply');
                        }}
                        className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-sans text-[10px] font-bold uppercase cursor-pointer"
                      >
                        Takibe Başlat
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* SUBTAB 3: AI Assistant inside Panel */}
      {activeSubTab === 'ai-chat' && (
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[520px]" id="dashboard-ai-sec">
          <div className="bg-slate-900 px-5 py-4 text-white flex items-center justify-between text-left">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-blue-400" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider font-display">T.C. Hibe Mevzuat Danışmanı</h3>
                <p className="text-[10px] text-slate-450 -mt-0.5">Yönetmelik ve koşulları canlı olarak yapay zekaya sorun.</p>
              </div>
            </div>
            <button 
              onClick={() => {
                setChatMessages([{
                  sender: 'ai',
                  text: 'Sohbet geçmişi sıfırlandı. Yeni sorularınızı yazabilirsiniz.',
                  date: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
                }]);
              }}
              className="p-1 px-2.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-bold text-gray-300"
            >
              Temizle
            </button>
          </div>

          {/* Messages block */}
          <div className="flex-grow p-4 overflow-y-auto bg-slate-50 space-y-4 text-left">
            {chatMessages.map((m, idx) => {
              const isAi = m.sender === 'ai';
              return (
                <div key={idx} className={`flex flex-col max-w-[85%] ${isAi ? 'self-start mr-auto' : 'self-end ml-auto text-right'}`}>
                  <div className={`p-3 rounded-2xl text-xs leading-relaxed ${isAi ? 'bg-white border border-slate-200 text-slate-800 rounded-tl-none' : 'bg-blue-600 text-white rounded-tr-none'}`}>
                    {m.text.split('\n').map((line, lidx) => (
                      <span key={lidx} className="block mt-1 font-sans">{line}</span>
                    ))}
                  </div>
                  <span className="text-[8px] font-mono font-bold text-slate-400 mt-0.5 px-1">{m.date}</span>
                </div>
              );
            })}
            
            {isAiLoading && (
              <div className="flex flex-col align-left self-start mr-auto max-w-[85%]">
                <div className="p-3 bg-white border border-gray-100 rounded-2xl rounded-tl-none flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:0.1s]" />
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-bounce [animation-delay:0.3s]" />
                </div>
              </div>
            )}
          </div>

          {/* Prompt field */}
          <form onSubmit={handleSendDashboardChat} className="p-4 border-t border-slate-100 bg-white flex gap-2">
            <input
              type="text"
              placeholder="Hibe mevzuatı, e-KOSGEB şartı veya vergi istisnasını yazın..."
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              disabled={isAiLoading}
              className="flex-grow bg-gray-50 border border-slate-200 py-3 px-4 rounded-xl text-xs font-sans focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
            />
            <button
              type="submit"
              disabled={!aiInput.trim() || isAiLoading}
              className="p-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl disabled:bg-gray-250 disabled:text-gray-400 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}

      {/* SUBTAB 4: Notifications List */}
      {activeSubTab === 'notifications' && (
        <section className="space-y-6" id="notifications-sec">
          
          {/* Toast Notification Banner (Inside Context) */}
          {notifToast?.visible && (
            <div className={`p-4 rounded-xl border flex items-center justify-between shadow-sm animate-fade-in ${
              notifToast.type === 'success' 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
                : notifToast.type === 'warning' 
                  ? 'bg-amber-50 border-amber-200 text-amber-800' 
                  : 'bg-blue-50 border-blue-200 text-blue-800'
            }`}>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span className="text-xs font-semibold">{notifToast.message}</span>
              </div>
              <button 
                onClick={() => setNotifToast(null)} 
                className="text-xs font-bold shrink-0 hover:opacity-80 underline ml-2 cursor-pointer"
              >
                Kapat
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column: Preferences and Simulator Panel */}
            <div className="space-y-6">
              
              {/* Card 1: Email Notification Preferences */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-left">
                <div className="p-4 border-b border-gray-100 bg-slate-50/50 flex items-center gap-2">
                  <Settings className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Bildirim Ayarları</span>
                </div>
                
                <div className="p-5 space-y-4">
                  <p className="text-[11px] text-slate-400 leading-normal">
                    Hangi durumlarda anlık sistem bildirimi ve e-posta uyarısı almak istediğinizi seçin.
                  </p>

                  <div className="space-y-3">
                    {/* Preference - Global Switch */}
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        checked={prefEmailNotifs} 
                        onChange={(e) => setPrefEmailNotifs(e.target.checked)}
                        className="w-4 h-4 mt-0.5 text-blue-600 bg-white border-slate-300 rounded focus:ring-blue-500 cursor-pointer" 
                      />
                      <div>
                        <span className="block text-xs font-bold text-slate-700 group-hover:text-blue-600 transition-colors">Global E-posta Gönderimi</span>
                        <span className="block text-[10px] text-slate-400">Tüm sistem bildirimlerini aynı zamanda {currentUser?.email || 'e-posta'} adresine ulaştırır.</span>
                      </div>
                    </label>

                    <div className="h-px bg-slate-100 my-2" />

                    {/* Preference 1 */}
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        checked={prefDeadline} 
                        onChange={(e) => setPrefDeadline(e.target.checked)}
                        className="w-4 h-4 mt-0.5 text-blue-600 bg-white border-slate-300 rounded focus:ring-blue-500 cursor-pointer" 
                      />
                      <div>
                        <span className="block text-xs font-bold text-slate-700 group-hover:text-blue-600 transition-colors">Son Başvuru Hatırlatıcıları</span>
                        <span className="block text-[10px] text-slate-400">Son teslim tarihine az kalan programlar için (5 gün, 3 gün ve 1 gün kala) e-posta uyarısı.</span>
                      </div>
                    </label>

                    {/* Preference 2 */}
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        checked={prefNewSupport} 
                        onChange={(e) => setPrefNewSupport(e.target.checked)}
                        className="w-4 h-4 mt-0.5 text-blue-600 bg-white border-slate-300 rounded focus:ring-blue-500 cursor-pointer" 
                      />
                      <div>
                        <span className="block text-xs font-bold text-slate-700 group-hover:text-blue-600 transition-colors">Yeni Destek Alarmları</span>
                        <span className="block text-[10px] text-slate-400">Profilinizle %80 üzeri yüksek uygunluk eşleşmesi yakalayan yeni hibe takviyeleri.</span>
                      </div>
                    </label>

                    {/* Preference 3 */}
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        checked={prefSavedUpdates} 
                        onChange={(e) => setPrefSavedUpdates(e.target.checked)}
                        className="w-4 h-4 mt-0.5 text-blue-600 bg-white border-slate-300 rounded focus:ring-blue-500 cursor-pointer" 
                      />
                      <div>
                        <span className="block text-xs font-bold text-slate-700 group-hover:text-blue-600 transition-colors">Kaydedilen Destek Güncellemeleri</span>
                        <span className="block text-[10px] text-slate-400">Takip ettiğiniz projelerin onaylanma, kurul incelemesi veya revizyon durum güncellemeleri.</span>
                      </div>
                    </label>
                  </div>

                  <button
                    onClick={handleSaveNotifPreferences}
                    className="w-full mt-2 py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-transform cursor-pointer hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Tercihleri Kaydet
                  </button>
                </div>
              </div>

              {/* Card 2: Sandbox Interactive Test Console */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-left">
                <div className="p-4 border-b border-gray-100 bg-slate-50/50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-emerald-600" />
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Simülasyon Konsolu</span>
                  </div>
                  <span className="text-[9px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">Demo Sandbox</span>
                </div>

                <div className="p-5 space-y-3.5">
                  <p className="text-[11px] text-slate-400 leading-normal">
                    Bu konsol üzerinden anlık bildirim akışlarını elinizle tetikleyip sistemi test edebilirsiniz.
                  </p>

                  <div className="grid grid-cols-1 gap-2 text-xs">
                    <button
                      onClick={() => handleSimulateNotification('deadline')}
                      className="w-full text-left py-2 px-3 bg-amber-50/50 hover:bg-amber-50 border border-amber-200/50 text-amber-800 rounded-xl font-semibold transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                      Son Başvuru Hatırlatıcısı Al
                    </button>

                    <button
                      onClick={() => handleSimulateNotification('alert')}
                      className="w-full text-left py-2 px-3 bg-emerald-50/50 hover:bg-emerald-50 border border-emerald-200/50 text-emerald-800 rounded-xl font-semibold transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
                      Yeni Destek Alarmı Tetikle
                    </button>

                    <button
                      onClick={() => handleSimulateNotification('update')}
                      className="w-full text-left py-2 px-3 bg-blue-50/50 hover:bg-blue-50 border border-blue-200/50 text-blue-800 rounded-xl font-semibold transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4 text-blue-500 shrink-0 className" />
                      Kaydedilen Destek Güncellemesi Al
                    </button>
                  </div>

                  <div className="h-px bg-slate-100 my-1" />

                  {/* Immediate newsletter tester */}
                  <button
                    onClick={handleSendEmailDigest}
                    disabled={isSimulatingEmail}
                    className="w-full py-2.5 px-4 bg-slate-800 hover:bg-slate-900 border border-slate-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSimulatingEmail ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white shrink-0" />
                        E-posta Gönderiliyor...
                      </>
                    ) : (
                      <>
                        <Mail className="w-4 h-4 shrink-0 text-amber-400" />
                        Tüm Özeti E-postala (Test)
                      </>
                    )}
                  </button>
                </div>
              </div>

            </div>

            {/* Right/Middle Column: Notifications List */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm text-left">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-4 border-b border-gray-100 mb-4">
                  <div>
                    <h3 className="font-display text-sm font-bold text-slate-800 flex items-center gap-2">
                      <Inbox className="w-4 h-4 text-blue-600" />
                      Gelen Kutusu ve Bildirim Merkezi
                    </h3>
                    <p className="font-sans text-[11px] text-slate-400 mt-0.5">
                      Başvuru zaman tünelleri, evrak kurulları ve kriter alarmları ({notifications.filter(n => !n.isRead).length} okunmamış).
                    </p>
                  </div>
                  {notifications.length > 0 && (
                    <button
                      onClick={handleClearAllNotifs}
                      className="text-xs font-bold text-red-600 hover:underline cursor-pointer flex items-center gap-1 self-start sm:self-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                      Tümünü Temizle
                    </button>
                  )}
                </div>

                {/* Category Filtering Tabs */}
                <div className="flex flex-wrap gap-1.5 mb-4">
                  <button
                    onClick={() => setNotifFilterCategory('all')}
                    className={`py-1.5 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      notifFilterCategory === 'all' 
                        ? 'bg-slate-900 text-white font-bold' 
                        : 'bg-slate-50 hover:bg-slate-200 border border-slate-200/50 text-slate-600'
                    }`}
                  >
                    Tümü ({notifications.length})
                  </button>

                  <button
                    onClick={() => setNotifFilterCategory('reminders')}
                    className={`py-1.5 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      notifFilterCategory === 'reminders' 
                        ? 'bg-amber-600 text-white font-bold' 
                        : 'bg-amber-50 hover:bg-amber-100/50 border border-amber-100/30 text-amber-800'
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    Son Gün {notifications.filter(n => n.type === 'warning').length > 0 && `(${notifications.filter(n => n.type === 'warning').length})`}
                  </button>

                  <button
                    onClick={() => setNotifFilterCategory('alerts')}
                    className={`py-1.5 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      notifFilterCategory === 'alerts' 
                        ? 'bg-emerald-600 text-white font-bold' 
                        : 'bg-emerald-50 hover:bg-emerald-100/50 border border-emerald-100/30 text-emerald-800'
                    }`}
                  >
                    <Sparkles className="w-3 h-3" />
                    Yeni Teşvikler {notifications.filter(n => n.type === 'success').length > 0 && `(${notifications.filter(n => n.type === 'success').length})`}
                  </button>

                  <button
                    onClick={() => setNotifFilterCategory('updates')}
                    className={`py-1.5 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      notifFilterCategory === 'updates' 
                        ? 'bg-blue-600 text-white font-bold' 
                        : 'bg-blue-50 hover:bg-blue-100/50 border border-blue-100/30 text-blue-800'
                    }`}
                  >
                    <RefreshCw className="w-3 h-3" />
                    Durum Güncellemeleri {notifications.filter(n => n.type === 'info').length > 0 && `(${notifications.filter(n => n.type === 'info').length})`}
                  </button>
                </div>

                {/* Actual list */}
                {notifications.filter(n => {
                  if (notifFilterCategory === 'all') return true;
                  if (notifFilterCategory === 'reminders') return n.type === 'warning';
                  if (notifFilterCategory === 'alerts') return n.type === 'success';
                  if (notifFilterCategory === 'updates') return n.type === 'info';
                  return true;
                }).length === 0 ? (
                  <div className="text-center py-16 border border-dashed border-slate-205 rounded-xl bg-slate-50/20">
                    <Bell className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-400 font-bold">Aradığınız kriterde hiçbir bildirim bulunmuyor.</p>
                    <p className="text-[10px] text-slate-400 mt-1 max-w-xs mx-auto">
                      Yandaki simülatörü kullanarak anında bildirimler, mailler ve hatırlatıcılar tetikleyebilirsiniz.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {notifications
                      .filter(n => {
                        if (notifFilterCategory === 'all') return true;
                        if (notifFilterCategory === 'reminders') return n.type === 'warning';
                        if (notifFilterCategory === 'alerts') return n.type === 'success';
                        if (notifFilterCategory === 'updates') return n.type === 'info';
                        return true;
                      })
                      .map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => handleMarkNotifRead(notif.id)}
                          className={`p-4.5 rounded-xl border transition-all text-left flex items-start gap-4.5 cursor-pointer relative overflow-hidden group ${
                            notif.isRead 
                              ? 'bg-gray-50/30 border-gray-200/50 opacity-80' 
                              : 'bg-white border-blue-100 hover:border-blue-200 shadow-sm ring-1 ring-blue-50/50'
                          }`}
                        >
                          {/* Unread Indicator Bar */}
                          {!notif.isRead && (
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-l" />
                          )}

                          <div className={`mt-0.5 p-1.5 rounded-lg shrink-0 ${
                            notif.type === 'success' ? 'bg-emerald-50 text-emerald-600' :
                            notif.type === 'warning' ? 'bg-amber-50 text-amber-600' :
                            notif.type === 'alert' ? 'bg-rose-50 text-rose-600' : 'bg-blue-50 text-blue-600'
                          }`}>
                            {notif.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                            {notif.type === 'info' && <RefreshCw className="w-4 h-4 shrink-0" />}
                            {notif.type === 'warning' && <Clock className="w-4 h-4 shrink-0 animate-pulse" />}
                            {notif.type === 'alert' && <XCircle className="w-4 h-4 shrink-0" />}
                          </div>
                          
                          <div className="flex-grow">
                            <div className="flex justify-between items-start gap-2">
                              <h4 className={`text-xs font-bold transition-colors ${notif.isRead ? 'text-slate-600' : 'text-slate-900 group-hover:text-blue-600'}`}>
                                {notif.title}
                              </h4>
                              <span className="text-[9px] font-mono text-slate-400 font-bold shrink-0">{notif.date}</span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1 pb-1 leading-relaxed">
                              {notif.message}
                            </p>
                            {!notif.isRead ? (
                              <span className="inline-flex mt-1 text-[9px] font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full hover:underline">
                                Okundu Olarak İşaretle
                              </span>
                            ) : (
                              <span className="inline-flex mt-1 text-[9px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                                Okundu
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
                
              </div>
            </div>

          </div>

        </section>
      )}

      {/* SUBTAB 5: User Profile & Dynamic Matching Calibration */}
      {activeSubTab === 'profile' && (
        <section className="bg-white rounded-2xl border border-slate-205 p-6 shadow-sm text-left" id="profile-sec">
          <div className="border-b border-gray-100 pb-4 mb-6">
            <h3 className="font-display text-sm font-bold text-slate-800">Profil Ayarları ve Teşvik Kriterleri</h3>
            <p className="font-sans text-[11px] text-slate-400">Burada güncelleyeceğiniz demografik bilgiler, devlet destekleri listesindeki uygunluk puanlarınıza %100 doğrudan etki eder.</p>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-6">
            
            {saveSuccess && (
              <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl text-xs font-semibold flex items-center gap-2 animate-pulse">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                Profil bilgileriniz ve teşvik durumunuz başarıyla güncellendi! Eşleşmeler yeniden hesaplandı.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Ad Soyad */}
              <div>
                <label className="block text-[10px] font-extrabold text-slate-700 uppercase tracking-widest mb-1.5">Mükellef / Ad Soyad</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-250 rounded-xl py-3 px-4 text-xs font-sans focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                />
              </div>

              {/* El-posta */}
              <div>
                <label className="block text-[10px] font-extrabold text-slate-700 uppercase tracking-widest mb-1.5">E-posta Adresi (Resmi)</label>
                <input
                  type="email"
                  disabled
                  value={email}
                  className="w-full bg-gray-100/80 border border-gray-200 rounded-xl py-3 px-4 text-xs font-sans text-gray-400 cursor-not-allowed"
                  title="Resmi üyelik e-postası değiştirilemez."
                />
              </div>

              {/* Yaş */}
              <div>
                <label className="block text-[10px] font-extrabold text-slate-700 uppercase tracking-widest mb-1.5">Yaş Bilgisi</label>
                <input
                  type="number"
                  required
                  min={18}
                  max={99}
                  value={age}
                  onChange={(e) => setAge(parseInt(e.target.value) || 28)}
                  className="w-full bg-gray-50 border border-gray-250 rounded-xl py-3 px-4 text-xs font-sans focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                />
              </div>

              {/* Şehir */}
              <div>
                <label className="block text-[10px] font-extrabold text-slate-700 uppercase tracking-widest mb-1.5">İkamet Edilen Şehir</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-255 rounded-xl py-3 px-4 text-xs font-sans focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                >
                  {['İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Trabzon', 'Konya', 'Van', 'Gaziantep', 'Samsun'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Öğrenim */}
              <div>
                <label className="block text-[10px] font-extrabold text-slate-700 uppercase tracking-widest mb-1.5">Eğitim Seviyesi</label>
                <select
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-255 rounded-xl py-3 px-4 text-xs font-sans focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                >
                  {['Lise', 'Ön Lisans', 'Lisans', 'Lisansüstü'].map((e) => (
                    <option key={e} value={e}>{e}</option>
                  ))}
                </select>
              </div>

              {/* Aylık Gelir */}
              <div>
                <label className="block text-[10px] font-extrabold text-slate-700 uppercase tracking-widest mb-1.5">Hanehalkı Aylık Net Gelir (TL)</label>
                <input
                  type="number"
                  required
                  value={income}
                  onChange={(e) => setIncome(parseInt(e.target.value) || 0)}
                  className="w-full bg-gray-50 border border-gray-250 rounded-xl py-3 px-4 text-xs font-sans focus:outline-none focus:border-blue-600 focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Boolean Status Switches */}
            <div className="bg-gray-50 p-5 rounded-2xl border border-gray-150 space-y-4">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 block mb-2">Özel Durum Teşvik Kriterleri</span>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Is Student */}
                <label className="flex items-center gap-3 cursor-pointer p-1">
                  <input
                    type="checkbox"
                    checked={isStudent}
                    onChange={(e) => setIsStudent(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Aktif Öğrenciyim</span>
                    <span className="text-[10px] text-gray-400 block -mt-0.5">Yükseköğrenim burs ve eğitim projeleri için</span>
                  </div>
                </label>

                {/* Is Farmer */}
                <label className="flex items-center gap-3 cursor-pointer p-1">
                  <input
                    type="checkbox"
                    checked={isFarmer}
                    onChange={(e) => setIsFarmer(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Çiftçi Kayıt Sistemine (ÇKS) Kayıtlıyım</span>
                    <span className="text-[10px] text-gray-400 block -mt-0.5">Tarım hibe ve makine destekleri için</span>
                  </div>
                </label>

                {/* Is Entrepreneur */}
                <label className="flex items-center gap-3 cursor-pointer p-1">
                  <input
                    type="checkbox"
                    checked={isEntrepreneur}
                    onChange={(e) => setIsEntrepreneur(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Girişimci / Yeni İş Kuracağım</span>
                    <span className="text-[10px] text-gray-400 block -mt-0.5">KOSGEB ve TÜBİTAK hibe destekleri için</span>
                  </div>
                </label>

                {/* Is Female Entrepreneur */}
                <label className="flex items-center gap-3 cursor-pointer p-1">
                  <input
                    type="checkbox"
                    checked={isFemaleEntrepreneur}
                    onChange={(e) => setIsFemaleEntrepreneur(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">Kadın Girişimciyim</span>
                    <span className="text-[10px] text-gray-400 block -mt-0.5">Kadın kurucu oranına bağlı hibe artışları için</span>
                  </div>
                </label>

                {/* Disabled status */}
                <label className="flex items-center gap-3 cursor-pointer p-1 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={hasDisabilityReport}
                    onChange={(e) => setHasDisabilityReport(e.target.checked)}
                    className="w-4 h-4 rounded text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-slate-800 block">En Az %40 Engelli Raporuna Sahibim</span>
                    <span className="text-[10px] text-gray-400 block -mt-0.5">İŞKUR engelli hibe programları ve özel kotalar için</span>
                  </div>
                </label>

              </div>
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-sans text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-md shadow-blue-550/15"
            >
              <Save className="w-4 h-4" />
              Bilgileri ve Uygunluk Matrisini Kaydet
            </button>

          </form>
        </section>
      )}

    </div>
  );
}

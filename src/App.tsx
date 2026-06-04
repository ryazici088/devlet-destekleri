import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Landmark, Sparkles, TrendingUp, HelpCircle, 
  ChevronRight, BrainCircuit, ShieldCheck, Mail, LogOut 
} from 'lucide-react';

import Header from './components/Header';
import Footer from './components/Footer';
import LandingPage from './components/LandingPage';
import AuthModal from './components/AuthModal';
import Wizard from './components/Wizard';
import ResultSection from './components/ResultSection';
import Dashboard from './components/Dashboard';
import AdminPanel from './components/AdminPanel';
import AssistantSidebar from './components/AssistantSidebar';
import OnboardingTour from './components/OnboardingTour';
import ContactSection from './components/ContactSection';
import AnalyticsDashboard from './components/AnalyticsDashboard';

import { INITIAL_SUPPORTS } from './data/mockSupports';
import { SupportProgram, UserWizardAnswers, SavedProgram, User } from './types';
import { notifyWizardCompletion, notifySupportTracking, notifyNewSupportCreated } from './lib/n8n';
import { supabase } from './lib/supabase';

// Helper mapper to transform snake_case Supabase rows to camelCase Frontend models
export const mapSupportDbToFrontend = (row: any): SupportProgram => ({
  id: row.id,
  title: row.title,
  category: row.category_name || row.category || 'Girişimcilik',
  description: row.description || '',
  details: row.details || '',
  amount: Number(row.amount || 0),
  ratio: Number(row.ratio || 0),
  type: row.type || 'Geri Ödemesiz (Hibe)',
  sector: row.sector || 'Tümü',
  deadline: row.deadline || 'Sürekli Açık',
  institution: row.institution || 'KOSGEB',
  officialUrl: row.official_url || row.officialUrl || '',
  eligibilityCriteria: row.eligibility_criteria || row.eligibilityCriteria || '',
  eligibilityRules: row.eligibility_rules || row.eligibilityRules || '',
  requiredDocuments: row.required_documents || row.requiredDocuments || [],
  conditions: row.conditions || {}
});

// Helper mapper to transform camelCase Frontend models to snake_case Supabase rows
export const mapSupportFrontendToDb = (prog: SupportProgram) => ({
  id: prog.id,
  title: prog.title,
  category_name: prog.category,
  description: prog.description,
  details: prog.details,
  amount: Number(prog.amount || 0),
  ratio: Number(prog.ratio || 0),
  type: prog.type,
  sector: prog.sector,
  deadline: prog.deadline,
  institution: prog.institution,
  official_url: prog.officialUrl,
  eligibility_criteria: prog.eligibilityCriteria,
  eligibility_rules: prog.eligibilityRules || '',
  required_documents: prog.requiredDocuments,
  conditions: prog.conditions
});

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<string>('landing');

  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');

  // Core Data Lists
  const [supports, setSupports] = useState<SupportProgram[]>(INITIAL_SUPPORTS);
  const [savedPrograms, setSavedPrograms] = useState<SavedProgram[]>([]);

  // Wizard results cache state
  const [wizardAnswers, setWizardAnswers] = useState<UserWizardAnswers | null>(null);

  // Chat Sidebar Assistant configuration
  const [isAssistantOpen, setIsAssistantOpen] = useState<boolean>(false);
  const [activeSupportForAI, setActiveSupportForAI] = useState<SupportProgram | null>(null);

  // Onboarding Force trigger State
  const [forceOnboarding, setForceOnboarding] = useState<boolean>(false);

  // Network Offline States
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' 
      ? (!navigator.onLine || localStorage.getItem('destekbul_simulated_offline') === 'true') 
      : false
  );
  const [showOfflineToast, setShowOfflineToast] = useState<boolean>(false);
  const [offlineToastMsg, setOfflineToastMsg] = useState<string>('');

  useEffect(() => {
    const handleOnline = () => {
      const isSimulated = localStorage.getItem('destekbul_simulated_offline') === 'true';
      if (!isSimulated) {
        setIsOffline(false);
        setOfflineToastMsg('Bağlantı başarıyla yeniden kuruldu. Çevrimiçi mod aktif!');
        setShowOfflineToast(true);
        setTimeout(() => setShowOfflineToast(false), 4000);
      }
    };

    const handleOffline = () => {
      setIsOffline(true);
      setOfflineToastMsg('İnternet bağlantınızı kaybettiniz. DestekBul sınırlı offline moda geçiş yaptı.');
      setShowOfflineToast(true);
    };

    const handleSupabaseOffline = (e: Event) => {
      setIsOffline(true);
      const customMsg = (e as CustomEvent)?.detail?.message || 'Yapay Zeka ve veri tabanıyla iletişim kurulamadı. Cihazınız çevrimdışı.';
      setOfflineToastMsg(customMsg);
      setShowOfflineToast(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('supabase-api-offline', handleSupabaseOffline);

    // Initial load check
    const isSimulated = localStorage.getItem('destekbul_simulated_offline') === 'true';
    if (!navigator.onLine || isSimulated) {
      setIsOffline(true);
      setOfflineToastMsg(isSimulated 
        ? 'Simüle Çevrimdışı Sürüm Aktif. (Ağ Analiz Test Modu)' 
        : 'İnternet bağlantınız yok. DestekBul çevrimdışı sürüm modunda çalışıyor.'
      );
      setShowOfflineToast(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('supabase-api-offline', handleSupabaseOffline);
    };
  }, []);

  // Load persistence state on mount safely
  useEffect(() => {
    async function loadInitialData() {
      // 1. Current logged in session
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setCurrentUser({
            id: user.id,
            email: user.email || '',
            fullName: user.user_metadata?.full_name || 'DestekBul Üyesi',
            role: user.user_metadata?.role || 'user'
          });
        } else {
          const savedUser = localStorage.getItem('destekbul_user');
          if (savedUser) {
            setCurrentUser(JSON.parse(savedUser));
          }
        }
      } catch (e) {
        console.error('Error fetching Supabase auth session:', e);
      }

      // 2. Custom created or deleted support programs list
      try {
        const { data: dbProps } = await supabase.from('support_programs').select('*');
        if (dbProps && dbProps.length > 0) {
          setSupports(dbProps.map(mapSupportDbToFrontend));
        } else {
          const savedCustomSupports = localStorage.getItem('destekbul_custom_supports');
          if (savedCustomSupports) {
            setSupports(JSON.parse(savedCustomSupports));
          }
        }
      } catch (e) {
        console.error('Error fetching Supabase support programs:', e);
      }

      // 3. Saved / Favorited supports & Application statuses tracks
      try {
        const { data: dbSaved } = await supabase.from('saved_supports').select('*');
        const { data: dbApps } = await supabase.from('applications').select('*');
        
        if ((dbSaved && dbSaved.length > 0) || (dbApps && dbApps.length > 0)) {
          const progMap: Record<string, SavedProgram> = {};
          
          if (dbSaved) {
            dbSaved.forEach((row: any) => {
              const pId = row.program_id || row.programId;
              const uId = row.user_id || row.userId;
              const id = row.id;
              if (pId) {
                progMap[pId] = {
                  id,
                  userId: uId || '',
                  programId: pId,
                  isFavorite: true,
                  status: 'Kaydedildi'
                };
              }
            });
          }
          
          if (dbApps) {
            dbApps.forEach((row: any) => {
              const pId = row.program_id || row.programId;
              const uId = row.user_id || row.userId;
              const status = row.status || 'Başvuru Yapıldı';
              const appliedAt = row.applied_at || row.appliedAt || new Date().toISOString();
              const notes = row.notes;
              
              if (pId) {
                if (progMap[pId]) {
                  progMap[pId].status = status;
                  progMap[pId].appliedAt = appliedAt;
                  progMap[pId].notes = notes;
                } else {
                  progMap[pId] = {
                    id: row.id || ('track-' + Math.random().toString(36).substr(2, 9)),
                    userId: uId || '',
                    programId: pId,
                    isFavorite: false,
                    status: status,
                    appliedAt,
                    notes
                  };
                }
              }
            });
          }
          
          setSavedPrograms(Object.values(progMap));
        } else {
          const savedTracks = localStorage.getItem('destekbul_saved_programs');
          if (savedTracks) {
            setSavedPrograms(JSON.parse(savedTracks));
          }
        }
      } catch (e) {
        console.error('Error loading Supabase saved tracks:', e);
      }
    }

    loadInitialData();
  }, []);

  // Sync state helpers to update localStorage
  const saveCustomSupportsToLocal = (updatedList: SupportProgram[]) => {
    setSupports(updatedList);
    localStorage.setItem('destekbul_custom_supports', JSON.stringify(updatedList));
  };

  const saveTracksToLocal = (updatedTracks: SavedProgram[]) => {
    setSavedPrograms(updatedTracks);
    localStorage.setItem('destekbul_saved_programs', JSON.stringify(updatedTracks));
  };

  // Auth Actions
  const handleOpenAuth = (mode: 'login' | 'register') => {
    setAuthInitialMode(mode);
    setShowAuthModal(true);
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    setShowAuthModal(false);
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch {}
    localStorage.removeItem('destekbul_user');
    setCurrentUser(null);
    setActiveTab('landing');
  };

  // Wizard Completion Action
  const handleWizardComplete = async (answers: UserWizardAnswers) => {
    setWizardAnswers(answers);
    setActiveTab('results');

    // Save answers to local storage immediately
    localStorage.setItem('destekbul_wizard_answers', JSON.stringify(answers));
    localStorage.setItem('destekbul_saved_answers', JSON.stringify(answers));

    // Save to Supabase if the user is authenticated
    if (currentUser) {
      try {
        const { error } = await supabase
          .from('profiles')
          .update({ wizard_answers: answers })
          .eq('id', currentUser.id);
        if (error) {
          console.error('Error saving answers to Supabase profiles:', error);
        } else {
          console.log('Successfully saved wizard answers to Supabase.');
        }
      } catch (err) {
        console.error('Error in handleWizardComplete Supabase write:', err);
      }
    }

    // Automatik n8n Webhook tetikleyici
    notifyWizardCompletion(currentUser?.email || 'ziyaretci@destekbul.gov.tr', answers, supports.length);
  };

  // Add, Edit, Delete Supports (Admin Panel Functions)
  const handleAddSupport = async (newProg: SupportProgram) => {
    const updated = [newProg, ...supports];
    saveCustomSupportsToLocal(updated);
    
    try {
      await supabase.from('support_programs').insert(mapSupportFrontendToDb(newProg));
    } catch (e) {
      console.error('Error syncing insert to Supabase:', e);
    }

    // Automatik n8n Bildirim tetikleyici
    notifyNewSupportCreated(currentUser?.email || 'admin@destekbul.gov.tr', newProg);
  };

  const handleEditSupport = async (editedProg: SupportProgram) => {
    const updated = supports.map(p => p.id === editedProg.id ? editedProg : p);
    saveCustomSupportsToLocal(updated);

    try {
      await supabase.from('support_programs').update(mapSupportFrontendToDb(editedProg)).eq('id', editedProg.id);
    } catch (e) {
      console.error('Error syncing update to Supabase:', e);
    }
  };

  const handleDeleteSupport = async (id: string) => {
    const updated = supports.filter(p => p.id !== id);
    saveCustomSupportsToLocal(updated);

    try {
      await supabase.from('support_programs').delete().eq('id', id);
    } catch (e) {
      console.error('Error syncing delete to Supabase:', e);
    }
  };

  // Toggle Favorite / Simulate Application Tracking
  const handleToggleSave = async (programId: string, actionType: 'favorite' | 'apply') => {
    if (!currentUser) {
      // Force authenticate first
      handleOpenAuth('register');
      return;
    }

    const index = savedPrograms.findIndex(sp => sp.programId === programId);
    const targetProg = supports.find(p => p.id === programId);
    const progTitle = targetProg ? targetProg.title : 'Destek Programı';
    
    if (index === -1) {
      // Create new record
      const newSaved: SavedProgram = {
        id: 'track-' + Math.random().toString(36).substr(2, 9),
        userId: currentUser.id,
        programId: programId,
        isFavorite: actionType === 'favorite',
        status: actionType === 'apply' ? 'Başvuru Yapıldı' : 'Kaydedildi',
        appliedAt: actionType === 'apply' ? new Date().toISOString() : undefined
      };
      const updated = [...savedPrograms, newSaved];
      saveTracksToLocal(updated);

      try {
        if (actionType === 'favorite') {
          await supabase.from('saved_supports').insert({
            id: newSaved.id,
            user_id: currentUser.id,
            program_id: programId
          });
        } else {
          await supabase.from('applications').insert({
            id: newSaved.id,
            user_id: currentUser.id,
            program_id: programId,
            status: 'Başvuru Yapıldı'
          });
        }
      } catch (e) {
        console.error('Error syncing tracker insertion to Supabase:', e);
      }
      
      // n8n tetikleyicisi
      notifySupportTracking(currentUser.email, progTitle, actionType === 'apply' ? 'Başvuru Yapıldı' : 'Kaydedildi');
    } else {
      // Update existing record
      const copy = [...savedPrograms];
      let eventStatus = '';
      if (actionType === 'favorite') {
        copy[index].isFavorite = !copy[index].isFavorite;
        eventStatus = copy[index].isFavorite ? 'Favorilere Eklendi' : 'Favorilerden Çıkarıldı';

        try {
          if (copy[index].isFavorite) {
            await supabase.from('saved_supports').insert({
              id: copy[index].id,
              user_id: currentUser.id,
              program_id: programId
            });
          } else {
            await supabase.from('saved_supports').delete().eq('program_id', programId).eq('user_id', currentUser.id);
          }
        } catch (e) {
          console.error('Error syncing favorited change to Supabase:', e);
        }
      } else {
        // Toggle simulated Application tracking state
        copy[index].status = copy[index].status === 'Başvuru Yapıldı' || copy[index].status === 'İncelemede' || copy[index].status === 'Onaylandı'
          ? 'Kaydedildi' 
          : 'Başvuru Yapıldı';
        copy[index].appliedAt = copy[index].status === 'Başvuru Yapıldı' ? new Date().toISOString() : undefined;
        eventStatus = copy[index].status;

        try {
          if (copy[index].status === 'Başvuru Yapıldı') {
            await supabase.from('applications').insert({
              id: copy[index].id,
              user_id: currentUser.id,
              program_id: programId,
              status: 'Başvuru Yapıldı'
            });
          } else {
            await supabase.from('applications').delete().eq('program_id', programId).eq('user_id', currentUser.id);
          }
        } catch (e) {
          console.error('Error syncing status change to Supabase:', e);
        }
      }
      
      // If program has neither favorite nor applied tracker, remove it
      if (!copy[index].isFavorite && copy[index].status === 'Kaydedildi') {
        copy.splice(index, 1);
      }

      saveTracksToLocal(copy);
      
      // n8n tetikleyicisi
      notifySupportTracking(currentUser.email, progTitle, eventStatus);
    }
  };

  // Update Status tracking index
  const handleUpdateStatus = async (programId: string, status: SavedProgram['status']) => {
    const copy = [...savedPrograms];
    const index = copy.findIndex(sp => sp.programId === programId);
    if (index !== -1) {
      copy[index].status = status;
      saveTracksToLocal(copy);

      try {
        await supabase.from('applications').update({ status }).eq('program_id', programId).eq('user_id', currentUser?.id);
      } catch (e) {
        console.error('Error syncing status update to Supabase:', e);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between" id="app-root">
      
      {/* Header */}
      <Header
        currentUser={currentUser}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenAssistant={() => setIsAssistantOpen(true)}
        onOpenOnboarding={() => { setForceOnboarding(true); setTimeout(() => setForceOnboarding(false), 200); }}
      />

      {/* Main Container Workspace */}
      <main className="flex-grow pt-24 pb-12 w-full">
        {/* LANDING TAB */}
        {activeTab === 'landing' && (
          <LandingPage
            onStartWizard={() => setActiveTab('wizard')}
            onOpenAssistant={() => setIsAssistantOpen(true)}
            onWizardComplete={handleWizardComplete}
          />
        )}

        {/* WIZARD QUESTION TAB */}
        {activeTab === 'wizard' && (
          <Wizard onComplete={handleWizardComplete} />
        )}

        {/* RESULTS CARDS TAB */}
        {activeTab === 'results' && wizardAnswers && (
          <ResultSection
            supports={supports}
            answers={wizardAnswers}
            savedPrograms={savedPrograms}
            onToggleSave={handleToggleSave}
            onSelectSupportForAI={(p) => setActiveSupportForAI(p)}
            onOpenAssistant={() => setIsAssistantOpen(true)}
          />
        )}

        {/* DASHBOARD CONTROL PANEL TAB */}
        {activeTab === 'dashboard' && (
          <Dashboard
            currentUser={currentUser}
            supports={supports}
            savedPrograms={savedPrograms}
            onToggleSave={handleToggleSave}
            onUpdateStatus={handleUpdateStatus}
            setActiveTab={setActiveTab}
            onOpenAuth={handleOpenAuth}
          />
        )}

        {/* CONTACT PAGE TAB */}
        {activeTab === 'contact' && (
          <ContactSection />
        )}

        {/* SYSTEM ANALYTICS TAB */}
        {activeTab === 'analytics' && (
          <AnalyticsDashboard supports={supports} />
        )}

        {/* MANAGED ADMIN PANEL TAB */}
        {activeTab === 'admin' && (
          <AdminPanel
            currentUser={currentUser}
            supports={supports}
            onAddSupport={handleAddSupport}
            onEditSupport={handleEditSupport}
            onDeleteSupport={handleDeleteSupport}
          />
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Persistent conversational AI chatbot Drawer */}
      <AssistantSidebar
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        activeSupport={activeSupportForAI}
        onClearActiveSupport={() => setActiveSupportForAI(null)}
      />

      {/* Authentication Popup Modal */}
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onSuccess={handleAuthSuccess}
          initialMode={authInitialMode}
        />
      )}

      {/* Walkthrough Onboarding Tour */}
      <OnboardingTour forceOpen={forceOnboarding} />

      {/* Non-intrusive beautiful Offline Toast Notification */}
      <AnimatePresence>
        {showOfflineToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 max-w-sm w-full bg-slate-900/95 backdrop-blur-md border border-slate-800 text-white p-4.5 rounded-2xl shadow-2xl flex items-start gap-3.5 select-none"
            id="offline-toast-notification"
          >
            <div className="p-2 rounded-xl bg-rose-500/15 text-rose-400 shrink-0 mt-0.5 animate-pulse">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-3.536 4.978 4.978 0 011.414-3.536m0 0L5.636 5.636m0 0L3 3m5.464 12.536a5 5 0 007.072 0M11 13a1 1 0 102 0 1 1 0 00-2 0z" />
              </svg>
            </div>
            <div className="flex-grow space-y-1 text-left">
              <p className="font-sans text-xs font-bold text-slate-200">Çevrimdışı Sürüm & Ağ Uyarısı</p>
              <p className="font-sans text-[11px] text-slate-400 leading-relaxed font-semibold">
                {offlineToastMsg}
              </p>
              {localStorage.getItem('destekbul_simulated_offline') === 'true' && (
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem('destekbul_simulated_offline');
                    setIsOffline(false);
                    setOfflineToastMsg('Bağlantı simülasyonu sonlandırıldı!');
                    setTimeout(() => setShowOfflineToast(false), 2000);
                    window.location.reload();
                  }}
                  className="mt-2 text-[10px] font-bold text-emerald-400 hover:text-emerald-300 transition-colors uppercase tracking-widest cursor-pointer block"
                >
                  [ ÇEVRİMİÇİ MODA GEÇ ]
                </button>
              )}
            </div>
            <button
              onClick={() => setShowOfflineToast(false)}
              className="p-1 hover:bg-slate-800 text-slate-500 hover:text-slate-200 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

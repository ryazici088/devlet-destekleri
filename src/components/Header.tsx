import { Landmark, User, Settings, LogOut, Menu, X, Sparkles } from 'lucide-react';
import { User as UserType } from '../types';

interface HeaderProps {
  currentUser: UserType | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenAssistant: () => void;
  onOpenOnboarding: () => void;
}

export default function Header({
  currentUser,
  onOpenAuth,
  onLogout,
  activeTab,
  setActiveTab,
  onOpenAssistant,
  onOpenOnboarding
}: HeaderProps) {
  return (
    <nav className="fixed top-0 w-full z-40 bg-white border-b border-slate-200 shadow-sm transition-all duration-300">
      <div className="flex justify-between items-center px-6 md:px-12 py-4 max-w-7xl mx-auto">
        
        {/* Logo/Brand */}
        <div 
          onClick={() => setActiveTab('landing')}
          className="flex items-center gap-2.5 cursor-pointer group"
          id="navbar-brand"
        >
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-105">
            <Landmark className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="font-sans text-lg font-bold text-slate-800 tracking-tight block">
              Destek<span className="text-blue-600">Bul</span>
            </span>
            <span className="text-[10px] font-sans text-slate-400 block -mt-1 uppercase tracking-wider font-semibold">
              T.C. Uyumlu Teşvik Rehberi
            </span>
          </div>
        </div>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center space-x-6 text-sm font-medium text-slate-600">
          <button
            onClick={() => setActiveTab('landing')}
            className={`font-sans pb-1 transition-all ${
              activeTab === 'landing' 
                ? 'text-blue-600 border-b-2 border-blue-600 font-semibold' 
                : 'text-slate-600 hover:text-blue-600 border-b-2 border-transparent'
            }`}
            id="nav-btn-home"
          >
            Ana Sayfa
          </button>
          
          <button
            onClick={() => setActiveTab('wizard')}
            className={`font-sans pb-1 transition-all flex items-center gap-1.5 ${
              activeTab === 'wizard' || activeTab === 'results'
                ? 'text-blue-600 border-b-2 border-blue-600 font-semibold' 
                : 'text-slate-600 hover:text-blue-600 border-b-2 border-transparent'
            }`}
            id="nav-btn-wizard"
          >
            Destek Sihirbazı
          </button>
          
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`font-sans pb-1 transition-all ${
              activeTab === 'dashboard' 
                ? 'text-blue-600 border-b-2 border-blue-600 font-semibold' 
                : 'text-slate-600 hover:text-blue-600 border-b-2 border-transparent'
            }`}
            id="nav-btn-dashboard"
          >
            Panelim (Takip)
          </button>

          <button
            onClick={() => setActiveTab('contact')}
            className={`font-sans pb-1 transition-all ${
              activeTab === 'contact' 
                ? 'text-blue-600 border-b-2 border-blue-600 font-semibold' 
                : 'text-slate-600 hover:text-blue-600 border-b-2 border-transparent'
            }`}
            id="nav-btn-contact"
          >
            İletişim & Geri Bildirim
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`font-sans pb-1 transition-all ${
              activeTab === 'analytics' 
                ? 'text-blue-600 border-b-2 border-blue-600 font-semibold' 
                : 'text-slate-600 hover:text-blue-600 border-b-2 border-transparent'
            }`}
            id="nav-btn-analytics"
          >
            Sistem Analizi
          </button>

          {currentUser?.role === 'admin' && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`font-sans pb-1 transition-all flex items-center gap-1.5 ${
                activeTab === 'admin' 
                  ? 'text-red-600 font-semibold border-b-2 border-red-600' 
                  : 'text-slate-600 hover:text-red-600 border-b-2 border-transparent'
              }`}
              id="nav-btn-admin"
            >
              <Settings className="w-4 h-4" />
              Yönetim
            </button>
          )}
        </div>

        {/* Action Triggers */}
        <div className="flex items-center gap-3">
          <button 
            onClick={onOpenOnboarding}
            className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 text-[11px] font-bold uppercase transition-colors cursor-pointer"
            id="header-onboarding-btn"
          >
            Sistem Turu
          </button>

          <button 
            onClick={onOpenAssistant}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm cursor-pointer"
            id="header-ai-assistant-btn"
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            AI Asistan
          </button>

          <span className="hidden sm:inline-block font-mono text-xs text-gray-400 hover:text-blue-600 cursor-pointer">
            TR/EN
          </span>

          {currentUser ? (
            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              <div 
                onClick={() => setActiveTab('dashboard')} 
                className="flex items-center space-x-3 cursor-pointer group text-right"
                id="header-profile-btn"
              >
                <div className="hidden sm:block">
                  <p className="text-xs font-semibold text-slate-800 group-hover:text-blue-600 transition-colors">
                    {currentUser.fullName}
                  </p>
                  <p className="text-[10px] text-slate-500 -mt-0.5 font-medium">
                    {currentUser.role === 'admin' ? 'Yönetici' : 'Destek Profil'}
                  </p>
                </div>
                <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs border border-blue-200 transition-transform group-hover:scale-105">
                  {currentUser.fullName && currentUser.fullName.split(' ').length > 0 
                    ? currentUser.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() 
                    : 'U'}
                </div>
              </div>
              <button 
                onClick={onLogout}
                className="p-2 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
                title="Çıkış Yap"
                id="header-logout-btn"
              >
                <LogOut className="w-4.5 h-4.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="font-sans text-xs font-bold text-gray-700 hover:text-blue-600 px-3 py-2 transition-colors"
                id="header-login-trigger"
              >
                Giriş Yap
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="premium-btn text-white font-sans text-xs font-bold px-4 py-2 rounded-lg transition-transform scale-95 active:scale-90"
                id="header-register-trigger"
              >
                Kayıt Ol
              </button>
            </div>
          )}
        </div>
        
      </div>
    </nav>
  );
}

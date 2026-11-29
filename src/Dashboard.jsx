import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import BalanceCard from './components/BalanceCard';
import ActiveOrders from './components/ActiveOrders';
import Announcements from './components/Announcements';
import QuickActions from './components/QuickActions';
import BottomNav from './components/BottomNav';
import InteractiveAppTour from './components/InteractiveAppTour';
import { supabase } from './supabase';
import { useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from './context/LanguageContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const [isAdmin, setIsAdmin] = useState(false);
  const [showTour, setShowTour] = useState(false);

  useEffect(() => {
    // Sadece bir kerelik ilk girişte veya kullanıcı ayarlardan başlattığında (?tour=true) aç
    const hasSeenTour = localStorage.getItem('ad_onboarding_shown') === 'true';
    const isForceTour = location.search.includes('tour=true');

    if (isForceTour) {
      setShowTour(true);
      // URL'deki ?tour=true parametresini hemen temizle ki tekrar girişlerde veya yenilemede kalmasın
      try {
        window.history.replaceState({}, '', window.location.pathname);
      } catch (e) {}
    } else if (!hasSeenTour) {
      // İlk girişte göster ve anında kaydedildi olarak işaretle (bir daha asla otomatik açılmaz)
      localStorage.setItem('ad_onboarding_shown', 'true');
      setShowTour(true);
    }
  }, [location.search]);

  useEffect(() => {
    // Check auth
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) {
        navigate('/login');
        return;
      }
      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single();
      if (profile && profile.role === 'admin') {
        setIsAdmin(true);
      }
    });

    // Listen to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate('/login');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#07090e] font-sans text-slate-800 dark:text-white antialiased flex flex-col min-h-screen select-none transition-colors duration-300">
      <Header showAdminButton={true} />
      
      <main className="flex flex-col relative w-full page-container px-4 max-w-lg mx-auto space-y-5">
        <BalanceCard />

        {/* Admin Paneli Hızlı Erişim (Sadece Yöneticilere Görünür) */}
        {isAdmin && (
          <div className="bg-amber-500/10 border border-[#C5A059]/40 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <button 
                onClick={() => navigate('/admin')}
                className="flex items-center gap-2 group text-left"
              >
                <span className="material-symbols-outlined text-[#C5A059] text-[20px]">admin_panel_settings</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider group-hover:text-[#C5A059] transition-colors">
                  {t('adminCenter')}
                </span>
                <span className="material-symbols-outlined text-[#C5A059] text-[16px] group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
              </button>
              <button
                onClick={() => navigate('/admin')}
                className="text-[10px] bg-[#C5A059] text-slate-950 font-black px-2.5 py-0.5 rounded-full shadow-sm active:scale-95 transition-all"
              >
                {t('adminPanel')}
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button 
                onClick={() => navigate('/admin/laundry')} 
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 text-xs font-bold text-slate-800 dark:text-white shadow-sm active:scale-95 transition-all text-left"
              >
                <span className="material-symbols-outlined text-blue-500 text-[18px]">local_laundry_service</span>
                <span className="truncate">{t('laundry')}</span>
              </button>
              <button 
                onClick={() => navigate('/admin/balance')} 
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 text-xs font-bold text-slate-800 dark:text-white shadow-sm active:scale-95 transition-all text-left"
              >
                <span className="material-symbols-outlined text-emerald-500 text-[18px]">account_balance_wallet</span>
                <span className="truncate">{t('finance')}</span>
              </button>
              <button 
                onClick={() => navigate('/admin/students')} 
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 text-xs font-bold text-slate-800 dark:text-white shadow-sm active:scale-95 transition-all text-left"
              >
                <span className="material-symbols-outlined text-amber-500 text-[18px]">group</span>
                <span className="truncate">{t('students')}</span>
              </button>
              <button 
                onClick={() => navigate('/admin/lost-laundry')} 
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 text-xs font-bold text-slate-800 dark:text-white shadow-sm active:scale-95 transition-all text-left"
              >
                <span className="material-symbols-outlined text-pink-500 text-[18px]">checkroom</span>
                <span className="truncate">{t('lostItems')}</span>
              </button>
              <button 
                onClick={() => navigate('/admin/support')} 
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 text-xs font-bold text-slate-800 dark:text-white shadow-sm active:scale-95 transition-all text-left"
              >
                <span className="material-symbols-outlined text-purple-500 text-[18px]">confirmation_number</span>
                <span className="truncate">{t('supportTickets')}</span>
              </button>
              <button 
                onClick={() => navigate('/admin/announcements')} 
                className="flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 text-xs font-bold text-slate-800 dark:text-white shadow-sm active:scale-95 transition-all text-left"
              >
                <span className="material-symbols-outlined text-rose-500 text-[18px]">campaign</span>
                <span className="truncate">Duyurular</span>
              </button>
            </div>
          </div>
        )}

        {/* Announcements shown compactly at the top */}
        <Announcements isCompact={true} />
        
        {/* Active orders component manages itself (returns null if empty) */}
        <ActiveOrders />

        <QuickActions />
        
      </main>

      <BottomNav />

      {/* İlk Giriş & Ayarlardan Başlatılan İnteraktif Tanıtım Turu */}
      <InteractiveAppTour 
        isOpen={showTour} 
        onClose={() => {
          setShowTour(false);
          if (location.search.includes('tour=true')) {
            navigate('/', { replace: true });
          }
        }} 
      />
    </div>
  );
};

export default Dashboard;

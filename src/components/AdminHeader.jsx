import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const AdminHeader = ({ title = 'YÖNETİCİ PANELİ', subtitle = 'Yurt Yönetim & Denetim Sistemi' }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: '/admin', label: 'Özet', icon: 'dashboard' },
    { path: '/admin/announcements', label: 'Duyurular', icon: 'campaign' },
    { path: '/admin/laundry', label: 'Çamaşırhane', icon: 'local_laundry_service' },
    { path: '/admin/balance', label: 'Kasa & Finans', icon: 'account_balance_wallet' },
    { path: '/admin/students', label: 'Talebeler', icon: 'group' },
    { path: '/admin/lost-laundry', label: 'Kayıp Eşya', icon: 'checkroom' },
    { path: '/admin/support', label: 'Destek', icon: 'confirmation_number' },
  ];

  return (
    <header className="sticky top-0 z-40 pt-safe bg-white/90 dark:bg-[#07090e]/95 backdrop-blur-xl border-b border-slate-200/80 dark:border-white/10 shadow-sm transition-colors duration-300">
      {/* Top Header Bar */}
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => navigate('/')}
            className="flex items-center justify-center w-9 h-9 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 active:scale-95 transition-all hover:bg-slate-200 dark:hover:bg-white/10 shrink-0"
            title="Ana Sayfaya Dön"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider truncate">
                {title}
              </h1>
              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-[#C5A059]/40 text-[#C5A059] text-[9px] font-extrabold tracking-widest uppercase shrink-0">
                ADMIN
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {subtitle}
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-[#C5A059]/30 text-[#C5A059] text-xs font-bold transition-all active:scale-95 shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]">home</span>
          <span className="hidden sm:inline">Uygulama</span>
        </button>
      </div>

      {/* Admin Nav Pill Strip */}
      <div className="max-w-4xl mx-auto px-2 pb-2.5 overflow-x-auto no-scrollbar flex items-center gap-1.5">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 shrink-0 active:scale-95 ${
                isActive
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-slate-950 shadow-md shadow-amber-500/20 font-black'
                  : 'bg-slate-100 dark:bg-white/5 border border-slate-200/80 dark:border-white/5 text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              <span className={`material-symbols-outlined text-[17px] ${isActive ? 'text-slate-950' : 'text-[#C5A059]'}`}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};

export default AdminHeader;

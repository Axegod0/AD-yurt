import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const QuickActions = () => {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col space-y-2.5">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-[17px] font-bold text-slate-900 dark:text-white tracking-tight">{t('quickServices')}</h2>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {/* Quick Action 1: Çamaşırhane (Links to Laundry Page) */}
        <Link to="/laundry" className="bg-white dark:bg-surface-card hover:bg-slate-50 dark:hover:bg-surface-card-subtle transition-all rounded-2xl dark:rounded-[20px] p-3.5 border border-slate-200/80 dark:border-border-dark shadow-sm dark:shadow-none flex flex-col justify-between active:scale-[0.98] group relative overflow-hidden duration-300 block">
          <div className="flex items-start justify-between">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-surface-card-subtle border border-amber-100 dark:border-[#C5A059]/25 flex items-center justify-center text-amber-600 dark:text-[#C5A059] group-hover:border-amber-300 dark:group-hover:border-[#C5A059]/50 transition-colors">
              <span className="material-symbols-outlined text-[22px]">local_laundry_service</span>
            </div>
            <span className="text-[10px] bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-500/20">{t('active')}</span>
          </div>
          <div className="mt-3">
            <h4 className="text-[13px] font-bold text-slate-900 dark:text-white leading-tight tracking-tight whitespace-nowrap">{t('laundry')}</h4>
            <div className="mt-2 pt-2 border-t border-slate-100 dark:border-border-dark/60 flex items-center justify-between text-[#C5A059] whitespace-nowrap">
              <span className="text-[11px] font-semibold tracking-tight">{t('takeQueue')}</span>
              <span className="material-symbols-outlined text-[14px] group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
            </div>
          </div>
        </Link>

        {/* Quick Action 2: Kayıp Çamaşır İlanları */}
        <Link to="/lost-laundry" className="bg-white dark:bg-surface-card hover:bg-slate-50 dark:hover:bg-surface-card-subtle transition-all rounded-2xl dark:rounded-[20px] p-3.5 border border-slate-200/80 dark:border-border-dark shadow-sm dark:shadow-none flex flex-col justify-between active:scale-[0.98] group relative overflow-hidden duration-300 block">
          <div className="flex items-start justify-between">
            <div className="w-11 h-11 rounded-2xl bg-purple-50 dark:bg-surface-card-subtle border border-purple-100 dark:border-purple-500/25 flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover:border-purple-300 transition-colors">
              <span className="material-symbols-outlined text-[22px]">dry_cleaning</span>
            </div>
            <span className="text-[10px] bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400 font-bold px-2 py-0.5 rounded-full border border-purple-200 dark:border-purple-500/20">{t('listings')}</span>
          </div>
          <div className="mt-3">
            <h4 className="text-[13px] font-bold text-slate-900 dark:text-white leading-tight tracking-tight whitespace-nowrap">{t('lostLaundry')}</h4>
            <div className="mt-2 pt-2 border-t border-slate-100 dark:border-border-dark/60 flex items-center justify-between text-[#C5A059] whitespace-nowrap">
              <span className="text-[11px] font-semibold tracking-tight">{t('viewItems')}</span>
              <span className="material-symbols-outlined text-[14px] group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default QuickActions;

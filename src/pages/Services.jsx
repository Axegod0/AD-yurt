import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import Header from '../components/Header';
import { useLanguage } from '../context/LanguageContext';

const Services = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const serviceCards = [
    {
      id: 'laundry',
      title: 'Çamaşırhane',
      description: 'Yıkama makinesi seçin, deterjan ve program belirleyip kolayca randevu sırası alın.',
      icon: 'local_laundry_service',
      badge: 'Aktif',
      badgeColor: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20',
      iconBg: 'bg-amber-50 dark:bg-[#C5A059]/10 border-amber-200/60 dark:border-[#C5A059]/20 text-[#C5A059]',
      path: '/laundry'
    },
    {
      id: 'lost-laundry',
      title: 'Kayıp Çamaşır',
      description: 'Makinelerde veya sepetlerde unutulan çamaşırları inceleyin, ceza ödeyip geri alın.',
      icon: 'dry_cleaning',
      badge: 'İlanlar',
      badgeColor: 'bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400 border-purple-200 dark:border-purple-500/20',
      iconBg: 'bg-purple-50 dark:bg-purple-500/10 border-purple-200/60 dark:border-purple-500/20 text-purple-600 dark:text-purple-400',
      path: '/lost-laundry'
    },
    {
      id: 'support-ticket',
      title: 'Destek & Talep',
      description: 'Oda arızaları, elektrik, sıhhi tesisat veya temizlik taleplerinizi doğrudan iletin.',
      icon: 'build_circle',
      badge: 'Hızlı Çözüm',
      badgeColor: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400 border-blue-200 dark:border-blue-500/20',
      iconBg: 'bg-blue-50 dark:bg-blue-500/10 border-blue-200/60 dark:border-blue-500/20 text-blue-600 dark:text-blue-400',
      path: '/create-ticket'
    },
    {
      id: 'balance-ops',
      title: 'Bakiye İşlemleri',
      description: 'AD Coin geçmişinizi, yükleme ve harcama detaylarınızı güvenle görüntüleyin.',
      icon: 'account_balance_wallet',
      badge: 'AD Coin',
      badgeColor: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-[#C5A059] border-amber-200 dark:border-[#C5A059]/20',
      iconBg: 'bg-amber-50 dark:bg-amber-500/10 border-amber-200/60 dark:border-[#C5A059]/20 text-[#C5A059]',
      path: '/transactions'
    },
    {
      id: 'my-orders',
      title: 'Siparişlerim',
      description: 'Aktif yıkama süreçlerinizi takip edin, bekleyen siparişlerinizi iptal edip iade alın.',
      icon: 'receipt_long',
      badge: 'Takip',
      badgeColor: 'bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300 border-slate-200 dark:border-white/10',
      iconBg: 'bg-slate-100 dark:bg-white/5 border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-200',
      path: '/orders'
    }
  ];

  return (
    <div className="bg-[#f8fafc] dark:bg-[#07090e] text-slate-800 dark:text-white font-body-md flex flex-col min-h-screen selection:bg-brand-gold selection:text-white transition-colors duration-300">
      <Header title={t('services')} />

      <main className="flex flex-col relative w-full page-container px-4 max-w-lg mx-auto min-h-screen">
        <div className="flex flex-col w-full space-y-4 pt-1 pb-10">

          {/* Header Title Section */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-4 rounded-full bg-[#C5A059]"></span>
              <h2 className="font-bold text-sm text-slate-900 dark:text-white uppercase tracking-wider">İşlem & Hizmet Kartları</h2>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">{serviceCards.length} Kart</span>
          </div>

          {/* Cards Grid: 1. Çamaşırhane, 2. Kayıp Çamaşır, 3. Destek Talep, 4. Bakiye İşlemleri, 5. Siparişlerim, 6. Tanıtım */}
          <div className="grid grid-cols-1 gap-3.5">
            {serviceCards.map((card) => (
              <div
                key={card.id}
                onClick={() => navigate(card.path)}
                className="group relative rounded-2xl bg-white dark:bg-[#0f1523] border border-slate-200/90 dark:border-white/5 p-4 shadow-sm hover:shadow-md active:scale-[0.98] transition-all flex flex-col justify-between overflow-hidden cursor-pointer"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className={`w-12 h-12 rounded-2xl ${card.iconBg} border flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-xs`}>
                      <span className="material-symbols-outlined text-[26px]">{card.icon}</span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-[15px] text-slate-900 dark:text-white tracking-tight truncate">
                          {card.title}
                        </h3>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${card.badgeColor}`}>
                          {card.badge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                        {card.description}
                      </p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-[#C5A059] group-hover:bg-amber-50 dark:group-hover:bg-[#C5A059]/10 transition-colors shrink-0 mt-0.5">
                    <span className="material-symbols-outlined text-[18px] group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </main>

      <BottomNav />
    </div>
  );
};

export default Services;

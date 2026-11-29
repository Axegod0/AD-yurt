import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { useLanguage } from '../context/LanguageContext';

const ActiveOrders = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [activeJobs, setActiveJobs] = useState([]);
  const [completedJob, setCompletedJob] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let subscription;

    const fetchOrders = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setLoading(false);
          return;
        }

        // 1. Aktif (Bekleyen veya Yıkanan) Siparişleri Çek
        const { data: activeData } = await supabase
          .from('laundry_orders')
          .select('*')
          .eq('user_id', user.id)
          .in('status', ['pending', 'active', 'washing'])
          .order('created_at', { ascending: false });

        if (activeData && activeData.length > 0) {
          setActiveJobs(activeData);
          setCompletedJob(null);
        } else {
          setActiveJobs([]);

          // 2. Eğer aktif sipariş yoksa, son 24 saatte tamamlanmış çamaşır bildirimi var mı bak
          // "Eğer yıkaması bittiyse sisteme gir çık yaptığı zaman kaybolsun (bir defa gördüyse yeterli)"
          // sessionStorage tarayıcı/oturum kapanıp açıldığında sıfırlanır, gir-çık yapıldığında kontrol edilir
          const { data: notifData } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', user.id)
            .eq('type', 'laundry')
            .order('created_at', { ascending: false })
            .limit(1);

          if (notifData && notifData.length > 0) {
            const latestNotif = notifData[0];
            const isCompleted = latestNotif.title?.includes('Hazır') || latestNotif.title?.includes('Tamam') || latestNotif.content?.includes('yıkandı');
            
            // Kullanıcı bu oturumda gir-çık yaptıysa (sessionStorage kontrolü)
            const sessionSeenKey = `ad_seen_completed_${latestNotif.id}`;
            const dismissedKey = `ad_dismissed_completed_${latestNotif.id}`;

            const isDismissed = localStorage.getItem(dismissedKey);
            const hasSeenInSession = sessionStorage.getItem(sessionSeenKey);

            // Eğer daha önce kalıcı olarak kapatılmadıysa ve bu oturumda ilk defa görüyorsa:
            if (isCompleted && !isDismissed) {
              if (!hasSeenInSession) {
                // Bu oturumda göster ve oturum damgasını vur
                sessionStorage.setItem(sessionSeenKey, 'true');
                setCompletedJob(latestNotif);
              } else {
                // Kullanıcı gir-çık yaptıysa veya sayfayı bu oturumda gördükten sonra yenilediyse
                // kullanıcı isteği: "sisteme gir çık yaptığı zaman kaybolsun yani bir defa gördüyse yeterli"
                // Eğer gir-çık kontrolü için session'da daha önce görülmüşse göstermiyoruz!
                setCompletedJob(null);
              }
            } else {
              setCompletedJob(null);
            }
          } else {
            setCompletedJob(null);
          }
        }
      } catch (err) {
        console.error("Error fetching order status:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();

    // Realtime abonelik: Admin siparişi başlattığında veya tamamladığında anında yansısın
    const setupRealtime = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        subscription = supabase
          .channel('active_orders_channel')
          .on('postgres_changes', { event: '*', schema: 'public', table: 'laundry_orders', filter: `user_id=eq.${user.id}` }, () => {
            fetchOrders();
          })
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, () => {
            fetchOrders();
          })
          .subscribe();
      }
    };

    setupRealtime();

    return () => {
      if (subscription) supabase.removeChannel(subscription);
    };
  }, []);

  const handleDismissCompleted = (notifId) => {
    localStorage.setItem(`ad_dismissed_completed_${notifId}`, 'true');
    setCompletedJob(null);
  };

  if (loading) return null;

  // Eğer sipariş yoksa bu panel tamamen gizli kalsın
  if (activeJobs.length === 0 && !completedJob) {
    return null;
  }

  // 1. TAMAMLANMIŞ SİPARİŞ DURUMU
  if (completedJob) {
    return (
      <div className="flex flex-col space-y-2 animate-fade-in">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-3.5 rounded-full bg-emerald-500"></span>
            <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              {t('orderStatus')}
            </h2>
          </div>
          <button
            onClick={() => handleDismissCompleted(completedJob.id)}
            className="text-[11px] font-bold text-slate-400 hover:text-slate-600 dark:hover:text-white flex items-center gap-0.5"
          >
            <span>{t('close')}</span>
            <span className="material-symbols-outlined text-[14px]">close</span>
          </button>
        </div>

        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-950/40 to-teal-950/30 border border-emerald-500/40 p-4 shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">task_alt</span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-xs sm:text-sm font-extrabold text-white truncate">
                  {completedJob.title || t('laundryReady')}
                </h3>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950">
                  {t('statusCompleted')}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 truncate mt-0.5">
                {completedJob.content || t('orderReadySub')}
              </p>
            </div>
          </div>

          <button
            onClick={() => handleDismissCompleted(completedJob.id)}
            className="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black shadow-sm shrink-0 active:scale-95 transition-all"
          >
            {t('claimedBtn')}
          </button>
        </div>
      </div>
    );
  }

  // 2. AKTİF VEYA BEKLEYEN SİPARİŞLER
  const primaryJob = activeJobs[0];
  const isWashing = primaryJob.status === 'active' || primaryJob.status === 'washing';

  return (
    <div className="flex flex-col space-y-2 animate-fade-in">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={`w-1.5 h-3.5 rounded-full ${isWashing ? 'bg-blue-500' : 'bg-amber-500'}`}></span>
          <h2 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            {t('orderStatus')}
          </h2>
        </div>
        <Link to="/orders" className="text-xs font-bold text-[#C5A059] hover:underline flex items-center gap-0.5">
          <span>{t('detail')} ({activeJobs.length})</span>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
        </Link>
      </div>

      <div
        onClick={() => navigate('/orders')}
        className={`relative overflow-hidden rounded-2xl p-4 border transition-all cursor-pointer active:scale-[0.99] shadow-sm flex items-center justify-between gap-3 ${
          isWashing
            ? 'bg-gradient-to-r from-blue-950/40 to-indigo-950/30 border-blue-500/40'
            : 'bg-gradient-to-r from-amber-950/40 to-slate-900 border-amber-500/40'
        }`}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
            isWashing
              ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
              : 'bg-amber-500/20 text-[#C5A059] border-amber-500/30'
          }`}>
            <span className={`material-symbols-outlined text-[24px] ${isWashing ? 'animate-spin' : ''}`}>
              {isWashing ? 'cyclone' : 'hourglass_top'}
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs sm:text-sm font-extrabold text-white truncate">
                {isWashing ? t('laundryWashing') : t('laundryWaiting')}
              </h3>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                isWashing ? 'bg-blue-500 text-white' : 'bg-amber-500 text-slate-950'
              }`}>
                {isWashing ? t('statusWashing') : t('statusWaiting')}
              </span>
            </div>
            <p className="text-[11px] text-slate-300 truncate mt-0.5">
              Raf/Sepet: <strong className="text-white">{primaryJob.station || 'Belirtilmedi'}</strong> • {primaryJob.mode || 'Standart'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-slate-400 shrink-0">
          <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
        </div>
      </div>
    </div>
  );
};

export default ActiveOrders;

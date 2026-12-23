import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import AdminHeader from '../components/AdminHeader';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    pendingLaundry: 0,
    activeLaundry: 0,
    totalStudents: 0,
    openTickets: 0,
    coffeeBalance: 0,
    totalCirculatingBalance: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);

  useEffect(() => {
    checkAdminAndFetch();
  }, []);

  const checkAdminAndFetch = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/login');
        return;
      }

      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (!profile || profile.role !== 'admin') {
        navigate('/');
        return;
      }

      // Fetch metrics in parallel
      const [
        laundryRes,
        usersRes,
        ticketsRes,
        coffeeRes
      ] = await Promise.all([
        supabase.from('laundry_orders').select('id, status, basket_type, detergent_type, station, created_at, users:user_id(full_name, room_number)').in('status', ['pending', 'active', 'washing']).order('created_at', { ascending: true }),
        supabase.from('users').select('id, balance'),
        supabase.from('support_tickets').select('id, status').eq('status', 'open'),
        supabase.from('transactions').select('type, amount').in('type', ['coffee_payment', 'coffee_expense'])
      ]);

      const laundryOrders = laundryRes.data || [];
      const pendingCount = laundryOrders.filter(o => o.status === 'pending').length;
      const activeCount = laundryOrders.filter(o => o.status === 'active' || o.status === 'washing').length;

      const usersData = usersRes.data || [];
      const totalBalance = usersData.reduce((acc, u) => acc + (Number(u.balance) || 0), 0);

      const coffeeTx = coffeeRes.data || [];
      const coffeeBalance = coffeeTx.reduce((acc, t) => {
        const amt = Math.abs(Number(t.amount) || 0);
        return t.type === 'coffee_payment' ? acc + amt : acc - amt;
      }, 0);

      setStats({
        pendingLaundry: pendingCount,
        activeLaundry: activeCount,
        totalStudents: usersData.length,
        openTickets: (ticketsRes.data || []).length,
        coffeeBalance,
        totalCirculatingBalance: totalBalance
      });

      setRecentOrders(laundryOrders.slice(0, 4));
    } catch (err) {
      console.error('Admin fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#07090e] font-sans text-slate-800 dark:text-white antialiased min-h-screen flex flex-col transition-colors duration-300">
      <AdminHeader title="YÖNETİCİ MERKEZİ" subtitle="Yurt & Çamaşırhane Yönetimi" />

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 space-y-6 pb-safe pb-10">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#121929] via-[#0d121d] to-[#080b12] border border-[#C5A059]/30 p-5 sm:p-6 shadow-xl shadow-black/30">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#C5A059]/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="material-symbols-outlined text-[#C5A059] text-[22px]">admin_panel_settings</span>
                <span className="text-xs font-bold text-[#C5A059] uppercase tracking-wider">Yönetici Kontrol Paneli</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white">Yurt & Sistem Durumu</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Çamaşırhane sırası, bakiye işlemleri ve talebe taleplerini buradan yönetebilirsiniz.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={checkAdminAndFetch}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-white text-xs font-bold transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[16px]">refresh</span>
                <span>Yenile</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick KPI Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {/* Çamaşırhane */}
          <div
            onClick={() => navigate('/admin/laundry')}
            className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 hover:border-blue-500/50 shadow-sm transition-all duration-200 cursor-pointer active:scale-95 group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]">local_laundry_service</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500">
                {stats.pendingLaundry} Bekleyen
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {stats.pendingLaundry + stats.activeLaundry}
            </div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-between mt-1">
              <span>Sıradaki Çamaşırlar</span>
              <span className="material-symbols-outlined text-[16px] text-slate-400 group-hover:translate-x-1 transition-transform">chevron_right</span>
            </div>
          </div>

          {/* Kasa & Bakiye */}
          <div
            onClick={() => navigate('/admin/balance')}
            className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 hover:border-emerald-500/50 shadow-sm transition-all duration-200 cursor-pointer active:scale-95 group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]">account_balance_wallet</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500">
                Kasa
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {stats.totalCirculatingBalance.toLocaleString('tr-TR')}
            </div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-between mt-1">
              <span>Dolaşımdaki AD Coin</span>
              <span className="material-symbols-outlined text-[16px] text-slate-400 group-hover:translate-x-1 transition-transform">chevron_right</span>
            </div>
          </div>

          {/* Talebeler */}
          <div
            onClick={() => navigate('/admin/students')}
            className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 hover:border-amber-500/50 shadow-sm transition-all duration-200 cursor-pointer active:scale-95 group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-[#C5A059] flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]">group</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-[#C5A059]">
                Kayıtlı
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {stats.totalStudents}
            </div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-between mt-1">
              <span>Talebe Rehberi</span>
              <span className="material-symbols-outlined text-[16px] text-slate-400 group-hover:translate-x-1 transition-transform">chevron_right</span>
            </div>
          </div>

          {/* Kahve Köşesi Kasası */}
          <div
            onClick={() => navigate('/admin/coffee')}
            className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 hover:border-amber-500/50 shadow-sm transition-all duration-200 cursor-pointer active:scale-95 group"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]">coffee</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500">
                Ayrı Kasa
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {stats.coffeeBalance.toLocaleString('tr-TR')}
            </div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-between mt-1">
              <span>Kahve Köşesi Kasası</span>
              <span className="material-symbols-outlined text-[16px] text-slate-400 group-hover:translate-x-1 transition-transform">chevron_right</span>
            </div>
          </div>

          {/* Destek Talepleri */}
          <div
            onClick={() => navigate('/admin/support')}
            className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 hover:border-purple-500/50 shadow-sm transition-all duration-200 cursor-pointer active:scale-95 group col-span-2 sm:col-span-1"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]">confirmation_number</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-500">
                {stats.openTickets} Açık
              </span>
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {stats.openTickets}
            </div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-between mt-1">
              <span>Destek Talepleri</span>
              <span className="material-symbols-outlined text-[16px] text-slate-400 group-hover:translate-x-1 transition-transform">chevron_right</span>
            </div>
          </div>
        </div>

        {/* Quick Management Short-Cuts */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-1">
            Hızlı Yönetim İşlemleri
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/admin/laundry')}
              className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 hover:border-[#C5A059]/50 shadow-sm text-left transition-all active:scale-[0.98]"
            >
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">local_laundry_service</span>
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Çamaşırhane Sırası & İşlemler</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Sıradaki sepetleri yıka, rafa kaldır veya iade et</p>
              </div>
              <span className="material-symbols-outlined text-slate-400">arrow_forward</span>
            </button>

            <button
              onClick={() => navigate('/admin/balance')}
              className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 hover:border-[#C5A059]/50 shadow-sm text-left transition-all active:scale-[0.98]"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">add_card</span>
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Hızlı Bakiye Yükle & Kasa</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">100, 200 veya özel miktar AD Coin yükle, giderleri gir</p>
              </div>
              <span className="material-symbols-outlined text-slate-400">arrow_forward</span>
            </button>

            <button
              onClick={() => navigate('/admin/coffee')}
              className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 hover:border-[#C5A059]/50 shadow-sm text-left transition-all active:scale-[0.98]"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">coffee</span>
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Kahve Köşesi Kasası</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Ana kasadan ayrı kahve gelir ve giderlerini yönet</p>
              </div>
              <span className="material-symbols-outlined text-slate-400">arrow_forward</span>
            </button>

            <button
              onClick={() => navigate('/admin/students')}
              className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 hover:border-[#C5A059]/50 shadow-sm text-left transition-all active:scale-[0.98]"
            >
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-[#C5A059] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">person_add</span>
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Talebe Listesi & Yeni Kayıt</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Talebe ara, oda ve bakiye bilgisi güncelle</p>
              </div>
              <span className="material-symbols-outlined text-slate-400">arrow_forward</span>
            </button>

            <button
              onClick={() => navigate('/admin/announcements')}
              className="flex items-center gap-3.5 p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 hover:border-[#C5A059]/50 shadow-sm text-left transition-all active:scale-[0.98]"
            >
              <div className="w-12 h-12 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[24px]">campaign</span>
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Duyuru Yayınla & Yönet</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Banner afiş yükle (1200x450 px) ve duyuru paylaş</p>
              </div>
              <span className="material-symbols-outlined text-slate-400">arrow_forward</span>
            </button>
          </div>
        </div>

        {/* Live Pending Queue Preview */}
        {recentOrders.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                İlk Sırada Bekleyen Çamaşırlar (En Eski Siparişler)
              </h3>
              <button
                onClick={() => navigate('/admin/laundry')}
                className="text-xs font-bold text-[#C5A059] hover:underline flex items-center gap-0.5"
              >
                <span>Hepsini Gör ({stats.pendingLaundry + stats.activeLaundry})</span>
                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
              </button>
            </div>

            <div className="space-y-2">
              {recentOrders.map((order, idx) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-3.5 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 shadow-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-xl bg-[#C5A059]/10 text-[#C5A059] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px]">local_laundry_service</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {order.users?.full_name || 'İsimsiz Talebe'}
                        </span>
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-white/5 px-1.5 py-0.5 rounded">
                          Oda: {order.users?.room_number || '-'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="font-semibold text-blue-500">Raf/Sepet: {order.station || 'Belirtilmedi'}</span>
                        <span>•</span>
                        <span>{order.basket_type || 'Standart'}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => navigate('/admin/laundry')}
                    className="px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 text-xs font-bold transition-all active:scale-95 shrink-0"
                  >
                    Yönet
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;

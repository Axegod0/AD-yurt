import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import AdminHeader from '../components/AdminHeader';

const AdminLaundryOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Cancel / Refund Modal state
  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [isRefunding, setIsRefunding] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = '/login';
        return;
      }
      const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single();
      if (!profile || profile.role !== 'admin') {
        window.location.href = '/';
        return;
      }

      // Adalet Şaşmasın: En eski sipariş EN ÜSTTE gözükür (ascending: true)
      const { data, error } = await supabase
        .from('laundry_orders')
        .select(`
          *,
          users:user_id (id, full_name, room_number, email)
        `)
        .in('status', ['pending', 'active', 'washing'])
        .order('created_at', { ascending: true });

      if (!error && data) {
        setOrders(data);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();

    // Subscribe to realtime updates
    const subscription = supabase
      .channel('admin_laundry_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'laundry_orders' }, () => {
        fetchOrders();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  // 1. ADIM: "Yıkamaya Başla"
  const handleStartWashing = async (order) => {
    try {
      const { error } = await supabase
        .from('laundry_orders')
        .update({ 
          status: 'active', 
          progress_percentage: 15,
          progress_label: 'Yıkanıyor',
          started_at: new Date().toISOString()
        })
        .eq('id', order.id);

      if (!error) {
        await supabase.from('notifications').insert([{
          user_id: order.user_id,
          type: 'laundry',
          icon: 'cyclone',
          title: 'Çamaşırınız Yıkanıyor',
          content: `${order.station || 'Sepetiniz'} için yıkama işlemi başlatıldı.`
        }]);
        fetchOrders();
      } else {
        alert('İşlem başlatılırken hata oluştu: ' + error.message);
      }
    } catch (err) {
      alert('Hata: ' + err.message);
    }
  };

  // 2. ADIM: "Yıkandı / Rafta" -> Kart listeden kaybolur
  const handleCompleteWashing = async (order) => {
    const confirmed = window.confirm(
      `"${order.users?.full_name || 'Öğrenci'}" adlı talebenin çamaşırı yıkandı olarak işaretlenecek ve rafa alınacak. Onaylıyor musunuz?`
    );
    if (!confirmed) return;

    try {
      // 1. İstasyonu boşa çıkar
      const stationNum = parseInt((order.station || '').replace(/\D/g, ''));
      if (stationNum) {
        try { 
          await supabase.from('stations').update({ status: 'available' }).eq('id', stationNum); 
        } catch (e) {
          console.warn("Station update error:", e);
        }
      }

      // 2. Öğrenciye bildirim ekle
      await supabase.from('notifications').insert([{
        user_id: order.user_id,
        type: 'laundry',
        icon: 'check_circle',
        title: 'Çamaşırınız Hazır!',
        content: `Çamaşırınız yıkandı. İstasyon/Raf: ${order.station || 'Çamaşırhane'} üzerinden teslim alabilirsiniz.`
      }]);

      // 3. Siparişi sil (kart anında kaybolur)
      const { error } = await supabase.from('laundry_orders').delete().eq('id', order.id);
      if (error) {
        alert('Hata: ' + error.message);
      } else {
        fetchOrders();
      }
    } catch (err) {
      alert('İşlem tamamlanırken hata: ' + err.message);
    }
  };

  // 3. İPTAL & İADE MODALINI AÇ
  const openCancelModal = (order) => {
    setCancelModalOrder(order);
    setCancelReason('');
  };

  // 4. İPTAL & İADEYİ TAMAMLA
  const handleConfirmRefund = async () => {
    if (!cancelModalOrder) return;
    if (!cancelReason.trim()) {
      alert('Lütfen iptal ve iade nedenini belirtin.');
      return;
    }

    setIsRefunding(true);
    try {
      const order = cancelModalOrder;
      const { data: { user: adminUser } } = await supabase.auth.getUser();
      const refundAmount = Number(order.cost) || 0;
      const reasonText = cancelReason.trim();

      // RPC ile atomik iade dene
      let rpcSuccess = false;
      if (refundAmount > 0) {
        try {
          const { error: rpcErr } = await supabase.rpc('process_refund', {
            user_id_param: order.user_id,
            refund_amount: refundAmount,
            admin_id_param: adminUser ? adminUser.id : null,
            description_text: `Sipariş İptali İadesi (${reasonText})`
          });
          if (!rpcErr) {
            rpcSuccess = true;
          } else {
            console.warn("RPC failed, falling back to manual refund:", rpcErr);
          }
        } catch (e) {
          console.warn("RPC call error:", e);
        }

        // RPC başarısız olursa doğrudan users ve transactions tablosuna yaz
        if (!rpcSuccess) {
          const { data: userData } = await supabase.from('users').select('balance').eq('id', order.user_id).single();
          const currentBal = Number(userData?.balance) || 0;
          await supabase.from('users').update({ balance: currentBal + refundAmount }).eq('id', order.user_id);
          
          await supabase.from('transactions').insert([{
            user_id: order.user_id,
            amount: refundAmount,
            type: 'refund',
            description: `Sipariş İptal İadesi: ${reasonText}`
          }]);
        }
      }

      // Öğrenciye bildirim gönder
      await supabase.from('notifications').insert([{
        user_id: order.user_id,
        type: 'laundry',
        icon: 'cancel',
        title: 'Sipariş İptal Edildi & İade Yapıldı',
        content: `Çamaşırhane siparişiniz iptal edildi. Neden: "${reasonText}". ${refundAmount} AD Coin hesabınıza iade edildi.`
      }]);

      // İstasyonu boşa çıkar
      const stationNum = parseInt((order.station || '').replace(/\D/g, ''));
      if (stationNum) {
        try { await supabase.from('stations').update({ status: 'available' }).eq('id', stationNum); } catch (e) {}
      }

      // Siparişi sil
      await supabase.from('laundry_orders').delete().eq('id', order.id);

      setCancelModalOrder(null);
      setCancelReason('');
      fetchOrders();
    } catch (err) {
      alert('İade ve iptal işlemi sırasında hata oluştu: ' + err.message);
    } finally {
      setIsRefunding(false);
    }
  };

  // Filtreleme ve arama
  const filteredOrders = orders.filter(order => {
    // Sekme filtresi
    if (activeFilter === 'pending' && order.status !== 'pending') return false;
    if (activeFilter === 'active' && order.status !== 'active' && order.status !== 'washing') return false;

    // Arama filtresi (öğrenci adı, oda, istasyon)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const name = (order.users?.full_name || '').toLowerCase();
      const room = (order.users?.room_number || '').toLowerCase();
      const station = (order.station || '').toLowerCase();
      return name.includes(q) || room.includes(q) || station.includes(q);
    }
    return true;
  });

  const pendingCount = orders.filter(o => o.status === 'pending').length;
  const activeCount = orders.filter(o => o.status === 'active' || o.status === 'washing').length;

  const formatWaitTime = (createdAt) => {
    if (!createdAt) return '';
    const diffMs = new Date() - new Date(createdAt);
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Yeni verildi';
    if (diffMins < 60) return `${diffMins} dk önce`;
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;
    return `${hours} sa ${mins} dk önce`;
  };

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#07090e] font-sans text-slate-800 dark:text-white antialiased min-h-screen flex flex-col transition-colors duration-300">
      <AdminHeader title="ÇAMAŞIRHANE YÖNETİMİ" subtitle="Canlı Sıra & Sepet Takip Sistemi" />

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 space-y-4 pb-safe pb-10">
        {/* Kontrol & Arama Çubuğu */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          {/* Sekmeler */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-200/80 dark:bg-white/5 rounded-2xl border border-slate-300/50 dark:border-white/10 shrink-0">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFilter === 'all'
                  ? 'bg-white dark:bg-[#0e1422] text-[#C5A059] shadow-sm font-black'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Tümü ({orders.length})
            </button>
            <button
              onClick={() => setActiveFilter('pending')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFilter === 'pending'
                  ? 'bg-white dark:bg-[#0e1422] text-amber-500 shadow-sm font-black'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>Bekleyen ({pendingCount})</span>
            </button>
            <button
              onClick={() => setActiveFilter('active')}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFilter === 'active'
                  ? 'bg-white dark:bg-[#0e1422] text-blue-500 shadow-sm font-black'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              <span>Yıkanıyor ({activeCount})</span>
            </button>
          </div>

          {/* Arama Input */}
          <div className="relative flex-1 max-w-sm">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Talebe adı, oda veya raf ara..."
              className="w-full pl-9 pr-8 py-2 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#C5A059]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Bilgilendirme Notu */}
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-1">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[#C5A059] text-[16px]">balance</span>
            <span><strong>Adalet Kuralı:</strong> En erken sipariş veren sepet daima en üsttedir.</span>
          </div>
          <button
            onClick={fetchOrders}
            className="flex items-center gap-1 text-[#C5A059] hover:underline font-bold"
          >
            <span className="material-symbols-outlined text-[14px]">refresh</span>
            <span>Yenile</span>
          </button>
        </div>

        {/* Sipariş Listesi */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <div className="w-8 h-8 border-2 border-[#C5A059] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-400">Çamaşırhane sırası yükleniyor...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 rounded-3xl p-6 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-400">
              <span className="material-symbols-outlined text-[32px]">local_laundry_service</span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Şu An Çamaşır Sırası Yok</h3>
              <p className="text-xs text-slate-400 mt-1">
                {searchQuery ? 'Aramanıza uygun sipariş bulunamadı.' : 'Talebelerden yeni sipariş geldiğinde canlı olarak burada belirecektir.'}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((order, index) => {
              const isPending = order.status === 'pending';
              const isWashing = order.status === 'active' || order.status === 'washing';
              const hasOwnDetergent =
                (order.mode || '').includes('Kendi Deterjanı') ||
                (order.progress_label || '').includes('Kendi Deterjanı');

              return (
                <div
                  key={order.id}
                  className={`relative overflow-hidden rounded-3xl p-4 sm:p-5 border transition-all duration-200 bg-white dark:bg-[#0e1422] shadow-sm ${
                    isPending
                      ? 'border-amber-500/40 hover:border-amber-500'
                      : 'border-blue-500/40 hover:border-blue-500'
                  }`}
                >
                  {/* Sol Kenar Durum Çizgisi */}
                  <div
                    className={`absolute left-0 top-0 bottom-0 w-1.5 ${
                      isPending ? 'bg-amber-500' : 'bg-blue-500'
                    }`}
                  />

                  {/* Üst Satır: Talebe Adı & Oda, Durum & Tutar */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
                          {order.users?.full_name || 'İsimsiz Talebe'}
                        </h4>
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-[#C5A059]/30 text-[#C5A059] text-[11px] font-bold shrink-0">
                          Oda: {order.users?.room_number || '-'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        Veriliş: {formatWaitTime(order.created_at)}
                      </p>
                    </div>

                    {/* Durum Rozeti & Ücret */}
                    <div className="text-right shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                          isPending
                            ? 'bg-amber-500/15 text-amber-500 border border-amber-500/30'
                            : 'bg-blue-500/15 text-blue-500 border border-blue-500/30'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${isPending ? 'bg-amber-500 animate-pulse' : 'bg-blue-500'}`} />
                        {isPending ? 'Sırada Bekliyor' : 'Yıkanıyor'}
                      </span>
                      <div className="text-xs font-black text-[#C5A059] mt-1">
                        {order.cost || 40} AD Coin
                      </div>
                    </div>
                  </div>

                  {/* Orta Bilgi Kartları: Taşmayacak Esnek & Alt Alta Düzen */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-white/5 text-xs mb-4">
                    {/* Sepet / Raf No */}
                    <div className="flex items-center gap-2 flex-1 min-w-0 bg-white dark:bg-white/5 p-2 rounded-xl border border-slate-200/50 dark:border-white/5">
                      <div className="w-7 h-7 rounded-lg bg-amber-500/15 text-[#C5A059] flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[16px]">shelves</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-tight">Raf / Sepet</span>
                        <span className="font-extrabold text-slate-900 dark:text-white block truncate">
                          {order.station || 'Belirtilmedi'}
                        </span>
                      </div>
                    </div>

                    {/* Yıkama Modu */}
                    <div className="flex items-center gap-2 flex-1 min-w-0 bg-white dark:bg-white/5 p-2 rounded-xl border border-slate-200/50 dark:border-white/5">
                      <div className="w-7 h-7 rounded-lg bg-blue-500/15 text-blue-500 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[16px]">cyclone</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-tight">Yıkama Modu</span>
                        <span className="font-extrabold text-slate-900 dark:text-white block truncate">
                          {order.mode || order.basket_type || 'Standart'}
                        </span>
                      </div>
                    </div>

                    {/* Yumuşatıcı */}
                    <div className="flex items-center gap-2 flex-1 min-w-0 bg-white dark:bg-white/5 p-2 rounded-xl border border-slate-200/50 dark:border-white/5">
                      <div className="w-7 h-7 rounded-lg bg-pink-500/15 text-pink-500 flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[16px]">spa</span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[9px] uppercase font-bold text-slate-400 block tracking-tight">Yumuşatıcı</span>
                        <span className={`block truncate ${hasOwnDetergent ? 'font-black text-emerald-600 dark:text-emerald-400' : 'font-extrabold text-slate-900 dark:text-white'}`}>
                          {hasOwnDetergent ? 'SADECE KENDİ YUMUŞATICISI' : (order.softener || order.detergent_type || 'Yok')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Kendi Deterjanı Uyarısı (Sepette Deterjan Varsa) */}
                  {hasOwnDetergent && (
                    <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/35 flex items-center gap-2.5 text-emerald-700 dark:text-emerald-300">
                      <span className="material-symbols-outlined text-[20px] text-emerald-500 shrink-0">cleaning_services</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-black uppercase tracking-wide leading-tight">
                          KENDİ DETERJANI • SADECE KENDİ YUMUŞATICISI (7 AD Coin)
                        </div>
                        <div className="text-[11px] font-bold opacity-95 leading-snug mt-0.5">
                          Talebe sepete kendi deterjanını bırakmıştır. Yurt deterjanı / yumuşatıcısı eklemeyin.
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Alt İşlem Butonları */}
                  <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                    {/* İptal & İade Butonu */}
                    <button
                      onClick={() => openCancelModal(order)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 text-xs font-bold transition-all active:scale-95"
                    >
                      <span className="material-symbols-outlined text-[16px]">cancel</span>
                      <span>İptal & İade</span>
                    </button>

                    {/* Durum İlerleme Butonları */}
                    <div className="flex items-center gap-2">
                      {isPending ? (
                        /* 1. ADIM: Yıkamaya Başla */
                        <button
                          onClick={() => handleStartWashing(order)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-extrabold shadow-md shadow-blue-500/20 transition-all active:scale-95"
                        >
                          <span className="material-symbols-outlined text-[18px]">play_arrow</span>
                          <span>Yıkamaya Başla</span>
                        </button>
                      ) : (
                        /* 2. ADIM: Yıkandı / Rafta -> Kart Kaybolur */
                        <button
                          onClick={() => handleCompleteWashing(order)}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-extrabold shadow-md shadow-emerald-500/20 transition-all active:scale-95"
                        >
                          <span className="material-symbols-outlined text-[18px]">check_circle</span>
                          <span>Yıkandı / Rafta (Bitir)</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* İPTAL & İADE MODAL / POP-UP */}
      {cancelModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pt-safe pb-safe bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0e1422] border border-slate-200 dark:border-white/10 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-red-500">
                <span className="material-symbols-outlined text-[24px]">assignment_return</span>
                <h3 className="text-base font-extrabold">Sipariş İptali ve AD Coin İadesi</h3>
              </div>
              <button
                onClick={() => setCancelModalOrder(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/5 text-slate-400 hover:text-white flex items-center justify-center text-xs"
              >
                ✕
              </button>
            </div>

            {/* İptal Edilen Sipariş Özeti */}
            <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Talebe:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {cancelModalOrder.users?.full_name || 'İsimsiz'} (Oda: {cancelModalOrder.users?.room_number || '-'})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Sepet / Raf:</span>
                <span className="font-bold text-[#C5A059]">{cancelModalOrder.station || 'Belirtilmedi'}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-white/10">
                <span className="text-slate-400">İade Tutarı:</span>
                <span className="font-black text-emerald-500">+{cancelModalOrder.cost || 40} AD Coin</span>
              </div>
            </div>

            {/* İade Nedeni Girişi */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                İptal ve İade Nedeni <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Örn: Talebenin talebi üzerine iptal edildi / Makinede arıza oluştu..."
                className="w-full p-3 rounded-2xl bg-slate-50 dark:bg-[#07090e] border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-red-500"
              />
              {/* Hızlı Şablon Butonları */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[
                  'Talebe isteği ile iptal',
                  'Makinede arıza oluştu',
                  'Deterjan/Sepet uygunsuzluğu',
                  'Yanlış sepet seçimi'
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCancelReason(preset)}
                    className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-[10px] font-semibold text-slate-600 dark:text-slate-300 transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Onay Butonları */}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setCancelModalOrder(null)}
                disabled={isRefunding}
                className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 text-xs font-bold transition-all active:scale-95"
              >
                Vazgeç
              </button>
              <button
                onClick={handleConfirmRefund}
                disabled={isRefunding || !cancelReason.trim()}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white text-xs font-black shadow-md shadow-red-500/20 transition-all active:scale-95"
              >
                {isRefunding ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>İade Ediliyor...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[16px]">check</span>
                    <span>İadeyi Yap ve İptal Et</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLaundryOrders;

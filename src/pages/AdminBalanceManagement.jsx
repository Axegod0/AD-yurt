import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import AdminHeader from '../components/AdminHeader';

const AdminBalanceManagement = () => {
  const [activeTab, setActiveTab] = useState('topup'); // 'topup' | 'expense'
  const [users, setUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [claimedLostItems, setClaimedLostItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminUser, setAdminUser] = useState(null);

  // Topup Form State
  const [selectedUserId, setSelectedUserId] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [amountType, setAmountType] = useState('100'); // '100', '200', 'custom'
  const [customAmount, setCustomAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Expense Form State
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseReason, setExpenseReason] = useState('');
  const [expenseAccount, setExpenseAccount] = useState('Nakit Kasa'); // 'Nakit Kasa', 'Banka / Havale', 'Muhasebeye Teslim', 'Diğer'

  // Drawer (Çekmece) & Ana Liste Filtre State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerSearch, setDrawerSearch] = useState('');
  const [drawerFilter, setDrawerFilter] = useState('all'); // 'all', 'topup', 'expense', 'lost'
  const [recentFilter, setRecentFilter] = useState('all'); // 'all', 'topup', 'expense'

  // Toast
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (msg, isError = false) => {
    setToastMessage({ text: msg, isError });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = '/login';
        return;
      }
      
      const { data: userData } = await supabase.from('users').select('*').eq('id', user.id).single();
      if (!userData || userData.role !== 'admin') {
        window.location.href = '/';
        return;
      }
      setAdminUser(userData);

      // Fetch users
      const { data: usersData } = await supabase
        .from('users')
        .select('id, full_name, room_number, balance')
        .order('full_name');
      if (usersData) setUsers(usersData);

      // Fetch transactions with related user (range 0..4999 to avoid 1000-row cap)
      const { data: txData } = await supabase
        .from('transactions')
        .select(`
          *,
          users:user_id (
            id,
            full_name,
            room_number
          )
        `)
        .order('created_at', { ascending: false })
        .range(0, 4999);

      if (txData) setTransactions(txData.filter(t => t.type !== 'password_changed'));

      // Fetch claimed lost items for penalty revenue
      const { data: lostItemsData } = await supabase
        .from('lost_laundry_items')
        .select('penalty_fee, status')
        .eq('status', 'claimed');
      if (lostItemsData) setClaimedLostItems(lostItemsData);
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();

    const subscription = supabase
      .channel('admin_balance_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => {
        fetchInitialData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  // 1. HIZLI BAKİYE YÜKLEME (GELİR - Yükleme sebebine gerek yok)
  const handleTopupSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUserId) {
      alert('Lütfen bakiye yüklenecek talebeyi seçin.');
      return;
    }

    const finalAmount = amountType === 'custom' ? parseInt(customAmount) : parseInt(amountType);
    if (isNaN(finalAmount) || finalAmount <= 0) {
      alert('Lütfen geçerli bir yükleme miktarı girin.');
      return;
    }

    const targetUser = users.find(u => u.id === selectedUserId);
    if (!targetUser) return;

    setIsSubmitting(true);
    try {
      const newBalance = (targetUser.balance || 0) + finalAmount;

      // Log transaction
      const { error: txErr } = await supabase.from('transactions').insert([{
        user_id: targetUser.id,
        admin_id: adminUser?.id || null,
        amount: finalAmount,
        type: 'topup_cash',
        description: `Bakiye Yükleme (+${finalAmount} AD Coin)`
      }]);
      if (txErr) throw txErr;

      // Update user balance
      const { error: userErr } = await supabase
        .from('users')
        .update({ balance: newBalance })
        .eq('id', targetUser.id);
      if (userErr) throw userErr;

      // Send in-app notification to student
      await supabase.from('notifications').insert([{
        user_id: targetUser.id,
        type: 'balance',
        icon: 'account_balance_wallet',
        title: 'Bakiye Yüklendi',
        content: `Hesabınıza ${finalAmount} AD Coin yüklendi. Güncel bakiyeniz: ${newBalance} AD Coin.`
      }]);

      showToast(`${targetUser.full_name} adlı talebeye ${finalAmount} AD Coin başarıyla yüklendi.`);
      setSelectedUserId('');
      setUserSearch('');
      setCustomAmount('');
      setAmountType('100');
      fetchInitialData();
    } catch (err) {
      showToast('Yükleme sırasında hata: ' + err.message, true);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2. GİDER KAYDETME (Neden ve Hangi hesaptan yapıldığı zorunlu)
  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    const finalAmount = parseInt(expenseAmount);
    if (isNaN(finalAmount) || finalAmount <= 0) {
      alert('Lütfen geçerli bir gider tutarı girin.');
      return;
    }

    if (!expenseReason.trim()) {
      alert('Lütfen gider nedenini / açıklamasını belirtin.');
      return;
    }

    if (!expenseAccount.trim()) {
      alert('Lütfen hangi hesaptan harcama yapıldığını seçin.');
      return;
    }

    setIsSubmitting(true);
    try {
      const desc = `[GİDER - ${expenseAccount}] ${expenseReason.trim()}`;

      const { error: txErr } = await supabase.from('transactions').insert([{
        user_id: adminUser.id,
        admin_id: adminUser.id,
        amount: -finalAmount,
        type: 'expense',
        description: desc
      }]);
      if (txErr) throw txErr;

      showToast(`Gider başarıyla kaydedildi: ${finalAmount} AD Coin (${expenseAccount})`);
      setExpenseAmount('');
      setExpenseReason('');
      fetchInitialData();
    } catch (err) {
      showToast('Gider kaydedilirken hata: ' + err.message, true);
    } finally {
      setIsSubmitting(false);
    }
  };

  // İşlem Sınıflandırma Yardımcı Fonksiyonu
  const classifyTransaction = (tx) => {
    const descUpper = (tx.description || '').toUpperCase();
    const descLower = (tx.description || '').toLowerCase();
    const isRefund = tx.type === 'refund' || descLower.includes('iade');
    const isExpense =
      tx.type === 'expense' ||
      tx.type === 'kasa_gideri' ||
      descUpper.includes('[GİDER') ||
      descUpper.includes('[GIDER');
    const isTopup =
      (tx.type === 'topup_cash' || tx.type === 'topup_online' || tx.type === 'external_income') &&
      !isRefund &&
      !isExpense;
    const isLostItem =
      tx.type === 'lost_item_penalty' ||
      descLower.includes('kayıp') ||
      descLower.includes('ceza');

    return { isTopup, isExpense, isRefund, isLostItem, absAmount: Math.abs(Number(tx.amount) || 0) };
  };

  // 3. HATALI İŞLEM SİLME (CİRO VE BAKİYE DÜZELTME)
  const handleDeleteTransaction = async (tx) => {
    const { isTopup, isExpense, absAmount } = classifyTransaction(tx);
    const studentName = tx.users?.full_name || 'Kullanıcı';

    let confirmPrompt = '';
    if (isTopup) {
      confirmPrompt = `DİKKAT: Bu yükleme işlemini (${absAmount} AD Coin) sildiğinizde, ${studentName} adlı talebenin bakiyesinden bu miktar GERİ ALINACAK ve cirodan düşülecektir.\n\nHatalı işlemi silmek istiyor musunuz?`;
    } else if (isExpense) {
      confirmPrompt = `Bu gider kaydını (${absAmount} AD Coin) silmek ve kasaya iade etmek istiyor musunuz?`;
    } else {
      confirmPrompt = `Bu işlem kaydını silmek istediğinize emin misiniz?`;
    }

    const confirmed = window.confirm(confirmPrompt);
    if (!confirmed) return;

    try {
      // Eğer bir bakiye yüklemesi siliniyorsa, talebenin bakiyesinden bu tutarı düş!
      if (isTopup && tx.type !== 'external_income' && tx.user_id) {
        const { data: targetUser } = await supabase
          .from('users')
          .select('balance')
          .eq('id', tx.user_id)
          .single();

        if (targetUser) {
          const currentBal = Number(targetUser.balance) || 0;
          const correctedBal = Math.max(0, currentBal - absAmount);
          await supabase
            .from('users')
            .update({ balance: correctedBal })
            .eq('id', tx.user_id);
        }
      }

      // Transactions tablosundan kaydı sil
      const { data: deleted, error: delErr } = await supabase
        .from('transactions')
        .delete()
        .eq('id', tx.id)
        .select();

      if (delErr) throw delErr;
      if (!deleted || deleted.length === 0) {
        throw new Error('Kayıt silinemedi. Yönetici silme yetkisini kontrol edin.');
      }

      showToast('Hatalı işlem başarıyla silindi ve bakiye/ciro düzeltildi.');
      fetchInitialData();
    } catch (err) {
      showToast('İşlem silinirken hata: ' + err.message, true);
    }
  };

  // Finansal Metrikler
  let toplamGelir = 0;
  let toplamGider = 0;
  let bugunYuklenen = 0;
  let kayipEsyaGeliri = 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  transactions.forEach(tx => {
    const { isTopup, isExpense, isLostItem, absAmount } = classifyTransaction(tx);
    const isToday = new Date(tx.created_at) >= today;

    if (isTopup) {
      toplamGelir += absAmount;
      if (isToday) bugunYuklenen += absAmount;
    } else if (isExpense) {
      toplamGider += absAmount;
    }

    if (isLostItem) {
      kayipEsyaGeliri += absAmount;
    }
  });

  // Eğer lost_laundry_items tablosunda tahsil edilmiş ceza toplamı daha yüksekse onu esas al
  const claimedFromTable = claimedLostItems.reduce((acc, item) => acc + (Number(item.penalty_fee) || 25), 0);
  if (claimedFromTable > kayipEsyaGeliri) {
    kayipEsyaGeliri = claimedFromTable;
  }

  // Kasada olan güncel para = (Kasa Girişi / Yüklenenler) - Giderler (Muhasebeye Teslim Dahil)
  const netKasa = toplamGelir - toplamGider;

  // Filtrelenmiş Talebe Arama (Bakiye Yükleme Formu İçin)
  const filteredUsers = users.filter(u => {
    if (!userSearch.trim()) return true;
    const q = userSearch.toLowerCase();
    const name = (u.full_name || '').toLowerCase();
    const room = (u.room_number || '').toLowerCase();
    return name.includes(q) || room.includes(q);
  });

  // Çekmece İşlemleri Filtresi
  const filteredDrawerTransactions = transactions.filter(tx => {
    const { isTopup, isExpense, isLostItem } = classifyTransaction(tx);

    if (drawerFilter === 'topup' && !isTopup) return false;
    if (drawerFilter === 'expense' && !isExpense) return false;
    if (drawerFilter === 'lost' && !isLostItem) return false;

    if (drawerSearch.trim()) {
      const q = drawerSearch.toLowerCase();
      const userName = (tx.users?.full_name || '').toLowerCase();
      const desc = (tx.description || '').toLowerCase();
      const room = (tx.users?.room_number || '').toLowerCase();
      return userName.includes(q) || desc.includes(q) || room.includes(q);
    }
    return true;
  });

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#07090e] font-sans text-slate-800 dark:text-white antialiased min-h-screen flex flex-col transition-colors duration-300">
      <AdminHeader title="KASA & FİNANS" subtitle="Bakiye Yükleme, Gelir-Gider & Kasa Hareketleri" />

      {/* Toast Bildirimi */}
      {toastMessage && (
        <div className={`fixed top-28 sm:top-24 right-4 z-50 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 animate-bounce ${
          toastMessage.isError ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'
        }`}>
          <span className="material-symbols-outlined text-[18px]">
            {toastMessage.isError ? 'error' : 'check_circle'}
          </span>
          <span>{toastMessage.text}</span>
        </div>
      )}

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 space-y-6 pb-safe pb-10">
        {/* Kasa Finansal Özet Kartları: Güncel Kasa, Toplam Gelir, Toplam Gider, Kayıp Eşya */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* 1. GÜNCEL KASA (Net Nakit) */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border-2 border-emerald-500/50 dark:border-emerald-500/30 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400 tracking-wider">
                GÜNCEL KASA
              </span>
              <span className="material-symbols-outlined text-emerald-500 text-[18px]">account_balance_wallet</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {netKasa.toLocaleString('tr-TR')} <span className="text-xs font-bold text-slate-400">TL / Coin</span>
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Giderler düşürülmüş net kasa
            </div>
          </div>

          {/* 2. Toplam Gelir (Yüklenen) */}
          <div
            onClick={() => { setDrawerFilter('topup'); setIsDrawerOpen(true); }}
            className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 hover:border-[#C5A059]/50 shadow-sm cursor-pointer active:scale-[0.98] transition-all"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                TOPLAM GELİR
              </span>
              <span className="material-symbols-outlined text-[#C5A059] text-[18px]">trending_up</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#C5A059]">
              +{toplamGelir.toLocaleString('tr-TR')} <span className="text-xs font-bold text-slate-400">Coin</span>
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Bugün: +{bugunYuklenen.toLocaleString('tr-TR')} Coin
            </div>
          </div>

          {/* 3. Toplam Giderler */}
          <div
            onClick={() => { setDrawerFilter('expense'); setIsDrawerOpen(true); }}
            className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 hover:border-red-500/50 shadow-sm cursor-pointer active:scale-[0.98] transition-all"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                TOPLAM GİDER
              </span>
              <span className="material-symbols-outlined text-red-500 text-[18px]">trending_down</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-red-500">
              -{toplamGider.toLocaleString('tr-TR')} <span className="text-xs font-bold text-slate-400">Coin</span>
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Muhasebe teslimatı & harcama
            </div>
          </div>

          {/* 4. Kayıp Eşya Gelirleri (YENİ PANEL) */}
          <div
            onClick={() => { setDrawerFilter('lost'); setIsDrawerOpen(true); }}
            className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 hover:border-pink-500/50 shadow-sm cursor-pointer active:scale-[0.98] transition-all"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                KAYIP EŞYA GELİRİ
              </span>
              <span className="material-symbols-outlined text-pink-500 text-[18px]">checkroom</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-pink-500">
              +{kayipEsyaGeliri.toLocaleString('tr-TR')} <span className="text-xs font-bold text-slate-400">Coin</span>
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Ceza & İade Tahsilatları
            </div>
          </div>
        </div>

        {/* Ana İşlem Bölümü: Hızlı Bakiye Yükle vs Gider Ekle */}
        <div className="bg-white dark:bg-[#0e1422] rounded-3xl border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-sm space-y-5">
          {/* Sekme Seçici */}
          <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-white/5 rounded-2xl border border-slate-200 dark:border-white/5 max-w-md">
            <button
              onClick={() => setActiveTab('topup')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'topup'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-slate-950 shadow-md font-black'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">add_card</span>
              <span>Hızlı Bakiye Yükle</span>
            </button>
            <button
              onClick={() => setActiveTab('expense')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'expense'
                  ? 'bg-red-600 text-white shadow-md font-black'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">payments</span>
              <span>Kasa Gideri Ekle</span>
            </button>
          </div>

          {/* TAB 1: HIZLI BAKİYE YÜKLEME FORMU */}
          {activeTab === 'topup' && (
            <form onSubmit={handleTopupSubmit} className="space-y-4">
              {/* Talebe Seçimi */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Talebe Seçin <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
                    person_search
                  </span>
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Talebe adı veya oda no yazarak süzün..."
                    className="w-full pl-9 pr-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-[#07090e] border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                {/* Talebe Listesi / Dropdown */}
                <div className="mt-2 max-h-44 overflow-y-auto rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#07090e] p-1.5 space-y-1">
                  {filteredUsers.length === 0 ? (
                    <div className="p-3 text-center text-xs text-slate-400">
                      Talebe bulunamadı.
                    </div>
                  ) : (
                    filteredUsers.slice(0, 15).map(u => (
                      <div
                        key={u.id}
                        onClick={() => {
                          setSelectedUserId(u.id);
                          setUserSearch(`${u.full_name} (${u.room_number || 'Oda yok'})`);
                        }}
                        className={`flex items-center justify-between p-2.5 rounded-xl cursor-pointer text-xs transition-all ${
                          selectedUserId === u.id
                            ? 'bg-[#C5A059]/20 border border-[#C5A059] text-[#C5A059] font-bold'
                            : 'hover:bg-slate-200 dark:hover:bg-white/5 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[16px] text-slate-400">person</span>
                          <span className="font-bold">{u.full_name}</span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-400 bg-slate-200 dark:bg-white/10 px-1.5 py-0.5 rounded">
                            {u.room_number || '-'}
                          </span>
                        </div>
                        <span className="font-extrabold text-[#C5A059]">
                          {u.balance || 0} AD Coin
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Miktar Seçimi (100, 200, Özel Miktar) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Yüklenecek AD Coin Miktarı <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setAmountType('100')}
                    className={`py-3 rounded-2xl text-xs font-black transition-all active:scale-95 ${
                      amountType === '100'
                        ? 'bg-[#C5A059] text-slate-950 shadow-md'
                        : 'bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-[#C5A059]'
                    }`}
                  >
                    +100 Coin
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmountType('200')}
                    className={`py-3 rounded-2xl text-xs font-black transition-all active:scale-95 ${
                      amountType === '200'
                        ? 'bg-[#C5A059] text-slate-950 shadow-md'
                        : 'bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-[#C5A059]'
                    }`}
                  >
                    +200 Coin
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmountType('custom')}
                    className={`py-3 rounded-2xl text-xs font-black transition-all active:scale-95 ${
                      amountType === 'custom'
                        ? 'bg-[#C5A059] text-slate-950 shadow-md'
                        : 'bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-[#C5A059]'
                    }`}
                  >
                    Özel Miktar
                  </button>
                </div>

                {/* Özel Miktar Girişi */}
                {amountType === 'custom' && (
                  <div className="mt-2">
                    <input
                      type="number"
                      min="1"
                      value={customAmount}
                      onChange={(e) => setCustomAmount(e.target.value)}
                      placeholder="Miktar girin (Örn: 50, 500)..."
                      className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-[#07090e] border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>
                )}
              </div>

              {/* Yükleme Butonu */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting || !selectedUserId}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] hover:from-[#c29d2b] hover:to-[#b08b3a] disabled:opacity-50 text-slate-950 font-black text-xs sm:text-sm tracking-wider uppercase shadow-lg shadow-amber-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      <span>Bakiye Yükleniyor...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[18px]">add_circle</span>
                      <span>
                        + {amountType === 'custom' ? (customAmount || 0) : amountType} AD COIN YÜKLE
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: GİDER KAYDI FORMU (Neden ve Hesap zorunlu) */}
          {activeTab === 'expense' && (
            <form onSubmit={handleExpenseSubmit} className="space-y-4">
              {/* Tutar */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Gider Tutarı (AD Coin Karşılığı / TL) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  placeholder="Gider tutarını girin (Örn: 250)..."
                  required
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-[#07090e] border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-red-500"
                />
              </div>

              {/* Hangi Hesaptan Harcandı */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Hangi Hesaptan Harcama Yapıldı? <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {['Nakit Kasa', 'Banka / Havale', 'Muhasebeye Teslim', 'Diğer'].map((acc) => (
                    <button
                      key={acc}
                      type="button"
                      onClick={() => setExpenseAccount(acc)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                        expenseAccount === acc
                          ? 'bg-red-600 text-white shadow-md font-black'
                          : 'bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {acc}
                    </button>
                  ))}
                </div>
              </div>

              {/* Gider Nedeni & Açıklaması */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Gider Nedeni / Harcama Açıklaması <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={expenseReason}
                  onChange={(e) => setExpenseReason(e.target.value)}
                  placeholder="Örn: 2 Koli Ariel Deterjan alımı, Çamaşır makinesi tahliye hortumu tamiri..."
                  required
                  className="w-full p-3 rounded-2xl bg-slate-50 dark:bg-[#07090e] border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-red-500"
                />
              </div>

              {/* Gideri Kaydet Butonu */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting || !expenseAmount || !expenseReason.trim()}
                  className="w-full py-3.5 rounded-2xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-black text-xs sm:text-sm tracking-wider uppercase shadow-lg shadow-red-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Gider Kaydediliyor...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[18px]">remove_circle</span>
                      <span>- GİDERİ KASADAN DÜŞ VE KAYDET</span>
                    </>
                  )}
                </button>
              </div>

              {/* Kayıtlı Kasa Giderleri Listesi */}
              {(() => {
                const expenseList = transactions.filter(t => classifyTransaction(t).isExpense);
                return (
                  <div className="pt-4 mt-4 border-t border-slate-200 dark:border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                        Kayıtlı Kasa Giderleri ({expenseList.length})
                      </span>
                      <span className="text-xs font-black text-red-500">
                        Toplam: -{toplamGider.toLocaleString('tr-TR')} Coin
                      </span>
                    </div>
                    {expenseList.length === 0 ? (
                      <p className="text-xs text-slate-400 py-2">Henüz kayıtlı gider bulunmuyor.</p>
                    ) : (
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {expenseList.map(tx => {
                          const { absAmount } = classifyTransaction(tx);
                          return (
                            <div key={tx.id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-[#07090e] border border-slate-200/80 dark:border-white/5">
                              <div className="min-w-0 pr-2">
                                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                  {tx.description || 'Kasa Gideri'}
                                </div>
                                <div className="text-[10px] text-slate-400 mt-0.5">
                                  {new Date(tx.created_at).toLocaleString('tr-TR')}
                                </div>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="text-xs font-black text-red-500">-{absAmount} Coin</span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTransaction(tx)}
                                  title="Gideri Sil"
                                  className="w-7 h-7 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white flex items-center justify-center transition-all active:scale-95"
                                >
                                  <span className="material-symbols-outlined text-[15px]">delete</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}
            </form>
          )}
        </div>

        {/* Son İşlemler & Çekmece Butonu */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Son Kasa Hareketleri
              </h3>
              <div className="flex items-center gap-1">
                {[
                  { id: 'all', label: 'Tümü' },
                  { id: 'topup', label: 'Gelir' },
                  { id: 'expense', label: 'Gider' }
                ].map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setRecentFilter(f.id)}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all ${
                      recentFilter === f.id
                        ? 'bg-[#C5A059] text-slate-950 font-black'
                        : 'bg-slate-200/70 dark:bg-white/5 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-[#C5A059]/30 text-[#C5A059] text-xs font-bold transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-[16px]">history</span>
              <span>Geçmiş İşlemler & Çekmece ({transactions.length})</span>
            </button>
          </div>

          {/* Son 5 İşlem Listesi */}
          {(() => {
            const visibleRecent = transactions.filter(tx => {
              const { isTopup, isExpense } = classifyTransaction(tx);
              if (recentFilter === 'topup') return isTopup;
              if (recentFilter === 'expense') return isExpense;
              return true;
            }).slice(0, 5);

            if (visibleRecent.length === 0) {
              return (
                <div className="p-6 text-center text-xs text-slate-400 bg-white dark:bg-[#0e1422] rounded-2xl border border-slate-200 dark:border-white/10">
                  Bu filtrede işlem kaydı bulunmuyor.
                </div>
              );
            }

            return (
              <div className="space-y-2">
                {visibleRecent.map(tx => {
                const { isTopup, isExpense, absAmount } = classifyTransaction(tx);

                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 shadow-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isTopup
                          ? 'bg-emerald-500/10 text-emerald-500'
                          : isExpense
                          ? 'bg-red-500/10 text-red-500'
                          : 'bg-blue-500/10 text-blue-500'
                      }`}>
                        <span className="material-symbols-outlined text-[20px]">
                          {isTopup ? 'add' : isExpense ? 'payments' : 'local_laundry_service'}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {tx.users?.full_name || 'Kasa / Sistem'}
                          </span>
                          {tx.users?.room_number && (
                            <span className="text-[10px] text-slate-400 bg-slate-100 dark:bg-white/5 px-1 py-0.5 rounded">
                              {tx.users.room_number}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {tx.description || 'İşlem'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className={`text-xs font-black ${
                          isTopup ? 'text-emerald-500' : 'text-red-500'
                        }`}>
                          {isTopup ? `+${absAmount}` : `-${absAmount}`} AD Coin
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {new Date(tx.created_at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>

                      {/* Hatalı İşlemi Sil Butonu */}
                      <button
                        onClick={() => handleDeleteTransaction(tx)}
                        title="Hatalı İşlemi Sil & Bakiyeyi Düzelt"
                        className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-red-500/10 hover:text-red-500 text-slate-400 flex items-center justify-center transition-all active:scale-95"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            );
          })()}
        </div>
      </main>

      {/* GEÇMİŞ İŞLEMLER ÇEKMECESİ (DRAWER / SLIDE-OVER) */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg bg-white dark:bg-[#0b101b] border-l border-slate-200 dark:border-white/10 h-full flex flex-col shadow-2xl">
            {/* Çekmece Üst Başlık */}
            <div className="p-4 sm:p-5 pt-safe border-b border-slate-200 dark:border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#C5A059] text-[22px]">history</span>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  Tüm Kasa & Finans Geçmişi
                </h3>
              </div>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-center text-xs"
              >
                ✕
              </button>
            </div>

            {/* Çekmece Filtre ve Arama */}
            <div className="p-4 border-b border-slate-200 dark:border-white/10 space-y-3 bg-slate-50 dark:bg-white/5">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
                  search
                </span>
                <input
                  type="text"
                  value={drawerSearch}
                  onChange={(e) => setDrawerSearch(e.target.value)}
                  placeholder="Talebe adı, oda veya açıklama ara..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl bg-white dark:bg-[#07090e] border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  onClick={() => setDrawerFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    drawerFilter === 'all'
                      ? 'bg-[#C5A059] text-slate-950 font-black'
                      : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/5'
                  }`}
                >
                  Tümü ({transactions.length})
                </button>
                <button
                  onClick={() => setDrawerFilter('topup')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    drawerFilter === 'topup'
                      ? 'bg-emerald-600 text-white font-black'
                      : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/5'
                  }`}
                >
                  Yüklemeler (Gelir)
                </button>
                <button
                  onClick={() => setDrawerFilter('expense')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    drawerFilter === 'expense'
                      ? 'bg-red-600 text-white font-black'
                      : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/5'
                  }`}
                >
                  Giderler
                </button>
                <button
                  onClick={() => setDrawerFilter('lost')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    drawerFilter === 'lost'
                      ? 'bg-pink-600 text-white font-black'
                      : 'bg-white dark:bg-white/5 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-white/5'
                  }`}
                >
                  Kayıp Eşya
                </button>
              </div>
            </div>

            {/* Çekmece Kayıt Listesi */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {filteredDrawerTransactions.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  Aramanıza uygun işlem bulunamadı.
                </div>
              ) : (
                filteredDrawerTransactions.map(tx => {
                  const { isTopup, isExpense, absAmount } = classifyTransaction(tx);

                  return (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs ${
                          isTopup ? 'bg-emerald-500/10 text-emerald-500' : isExpense ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'
                        }`}>
                          <span className="material-symbols-outlined text-[18px]">
                            {isTopup ? 'add' : isExpense ? 'payments' : 'local_laundry_service'}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {tx.users?.full_name || 'Kasa / Sistem'}
                            </span>
                            {tx.users?.room_number && (
                              <span className="text-[9px] text-slate-400 bg-slate-200 dark:bg-white/10 px-1 rounded">
                                {tx.users.room_number}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate mt-0.5">
                            {tx.description}
                          </div>
                          <div className="text-[9px] text-slate-500">
                            {new Date(tx.created_at).toLocaleString('tr-TR')}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className={`text-xs font-black ${isTopup ? 'text-emerald-500' : 'text-red-500'}`}>
                          {isTopup ? `+${absAmount}` : `-${absAmount}`}
                        </div>

                        {/* Sil Butonu */}
                        <button
                          onClick={() => handleDeleteTransaction(tx)}
                          title="Hatalı İşlemi Sil"
                          className="w-7 h-7 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white flex items-center justify-center transition-all active:scale-95"
                        >
                          <span className="material-symbols-outlined text-[15px]">delete</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Çekmece Alt Bilgi */}
            <div className="p-4 pb-safe border-t border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-[#07090e] flex items-center justify-between text-xs">
              <span className="text-slate-400">Toplam {filteredDrawerTransactions.length} kayıt</span>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#C5A059] text-slate-950 font-bold active:scale-95"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBalanceManagement;

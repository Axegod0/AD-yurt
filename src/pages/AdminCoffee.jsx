import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import AdminHeader from '../components/AdminHeader';

const AdminCoffee = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminUser, setAdminUser] = useState(null);

  // Expense Form State
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseAccount, setExpenseAccount] = useState('Kahve / Malzeme Alımı');
  const [expenseReason, setExpenseReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filters
  const [filterType, setFilterType] = useState('all'); // 'all' | 'coffee_payment' | 'coffee_expense'
  const [searchQuery, setSearchQuery] = useState('');

  // Toast
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (text, isError = false) => {
    setToastMessage({ text, isError });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchCoffeeData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = '/login';
        return;
      }

      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single();

      if (!profile || profile.role !== 'admin') {
        window.location.href = '/';
        return;
      }
      setAdminUser(profile);

      const { data: txData, error } = await supabase
        .from('transactions')
        .select(`
          *,
          users:user_id (
            id,
            full_name,
            room_number
          )
        `)
        .in('type', ['coffee_payment', 'coffee_expense'])
        .order('created_at', { ascending: false })
        .range(0, 4999);

      if (error) throw error;
      setTransactions(txData || []);
    } catch (err) {
      console.error('AdminCoffee fetch error:', err);
      showToast('Veriler yüklenirken hata: ' + err.message, true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoffeeData();

    const subscription = supabase
      .channel('admin_coffee_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, (payload) => {
        const type = payload.new?.type || payload.old?.type;
        if (!type || type === 'coffee_payment' || type === 'coffee_expense') {
          fetchCoffeeData();
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  // Kahve Kasası Gideri Ekle (Ana kasaya karışmaması için '[GİDER' etiketi KULLANILMAZ!)
  const handleAddExpense = async (e) => {
    e.preventDefault();
    const finalAmount = parseInt(expenseAmount, 10);
    if (isNaN(finalAmount) || finalAmount <= 0) {
      alert('Lütfen geçerli bir gider tutarı girin.');
      return;
    }
    if (!expenseReason.trim()) {
      alert('Lütfen harcama açıklamasını yazın.');
      return;
    }

    try {
      setIsSubmitting(true);
      const desc = `[KAHVE GİDERİ - ${expenseAccount}] ${expenseReason.trim()}`;

      const { error } = await supabase.from('transactions').insert([{
        user_id: adminUser.id,
        admin_id: adminUser.id,
        amount: -finalAmount,
        type: 'coffee_expense',
        description: desc
      }]);

      if (error) throw error;

      showToast(`Kahve kasası gideri kaydedildi: -${finalAmount} AD Coin`);
      setExpenseAmount('');
      setExpenseReason('');
      fetchCoffeeData();
    } catch (err) {
      showToast('Gider eklenirken hata: ' + err.message, true);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Kayıt Sil / Kahve Ödemesi İade Et
  const handleDeleteTransaction = async (tx) => {
    const isPayment = tx.type === 'coffee_payment';
    const absAmount = Math.abs(Number(tx.amount) || 0);
    const studentName = tx.users?.full_name || 'Talebe';

    const confirmMsg = isPayment
      ? `DİKKAT: ${studentName} adlı talebenin ${absAmount} AD Coin kahve ödemesi silinecek ve bu tutar talebenin bakiyesine İADE EDİLECEKTİR.\n\nDevam etmek istiyor musunuz?`
      : `Bu kahve kasası gider kaydını (-${absAmount} AD Coin) silmek istediğinize emin misiniz?`;

    if (!window.confirm(confirmMsg)) return;

    try {
      if (isPayment && tx.user_id) {
        const { data: targetUser } = await supabase
          .from('users')
          .select('balance')
          .eq('id', tx.user_id)
          .single();

        if (targetUser) {
          const currentBal = Number(targetUser.balance) || 0;
          await supabase
            .from('users')
            .update({ balance: currentBal + absAmount })
            .eq('id', tx.user_id);
        }
      }

      const { data: deleted, error: delErr } = await supabase
        .from('transactions')
        .delete()
        .eq('id', tx.id)
        .select();

      if (delErr) throw delErr;
      if (!deleted || deleted.length === 0) {
        throw new Error('Kayıt silinemedi. Yönetici silme yetkisini kontrol edin.');
      }

      showToast(isPayment ? `Kahve ödemesi silindi ve ${absAmount} AD Coin iade edildi.` : 'Kahve gideri silindi.');
      fetchCoffeeData();
    } catch (err) {
      showToast('İşlem silinirken hata: ' + err.message, true);
    }
  };

  // Kahve Kasası Metrikleri (Ana kasadan tamamen bağımsız)
  let toplamKahveGeliri = 0;
  let toplamKahveGideri = 0;
  let bugunGelir = 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  transactions.forEach(tx => {
    const absAmount = Math.abs(Number(tx.amount) || 0);
    if (tx.type === 'coffee_payment') {
      toplamKahveGeliri += absAmount;
      if (new Date(tx.created_at) >= today) {
        bugunGelir += absAmount;
      }
    } else if (tx.type === 'coffee_expense') {
      toplamKahveGideri += absAmount;
    }
  });

  const netKahveKasasi = toplamKahveGeliri - toplamKahveGideri;
  const toplamAdet = Math.round(toplamKahveGeliri / 5);
  const bugunAdet = Math.round(bugunGelir / 5);

  const filteredTransactions = transactions.filter(tx => {
    if (filterType !== 'all' && tx.type !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const name = (tx.users?.full_name || '').toLowerCase();
      const room = (tx.users?.room_number || '').toLowerCase();
      const desc = (tx.description || '').toLowerCase();
      return name.includes(q) || room.includes(q) || desc.includes(q);
    }
    return true;
  });

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#07090e] font-sans text-slate-800 dark:text-white antialiased min-h-screen flex flex-col transition-colors duration-300">
      <AdminHeader title="KAHVE KÖŞESİ KASASI" subtitle="Ana Kasadan Bağımsız Kahve Gelir & Gider Yönetimi" />

      {toastMessage && (
        <div
          className={`fixed top-28 sm:top-24 right-4 z-50 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 animate-bounce ${
            toastMessage.isError ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">
            {toastMessage.isError ? 'error' : 'check_circle'}
          </span>
          <span>{toastMessage.text}</span>
        </div>
      )}

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 space-y-6 pb-safe pb-10">
        {/* Finansal Özet Kartları (Ana kasadan ayrı) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* 1. Güncel Kahve Kasası */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border-2 border-[#C5A059]/60 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-black uppercase text-[#C5A059] tracking-wider">
                GÜNCEL KAHVE KASASI
              </span>
              <span className="material-symbols-outlined text-[#C5A059] text-[18px]">coffee</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-[#C5A059]">
              {netKahveKasasi.toLocaleString('tr-TR')} <span className="text-xs font-bold text-slate-400">AD Coin</span>
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Ana kasadan ayrı net bakiye
            </div>
          </div>

          {/* 2. Toplam Kahve Geliri */}
          <div
            onClick={() => setFilterType('coffee_payment')}
            className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 hover:border-emerald-500/50 shadow-sm cursor-pointer active:scale-[0.98] transition-all"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                TOPLAM GELİR
              </span>
              <span className="material-symbols-outlined text-emerald-500 text-[18px]">trending_up</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-emerald-500">
              +{toplamKahveGeliri.toLocaleString('tr-TR')} <span className="text-xs font-bold text-slate-400">AD Coin</span>
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Toplam {toplamAdet} Adet Kahve
            </div>
          </div>

          {/* 3. Bugün Satılan */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                BUGÜN SATILAN
              </span>
              <span className="material-symbols-outlined text-amber-500 text-[18px]">today</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-amber-500">
              +{bugunGelir.toLocaleString('tr-TR')} <span className="text-xs font-bold text-slate-400">AD Coin</span>
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
              {bugunAdet} Adet
            </div>
          </div>

          {/* 4. Kahve Giderleri */}
          <div
            onClick={() => setFilterType('coffee_expense')}
            className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 hover:border-red-500/50 shadow-sm cursor-pointer active:scale-[0.98] transition-all"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                KAHVE GİDERLERİ
              </span>
              <span className="material-symbols-outlined text-red-500 text-[18px]">trending_down</span>
            </div>
            <div className="text-xl sm:text-2xl font-black text-red-500">
              -{toplamKahveGideri.toLocaleString('tr-TR')} <span className="text-xs font-bold text-slate-400">AD Coin</span>
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Kahve, bardak, şeker & teslimat
            </div>
          </div>
        </div>

        {/* Kahve Kasası Gideri Ekle Formu */}
        <div className="bg-white dark:bg-[#0e1422] rounded-3xl border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px]">payments</span>
            </div>
            <div>
              <h2 className="text-sm font-black text-slate-900 dark:text-white">Kahve Kasası Gideri Ekle</h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Bu gider sadece Kahve Köşesi kasasından düşülür; ana kasayı etkilemez.
              </p>
            </div>
          </div>

          <form onSubmit={handleAddExpense} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Gider Tutarı (AD Coin) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
                placeholder="Örn: 150"
                required
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-[#07090e] border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Harcama Türü <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['Kahve / Malzeme Alımı', 'Bardak & Şeker', 'Muhasebeye Teslim', 'Diğer'].map(acc => (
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

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Açıklama <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={2}
                value={expenseReason}
                onChange={(e) => setExpenseReason(e.target.value)}
                placeholder="Örn: 1 kg filtre kahve ve 200 karton bardak alındı..."
                required
                className="w-full p-3 rounded-2xl bg-slate-50 dark:bg-[#07090e] border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-red-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !expenseAmount || !expenseReason.trim()}
              className="w-full py-3.5 rounded-2xl bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-black text-xs sm:text-sm tracking-wider uppercase shadow-lg shadow-red-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Kaydediliyor...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">remove_circle</span>
                  <span>- Kahve Kasasından Düş ve Kaydet</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Kahve Kasası Hareketleri */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: 'all', label: `Tümü (${transactions.length})` },
                { id: 'coffee_payment', label: 'Kahve Ödemeleri' },
                { id: 'coffee_expense', label: 'Kahve Giderleri' }
              ].map(f => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterType(f.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    filterType === f.id
                      ? 'bg-[#C5A059] text-slate-950 font-black shadow-sm'
                      : 'bg-white dark:bg-[#0e1422] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="relative flex-1 max-w-xs">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Talebe, oda veya açıklama ara..."
                className="w-full pl-9 pr-4 py-2 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#C5A059]"
              />
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-2">
              <div className="w-8 h-8 border-2 border-[#C5A059] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-slate-400">Kahve kasası yükleniyor...</p>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="p-10 text-center bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 rounded-3xl space-y-2">
              <span className="material-symbols-outlined text-[36px] text-slate-300 dark:text-slate-600">coffee</span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Henüz Hareket Yok</h3>
              <p className="text-xs text-slate-400">
                Kahve ödemeleri ve kahve kasası giderleri burada listelenecektir.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredTransactions.map(tx => {
                const isPayment = tx.type === 'coffee_payment';
                const absAmount = Math.abs(Number(tx.amount) || 0);

                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 shadow-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isPayment
                            ? 'bg-emerald-500/10 text-emerald-500'
                            : 'bg-red-500/10 text-red-500'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          {isPayment ? 'coffee' : 'payments'}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {isPayment ? (tx.users?.full_name || 'Talebe') : 'Kahve Kasası Gideri'}
                          </span>
                          {isPayment && tx.users?.room_number && (
                            <span className="text-[10px] text-slate-400 bg-slate-100 dark:bg-white/5 px-1.5 py-0.5 rounded">
                              {tx.users.room_number}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {tx.description || (isPayment ? 'Kahve Köşesi' : 'Gider')}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className={`text-xs font-black ${isPayment ? 'text-emerald-500' : 'text-red-500'}`}>
                          {isPayment ? `+${absAmount}` : `-${absAmount}`} AD Coin
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {new Date(tx.created_at).toLocaleString('tr-TR', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteTransaction(tx)}
                        title={isPayment ? 'Ödemeyi Sil & İade Et' : 'Gideri Sil'}
                        className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-red-500/15 hover:text-red-500 text-slate-400 flex items-center justify-center transition-all active:scale-95"
                      >
                        <span className="material-symbols-outlined text-[16px]">delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminCoffee;

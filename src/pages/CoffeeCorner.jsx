import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { supabase } from '../supabase';
import { useLanguage } from '../context/LanguageContext';

const COFFEE_PRICE = 5;

const CoffeeCorner = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [balance, setBalance] = useState(0);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [processing, setProcessing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [recentPayments, setRecentPayments] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const totalCost = quantity * COFFEE_PRICE;
  const canAfford = balance >= totalCost;

  const fetchData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/login');
        return;
      }
      setCurrentUserId(user.id);

      const [profileRes, txRes] = await Promise.all([
        supabase.from('users').select('balance').eq('id', user.id).single(),
        supabase
          .from('transactions')
          .select('id, amount, description, created_at')
          .eq('user_id', user.id)
          .eq('type', 'coffee_payment')
          .order('created_at', { ascending: false })
          .limit(10)
      ]);

      if (profileRes.data) {
        setBalance(Number(profileRes.data.balance) || 0);
      }
      if (txRes.data) {
        setRecentPayments(txRes.data);
      }
    } catch (err) {
      console.error('CoffeeCorner fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showFeedback = (text, isError = false) => {
    setFeedback({ text, isError });
    setTimeout(() => setFeedback(null), 4000);
  };

  const handlePay = async () => {
    if (!currentUserId || processing) return;
    if (!canAfford) {
      showFeedback(t('insufficientBalance'), true);
      return;
    }

    try {
      setProcessing(true);
      const { data, error } = await supabase.rpc('pay_coffee', {
        user_id_param: currentUserId,
        quantity_param: quantity
      });

      if (error) throw error;
      if (data && data.success === false) {
        showFeedback(data.message || 'Ödeme başarısız oldu.', true);
        return;
      }

      showFeedback(`${t('coffeePaySuccess')} (-${totalCost} AD Coin)`);
      setQuantity(1);
      await fetchData();
    } catch (err) {
      showFeedback('Ödeme sırasında hata: ' + (err.message || 'Bilinmeyen hata'), true);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="bg-[#f8fafc] dark:bg-[#07090e] text-slate-800 dark:text-white font-body-md flex flex-col min-h-screen transition-colors duration-300">
      <Header title={t('coffeeCorner')} showUserName={false} />

      <main className="flex flex-col relative w-full page-container-no-nav px-4 max-w-lg mx-auto min-h-screen space-y-5 pb-10">
        {/* Back & Balance Strip */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:text-[#C5A059] transition-colors shadow-sm shrink-0 active:scale-95"
            type="button"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>

          <div className="flex items-center gap-2 bg-white dark:bg-[#0f1523] border border-slate-200 dark:border-white/10 px-3.5 py-1.5 rounded-full shadow-sm">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t('yourBalance')}:</span>
            <div className="flex items-center gap-1 font-bold text-xs text-[#C5A059]">
              <span className="material-symbols-outlined text-[16px]">monetization_on</span>
              <span>{balance} AD Coin</span>
            </div>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center gap-2 shadow-sm animate-fade-in ${
              feedback.isError
                ? 'bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">
              {feedback.isError ? 'error' : 'check_circle'}
            </span>
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Hero Card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#231912] via-[#1a130e] to-[#0d0a08] border border-[#C5A059]/30 p-6 text-white shadow-xl">
          <div className="absolute -top-12 -right-12 w-40 h-40 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col items-center text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-[#C5A059]/15 border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059] shadow-inner">
              <span className="material-symbols-outlined text-[36px]">coffee</span>
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/40 text-[#E5C158] text-[11px] font-extrabold uppercase tracking-wider mb-2">
                {t('coffeeUnitPrice')}
              </span>
              <h2 className="text-xl font-black tracking-tight">{t('coffeeCorner')}</h2>
              <p className="text-xs text-slate-300 mt-1.5 max-w-xs leading-relaxed">
                {t('coffeeCornerSub')}
              </p>
            </div>
          </div>
        </div>

        {/* Payment Card */}
        <div className="bg-white dark:bg-[#0f1523] border border-slate-200/90 dark:border-white/10 rounded-3xl p-5 shadow-sm space-y-5">
          {/* Quantity Selector */}
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-800 dark:text-white block">
                {t('coffeeQuantity')}
              </span>
              <span className="text-[11px] text-slate-400">
                {quantity} × {COFFEE_PRICE} AD Coin
              </span>
            </div>

            <div className="flex items-center gap-3 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-1.5 rounded-2xl">
              <button
                type="button"
                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                disabled={quantity <= 1 || processing}
                className="w-9 h-9 rounded-xl bg-white dark:bg-[#0e1422] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-white flex items-center justify-center font-black text-lg disabled:opacity-40 active:scale-95 transition-all"
              >
                -
              </button>
              <span className="w-8 text-center text-base font-black text-slate-900 dark:text-white">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity(q => Math.min(10, q + 1))}
                disabled={quantity >= 10 || processing}
                className="w-9 h-9 rounded-xl bg-white dark:bg-[#0e1422] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-white flex items-center justify-center font-black text-lg disabled:opacity-40 active:scale-95 transition-all"
              >
                +
              </button>
            </div>
          </div>

          {/* Summary Row */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-amber-50/70 dark:bg-[#C5A059]/10 border border-amber-200/70 dark:border-[#C5A059]/25">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              {t('coffeePayBtn')}
            </span>
            <span className="text-lg font-black text-[#C5A059]">
              {totalCost} AD Coin
            </span>
          </div>

          {/* Pay Button */}
          <button
            type="button"
            onClick={handlePay}
            disabled={!canAfford || processing || loading}
            className={`w-full py-4 px-5 rounded-2xl font-black text-sm tracking-wide flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
              canAfford
                ? 'bg-gradient-to-r from-[#D4AF37] via-[#C5A059] to-[#b38f46] text-slate-950 shadow-lg shadow-amber-500/25 hover:brightness-105'
                : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 cursor-not-allowed'
            } ${processing ? 'opacity-80 pointer-events-none' : ''}`}
          >
            {processing ? (
              <>
                <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>...</span>
              </>
            ) : !canAfford ? (
              <>
                <span className="material-symbols-outlined text-[20px]">error</span>
                <span>{t('insufficientBalance')}</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[20px]">coffee</span>
                <span>{totalCost} AD Coin Öde</span>
              </>
            )}
          </button>
        </div>

        {/* Recent Coffee Payments */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 px-1">
            <span className="w-1.5 h-4 rounded-full bg-[#C5A059]" />
            <h3 className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
              {t('coffeeRecentPayments')}
            </h3>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-[#C5A059]" />
            </div>
          ) : recentPayments.length === 0 ? (
            <div className="bg-white dark:bg-[#0f1523] border border-slate-200/80 dark:border-white/5 rounded-2xl p-6 text-center text-xs text-slate-400">
              {t('coffeeNoPayments')}
            </div>
          ) : (
            <div className="space-y-2">
              {recentPayments.map(tx => (
                <div
                  key={tx.id}
                  className="bg-white dark:bg-[#0f1523] border border-slate-200/80 dark:border-white/5 rounded-2xl p-3.5 shadow-sm flex items-center justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-[#C5A059] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[19px]">coffee</span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">
                        {tx.description || 'Kahve Köşesi'}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(tx.created_at).toLocaleString('tr-TR', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-red-500 shrink-0">
                    -{Math.abs(Number(tx.amount) || 0)} AD Coin
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default CoffeeCorner;

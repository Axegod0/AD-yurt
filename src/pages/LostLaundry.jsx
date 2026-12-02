import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { supabase } from '../supabase';
import { useLanguage } from '../context/LanguageContext';

const LostLaundry = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [userBalance, setUserBalance] = useState(0);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [processingId, setProcessingId] = useState(null);

  const categories = [
    { id: 'all', label: t('all'), icon: 'apps' },
    { id: 'boxer', label: t('boxer'), icon: 'checkroom' },
    { id: 'socks', label: t('socks'), icon: 'styler' },
    { id: 'tshirt', label: t('tshirt'), icon: 'apparel' },
    { id: 'shirt', label: t('shirt'), icon: 'dry_cleaning' },
    { id: 'pants', label: t('pants'), icon: 'accessibility' },
    { id: 'towel', label: t('towel'), icon: 'bathtub' },
    { id: 'other', label: t('other'), icon: 'category' }
  ];

  const fetchItemsAndUser = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setCurrentUserId(user.id);
        const { data: profile } = await supabase.from('users').select('balance').eq('id', user.id).single();
        if (profile) setUserBalance(profile.balance || 0);
      }

      const { data, error } = await supabase
        .from('lost_laundry_items')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setItems(data);
      }
    } catch (err) {
      console.error('Error fetching lost items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItemsAndUser();
  }, []);

  const handleClaim = async (item) => {
    if (item.status === 'claimed') return;

    if (userBalance < (item.penalty_fee || 25)) {
      alert(t('insufficientBalance'));
      return;
    }

    const confirmMsg = `${item.title} için ${item.penalty_fee || 25} AD Coin ceza tutarı bakiyenizden tahsil edilerek teslim alınacaktır. Onaylıyor musunuz?`;
    if (!window.confirm(confirmMsg)) return;

    try {
      setProcessingId(item.id);

      // RPC call
      const { data, error } = await supabase.rpc('claim_lost_item', {
        item_id_param: item.id,
        student_id_param: currentUserId
      });

      if (error) {
        // RPC yoksa fallback doğrudan işlem
        const { error: directError } = await supabase
          .from('lost_laundry_items')
          .update({
            status: 'claimed',
            claimed_by_user_id: currentUserId,
            claimed_at: new Date().toISOString()
          })
          .eq('id', item.id);

        if (directError) throw directError;

        // Bakiye düş
        await supabase
          .from('users')
          .update({ balance: userBalance - (item.penalty_fee || 25) })
          .eq('id', currentUserId);

        // İşlem ekle
        await supabase.from('transactions').insert({
          user_id: currentUserId,
          amount: -(item.penalty_fee || 25),
          type: 'lost_item_penalty',
          description: `Kayıp Çamaşır Ceza Bedeli: ${item.title}`
        });
      } else if (data && !data.success) {
        throw new Error(data.message);
      }

      alert(t('claimSuccess'));
      fetchItemsAndUser();
    } catch (err) {
      alert('İşlem sırasında hata oluştu: ' + (err.message || 'Bilinmeyen hata'));
    } finally {
      setProcessingId(null);
    }
  };

  const filteredItems = items.filter(item => {
    if (selectedCategory === 'all') return true;
    return item.category === selectedCategory;
  });

  return (
    <div className="bg-[#f8fafc] dark:bg-[#07090e] text-slate-800 dark:text-white font-body-md flex flex-col min-h-screen transition-colors duration-300">
      <Header title={t('lostLaundryTitle')} showUserName={false} />

      <main className="flex flex-col relative w-full page-container-no-nav px-4 max-w-lg mx-auto min-h-screen">
        {/* Back and Balance Strip */}
        <div className="flex items-center justify-between mb-4">
          <button 
            onClick={() => navigate(-1)} 
            className="w-10 h-10 rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:text-[#C5A059] transition-colors shadow-sm shrink-0"
            type="button"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>

          <div className="flex items-center gap-2 bg-white dark:bg-[#0f1523] border border-slate-200 dark:border-white/10 px-3.5 py-1.5 rounded-full shadow-sm">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{t('yourBalance')}:</span>
            <div className="flex items-center gap-1 font-bold text-xs text-[#C5A059]">
              <span className="material-symbols-outlined text-[16px]">monetization_on</span>
              <span>{userBalance} AD</span>
            </div>
          </div>
        </div>

        {/* Hero Alert Banner */}
        <div className="rounded-2xl bg-amber-500/10 border border-[#C5A059]/40 p-3.5 mb-4 shadow-sm flex items-start gap-3">
          <span className="material-symbols-outlined text-[#C5A059] text-[22px] shrink-0 mt-0.5">info</span>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            {t('lostLaundrySub')}
          </p>
        </div>

        {/* Categories Horizontal Scroll */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4 no-scrollbar mb-4">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                selectedCategory === cat.id
                  ? 'bg-[#C5A059] text-white border-[#C5A059] shadow-sm'
                  : 'bg-white dark:bg-[#0f1523] border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-400 hover:border-[#C5A059]/40'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Items Grid */}
        {loading ? (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C5A059]"></div>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white dark:bg-[#0f1523] border border-slate-200 dark:border-white/5 rounded-2xl p-8 flex flex-col items-center justify-center text-center my-6">
            <div className="w-14 h-14 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-400 mb-3">
              <span className="material-symbols-outlined text-[28px]">search_off</span>
            </div>
            <h3 className="font-bold text-sm text-slate-800 dark:text-white mb-1">{t('noItemsFound')}</h3>
            <p className="text-xs text-slate-400 max-w-xs">{t('lostLaundryEmptyHint')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3.5 pb-12">
            {filteredItems.map(item => {
              const isClaimed = item.status === 'claimed';
              const isProcessing = processingId === item.id;

              return (
                <div 
                  key={item.id}
                  className={`bg-white dark:bg-[#0f1523] rounded-2xl border ${isClaimed ? 'border-slate-200/60 dark:border-white/5 opacity-70' : 'border-slate-200 dark:border-white/10 shadow-sm'} overflow-hidden flex flex-col justify-between transition-all`}
                >
                  {/* Item Image */}
                  <div className="relative aspect-square w-full bg-slate-100 dark:bg-white/5 overflow-hidden">
                    <img 
                      src={item.image_url || 'https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=500&q=80'} 
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider">
                      {t(item.category)}
                    </div>
                    {isClaimed && (
                      <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center">
                        <span className="text-[11px] font-bold text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-2.5 py-1 rounded-full uppercase tracking-wider">
                          {t('alreadyClaimed')}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Item Details */}
                  <div className="p-3 flex flex-col flex-1 justify-between gap-2.5">
                    <div>
                      <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1">{item.title}</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5 leading-snug">
                        {item.description || item.found_location || 'Çamaşırhane sepetinde bulundu.'}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-white/5 flex items-center justify-between gap-1.5">
                      <div className="flex flex-col min-w-0">
                        <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider leading-none">{t('penaltyFee')}</span>
                        <span className="text-xs font-black text-[#C5A059] mt-0.5 whitespace-nowrap">{item.penalty_fee || 25} AD</span>
                      </div>

                      <button
                        onClick={() => handleClaim(item)}
                        disabled={isClaimed || isProcessing}
                        className={`px-2.5 py-1.5 rounded-xl text-[10px] font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 transition-all ${
                          isClaimed 
                            ? 'bg-slate-100 dark:bg-white/5 text-slate-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-[#D4AF37] to-[#C5A059] hover:brightness-105 text-slate-950 shadow-sm active:scale-95'
                        }`}
                      >
                        {isProcessing ? (
                          <span>...</span>
                        ) : isClaimed ? (
                          <>
                            <span className="material-symbols-outlined text-[12px]">check_circle</span>
                            <span>{t('deliveredShort')}</span>
                          </>
                        ) : (
                          <>
                            <span className="material-symbols-outlined text-[12px]">lock_open</span>
                            <span>{t('claimAndPay')}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default LostLaundry;

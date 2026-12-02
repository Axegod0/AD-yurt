import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BalanceBadge from '../components/BalanceBadge';

const LaundryStep3 = () => {
  const navigate = useNavigate();
  const [careOption, setCareOption] = useState('yumos'); // 'yumos', 'detax', 'self', 'none'
  const [isTransitioning, setIsTransitioning] = useState(false);

  const selectedStation = localStorage.getItem('laundry_selected_station') || 'İstasyon 04';
  const selectedProgram = JSON.parse(localStorage.getItem('laundry_selected_program') || '{"name":"Günlük Pamuklu","temp":"40°C","time":"45 Dk","price":15}');

  const getSoftenerCost = (opt) => {
    if (opt === 'yumos') return 5;
    if (opt === 'detax') return 3;
    return 0;
  };

  const getSoftenerName = (opt) => {
    if (opt === 'yumos') return 'Yumoş Yumuşatıcı';
    if (opt === 'detax') return 'Detax Yumuşatıcı';
    if (opt === 'self') return 'Kendi Yumuşatıcım';
    return 'Yumuşatıcı İstemiyorum';
  };

  const baseCost = selectedProgram.price || 15;
  const softenerCost = getSoftenerCost(careOption);
  const totalCost = baseCost + softenerCost;

  const handleNext = () => {
    const softenerObj = {
      type: careOption,
      name: getSoftenerName(careOption),
      cost: softenerCost
    };
    localStorage.setItem('laundry_softener', JSON.stringify(softenerObj));
    setIsTransitioning(true);
    setTimeout(() => {
      navigate('/laundry/step4');
    }, 400);
  };

  return (
    <div className={`bg-[#F8FAFC] dark:bg-[#07090e] text-[#0F172A] dark:text-white font-sans flex flex-col min-h-screen selection:bg-[#C5A059]/20 antialiased transition-all duration-500 ${isTransitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
      <header className="fixed top-0 left-0 right-0 w-full z-50 pt-safe bg-white/90 dark:bg-[#07090e]/90 backdrop-blur-xl border-b border-slate-100 dark:border-[#C5A059]/15 shadow-sm transition-colors duration-300">
        <div className="h-16 px-4 max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate(-1)} className="w-10 h-10 -ml-1 rounded-full bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/5 flex items-center justify-center text-slate-700 dark:text-white hover:text-[#C5A059] dark:hover:text-[#C5A059] transition-colors active:scale-95 shadow-sm">
              <span className="material-symbols-outlined text-[22px]">arrow_back</span>
            </button>
            <h1 className="font-headline-md text-headline-md text-[#0F172A] dark:text-white tracking-tight uppercase truncate">Yumuşatıcı Seçimi</h1>
          </div>
          <div className="flex items-center gap-2">
            <BalanceBadge />
          </div>
        </div>
      </header>

      <main className="flex flex-col relative w-full page-container px-4 max-w-lg mx-auto bg-[#F8FAFC] dark:bg-[#07090e] min-h-screen transition-colors duration-300">
        <div className="flex flex-col w-full pb-28">
          
          <section className="pt-1">
            <div className="bg-white dark:bg-[#0f1523] border border-slate-200/80 dark:border-white/5 rounded-2xl p-4 mb-4 shadow-sm relative overflow-hidden transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="font-label-md text-label-md text-[#C5A059] uppercase tracking-wider font-bold">ADIM 3 / 4 • YUMUŞATICI & BAKIM</span>
                <span className="font-label-sm text-label-sm text-slate-500 dark:text-slate-400 font-semibold">%75 Tamamlandı</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 my-2.5">
                <div className="h-1.5 rounded-full bg-[#C5A059]"></div>
                <div className="h-1.5 rounded-full bg-[#C5A059]"></div>
                <div className="h-1.5 rounded-full bg-[#C5A059] shadow-[0_0_8px_rgba(197,160,89,0.4)]"></div>
                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-white/10"></div>
              </div>
              <div className="grid grid-cols-4 gap-2 pt-2 items-start text-center">
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-8 h-8 rounded-full bg-amber-50 dark:bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/30 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[18px]">check</span>
                  </div>
                  <span className="font-label-sm text-label-sm text-slate-700 dark:text-slate-300 font-medium truncate w-full">1. Sepet</span>
                </div>
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-8 h-8 rounded-full bg-amber-50 dark:bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/30 flex items-center justify-center">
                    <span className="material-symbols-outlined text-[18px]">check</span>
                  </div>
                  <span className="font-label-sm text-label-sm text-slate-700 dark:text-slate-300 font-medium truncate w-full">2. Program</span>
                </div>
                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-8 h-8 rounded-full bg-[#C5A059] text-white font-bold flex items-center justify-center shadow-md ring-2 ring-[#C5A059]/30">
                    <span className="material-symbols-outlined text-[18px]">spa</span>
                  </div>
                  <span className="font-label-sm text-label-sm text-[#C5A059] font-bold truncate w-full">3. Yumuşatıcı</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 opacity-50">
                  <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-400">
                    <span className="material-symbols-outlined text-[18px]">verified</span>
                  </div>
                  <span className="font-label-sm text-label-sm text-slate-400 truncate w-full">4. Onay</span>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-white/5 bg-slate-50/80 dark:bg-white/5 rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="material-symbols-outlined text-[#C5A059] text-[18px]">local_laundry_service</span>
                  <p className="font-label-md text-label-md text-[#0F172A] dark:text-white font-medium truncate">{selectedStation} • {selectedProgram.name}</p>
                </div>
                <span className="bg-amber-100/70 dark:bg-[#C5A059]/10 text-amber-900 dark:text-[#C5A059] border border-[#C5A059]/30 font-label-sm text-label-sm px-2.5 py-0.5 rounded-full font-bold flex-shrink-0">Seçildi</span>
              </div>
            </div>
          </section>

          <section className="px-1 mt-2">
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white tracking-tight">Yumuşatıcı & Koku Tercihi</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Çamaşırlarınıza uygun yumuşatıcıyı seçin veya kendi getirdiğiniz ürünü kullanın.
            </p>
          </section>

          <section className="mt-3 flex flex-col gap-3">
            
            {/* Option 1: Yumoş Yumuşatıcı (+5 TL) */}
            <div 
              onClick={() => setCareOption('yumos')} 
              className={`cursor-pointer bg-white dark:bg-[#0f1523] rounded-2xl p-4 shadow-sm transition-all relative overflow-hidden ${careOption === 'yumos' ? 'border-2 border-[#C5A059] shadow-amber-500/10' : 'border border-slate-200/80 dark:border-white/5'}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm ${careOption === 'yumos' ? 'bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/40' : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400'}`}>
                    <span className="material-symbols-outlined text-[22px]">spa</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#0F172A] dark:text-white flex items-center gap-1.5">
                      <span>Yumoş Yumuşatıcı</span>
                      <span className="text-[10px] bg-pink-500/15 text-pink-500 font-bold px-1.5 py-0.5 rounded">Popüler</span>
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Yumoş ekstra kalıcı koku & doku koruma formülü otomatik dozlanır.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end flex-shrink-0">
                  <span className={`${careOption === 'yumos' ? 'bg-[#C5A059] text-slate-950 font-black' : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 font-bold'} text-xs px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-sm`}>
                    +5 AD Coin
                  </span>
                  <span className={`material-symbols-outlined text-[22px] mt-2 ${careOption === 'yumos' ? 'text-[#C5A059]' : 'text-slate-300 dark:text-slate-600'}`}>
                    {careOption === 'yumos' ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                </div>
              </div>
            </div>

            {/* Option 2: Detax Yumuşatıcı (+3 TL) */}
            <div 
              onClick={() => setCareOption('detax')} 
              className={`cursor-pointer bg-white dark:bg-[#0f1523] rounded-2xl p-4 shadow-sm transition-all relative overflow-hidden ${careOption === 'detax' ? 'border-2 border-[#C5A059] shadow-amber-500/10' : 'border border-slate-200/80 dark:border-white/5'}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm ${careOption === 'detax' ? 'bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/40' : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400'}`}>
                    <span className="material-symbols-outlined text-[22px]">water_drop</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#0F172A] dark:text-white flex items-center gap-1.5">
                      <span>Detax Yumuşatıcı</span>
                      <span className="text-[10px] bg-blue-500/15 text-blue-500 font-bold px-1.5 py-0.5 rounded">Ekonomik</span>
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Detax yumuşatıcı ile mis kokulu ve yumuşak çamaşırlar.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end flex-shrink-0">
                  <span className={`${careOption === 'detax' ? 'bg-[#C5A059] text-slate-950 font-black' : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 font-bold'} text-xs px-2.5 py-1 rounded-xl flex items-center gap-1 shadow-sm`}>
                    +3 AD Coin
                  </span>
                  <span className={`material-symbols-outlined text-[22px] mt-2 ${careOption === 'detax' ? 'text-[#C5A059]' : 'text-slate-300 dark:text-slate-600'}`}>
                    {careOption === 'detax' ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                </div>
              </div>
            </div>

            {/* Option 3: Kendi Yumuşatıcım (0 TL) */}
            <div 
              onClick={() => setCareOption('self')} 
              className={`cursor-pointer bg-white dark:bg-[#0f1523] rounded-2xl p-4 shadow-sm transition-all hover:border-slate-300 dark:hover:border-white/20 ${careOption === 'self' ? 'border-2 border-[#C5A059]' : 'border border-slate-200/80 dark:border-white/5'}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${careOption === 'self' ? 'bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/30' : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400'}`}>
                    <span className="material-symbols-outlined text-[22px]">water_bottle</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#0F172A] dark:text-white">Kendi Yumuşatıcım</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Sepetin üzerine bıraktığınız şahsi yumuşatıcınız eklenir.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end flex-shrink-0">
                  <span className="bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 text-xs px-2.5 py-1 rounded-xl font-bold">
                    0 AD Coin
                  </span>
                  <span className={`material-symbols-outlined text-[22px] mt-2 ${careOption === 'self' ? 'text-[#C5A059]' : 'text-slate-300 dark:text-slate-600'}`}>
                    {careOption === 'self' ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                </div>
              </div>
            </div>

            {/* Option 4: Yumuşatıcı İstemiyorum (0 TL) */}
            <div 
              onClick={() => setCareOption('none')} 
              className={`cursor-pointer bg-white dark:bg-[#0f1523] rounded-2xl p-4 shadow-sm transition-all hover:border-slate-300 dark:hover:border-white/20 ${careOption === 'none' ? 'border-2 border-[#C5A059]' : 'border border-slate-200/80 dark:border-white/5'}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${careOption === 'none' ? 'bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/30' : 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400'}`}>
                    <span className="material-symbols-outlined text-[22px]">block</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-[#0F172A] dark:text-white">Yumuşatıcı İstemiyorum</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Sadece standart çamaşır deterjanı ile yıkanır; ek yumuşatıcı kullanılmaz.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end flex-shrink-0">
                  <span className="bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-400 text-xs px-2.5 py-1 rounded-xl font-bold">
                    0 AD Coin
                  </span>
                  <span className={`material-symbols-outlined text-[22px] mt-2 ${careOption === 'none' ? 'text-[#C5A059]' : 'text-slate-300 dark:text-slate-600'}`}>
                    {careOption === 'none' ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                </div>
              </div>
            </div>

          </section>

          {/* Fixed Bottom Bar */}
          <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#07090e]/95 backdrop-blur-xl px-4 py-3 border-t border-slate-100 dark:border-white/5 shadow-[0_-4px_20px_rgba(15,23,42,0.06)] pb-safe transition-colors">
            <div className="flex items-center justify-between gap-4 max-w-md mx-auto">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">Toplam Tutar</span>
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#C5A059] text-[20px]">monetization_on</span>
                  <span className="text-lg font-black text-[#0F172A] dark:text-white">{totalCost} AD Coin</span>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-1 justify-end">
                <button onClick={() => navigate(-1)} className="h-12 w-12 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/80 dark:border-white/5 flex items-center justify-center text-slate-700 dark:text-white hover:text-[#0F172A] dark:hover:text-[#C5A059] active:scale-95 transition-all shadow-sm" type="button">
                  <span className="material-symbols-outlined text-[22px]">arrow_back</span>
                </button>
                <button onClick={handleNext} className="h-12 px-5 rounded-2xl bg-[#C5A059] hover:bg-[#b8934a] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-[0_4px_16px_rgba(197,160,89,0.35)] active:scale-[0.98] transition-all flex-1 max-w-[200px]" type="button">
                  <span>Devam Et</span>
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default LaundryStep3;

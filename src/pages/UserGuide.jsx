import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { useLanguage } from '../context/LanguageContext';
import { getWhatsAppTopupPhone } from '../utils/whatsapp';

const UserGuide = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);

  const guideSteps = [
    {
      title: 'İnteraktif Çamaşırhane & Yurt Rehberi',
      badge: 'BAŞLANGIÇ',
      subtitle: 'Bu rehber, çamaşırhane sırasını nasıl alacağınızı, program ve yumuşatıcı tercihlerini ve sipariş takibini adım adım öğretir.',
      instruction: 'Başlamak için aşağıdaki "Sıradaki Adım" butonuna tıklayın.',
      icon: 'explore',
      actionLabel: 'Rehbere Başla',
      visual: (
        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0c1836] to-[#10224d] text-white flex flex-col items-center justify-center text-center gap-2.5">
          <span className="material-symbols-outlined text-[44px] text-[#E5C158] animate-bounce">local_laundry_service</span>
          <span className="font-bold text-sm">Ali Dayı Yurdu Otomasyonu</span>
          <span className="text-xs text-slate-300">1 dakikada sepet bırakın, sıranızı canlı takip edin</span>
        </div>
      )
    },
    {
      title: '1. Adım: Numaralı Rafa Sepet Bırakma',
      badge: 'RAF SEÇİMİ',
      subtitle: 'Kıyafetlerinizi çamaşırhanedeki boş numaralı raflardan birine bırakıp sistemden o rafı seçersiniz.',
      instruction: 'Örnek: Raf 04 üzerine sepetinizi bıraktığınızı varsayalım.',
      icon: 'shelves',
      actionLabel: 'Rafa Sepeti Bırak',
      visual: (
        <div className="grid grid-cols-3 gap-2 w-full text-center text-xs">
          <div className="p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 opacity-50">
            <span className="block font-bold">Raf 01</span>
            <span className="text-[10px] text-red-500 font-bold">DOLU</span>
          </div>
          <div className="p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 opacity-50">
            <span className="block font-bold">Raf 02</span>
            <span className="text-[10px] text-red-500 font-bold">DOLU</span>
          </div>
          <div className="p-3 rounded-xl border-2 border-[#C5A059] bg-amber-500/15 text-[#C5A059] font-black animate-pulse">
            <span className="block">Raf 04</span>
            <span className="text-[9px] bg-[#C5A059] text-slate-950 font-bold px-1.5 py-0.5 rounded">SEÇİLDİ</span>
          </div>
        </div>
      )
    },
    {
      title: '2. Adım: Yıkama Programı & Fiyat Farkları',
      badge: 'MOD SEÇİMİ',
      subtitle: 'İhtiyacınıza uygun programı seçersiniz. Hızlı yıkama ile standart programlar arasında fiyat farkı vardır.',
      instruction: '15 Dk Kısa program 7 AD Coin iken, pamuklu ve sentetik 15 AD Coin\'dir.',
      icon: 'tune',
      actionLabel: 'Programı Seç',
      visual: (
        <div className="flex flex-col gap-2 w-full text-xs">
          <div className="p-3 rounded-xl border-2 border-[#C5A059] bg-amber-500/15 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#C5A059]">timer</span>
              <strong className="text-slate-900 dark:text-white">15 DK KISA PROGRAM</strong>
            </div>
            <span className="text-xs font-black text-[#C5A059]">7 AD Coin</span>
          </div>
          <div className="p-3 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 flex items-center justify-between opacity-60">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-slate-400">local_laundry_service</span>
              <span>Pamuklu / Sentetik Program</span>
            </div>
            <span className="font-bold text-slate-400">15 AD Coin</span>
          </div>
        </div>
      )
    },
    {
      title: '3. Adım: Yumuşatıcı ve Koku Seçimi',
      badge: 'YUMUŞATICI',
      subtitle: 'Yurt otomatından yumuşatıcı seçebilir, kendi ürününüzü kullanabilir veya istemeyebilirsiniz.',
      instruction: 'Yumoş (+5 AD Coin), Detax (+3 AD Coin), Kendi Yumuşatıcım (0 AD Coin) veya İstemiyorum (0 AD Coin).',
      icon: 'spa',
      actionLabel: 'Yumuşatıcıyı Seç',
      visual: (
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2.5 rounded-xl border-2 border-[#C5A059] bg-amber-500/10">
            <span className="block font-bold">🌸 Yumoş Yumuşatıcı</span>
            <span className="text-[#C5A059] font-black text-[10px]">+5 AD Coin</span>
          </div>
          <div className="p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5">
            <span className="block font-bold">💧 Detax Yumuşatıcı</span>
            <span className="text-[#C5A059] font-black text-[10px]">+3 AD Coin</span>
          </div>
          <div className="p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5">
            <span className="block font-bold">🧴 Kendi Yumuşatıcım</span>
            <span className="text-emerald-500 font-bold text-[10px]">0 AD Coin</span>
          </div>
          <div className="p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5">
            <span className="block font-bold">🚫 İstemiyorum</span>
            <span className="text-slate-400 font-bold text-[10px]">0 AD Coin</span>
          </div>
        </div>
      )
    },
    {
      title: '4. Adım: Sepet Özeti & Yeni Sepet Ekleme',
      badge: 'ÖZET & ONAY',
      subtitle: 'Birden fazla sepetiniz varsa "Yeni Sepet Ekle"ye basabilir, yoksa ödemeyi yapıp sıranızı tamamlarsınız.',
      instruction: 'Sipariş tamamlandığında otomatik olarak canlı takip paneline aktarılır.',
      icon: 'shopping_cart_checkout',
      actionLabel: 'Siparişi Tamamla',
      visual: (
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0f1523] border border-slate-200 dark:border-white/10 space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Sepet 1 (Raf 04):</span>
            <strong className="text-slate-900 dark:text-white">15 Dk Kısa + Yumoş</strong>
          </div>
          <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-white/10">
            <span className="text-slate-400">Toplam Tutar:</span>
            <strong className="text-[#C5A059] font-black">12 AD Coin</strong>
          </div>
          <div className="flex gap-2 pt-1">
            <div className="flex-1 p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 text-[10px] text-center font-bold text-slate-400">
              + Yeni Sepet Ekle
            </div>
            <div className="flex-1 p-1.5 rounded-lg bg-[#C5A059] text-[10px] text-center font-black text-slate-950">
              Ödemeyi Yap ve Bitir
            </div>
          </div>
        </div>
      )
    },
    {
      title: '5. Adım: Canlı Sipariş Takibi & Teslimat',
      badge: 'CANLI TAKİP',
      subtitle: 'Ana sayfada siparişinizin durumu (Bekliyor / Yıkanıyor) anlık görünür. Yıkama bittiğinde "Tamamlandı" kartı çıkar ve gir-çık yapıldığında kaybolur.',
      instruction: 'Sıranız geldiğinde çamaşırınız yıkanır ve rafınıza geri bırakılır.',
      icon: 'receipt_long',
      actionLabel: 'Rehberi Bitir',
      visual: (
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-500/40 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-emerald-400 text-[24px]">task_alt</span>
            <div className="text-xs">
              <strong className="block">Çamaşırınız Hazır!</strong>
              <span className="text-[10px] text-slate-300">Raf 04 üzerinden teslim alabilirsiniz.</span>
            </div>
          </div>
          <span className="text-[10px] bg-emerald-500 text-slate-950 font-black px-2 py-1 rounded-lg">Rafta</span>
        </div>
      )
    }
  ];

  const handleNext = () => {
    if (currentStep < guideSteps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      navigate('/?tour=true');
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const step = guideSteps[currentStep];

  return (
    <div className="bg-[#f8fafc] dark:bg-[#07090e] text-slate-800 dark:text-white font-body-md flex flex-col min-h-screen transition-colors duration-300">
      <Header title={t('userGuide')} showUserName={false} />

      <main className="flex flex-col relative w-full page-container-no-nav px-4 max-w-lg mx-auto min-h-screen pb-12">
        {/* Back and Progress Bar */}
        <div className="flex items-center justify-between mb-4 pt-1">
          <button 
            onClick={() => navigate(-1)} 
            className="w-10 h-10 rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:text-[#C5A059] transition-colors shadow-sm shrink-0"
            type="button"
          >
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          
          <div className="flex items-center gap-1.5">
            {guideSteps.map((_, idx) => (
              <div 
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentStep ? 'w-6 bg-[#C5A059]' : idx < currentStep ? 'w-2 bg-[#C5A059]/60' : 'w-2 bg-slate-200 dark:bg-white/10'}`}
              />
            ))}
          </div>

          <button
            onClick={() => navigate('/?tour=true')}
            className="text-xs font-bold text-[#C5A059] hover:underline"
          >
            {t('appTourAndGuide')}
          </button>
        </div>

        {/* Step Card */}
        <div className="bg-white dark:bg-[#0f1523] border border-slate-200/90 dark:border-white/5 rounded-3xl p-5 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#C5A059] bg-amber-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
              {step.badge} • {currentStep + 1} / {guideSteps.length}
            </span>
            <span className="material-symbols-outlined text-slate-400 text-[22px]">{step.icon}</span>
          </div>

          <div>
            <h2 className="text-base font-bold text-[#0F172A] dark:text-white leading-snug">
              {step.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              {step.subtitle}
            </p>
          </div>

          {/* Interactive simulation box */}
          <div className="my-1">
            {step.visual}
          </div>

          <div className="p-3 bg-amber-50/70 dark:bg-amber-500/5 rounded-2xl border border-amber-200/60 dark:border-[#C5A059]/20 flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[#C5A059] text-[18px] shrink-0 mt-0.5">info</span>
            <p className="text-[11px] text-amber-900 dark:text-slate-300 font-medium leading-relaxed">
              {step.instruction}
            </p>
          </div>

          {/* Buttons */}
          <div className="flex items-center gap-2 pt-2">
            {currentStep > 0 && (
              <button
                onClick={handlePrev}
                className="py-3 px-4 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition-all"
                type="button"
              >
                {t('prevStep')}
              </button>
            )}
            <button
              onClick={handleNext}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-1.5"
              type="button"
            >
              <span>{currentStep === guideSteps.length - 1 ? t('startApp') : t('nextStep')}</span>
              <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
            </button>
          </div>
        </div>

        {/* Nöbetçi WhatsApp Bilgi Notu */}
        <div className="mt-4 p-4 rounded-2xl bg-white dark:bg-[#0f1523] border border-slate-200/90 dark:border-white/5 text-xs space-y-2">
          <div className="flex items-center gap-2 text-emerald-500 font-bold">
            <span className="material-symbols-outlined text-[18px]">chat</span>
            <span>Bakiye Yükleme Nöbetçi WhatsApp Hattı:</span>
          </div>
          <div className="text-[11px] text-slate-400 space-y-1">
            <p>• <strong>Pazartesi, Salı, Perşembe:</strong> +90 553 867 74 57</p>
            <p>• <strong>Çarşamba, Cuma, Cumartesi, Pazar:</strong> +90 533 677 50 03</p>
            <p>• <strong>Yurt Giriş Saati:</strong> Hafta içi ve hafta sonu en geç <strong>23:00</strong>'dır.</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default UserGuide;

import React, { useState, useEffect } from 'react';
import { getWhatsAppTopupPhone } from '../utils/whatsapp';

const InteractiveAppTour = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);

  // Simülasyon seçimleri (kullanıcının etkileşimi için)
  const [simProgram, setSimProgram] = useState('15dk'); // '15dk' (7 AD) vs 'pamuklu' (15 AD)
  const [simSoftener, setSimSoftener] = useState('yumos'); // 'yumos' (+5), 'detax' (+3), 'self' (0), 'none' (0)

  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
      localStorage.setItem('ad_onboarding_shown', 'true');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSkip = () => {
    localStorage.setItem('ad_onboarding_shown', 'true');
    onClose();
  };

  const handleComplete = () => {
    localStorage.setItem('ad_onboarding_shown', 'true');
    onClose();
  };

  const getSimSoftenerCost = (s) => {
    if (s === 'yumos') return 5;
    if (s === 'detax') return 3;
    return 0;
  };

  const currentProgCost = simProgram === '15dk' ? 7 : 15;
  const currentSoftCost = getSimSoftenerCost(simSoftener);
  const totalSimCost = currentProgCost + currentSoftCost;

  const steps = [
    // ADIM 0: Karşılama & Ana Sayfa Cüzdan
    {
      title: 'AD Yurduna Hoş Geldiniz!',
      badge: 'GİRİŞ & CÜZDAN',
      subtitle: 'Yurt otomasyonu ve çamaşırhane sistemini kolayca kullanabilmeniz için hazırlanan interaktif tura hoş geldiniz.',
      icon: 'waving_hand',
      content: (
        <div className="space-y-3">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#0c1836] to-[#070a13] border border-[#C5A059]/40 text-white shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#C5A059] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">account_balance_wallet</span>
                AD Coin Bakiyesi
              </span>
              <span className="text-[10px] bg-[#C5A059]/20 text-[#C5A059] px-2 py-0.5 rounded-full font-bold">Cüzdan</span>
            </div>
            <div className="text-2xl font-black text-white">
              150 <span className="text-sm font-bold text-[#E5C158]">AD Coin</span>
            </div>
            <p className="text-[11px] text-slate-300 mt-1">
              Yurt içerisindeki tüm çamaşırhane ve ceza ödemeleri dijital <strong>AD Coin</strong> ile güvenle yapılır.
            </p>
          </div>
          <p className="text-xs text-slate-400">
            Cüzdanınızdaki bakiyeyi her an ana sayfadan görebilir, son harcama detaylarınızı inceleyebilirsiniz.
          </p>
        </div>
      )
    },

    // ADIM 1: Hızlı Hizmet Panelleri
    {
      title: 'Hızlı Hizmet Panelleri',
      badge: 'ANA SAYFA',
      subtitle: 'En sık kullanılan işlemlere ana sayfadaki kartlardan tek tıkla ulaşabilirsiniz.',
      icon: 'grid_view',
      content: (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center gap-2.5">
              <span className="material-symbols-outlined text-blue-500 text-[22px]">local_laundry_service</span>
              <div>
                <strong className="block text-slate-900 dark:text-white">Çamaşırhane</strong>
                <span className="text-[10px] text-slate-400">Sıra & Sepet Al</span>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center gap-2.5">
              <span className="material-symbols-outlined text-purple-500 text-[22px]">dry_cleaning</span>
              <div>
                <strong className="block text-slate-900 dark:text-white">Kayıp Çamaşır</strong>
                <span className="text-[10px] text-slate-400">Unutulan Eşyalar</span>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center gap-2.5">
              <span className="material-symbols-outlined text-emerald-500 text-[22px]">account_balance_wallet</span>
              <div>
                <strong className="block text-slate-900 dark:text-white">Bakiye</strong>
                <span className="text-[10px] text-slate-400">AD Coin İşlemleri</span>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center gap-2.5">
              <span className="material-symbols-outlined text-amber-500 text-[22px]">build_circle</span>
              <div>
                <strong className="block text-slate-900 dark:text-white">Destek Talep</strong>
                <span className="text-[10px] text-slate-400">Oda & Yurt Talebi</span>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-400">
            Duyurular cüzdanın hemen altında, yurt yönetiminin paylaştığı güncel haberlerle birlikte yer alır.
          </p>
        </div>
      )
    },

    // ADIM 2: Canlı Sipariş Durum Paneli (YENİ ÖZELLİK)
    {
      title: 'Canlı Sipariş Takip Paneli',
      badge: 'YENİ SİPARİŞ DURUMU',
      subtitle: 'Siparişleriniz ana sayfada duyuruların hemen altında canlı olarak takip edilir.',
      icon: 'receipt_long',
      content: (
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-blue-950/60 to-slate-900 border border-blue-500/40 text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px] animate-spin">cyclone</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold">Çamaşırınız Yıkanıyor</span>
                  <span className="text-[9px] bg-blue-500 text-white px-1.5 py-0.5 rounded font-black">Yıkanıyor</span>
                </div>
                <p className="text-[10px] text-slate-300 mt-0.5">Raf 04 • 15 Dk Kısa Program</p>
              </div>
            </div>
            <span className="material-symbols-outlined text-slate-400 text-[18px]">chevron_right</span>
          </div>

          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-slate-900 border border-emerald-500/40 text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]">task_alt</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold">Çamaşırınız Hazır!</span>
                  <span className="text-[9px] bg-emerald-500 text-slate-950 px-1.5 py-0.5 rounded font-black">Tamamlandı</span>
                </div>
                <p className="text-[10px] text-slate-300 mt-0.5">Raftan teslim alabilirsiniz.</p>
              </div>
            </div>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2 py-1 rounded-lg">Rafta</span>
          </div>

          <p className="text-[11px] text-slate-400 leading-relaxed bg-amber-500/10 border border-[#C5A059]/20 p-2.5 rounded-xl">
            💡 <strong>Akıllı Görünüm:</strong> Aktif siparişiniz yoksa bu panel otomatik gizlenir. Yıkama bittiğinde bildirimi görürsünüz; sisteme gir-çık yaptığınızda veya teslim aldığınızda kaybolur.
          </p>
        </div>
      )
    },

    // ADIM 3: Alt Navigasyon Çubuğu (BottomNav)
    {
      title: 'Alt Menü & Sayfa Geçişleri',
      badge: 'NAVİGASYON',
      subtitle: 'Ekranın en altındaki sabit çubuk ile dilediğiniz sayfaya anında geçebilirsiniz.',
      icon: 'navigation',
      content: (
        <div className="space-y-3">
          <div className="p-3 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-around text-slate-400 text-center">
            <div className="flex flex-col items-center text-[#C5A059] font-bold">
              <span className="material-symbols-outlined text-[20px]">home</span>
              <span className="text-[9px]">Ana Sayfa</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="material-symbols-outlined text-[20px]">local_laundry_service</span>
              <span className="text-[9px]">Çamaşır</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="material-symbols-outlined text-[20px]">grid_view</span>
              <span className="text-[9px]">İşlemler</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="material-symbols-outlined text-[20px]">notifications</span>
              <span className="text-[9px]">Duyuru</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="material-symbols-outlined text-[20px]">person</span>
              <span className="text-[9px]">Profil</span>
            </div>
          </div>
          <p className="text-xs text-slate-400">
            İşlemler sayfasından tüm hizmetlere ulaşabilir, Profil sayfasından ayarlarınızı yönetebilirsiniz.
          </p>
        </div>
      )
    },

    // ADIM 4: Deneme Siparişi Simülasyonu - 1. Raf/Sepet Bırakma
    {
      title: 'Deneme Siparişi: 1. Adım',
      badge: 'SEPET & RAF SEÇİMİ',
      subtitle: 'İlk kural: Çamaşır sepetinizi çamaşırhanedeki numaralı raflardan birine bırakın.',
      icon: 'shelves',
      content: (
        <div className="space-y-3">
          <p className="text-xs text-slate-300">
            Sepetinizi çamaşırhane odasındaki rafa koyduktan sonra, bıraktığınız raf numarasını seçin:
          </p>
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 opacity-50 border border-slate-200 dark:border-white/10">
              <span className="block font-bold">Raf 01</span>
              <span className="text-[9px] text-red-500 font-bold">DOLU</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-100 dark:bg-white/5 opacity-50 border border-slate-200 dark:border-white/10">
              <span className="block font-bold">Raf 02</span>
              <span className="text-[9px] text-red-500 font-bold">DOLU</span>
            </div>
            <div className="p-3 rounded-xl bg-amber-500/20 border-2 border-[#C5A059] text-[#C5A059] font-black shadow-md animate-pulse">
              <span className="block">Raf 04</span>
              <span className="text-[9px] bg-[#C5A059] text-slate-950 font-bold px-1.5 rounded">SEÇİLDİ</span>
            </div>
          </div>
          <p className="text-[11px] text-[#C5A059] font-medium">
            ✓ Görevli çamaşırınızı bu raftan alıp yıkayacak ve bittiğinde yine buraya bırakacaktır.
          </p>
        </div>
      )
    },

    // ADIM 5: Deneme Siparişi - 2. Yıkama Modu & Fiyatlar
    {
      title: 'Deneme Siparişi: 2. Adım',
      badge: 'YIKAMA MODLARI & FİYATLAR',
      subtitle: 'Modlar arasında süre ve sıcaklığa göre fiyat farkı bulunur. Simülasyonda deneyin:',
      icon: 'tune',
      content: (
        <div className="space-y-3">
          <div className="space-y-2">
            {/* 15 Dk Kısa - 7 TL */}
            <div
              onClick={() => setSimProgram('15dk')}
              className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                simProgram === '15dk'
                  ? 'bg-amber-500/20 border-[#C5A059] shadow-md'
                  : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-blue-500 text-[20px]">timer</span>
                <div>
                  <strong className="text-xs block text-slate-900 dark:text-white">15 DK KISA PROGRAM</strong>
                  <span className="text-[10px] text-slate-400">Hızlı & Ekonomik Yıkama</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-black text-[#C5A059] block">7 AD Coin (TL)</span>
                <span className="text-[9px] text-emerald-500 font-bold">Süper Fiyat</span>
              </div>
            </div>

            {/* Pamuklu Standart - 15 TL */}
            <div
              onClick={() => setSimProgram('pamuklu')}
              className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                simProgram === 'pamuklu'
                  ? 'bg-amber-500/20 border-[#C5A059] shadow-md'
                  : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-amber-500 text-[20px]">local_laundry_service</span>
                <div>
                  <strong className="text-xs block text-slate-900 dark:text-white">Pamuklu / Sentetik Program</strong>
                  <span className="text-[10px] text-slate-400">Standart 40°C - 60°C Yıkama</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-black text-[#C5A059] block">15 AD Coin (TL)</span>
                <span className="text-[9px] text-slate-400">Standart</span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400">
            Yukarıdaki seçeneklere tıklayarak fiyat değişimini canlı olarak test edebilirsiniz.
          </p>
        </div>
      )
    },

    // ADIM 6: Deneme Siparişi - 3. Yumuşatıcı & Koku Tercihi
    {
      title: 'Deneme Siparişi: 3. Adım',
      badge: 'YUMUŞATICI SEÇİMİ',
      subtitle: 'Yurt otomatından yumuşatıcı ekleyebilir veya kendi ürününüzü kullanabilirsiniz:',
      icon: 'spa',
      content: (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2 text-xs">
            {/* Yumoş */}
            <div
              onClick={() => setSimSoftener('yumos')}
              className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                simSoftener === 'yumos'
                  ? 'bg-[#C5A059]/20 border-[#C5A059] font-bold'
                  : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10'
              }`}
            >
              <span className="block text-slate-900 dark:text-white">🌸 Yumoş Yumuşatıcı</span>
              <span className="text-[10px] text-[#C5A059] font-black">+5 TL (Coin)</span>
            </div>

            {/* Detax */}
            <div
              onClick={() => setSimSoftener('detax')}
              className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                simSoftener === 'detax'
                  ? 'bg-[#C5A059]/20 border-[#C5A059] font-bold'
                  : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10'
              }`}
            >
              <span className="block text-slate-900 dark:text-white">💧 Detax Yumuşatıcı</span>
              <span className="text-[10px] text-[#C5A059] font-black">+3 TL (Coin)</span>
            </div>

            {/* Kendi Yumuşatıcım */}
            <div
              onClick={() => setSimSoftener('self')}
              className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                simSoftener === 'self'
                  ? 'bg-[#C5A059]/20 border-[#C5A059] font-bold'
                  : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10'
              }`}
            >
              <span className="block text-slate-900 dark:text-white">🧴 Kendi Yumuşatıcım</span>
              <span className="text-[10px] text-emerald-500 font-bold">0 TL (Sepete bırakın)</span>
            </div>

            {/* İstemiyorum */}
            <div
              onClick={() => setSimSoftener('none')}
              className={`p-2.5 rounded-xl border cursor-pointer transition-all ${
                simSoftener === 'none'
                  ? 'bg-[#C5A059]/20 border-[#C5A059] font-bold'
                  : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10'
              }`}
            >
              <span className="block text-slate-900 dark:text-white">🚫 İstemiyorum</span>
              <span className="text-[10px] text-slate-400 font-bold">0 TL (Sadece deterjan)</span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-between text-xs">
            <span className="text-slate-400">Simülasyon Sepet Tutarı:</span>
            <span className="text-sm font-black text-[#C5A059]">{totalSimCost} AD Coin</span>
          </div>
        </div>
      )
    },

    // ADIM 7: Deneme Siparişi - 4. Sepet Özeti & Yeni Sepet Ekleme
    {
      title: 'Deneme Siparişi: 4. Adım',
      badge: 'ÖZET & YENİ SEPET',
      subtitle: 'Özet ekranında siparişinizi gözden geçirir, dilerseniz birden fazla sepet eklersiniz:',
      icon: 'shopping_cart_checkout',
      content: (
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200 dark:border-white/10 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">1. Sepet:</span>
              <strong className="text-slate-900 dark:text-white">Raf 04 ({simProgram === '15dk' ? '15 Dk Kısa' : 'Pamuklu'})</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Yumuşatıcı:</span>
              <strong className="text-[#C5A059]">{simSoftener === 'yumos' ? 'Yumoş (+5)' : simSoftener === 'detax' ? 'Detax (+3)' : simSoftener === 'self' ? 'Kendi Ürünü' : 'Yok'}</strong>
            </div>
            <div className="flex justify-between pt-1 border-t border-slate-200 dark:border-white/10">
              <span className="text-slate-400">Ara Toplam:</span>
              <span className="font-black text-[#C5A059]">{totalSimCost} AD Coin</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-amber-500/10 border border-[#C5A059]/30 text-xs space-y-2">
            <div className="flex items-center gap-2 text-[#C5A059] font-bold">
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              <span>Birden Fazla Sepetiniz Varsa:</span>
            </div>
            <p className="text-[11px] text-slate-300">
              <strong>"Yeni Sepet Ekle"</strong> butonuna basarak 2. veya 3. sepetinizi de aynı anda sıraya alabilirsiniz. İstemiyorsanız <strong>"Ödemeyi Yap ve Bitir"</strong> diyerek tek tıkla siparişi tamamlarsınız.
            </p>
          </div>
        </div>
      )
    },

    // ADIM 8: Kayıp Çamaşır İlanları
    {
      title: 'Kayıp Çamaşır & Ceza Sistemi',
      badge: 'KAYIP EŞYA',
      subtitle: 'Çamaşırhanede veya makinelerde unutulan eşyalar sahipsiz kalmaz.',
      icon: 'checkroom',
      content: (
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200 dark:border-white/10 flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-pink-500/10 text-pink-500 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">dry_cleaning</span>
            </div>
            <div className="text-xs">
              <h4 className="font-bold text-slate-900 dark:text-white">Fotoğraflı İlanlar</h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Adminler unutulan boxer, çorap, t-shirt veya pantolonları fotoğraflayıp sisteme yükler.
              </p>
            </div>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed bg-slate-100 dark:bg-white/5 p-3 rounded-2xl border border-slate-200 dark:border-white/10">
            Sahibi çıkan öğrenci, belirlenen ufak ceza bedelini <strong>AD Coin</strong> ile ödeyerek çamaşırını görevliden teslim alabilir.
          </p>
        </div>
      )
    },

    // ADIM 9: Bakiye Yükleme & WhatsApp Nöbetçi Yönlendirmesi
    {
      title: 'Bakiye Yükleme (WhatsApp)',
      badge: 'AD COIN YÜKLEME',
      subtitle: 'AD Coin yüklemek için WhatsApp üzerinden yurt yetkilisine doğrudan bağlanırsınız.',
      icon: 'chat',
      content: (
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
            <div className="flex items-center gap-2 text-emerald-500 font-bold text-xs">
              <span className="material-symbols-outlined text-[18px]">verified</span>
              <span>Güne Göre Otomatik Nöbetçi Numarası:</span>
            </div>
            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="flex items-center justify-between p-2 rounded-xl bg-white/5">
                <span>Pazartesi, Salı, Perşembe:</span>
                <strong className="text-emerald-400 font-mono">+90 553 867 74 57</strong>
              </div>
              <div className="flex items-center justify-between p-2 rounded-xl bg-white/5">
                <span>Çarşamba, Cuma, Cts, Pazar:</span>
                <strong className="text-emerald-400 font-mono">+90 533 677 50 03</strong>
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-400">
            Profilinizdeki veya Cüzdanınızdaki "Bakiye Yükle" butonuna bastığınızda, sistem o gün hangi numara görevliyse otomatik olarak o yetkiliyle WhatsApp sohbetini açar.
          </p>
        </div>
      )
    },

    // ADIM 10: Ayarlar & Yurt Kuralları (23:00)
    {
      title: 'Ayarlar & Yurt Kuralları',
      badge: 'TAMAMLANDI',
      subtitle: 'Tebrikler! Artık uygulamayı tam anlamıyla kullanmaya hazırsınız.',
      icon: 'verified',
      content: (
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200 dark:border-white/10 text-xs space-y-2">
            <div className="flex items-center gap-2 text-[#C5A059] font-bold">
              <span className="material-symbols-outlined text-[18px]">schedule</span>
              <span>Yurt Giriş Saati Kuralı:</span>
            </div>
            <p className="text-[11px] text-slate-300">
              Hafta içi ve hafta sonu yurda son giriş saati <strong>23:00</strong>'dır.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs space-y-1 text-slate-400">
            <p>• Dil (Türkçe, İngilizce, Arapça, Hintçe, Rusça) tercihinizi Profil/Ayarlar'dan değiştirebilirsiniz.</p>
            <p>• Bu tanıtımı istediğiniz zaman <strong>Profil &gt; Uygulama Tanıtımı</strong> butonuna basarak tekrar başlatabilirsiniz.</p>
          </div>
        </div>
      )
    }
  ];

  const current = steps[currentStep];
  const isLast = currentStep === steps.length - 1;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in font-sans select-none">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0b101b] border border-[#C5A059]/40 p-5 sm:p-6 shadow-2xl flex flex-col justify-between max-h-[90vh] overflow-y-auto">
        
        {/* Üst Bar: Adım Rozeti & Atla Butonu */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-[#C5A059] border border-[#C5A059]/40 text-[10px] font-extrabold uppercase tracking-wider">
              {current.badge} • {currentStep + 1} / {steps.length}
            </span>

            <button
              onClick={handleSkip}
              className="text-xs font-bold text-slate-400 hover:text-white px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-white/5 active:scale-95 transition-all"
            >
              Turu Atla ✕
            </button>
          </div>

          {/* Adım İlerleme Çubuğu */}
          <div className="w-full bg-slate-200 dark:bg-white/10 h-1.5 rounded-full overflow-hidden mb-4">
            <div
              className="bg-gradient-to-r from-[#D4AF37] to-[#C5A059] h-full transition-all duration-300"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>

          {/* Başlık & İkon */}
          <div className="flex items-start gap-3 mb-3">
            <div className="w-11 h-11 rounded-2xl bg-[#C5A059]/15 text-[#C5A059] border border-[#C5A059]/30 flex items-center justify-center shrink-0 shadow-sm">
              <span className="material-symbols-outlined text-[24px]">{current.icon}</span>
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white leading-snug">
                {current.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                {current.subtitle}
              </p>
            </div>
          </div>

          {/* Adım İçeriği */}
          <div className="my-4">
            {current.content}
          </div>
        </div>

        {/* Alt Navigasyon Butonları */}
        <div className="pt-3 border-t border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 mt-2">
          {currentStep > 0 ? (
            <button
              onClick={() => setCurrentStep(prev => prev - 1)}
              className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 text-xs font-bold transition-all active:scale-95 flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              <span>Önceki</span>
            </button>
          ) : (
            <div />
          )}

          <button
            onClick={() => {
              if (isLast) {
                handleComplete();
              } else {
                setCurrentStep(prev => prev + 1);
              }
            }}
            className="px-6 py-2.5 rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] hover:from-[#c29d2b] hover:to-[#b08b3a] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 active:scale-95 transition-all flex items-center gap-1.5 ml-auto"
          >
            <span>{isLast ? 'Uygulamayı Başlat' : 'Sonraki Adım'}</span>
            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </button>
        </div>

      </div>
    </div>
  );
};

export default InteractiveAppTour;

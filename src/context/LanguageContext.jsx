import React, { createContext, useContext, useState, useEffect } from 'react';

// Desteklenen diller
export const LANGUAGES = [
  { code: 'tr', name: 'Türkçe', flag: '🇹🇷' },
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦', dir: 'rtl' },
  { code: 'hi', name: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ru', name: 'Русский', flag: '🇷🇺' }
];

export const translations = {
  tr: {
    // Header & Genel
    welcome: 'Hoş geldin',
    home: 'Ana Sayfa',
    orders: 'Siparişler',
    services: 'İşlemler',
    announcements: 'Duyurular',
    profile: 'Profil',
    notifications: 'Bildirimler',
    adminPanel: 'Yönetici Paneli',
    userGuide: 'Kullanım Kılavuzu',
    changeLang: 'Dil Değiştir',

    // Dashboard
    balanceCardTitle: 'AD Coin Bakiyesi',
    yourBalance: 'Yurt Bakiyeniz',
    recentTransaction: 'Son işlem',
    topUp: 'Yükle',
    quickServices: 'Hızlı Hizmetler',
    laundry: 'Çamaşırhane',
    lostLaundry: 'Kayıp Çamaşır',
    takeQueue: 'Sıra Al',
    viewItems: 'İlanları Gör',
    activeOrders: 'Aktif Siparişlerim',

    // Hizmetler & Siparişler
    facilitiesTitle: 'Yurt Hizmetleri',
    myOrdersTab: 'Siparişlerim',
    servicesTab: 'Tüm İşlemler',
    laundryDesc: 'Makine & sepet randevusu al',
    lostLaundryDesc: 'Unutulan veya kaybolan çamaşırları incele & teslim al',
    ticketTitle: 'Talep veya Arıza Bildirimi',
    ticketDesc: 'Oda arızası, temizlik veya genel yurt problemi',
    createTicketBtn: 'Talep Oluştur +',
    dormRules: 'Yurt Kuralları',
    contactSupport: 'İletişim & Danışma',

    // Kayıp Çamaşır
    lostLaundryTitle: 'Kayıp Çamaşır İlanları',
    lostLaundrySub: 'Unutulan veya teslim alınmayan çamaşırlar listelenir. Ceza bedelini AD Coin ile ödeyerek güvenle teslim alabilirsiniz.',
    categories: 'Kategoriler',
    all: 'Tümü',
    boxer: 'Boxer / İç Çamaşırı',
    socks: 'Çorap',
    tshirt: 'T-Shirt',
    shirt: 'Gömlek',
    pants: 'Pantolon',
    towel: 'Havlu / Bornoz',
    other: 'Diğer',
    penaltyFee: 'Ceza Bedeli',
    claimAndPay: 'Öde & Teslim Al',
    alreadyClaimed: 'Teslim Alındı / Ödendi',
    claimSuccess: 'Kayıp çamaşır ücreti ödendi! Çamaşırınızı idareden teslim alabilirsiniz.',
    insufficientBalance: 'Yetersiz bakiye. Lütfen önce AD Coin yükleyiniz.',
    noItemsFound: 'Bu kategoride henüz kayıp çamaşır ilanı bulunmuyor.',
    addLostItem: 'Yeni İlan Ekle',

    // Kullanım Kılavuzu
    guideTitle: 'Yurt Sistemi Kullanım Kılavuzu',
    guideSubtitle: 'AD Yurdu mobil portalını en verimli şekilde nasıl kullanabileceğinizi adım adım öğrenin.',
    guideSection1Title: '1. Çamaşırhane Randevusu Alma',
    guideSection1Text: 'İşlemler veya Ana Sayfa üzerinden Çamaşırhane modülüne tıklayın. İstasyon numaranızı seçtikten sonra yıkama programı ve yumuşatıcı tercihlerini belirleyin. AD Coin bakiyenizden ücret tahsil edildikten sonra randevunuz sıraya alınır.',
    guideSection2Title: '2. AD Coin Yükleme ve Bakiye',
    guideSection2Text: 'Tüm çamaşırhane hizmetleri ve kayıp eşya teslim süreçleri AD Coin ile yönetilir. Bakiyenizi Ana Sayfadaki veya Profildeki Yükle butonuyla WhatsApp idare hattına bağlanarak kolayca yükleyebilirsiniz.',
    guideSection3Title: '3. Kayıp Çamaşır Bildirimi ve Teslim Alma',
    guideSection3Text: 'Çamaşırhanede unutulan çamaşırlar kat görevlileri ve idareciler tarafından fotoğraflanarak sisteme eklenir. İlgili eşyayı bulup ceza ücretini AD Coin ile ödedikten sonra güvenli teslimat kodunuz ile nöbetçi birimden teslim alabilirsiniz.',
    guideSection4Title: '4. Arıza ve Destek Talepleri',
    guideSection4Text: 'Odanızdaki elektrik, su, mobilya veya temizlik ile ilgili tüm arızaları İşlemler sayfasındaki "Talep Oluştur" butonuna basarak doğrudan idareye aktarabilirsiniz.'
  },

  en: {
    welcome: 'Welcome',
    home: 'Home',
    orders: 'Orders',
    services: 'Services',
    announcements: 'Announcements',
    profile: 'Profile',
    notifications: 'Notifications',
    adminPanel: 'Admin Panel',
    userGuide: 'User Guide',
    changeLang: 'Change Language',

    balanceCardTitle: 'AD Coin Balance',
    yourBalance: 'Dorm Balance',
    recentTransaction: 'Recent transaction',
    topUp: 'Top Up',
    quickServices: 'Quick Services',
    laundry: 'Laundry',
    lostLaundry: 'Lost Laundry',
    takeQueue: 'Book Slot',
    viewItems: 'View Items',
    activeOrders: 'Active Orders',

    facilitiesTitle: 'Dorm Services',
    myOrdersTab: 'My Orders',
    servicesTab: 'All Services',
    laundryDesc: 'Book washing machine & laundry basket',
    lostLaundryDesc: 'Check & reclaim forgotten or lost laundry',
    ticketTitle: 'Maintenance & Request',
    ticketDesc: 'Room repair, cleaning or general dorm issue',
    createTicketBtn: 'Create Ticket +',
    dormRules: 'Dorm Rules',
    contactSupport: 'Contact & Support',

    lostLaundryTitle: 'Lost Laundry Board',
    lostLaundrySub: 'Forgotten or unclaimed clothes are listed here. You can pay the penalty fee via AD Coin and retrieve your items.',
    categories: 'Categories',
    all: 'All',
    boxer: 'Underwear / Boxer',
    socks: 'Socks',
    tshirt: 'T-Shirt',
    shirt: 'Shirt',
    pants: 'Pants',
    towel: 'Towel / Bathrobe',
    other: 'Other',
    penaltyFee: 'Penalty Fee',
    claimAndPay: 'Pay & Retrieve',
    alreadyClaimed: 'Claimed / Paid',
    claimSuccess: 'Penalty paid successfully! You can retrieve your item from administration.',
    insufficientBalance: 'Insufficient AD Coin balance. Please top up first.',
    noItemsFound: 'No lost items found in this category.',
    addLostItem: 'Add Lost Item',

    guideTitle: 'Dorm System User Guide',
    guideSubtitle: 'Learn step-by-step how to use the AD Dormitory mobile application smoothly.',
    guideSection1Title: '1. Booking Laundry Slots',
    guideSection1Text: 'Go to Laundry from Home or Services. Choose your basket station, then washing program and softener preferences. The fee is charged from your AD Coin wallet.',
    guideSection2Title: '2. AD Coin Top Up',
    guideSection2Text: 'All laundry and penalty payments are processed with AD Coin. Tap Top Up button to connect with dormitory finance desk over WhatsApp.',
    guideSection3Title: '3. Lost Laundry Retrieval',
    guideSection3Text: 'Clothes left behind are photographed by admins and uploaded here. Select your item, pay the penalty fee, and pick it up from administration.',
    guideSection4Title: '4. Maintenance Requests',
    guideSection4Text: 'Submit electrical, plumbing, or room repair tickets directly to management using the Create Ticket button.'
  },

  ar: {
    welcome: 'أهلاً بك',
    home: 'الرئيسية',
    orders: 'الطلبات',
    services: 'الخدمات',
    announcements: 'الإعلانات',
    profile: 'الملف الشخصي',
    notifications: 'الإشعارات',
    adminPanel: 'لوحة الإدارة',
    userGuide: 'دليل الاستخدام',
    changeLang: 'تغيير اللغة',

    balanceCardTitle: 'رصيد عملات AD',
    yourBalance: 'رصيد السكن',
    recentTransaction: 'آخر عملية',
    topUp: 'شحن رصيد',
    quickServices: 'الخدمات السريعة',
    laundry: 'المغسلة',
    lostLaundry: 'الملابس المفقودة',
    takeQueue: 'حجز دور',
    viewItems: 'عرض الإعلانات',
    activeOrders: 'طلباتي النشطة',

    facilitiesTitle: 'خدمات السكن',
    myOrdersTab: 'طلباتي',
    servicesTab: 'كافة العمليات',
    laundryDesc: 'حجز غسالة وسلة غسيل',
    lostLaundryDesc: 'مراجعة واستلام الملابس المنسية أو المفقودة',
    ticketTitle: 'طلب صيانة أو عطل',
    ticketDesc: 'صيانة الغرفة أو النظافة أو مشكلة عامة',
    createTicketBtn: 'إنشاء طلب +',
    dormRules: 'قوانين السكن',
    contactSupport: 'الاتصال والدعم',

    lostLaundryTitle: 'إعلانات الملابس المفقودة',
    lostLaundrySub: 'يتم عرض الملابس المنسية هنا. يمكنك دفع الغرامة بعملات AD واستلام ملابسك.',
    categories: 'التصنيفات',
    all: 'الكل',
    boxer: 'ملابس داخلية',
    socks: 'جوارب',
    tshirt: 'تي شيرت',
    shirt: 'قميص',
    pants: 'بنطال',
    towel: 'منشفة',
    other: 'أخرى',
    penaltyFee: 'قيمة الغرامة',
    claimAndPay: 'دفع واستلام',
    alreadyClaimed: 'تم الاستلام / مدفوع',
    claimSuccess: 'تم دفع الغرامة بنجاح! يمكنك استلام ملابسك من الإدارة.',
    insufficientBalance: 'الرصيد غير كافٍ. يرجى الشحن أولاً.',
    noItemsFound: 'لا توجد عناصر مفقودة في هذا القسم.',
    addLostItem: 'إضافة إعلان جديد',

    guideTitle: 'دليل استخدام نظام السكن',
    guideSubtitle: 'تعرف خطوة بخطوة على كيفية استخدام بوابة سكن علي داي الطلابية.',
    guideSection1Title: '1. حجز موعد في المغسلة',
    guideSection1Text: 'انقر فوق المغسلة من الصفحة الرئيسية أو الخدمات. اختر رقم المحطة والبرنامج المفضل وسيتم خصم الرسوم من رصيدك.',
    guideSection2Title: '2. شحن رصيد AD Coin',
    guideSection2Text: 'تدار جميع عمليات الغسيل والغرامات بواسطة AD Coin. اضغط على زر شحن للاتصال بالإدارة عبر واتساب.',
    guideSection3Title: '3. استلام الملابس المنسية والمفقودة',
    guideSection3Text: 'الملابس المتروكة في المغسلة يتم تصويرها ونشرها هنا. يمكنك دفع الغرامة واستلامها فورا من الإدارة.',
    guideSection4Title: '4. بلاغات الصيانة والأعطال',
    guideSection4Text: 'أبلغ عن أي عطل في غرفتك مباشرة عبر زر إنشاء طلب ليصل فوراً إلى فريق الصيانة.'
  },

  hi: {
    welcome: 'स्वागत है',
    home: 'होम',
    orders: 'ऑर्डर',
    services: 'सेवाएं',
    announcements: 'सूचनाएं',
    profile: 'प्रोफाइल',
    notifications: 'नोटिफिकेशन',
    adminPanel: 'व्यवस्थापक पैनल',
    userGuide: 'उपयोगकर्ता गाइड',
    changeLang: 'भाषा बदलें',

    balanceCardTitle: 'AD सिक्का शेष',
    yourBalance: 'छात्रावास शेष',
    recentTransaction: 'हाल का लेन-देन',
    topUp: 'टॉप अप',
    quickServices: 'त्वरित सेवाएं',
    laundry: 'लॉन्ड्री',
    lostLaundry: 'खोया हुआ कपड़ा',
    takeQueue: 'कतार लें',
    viewItems: 'आइटम देखें',
    activeOrders: 'सक्रिय ऑर्डर',

    facilitiesTitle: 'छात्रावास सुविधाएं',
    myOrdersTab: 'मेरे ऑर्डर',
    servicesTab: 'सभी सेवाएं',
    laundryDesc: 'मशीन और टोकरी स्लॉट बुक करें',
    lostLaundryDesc: 'खोए हुए कपड़े देखें और जुर्माना देकर प्राप्त करें',
    ticketTitle: 'मरम्मत व शिकायत दर्ज करें',
    ticketDesc: 'कमरे की मरम्मत, बिजली, पानी या सामान्य शिकायत',
    createTicketBtn: 'टिकट बनाएं +',
    dormRules: 'छात्रावास के नियम',
    contactSupport: 'संपर्क और सहायता',

    lostLaundryTitle: 'खोए हुए कपड़े बोर्ड',
    lostLaundrySub: 'लॉन्ड्री में छूटे कपड़े यहां सूचीबद्ध हैं। जुर्माना AD Coin से देकर सामान प्राप्त करें।',
    categories: 'श्रेणियां',
    all: 'सभी',
    boxer: 'बॉक्सर / अंडरवियर',
    socks: 'मोज़े',
    tshirt: 'टी-शर्ट',
    shirt: 'शर्ट',
    pants: 'पैंट',
    towel: 'तौलिया',
    other: 'अन्य',
    penaltyFee: 'जुर्माना राशि',
    claimAndPay: 'भुगतान करें और प्राप्त करें',
    alreadyClaimed: 'प्राप्त किया गया / भुगतान संपन्न',
    claimSuccess: 'जुर्माना सफलतापूर्वक भुगतान किया गया! प्रशासन से अपना सामान प्राप्त करें।',
    insufficientBalance: 'अपर्याप्त शेष राशि। कृपया पहले AD Coin टॉप अप करें।',
    noItemsFound: 'इस श्रेणी में कोई खोया हुआ सामान नहीं मिला।',
    addLostItem: 'नया आइटम जोड़ें',

    guideTitle: 'छात्रावास प्रणाली गाइड',
    guideSubtitle: 'AD Yurdu मोबाइल एप्लिकेशन का उपयोग करने के लिए चरण-दर-चरण मार्गदर्शिका।',
    guideSection1Title: '1. कपड़े धोने का स्लॉट बुक करना',
    guideSection1Text: 'सेवाएं या होमपेज से लॉन्ड्री पर क्लिक करें। स्टेशन और वॉश प्रोग्राम का चयन करें।',
    guideSection2Title: '2. AD Coin टॉप अप',
    guideSection2Text: 'सभी सेवाओं का भुगतान AD Coin के माध्यम से होता है। टॉप अप बटन से व्यवस्थापक से संपर्क करें।',
    guideSection3Title: '3. खोए हुए कपड़े प्राप्त करना',
    guideSection3Text: 'छूटे कपड़े यहां अपलोड होते हैं। जुर्माना अदा करके सीधे प्राप्त करें।',
    guideSection4Title: '4. सहायता टिकट',
    guideSection4Text: 'कमरे में किसी भी समस्या की सूचना टिकट बनाकर दें।'
  },

  ru: {
    welcome: 'Добро пожаловать',
    home: 'Главная',
    orders: 'Заказы',
    services: 'Услуги',
    announcements: 'Объявления',
    profile: 'Профиль',
    notifications: 'Уведомления',
    adminPanel: 'Панель админа',
    userGuide: 'Руководство',
    changeLang: 'Сменить язык',

    balanceCardTitle: 'Баланс AD Coin',
    yourBalance: 'Баланс общежития',
    recentTransaction: 'Последняя операция',
    topUp: 'Пополнить',
    quickServices: 'Быстрые услуги',
    laundry: 'Прачечная',
    lostLaundry: 'Забытые вещи',
    takeQueue: 'Занять очередь',
    viewItems: 'Смотреть вещи',
    activeOrders: 'Активные заказы',

    facilitiesTitle: 'Услуги общежития',
    myOrdersTab: 'Мои заказы',
    servicesTab: 'Все услуги',
    laundryDesc: 'Бронь стиральной машины и корзины',
    lostLaundryDesc: 'Просмотр и выдача забытых в прачечной вещей',
    ticketTitle: 'Заявка на ремонт / уборку',
    ticketDesc: 'Проблемы в комнате, электрика или уборка',
    createTicketBtn: 'Создать заявку +',
    dormRules: 'Правила проживания',
    contactSupport: 'Контакты и дежурные',

    lostLaundryTitle: 'Бюро находок прачечной',
    lostLaundrySub: 'Забытые вещи фиксируются администрацией. Оплатите сбор в AD Coin и заберите одежду.',
    categories: 'Категории',
    all: 'Все',
    boxer: 'Белье / Боксеры',
    socks: 'Носки',
    tshirt: 'Футболка',
    shirt: 'Рубашка',
    pants: 'Брюки',
    towel: 'Полотенце',
    other: 'Другое',
    penaltyFee: 'Сумма штрафа',
    claimAndPay: 'Оплатить и забрать',
    alreadyClaimed: 'Выдано / Оплачено',
    claimSuccess: 'Штраф успешно оплачен! Вы можете забрать свои вещи у дежурного.',
    insufficientBalance: 'Недостаточно AD Coin. Пожалуйста, пополните баланс.',
    noItemsFound: 'В этой категории нет забытых вещей.',
    addLostItem: 'Добавить вещь',

    guideTitle: 'Инструкция по использованию портала',
    guideSubtitle: 'Пошаговое руководство по всем сервисам общежития AD Yurdu.',
    guideSection1Title: '1. Запись в прачечную',
    guideSection1Text: 'Перейдите в прачечную, выберите номер корзины и нужную программу стирки.',
    guideSection2Title: '2. Пополнение AD Coin',
    guideSection2Text: 'Все услуги оплачиваются в AD Coin. Нажмите «Пополнить», чтобы написать администратору в WhatsApp.',
    guideSection3Title: '3. Забытые вещи',
    guideSection3Text: 'Вещи, оставленные в машинках, фотографируются и выставляются здесь. Оплатите сбор для возврата.',
    guideSection4Title: '4. Заявки на ремонт',
    guideSection4Text: 'Оставляйте заявки на сантехнику, электрику и мебель через форму создания тикета.'
  }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [currentLang, setCurrentLang] = useState(() => {
    return localStorage.getItem('ad_language') || 'tr';
  });

  useEffect(() => {
    localStorage.setItem('ad_language', currentLang);
    const langObj = LANGUAGES.find(l => l.code === currentLang);
    document.documentElement.lang = currentLang;
    document.documentElement.dir = langObj?.dir || 'ltr';
  }, [currentLang]);

  const t = (key) => {
    return translations[currentLang]?.[key] || translations['tr']?.[key] || key;
  };

  const changeLanguage = (code) => {
    if (translations[code]) {
      setCurrentLang(code);
    }
  };

  return (
    <LanguageContext.Provider value={{ currentLang, changeLanguage, t, languages: LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

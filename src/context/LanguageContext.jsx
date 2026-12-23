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
    adminCenter: 'Yönetici Merkezi',
    userGuide: 'Kullanım Kılavuzu',
    changeLang: 'Dil Değiştir',
    roleStudent: 'Talebe',
    roleAdmin: 'Yönetici',
    roleUser: 'Kullanıcı',
    close: 'Kapat',

    // BottomNav
    navHome: 'Ana Sayfa',
    navLaundry: 'Çamaşır',
    navServices: 'İşlemler',
    navAnnouncements: 'Duyuru',
    navProfile: 'Profil',

    // Dashboard
    balanceCardTitle: 'AD Coin Bakiyesi',
    yourBalance: 'Yurt Bakiyeniz',
    recentTransaction: 'Son işlem',
    noTransaction: 'İşlem Yok',
    loading: 'yükleniyor',
    topUp: 'Bakiye Yükle',
    quickServices: 'Hızlı Hizmetler',
    laundry: 'Çamaşırhane',
    coffeeCorner: 'Kahve Köşesi',
    payCoffee: 'Ödeme Yap',
    takeQueue: 'Sıra Al',
    viewItems: 'İlanları Gör',
    activeOrders: 'Aktif Siparişlerim',
    active: 'Aktif',
    listings: 'İlanlar',

    // Canlı Sipariş Takip Paneli
    orderStatus: 'Sipariş Durumu',
    laundryWashing: 'Çamaşırınız Yıkanıyor',
    laundryWaiting: 'Siparişiniz Sırada Bekliyor',
    laundryReady: 'Çamaşırınız Hazır!',
    orderReadySub: 'Çamaşırlarınız yıkandı, raftan teslim alabilirsiniz.',
    statusCompleted: 'Tamamlandı',
    statusWashing: 'Yıkanıyor',
    statusWaiting: 'Bekliyor',
    claimedBtn: 'Teslim Aldım',
    detail: 'Detay',

    // Dashboard Yönetici Butonları
    finance: 'Kasa & Finans',
    students: 'Talebeler',
    coffeeCashbox: 'Kahve Kasası',
    supportTickets: 'Destek Talepleri',

    // Profil & Ayarlar
    accountAndSettings: 'Hesap ve Ayarlar',
    notificationsSettings: 'Bildirim Tercihleri',
    notificationsSub: 'Çamaşırhane ve duyuru bildirimleri',
    passwordReset: 'Şifre Yenileme',
    passwordResetSub: 'Hesap şifresini güvenle değiştirin',
    dormRulesAndGuide: 'Yurt Kuralları ve Rehberi',
    dormRulesSub: 'Giriş-çıkış, etüt ve ortak alan esasları',
    appTourAndGuide: 'Uygulama Tanıtımı (Kılavuz)',
    appTourSub: 'Adım adım rehber ve deneme siparişi turu',
    languagePreference: 'Dil Tercihi / Language',
    themePreference: 'Tema Tercihi',
    themeSub: 'Açık veya koyu görünüm modu',
    logout: 'Çıkış Yap',
    transactionsHistory: 'Hareketler',
    walletHistory: 'Cüzdan Hareketleri',
    room: 'Oda',
    myWallet: 'AD COİN CÜZDANIM',
    darkMode: 'Koyu Mod',
    lightMode: 'Açık Mod',
    systemDefault: 'Sistem Varsayılanı',
    logoutSub: 'Hesaptan güvenli çıkış yap',

    // Tanıtım Turu Butonları
    skipTour: 'Turu Atla',
    nextStep: 'Sonraki Adım',
    prevStep: 'Önceki',
    startApp: 'Uygulamayı Başlat',

    // Kahve Köşesi Sayfası
    coffeeCornerSub: 'Kahvenizi aldıktan sonra tek fiyat 5 AD Coin ile ödemenizi hızlıca tamamlayabilirsiniz.',
    coffeeUnitPrice: 'Tek Fiyat: 5 AD Coin',
    coffeeQuantity: 'Kahve Adedi',
    coffeePayBtn: 'Ödenecek Tutar',
    coffeePaySuccess: 'Afiyet olsun! Kahve ödemeniz alındı.',
    coffeeRecentPayments: 'Son Kahve Ödemelerim',
    coffeeNoPayments: 'Henüz kahve ödemeniz bulunmuyor.',
    insufficientBalance: 'Yetersiz bakiye. Lütfen önce AD Coin yükleyiniz.',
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
    adminCenter: 'Admin Center',
    userGuide: 'User Guide',
    changeLang: 'Change Language',
    roleStudent: 'Student',
    roleAdmin: 'Administrator',
    roleUser: 'User',
    close: 'Close',

    navHome: 'Home',
    navLaundry: 'Laundry',
    navServices: 'Services',
    navAnnouncements: 'Announcements',
    navProfile: 'Profile',

    balanceCardTitle: 'AD Coin Balance',
    yourBalance: 'Dorm Balance',
    recentTransaction: 'Recent transaction',
    noTransaction: 'No Transaction',
    loading: 'loading',
    topUp: 'Top Up Balance',
    quickServices: 'Quick Services',
    laundry: 'Laundry',
    coffeeCorner: 'Coffee Corner',
    payCoffee: 'Pay Now',
    takeQueue: 'Book Slot',
    viewItems: 'View Items',
    activeOrders: 'Active Orders',
    active: 'Active',
    listings: 'Items',

    orderStatus: 'Order Status',
    laundryWashing: 'Your Laundry is Washing',
    laundryWaiting: 'Order Waiting in Queue',
    laundryReady: 'Your Laundry is Ready!',
    orderReadySub: 'Your clothes are washed and ready on the rack.',
    statusCompleted: 'Completed',
    statusWashing: 'Washing',
    statusWaiting: 'Waiting',
    claimedBtn: 'Received',
    detail: 'Detail',

    finance: 'Finance & Cash',
    students: 'Students',
    coffeeCashbox: 'Coffee Box',
    supportTickets: 'Support Tickets',

    accountAndSettings: 'Account & Settings',
    notificationsSettings: 'Notification Preferences',
    notificationsSub: 'Laundry and announcement alerts',
    passwordReset: 'Password Reset',
    passwordResetSub: 'Change your password securely',
    dormRulesAndGuide: 'Dorm Rules & Guide',
    dormRulesSub: 'Entry-exit hours, study, and common areas',
    appTourAndGuide: 'App Walkthrough (Guide)',
    appTourSub: 'Step-by-step interactive tour & practice order',
    languagePreference: 'Language Preference',
    themePreference: 'Theme Preference',
    themeSub: 'Light or dark appearance mode',
    logout: 'Log Out',
    transactionsHistory: 'Transactions',
    walletHistory: 'Wallet History',
    room: 'Room',
    myWallet: 'MY AD COIN WALLET',
    darkMode: 'Dark Mode',
    lightMode: 'Light Mode',
    systemDefault: 'System Default',
    logoutSub: 'Sign out securely from account',

    skipTour: 'Skip Tour',
    nextStep: 'Next Step',
    prevStep: 'Previous',
    startApp: 'Get Started',

    // Coffee Corner Page
    coffeeCornerSub: 'After taking your coffee, quickly complete your payment for a flat price of 5 AD Coin.',
    coffeeUnitPrice: 'Flat Price: 5 AD Coin',
    coffeeQuantity: 'Coffee Quantity',
    coffeePayBtn: 'Total to Pay',
    coffeePaySuccess: 'Enjoy! Your coffee payment is complete.',
    coffeeRecentPayments: 'My Recent Coffee Payments',
    coffeeNoPayments: 'No coffee payments yet.',
    insufficientBalance: 'Insufficient balance. Please top up AD Coin first.',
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
    adminCenter: 'مركز الإدارة',
    userGuide: 'دليل الاستخدام',
    changeLang: 'تغيير اللغة',
    roleStudent: 'طالب',
    roleAdmin: 'مدير',
    roleUser: 'مستخدم',
    close: 'إغلاق',

    navHome: 'الرئيسية',
    navLaundry: 'المغسلة',
    navServices: 'الخدمات',
    navAnnouncements: 'الإعلانات',
    navProfile: 'الملف',

    balanceCardTitle: 'رصيد عملات AD',
    yourBalance: 'رصيد السكن',
    recentTransaction: 'آخر عملية',
    noTransaction: 'لا توجد عمليات',
    loading: 'جاري التحميل',
    topUp: 'شحن رصيد',
    quickServices: 'الخدمات السريعة',
    laundry: 'المغسلة',
    coffeeCorner: 'ركن القهوة',
    payCoffee: 'ادفع الآن',
    takeQueue: 'حجز دور',
    viewItems: 'عرض القائمة',
    activeOrders: 'طلباتي النشطة',
    active: 'نشط',
    listings: 'إعلانات',

    orderStatus: 'حالة الطلب',
    laundryWashing: 'ملابسك قيد الغسيل',
    laundryWaiting: 'طلبك في الانتظار',
    laundryReady: 'ملابسك جاهزة!',
    orderReadySub: 'تم غسل ملابسك، يمكنك استلامها من الرف.',
    statusCompleted: 'مكتمل',
    statusWashing: 'قيد الغسيل',
    statusWaiting: 'في الانتظار',
    claimedBtn: 'استلمت',
    detail: 'التفاصيل',

    finance: 'المالية والصندوق',
    students: 'الطلاب',
    coffeeCashbox: 'صندوق القهوة',
    supportTickets: 'طلبات الدعم',

    accountAndSettings: 'الحساب والإعدادات',
    notificationsSettings: 'تفضيلات الإشعارات',
    notificationsSub: 'تنبيهات الغسيل والإعلانات',
    passwordReset: 'تغيير كلمة المرور',
    passwordResetSub: 'تحديث كلمة المرور بأمان',
    dormRulesAndGuide: 'قوانين السكن والدليل',
    dormRulesSub: 'مواعيد الدخول والخروج والهدوء',
    appTourAndGuide: 'دليل واستعراض التطبيق',
    appTourSub: 'جولة تعريفية وتجربة طلب وهمي',
    languagePreference: 'تفضيل اللغة',
    themePreference: 'المظهر',
    themeSub: 'الوضع الداكن أو الفاتح',
    logout: 'تسجيل الخروج',
    transactionsHistory: 'الحركات',
    walletHistory: 'حركات المحفظة',
    room: 'غرفة',
    myWallet: 'محفظة عملات AD',
    darkMode: 'الوضع الداكن',
    lightMode: 'الوضع الفاتح',
    systemDefault: 'افتراضي النظام',
    logoutSub: 'تسجيل الخروج الآمن من الحساب',

    skipTour: 'تخطي الجولة',
    nextStep: 'الخطوة التالية',
    prevStep: 'السابق',
    startApp: 'بدء الاستخدام',

    // صفحة ركن القهوة
    coffeeCornerSub: 'بعد أخذ قهوتك، أتمم الدفع بسرعة بسعر موحد 5 عملات AD.',
    coffeeUnitPrice: 'السعر الموحد: 5 AD Coin',
    coffeeQuantity: 'عدد الأكواب',
    coffeePayBtn: 'المبلغ المستحق',
    coffeePaySuccess: 'بالعافية! تم استلام دفعة القهوة.',
    coffeeRecentPayments: 'آخر مدفوعات القهوة',
    coffeeNoPayments: 'لا توجد مدفوعات قهوة بعد.',
    insufficientBalance: 'الرصيد غير كافٍ. يرجى شحن عملات AD أولاً.',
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
    adminCenter: 'प्रबंधन केंद्र',
    userGuide: 'उपयोगकर्ता गाइड',
    changeLang: 'भाषा बदलें',
    roleStudent: 'छात्र',
    roleAdmin: 'व्यवस्थापक',
    roleUser: 'उपयोगकर्ता',
    close: 'बंद करें',

    navHome: 'होम',
    navLaundry: 'लॉन्ड्री',
    navServices: 'सेवाएं',
    navAnnouncements: 'सूचनाएं',
    navProfile: 'प्रोफाइल',

    balanceCardTitle: 'AD सिक्का शेष',
    yourBalance: 'छात्रावास शेष',
    recentTransaction: 'हाल का लेन-देन',
    noTransaction: 'कोई लेन-देन नहीं',
    loading: 'लोड हो रहा है',
    topUp: 'बैलेंस लोड करें',
    quickServices: 'त्वरित सेवाएं',
    laundry: 'लॉन्ड्री',
    coffeeCorner: 'कॉफ़ी कॉर्नर',
    payCoffee: 'भुगतान करें',
    takeQueue: 'कतार लें',
    viewItems: 'आइटम देखें',
    activeOrders: 'सक्रिय ऑर्डर',
    active: 'सक्रिय',
    listings: 'सूची',

    orderStatus: 'ऑर्डर स्थिति',
    laundryWashing: 'आपके कपड़े धुल रहे हैं',
    laundryWaiting: 'ऑर्डर कतार में प्रतीक्षारत है',
    laundryReady: 'आपके कपड़े तैयार हैं!',
    orderReadySub: 'कपड़े धुल गए हैं, रैक से प्राप्त करें।',
    statusCompleted: 'पूर्ण',
    statusWashing: 'धुल रहा है',
    statusWaiting: 'प्रतीक्षा',
    claimedBtn: 'प्राप्त हुआ',
    detail: 'विवरण',

    finance: 'वित्त एवं कोष',
    students: 'छात्र',
    coffeeCashbox: 'कॉफ़ी बॉक्स',
    supportTickets: 'सहायता टिकट',

    accountAndSettings: 'खाता और सेटिंग्स',
    notificationsSettings: 'सूचना प्राथमिकताएं',
    notificationsSub: 'लॉन्ड्री और घोषणा अलर्ट',
    passwordReset: 'पासवर्ड रीसेट',
    passwordResetSub: 'सुरक्षित रूप से पासवर्ड बदलें',
    dormRulesAndGuide: 'छात्रावास नियम और गाइड',
    dormRulesSub: 'प्रवेश-निकास और अध्ययन नियम',
    appTourAndGuide: 'ऐप वॉकथ्रू (गाइड)',
    appTourSub: 'चरण-दर-चरण अभ्यास ऑर्डर टूर',
    languagePreference: 'भाषा प्राथमिकता',
    themePreference: 'थीम प्राथमिकता',
    themeSub: 'लाइट या डार्क मोड',
    logout: 'लॉग आउट',
    transactionsHistory: 'लेन-देन',
    walletHistory: 'वॉलेट इतिहास',
    room: 'कमरा',
    myWallet: 'मेरा AD कॉइन वॉलेट',
    darkMode: 'डार्क मोड',
    lightMode: 'लाइट मोड',
    systemDefault: 'सिस्टम डिफ़ॉल्ट',
    logoutSub: 'खाते से सुरक्षित रूप से लॉग आउट करें',

    skipTour: 'टूर छोड़ें',
    nextStep: 'अगला कदम',
    prevStep: 'पिछला',
    startApp: 'आरंभ करें',

    // कॉफ़ी कॉर्नर
    coffeeCornerSub: 'कॉफ़ी लेने के बाद 5 AD Coin के एक निश्चित शुल्क पर तुरंत भुगतान करें।',
    coffeeUnitPrice: 'निश्चित मूल्य: 5 AD Coin',
    coffeeQuantity: 'कॉफ़ी की संख्या',
    coffeePayBtn: 'देय राशि',
    coffeePaySuccess: 'धन्यवाद! आपका कॉफ़ी भुगतान पूरा हुआ।',
    coffeeRecentPayments: 'मेरे हाल के कॉफ़ी भुगतान',
    coffeeNoPayments: 'अभी कोई कॉफ़ी भुगतान नहीं है।',
    insufficientBalance: 'अपर्याप्त शेष। कृपया पहले AD कॉइन लोड करें।',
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
    adminCenter: 'Центр управления',
    userGuide: 'Инструкция',
    changeLang: 'Сменить язык',
    roleStudent: 'Студент',
    roleAdmin: 'Администратор',
    roleUser: 'Пользователь',
    close: 'Закрыть',

    navHome: 'Главная',
    navLaundry: 'Прачечная',
    navServices: 'Услуги',
    navAnnouncements: 'Объявления',
    navProfile: 'Профиль',

    balanceCardTitle: 'Баланс AD Coin',
    yourBalance: 'Баланс в общежитии',
    recentTransaction: 'Последняя операция',
    noTransaction: 'Нет операций',
    loading: 'загрузка',
    topUp: 'Пополнить баланс',
    quickServices: 'Быстрые услуги',
    laundry: 'Прачечная',
    coffeeCorner: 'Кофе-уголок',
    payCoffee: 'Оплатить',
    takeQueue: 'Занять очередь',
    viewItems: 'Смотреть вещи',
    activeOrders: 'Активные заказы',
    active: 'Активно',
    listings: 'Объявления',

    orderStatus: 'Статус заказа',
    laundryWashing: 'Ваше белье стирается',
    laundryWaiting: 'Заказ ожидает в очереди',
    laundryReady: 'Ваше белье готово!',
    orderReadySub: 'Белье постирано, заберите с полки.',
    statusCompleted: 'Готово',
    statusWashing: 'Стирка',
    statusWaiting: 'В очереди',
    claimedBtn: 'Забрал',
    detail: 'Подробнее',

    finance: 'Касса и финансы',
    students: 'Студенты',
    coffeeCashbox: 'Касса кофе',
    supportTickets: 'Заявки в поддержку',

    accountAndSettings: 'Аккаунт и настройки',
    notificationsSettings: 'Настройки уведомлений',
    notificationsSub: 'Оповещения о стирке и новости',
    passwordReset: 'Смена пароля',
    passwordResetSub: 'Безопасное обновление пароля',
    dormRulesAndGuide: 'Правила общежития',
    dormRulesSub: 'Вход, тишина и общие зоны',
    appTourAndGuide: 'Тур по приложению',
    appTourSub: 'Интерактивное пошаговое обучение',
    languagePreference: 'Язык приложения',
    themePreference: 'Тема оформления',
    themeSub: 'Светлый или темный режим',
    logout: 'Выйти',
    transactionsHistory: 'История',
    walletHistory: 'История кошелька',
    room: 'Комната',
    myWallet: 'КОШЕЛЕК AD COIN',
    darkMode: 'Темный режим',
    lightMode: 'Светлый режим',
    systemDefault: 'Как в системе',
    logoutSub: 'Безопасный выход из аккаунта',

    skipTour: 'Пропустить',
    nextStep: 'Далее',
    prevStep: 'Назад',
    startApp: 'Начать',

    // Кофе-уголок
    coffeeCornerSub: 'После получения кофе быстро оплатите его по единой цене 5 AD Coin.',
    coffeeUnitPrice: 'Единая цена: 5 AD Coin',
    coffeeQuantity: 'Количество',
    coffeePayBtn: 'К оплате',
    coffeePaySuccess: 'Приятного аппетита! Оплата кофе прошла успешно.',
    coffeeRecentPayments: 'Мои последние оплаты кофе',
    coffeeNoPayments: 'Оплат кофе пока нет.',
    insufficientBalance: 'Недостаточно средств. Пожалуйста, пополните AD Coin.',
  }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [currentLang, setCurrentLang] = useState(() => {
    return localStorage.getItem('ad_language') || 'tr';
  });

  const changeLanguage = (langCode) => {
    setCurrentLang(langCode);
    localStorage.setItem('ad_language', langCode);
    const selectedLang = LANGUAGES.find(l => l.code === langCode);
    if (selectedLang?.dir === 'rtl') {
      document.documentElement.dir = 'rtl';
    } else {
      document.documentElement.dir = 'ltr';
    }
  };

  useEffect(() => {
    const selectedLang = LANGUAGES.find(l => l.code === currentLang);
    if (selectedLang?.dir === 'rtl') {
      document.documentElement.dir = 'rtl';
    } else {
      document.documentElement.dir = 'ltr';
    }
  }, [currentLang]);

  const t = (key) => {
    if (translations[currentLang] && translations[currentLang][key]) {
      return translations[currentLang][key];
    }
    if (translations.tr[key]) {
      return translations.tr[key];
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ currentLang, changeLanguage, t, languages: LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

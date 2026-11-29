import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary caught an error]:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#07090e] text-white flex flex-col items-center justify-center p-6 text-center select-none font-sans">
          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-[#C5A059]/30 flex items-center justify-center text-[#C5A059] mb-4">
            <span className="material-symbols-outlined text-[32px]">refresh</span>
          </div>
          <h2 className="text-lg font-black text-white mb-2">Sayfa Yenileniyor</h2>
          <p className="text-xs text-slate-400 max-w-xs mb-6">
            Uygulama güncellendi veya geçici bir bağlantı hatası oluştu. Lütfen butona tıklayarak yeniden başlatın.
          </p>
          <button
            onClick={() => {
              localStorage.removeItem('ad_yurt_build_time');
              window.location.href = '/';
            }}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
          >
            Uygulamayı Yeniden Başlat
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabase';
import AdminHeader from '../components/AdminHeader';
import { parseAnnouncement, compressImage } from '../utils/announcementUtils';

const AdminAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [adminUser, setAdminUser] = useState(null);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryIcon, setCategoryIcon] = useState('campaign');
  const [notifyAllStudents, setNotifyAllStudents] = useState(true);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageDimensions, setImageDimensions] = useState(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  // Filter / Search
  const [searchTerm, setSearchTerm] = useState('');

  const fileInputRef = useRef(null);

  const CATEGORIES = [
    { icon: 'campaign', label: 'Genel Duyuru', color: 'text-amber-500 bg-amber-500/10 border-[#C5A059]/30' },
    { icon: 'warning', label: 'Acil & Önemli', color: 'text-rose-500 bg-rose-500/10 border-rose-500/30' },
    { icon: 'restaurant', label: 'Kantin & Yemek', color: 'text-orange-500 bg-orange-500/10 border-orange-500/30' },
    { icon: 'local_laundry_service', label: 'Çamaşırhane', color: 'text-blue-500 bg-blue-500/10 border-blue-500/30' },
    { icon: 'school', label: 'Akademik & İzin', color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/30' },
    { icon: 'build', label: 'Bakım & Tesis', color: 'text-purple-500 bg-purple-500/10 border-purple-500/30' },
  ];

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = '/login';
        return;
      }

      const { data: profile } = await supabase.from('users').select('role').eq('id', user.id).single();
      if (!profile || profile.role !== 'admin') {
        window.location.href = '/';
        return;
      }
      setAdminUser(user);

      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setAnnouncements(data.map(parseAnnouncement));
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  // Galeriden resim seçildiğinde
  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Lütfen geçerli bir görsel dosyası seçin (JPG, PNG, WEBP).');
      return;
    }

    try {
      setIsProcessingImage(true);

      // Orijinal boyutları oku
      const tempImg = new Image();
      tempImg.src = URL.createObjectURL(file);
      tempImg.onload = () => {
        setImageDimensions({ width: tempImg.width, height: tempImg.height });
      };

      // Resmi 1200px genişliğinde, hafif ve optimize edilmiş formatta sıkıştır
      const compressedDataUrl = await compressImage(file, 1200, 0.82);
      setImagePreview(compressedDataUrl);
    } catch (err) {
      alert('Görsel yüklenirken hata oluştu: ' + err.message);
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    setImageDimensions(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Duyuru Yayınlama
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('Lütfen duyuru başlığı girin.');
      return;
    }
    if (!description.trim()) {
      alert('Lütfen duyuru açıklamasını girin.');
      return;
    }

    try {
      setSubmitting(true);

      // Eğer görsel varsa metnin başına [IMAGE:...] etiketiyle göm
      const fullDescription = imagePreview
        ? `[IMAGE:${imagePreview}] ${description.trim()}`
        : description.trim();

      const { data: newAnn, error } = await supabase
        .from('announcements')
        .insert([{
          title: title.trim(),
          description: fullDescription,
          icon: categoryIcon,
          is_active: true
        }])
        .select()
        .single();

      if (error) throw error;

      // Eğer "Tüm Talebelere Bildirim Gönder" seçildiyse:
      if (notifyAllStudents) {
        try {
          const { data: students } = await supabase
            .from('users')
            .select('id')
            .eq('role', 'student');

          if (students && students.length > 0) {
            const notifs = students.map(s => ({
              user_id: s.id,
              type: 'announcement',
              icon: categoryIcon,
              title: `Yeni Duyuru: ${title.trim()}`,
              content: description.trim().substring(0, 100) + (description.length > 100 ? '...' : '')
            }));

            // Toplu bildirim kaydı
            await supabase.from('notifications').insert(notifs);
          }
        } catch (notifErr) {
          console.warn('Bildirim gönderilirken hata (duyuru yine de paylaşıldı):', notifErr);
        }
      }

      alert('Duyuru başarıyla yayınlandı!');
      setTitle('');
      setDescription('');
      handleRemoveImage();
      fetchAnnouncements();
    } catch (err) {
      alert('Duyuru yayınlanırken hata oluştu: ' + (err.message || 'Bilinmeyen hata'));
    } finally {
      setSubmitting(false);
    }
  };

  // Duyuru Silme
  const handleDelete = async (id, annTitle) => {
    const confirmed = window.confirm(`"${annTitle}" başlıklı duyuruyu silmek istediğinize emin misiniz?`);
    if (!confirmed) return;

    try {
      const { data: deleted, error } = await supabase
        .from('announcements')
        .delete()
        .eq('id', id)
        .select();

      if (error) throw error;
      if (!deleted || deleted.length === 0) {
        throw new Error('Duyuru silinemedi. Yönetici silme yetkisini kontrol edin.');
      }
      fetchAnnouncements();
    } catch (err) {
      alert('Silme işlemi başarısız: ' + err.message);
    }
  };

  // Duyuru Aktif/Pasif Değiştirme
  const handleToggleActive = async (ann) => {
    try {
      const { data: updated, error } = await supabase
        .from('announcements')
        .update({ is_active: !ann.is_active })
        .eq('id', ann.id)
        .select();

      if (error) throw error;
      if (!updated || updated.length === 0) {
        throw new Error('Duyuru güncellenemedi. Yönetici yetkisini kontrol edin.');
      }
      fetchAnnouncements();
    } catch (err) {
      alert('Durum güncellenemedi: ' + err.message);
    }
  };

  const filteredAnnouncements = announcements.filter(ann => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      (ann.title || '').toLowerCase().includes(q) ||
      (ann.description || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#07090e] font-sans text-slate-800 dark:text-white antialiased min-h-screen flex flex-col transition-colors duration-300">
      <AdminHeader title="DUYURU YÖNETİMİ" subtitle="Afiş & Haber Yayınlama Paneli" />

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 space-y-6 pb-safe pb-10">
        
        {/* DUYURU OLUŞTURMA KARTI */}
        <div className="bg-white dark:bg-[#0e1422] rounded-3xl border border-slate-200/80 dark:border-white/10 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-white/5">
            <span className="material-symbols-outlined text-[#C5A059] text-[24px]">add_circle</span>
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white leading-tight">
                Yeni Duyuru / Afiş Yayınla
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Öğrencilerin ana sayfasında ve duyurular sekmesinde anında görünür
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* 1. GÖRSEL / AFİŞ YÜKLEME & PİKSEL REHBERİ */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Duyuru Görseli / Afişi (İsteğe Bağlı)
              </label>

              {/* Piksel Ölçü Bilgilendirme Kutusu */}
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-[#C5A059]/30 text-xs space-y-1.5 mb-3">
                <div className="flex items-center gap-2 text-[#C5A059] font-black">
                  <span className="material-symbols-outlined text-[18px]">aspect_ratio</span>
                  <span>ÖNERİLEN AFİŞ & GÖRSEL ÖLÇÜLERİ:</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px] text-slate-700 dark:text-slate-300">
                  <div className="flex items-center gap-1.5 bg-white/50 dark:bg-black/20 p-2 rounded-xl">
                    <span className="material-symbols-outlined text-emerald-500 text-[16px]">crop_16_9</span>
                    <div>
                      <strong>1200 x 450 piksel</strong> (Ana Sayfa Banner)
                      <span className="block text-[10px] text-slate-400">Ana sayfada kesilmeden tam sığan ideal ölçü</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white/50 dark:bg-black/20 p-2 rounded-xl">
                    <span className="material-symbols-outlined text-blue-500 text-[16px]">crop_square</span>
                    <div>
                      <strong>1080 x 1080 piksel</strong> (1:1 Kare Gönderi)
                      <span className="block text-[10px] text-slate-400">Sosyal medya & afiş tarzı görseller</span>
                    </div>
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 pt-0.5">
                  💡 <strong>Otomatik Optimizasyon:</strong> Galerinizden yüksek çözünürlüklü herhangi bir fotoğraf seçtiğinizde, sistemimiz telefonunuzda resmi otomatik olarak tam ekrana uygun sıkıştırır.
                </p>
              </div>

              {/* Fotoğraf Seçici / Önizleme Kutusu */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
                id="announcement-image-input"
              />

              {!imagePreview ? (
                <label
                  htmlFor="announcement-image-input"
                  className="flex flex-col items-center justify-center p-6 rounded-2xl border-2 border-dashed border-slate-300 dark:border-white/15 hover:border-[#C5A059] dark:hover:border-[#C5A059] bg-slate-50 dark:bg-white/[0.02] cursor-pointer transition-all group text-center"
                >
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-[#C5A059] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <span className="material-symbols-outlined text-[26px]">add_photo_alternate</span>
                  </div>
                  <strong className="text-xs text-slate-800 dark:text-white block">
                    Galeriden Fotoğraf Seç veya Kamerayla Çek
                  </strong>
                  <span className="text-[11px] text-slate-400 mt-0.5">
                    JPG, PNG veya WEBP formatında görsel yükleyin
                  </span>
                </label>
              ) : (
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-black/40 aspect-[1200/450]">
                  <img
                    src={imagePreview}
                    alt="Duyuru Afişi Önizleme"
                    className="w-full h-full object-cover object-center"
                  />
                  <div className="absolute top-2 right-2 flex items-center gap-1.5">
                    {imageDimensions && (
                      <span className="px-2 py-1 rounded-lg bg-black/70 backdrop-blur-md text-[10px] font-bold text-white">
                        {imageDimensions.width} x {imageDimensions.height} px
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="px-2.5 py-1 rounded-lg bg-red-600/90 hover:bg-red-600 text-white text-xs font-bold shadow-md flex items-center gap-1 active:scale-95 transition-all"
                    >
                      <span className="material-symbols-outlined text-[14px]">delete</span>
                      <span>Kaldır</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 2. DUYURU BAŞLIĞI */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Duyuru Başlığı <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn: Hafta Sonu Sabah Kahvaltısı & Etüt Programı"
                required
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-[#07090e] border border-slate-200 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            {/* 3. KATEGORİ & İKON SEÇİMİ */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Kategori & İkon Seçin
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CATEGORIES.map(cat => {
                  const isSelected = categoryIcon === cat.icon;
                  return (
                    <button
                      key={cat.icon}
                      type="button"
                      onClick={() => setCategoryIcon(cat.icon)}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all text-left ${
                        isSelected
                          ? 'bg-[#C5A059] text-slate-950 border-[#C5A059] shadow-md font-black'
                          : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:border-[#C5A059]'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {cat.icon}
                      </span>
                      <span className="truncate">{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. DUYURU METNİ */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Duyuru Detayları & Açıklama <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Duyurunun talebelere iletilecek tüm detaylarını buraya yazın..."
                required
                className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-[#07090e] border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#C5A059]"
              />
            </div>

            {/* 5. TÜM TALEBELERE BİLDİRİM GÖNDERME ONAYI */}
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200/60 dark:border-white/5">
              <input
                type="checkbox"
                id="notify-students"
                checked={notifyAllStudents}
                onChange={(e) => setNotifyAllStudents(e.target.checked)}
                className="w-4 h-4 rounded text-[#C5A059] accent-[#C5A059] cursor-pointer"
              />
              <label htmlFor="notify-students" className="text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                Tüm talebelerin bildirim merkezine anında bildirim gönder
              </label>
            </div>

            {/* YAYINLA BUTONU */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting || isProcessingImage}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] hover:from-[#c29d2b] hover:to-[#b08b3a] disabled:opacity-50 text-slate-950 font-black text-xs sm:text-sm tracking-wider uppercase shadow-lg shadow-amber-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    <span>Duyuru Yayınlanıyor...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[20px]">send</span>
                    <span>DUYURUYU YAYINLA</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* YAYINDAKİ DUYURULAR LİSTESİ */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#C5A059] text-[20px]">campaign</span>
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Yayındaki Duyurular ({filteredAnnouncements.length})
              </h3>
            </div>

            {/* Arama */}
            <div className="relative max-w-xs">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
                search
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Duyuru ara..."
                className="w-full pl-9 pr-4 py-1.5 rounded-xl bg-white dark:bg-[#0e1422] border border-slate-200 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#C5A059]"
              />
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-white dark:bg-[#0e1422] rounded-2xl border border-slate-200 dark:border-white/10">
              Duyurular yükleniyor...
            </div>
          ) : filteredAnnouncements.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 bg-white dark:bg-[#0e1422] rounded-2xl border border-slate-200 dark:border-white/10">
              Henüz yayınlanmış duyuru bulunmuyor.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAnnouncements.map(ann => (
                <div
                  key={ann.id}
                  className={`rounded-2xl border p-4 transition-all bg-white dark:bg-[#0e1422] shadow-sm space-y-3 ${
                    ann.is_active !== false
                      ? 'border-slate-200/80 dark:border-white/10'
                      : 'border-slate-200/40 dark:border-white/5 opacity-60'
                  }`}
                >
                  {/* Afiş Görseli varsa göster */}
                  {ann.imageUrl && (
                    <div className="relative rounded-xl overflow-hidden max-h-48 bg-black/20 border border-slate-100 dark:border-white/5">
                      <img
                        src={ann.imageUrl}
                        alt={ann.title}
                        className="w-full h-48 object-cover object-center"
                      />
                      <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-white text-[10px] font-bold">
                        Afişli Duyuru
                      </span>
                    </div>
                  )}

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-[#C5A059] flex items-center justify-center shrink-0 border border-[#C5A059]/20">
                        <span className="material-symbols-outlined text-[20px]">{ann.icon || 'campaign'}</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {ann.title}
                          </h4>
                          {ann.is_active === false && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-white/10 text-slate-500">
                              Pasif
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          {new Date(ann.created_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                      </div>
                    </div>

                    {/* Sil & Pasif Butonları */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleToggleActive(ann)}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                          ann.is_active !== false
                            ? 'bg-amber-500/10 text-[#C5A059] border-[#C5A059]/30 hover:bg-amber-500/20'
                            : 'bg-slate-100 dark:bg-white/5 text-slate-400 border-slate-200 dark:border-white/10'
                        }`}
                        title="Duyuruyu gizle veya göster"
                      >
                        {ann.is_active !== false ? 'Aktif' : 'Pasif'}
                      </button>

                      <button
                        onClick={() => handleDelete(ann.id, ann.title)}
                        className="px-2.5 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 text-xs font-bold transition-all active:scale-95 flex items-center gap-1"
                        title="Duyuruyu Kalıcı Sil"
                      >
                        <span className="material-symbols-outlined text-[15px]">delete</span>
                        <span className="hidden sm:inline">Sil</span>
                      </button>
                    </div>
                  </div>

                  {/* Açıklama Metni */}
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line bg-slate-50 dark:bg-white/[0.02] p-3 rounded-xl border border-slate-100 dark:border-white/5">
                    {ann.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
};

export default AdminAnnouncements;

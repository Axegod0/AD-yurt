import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import AdminHeader from '../components/AdminHeader';

const AdminLostLaundry = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'unclaimed', 'claimed'
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('boxer');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [penaltyFee, setPenaltyFee] = useState('25');
  const [foundLocation, setFoundLocation] = useState('3. Kat Çamaşırhane');
  const [uploadingImage, setUploadingImage] = useState(false);

  const categories = [
    { id: 'boxer', label: 'Boxer / İç Çamaşırı' },
    { id: 'socks', label: 'Çorap' },
    { id: 'tshirt', label: 'T-Shirt' },
    { id: 'shirt', label: 'Gömlek' },
    { id: 'pants', label: 'Pantolon' },
    { id: 'towel', label: 'Havlu / Bornoz' },
    { id: 'other', label: 'Diğer' }
  ];

  const fetchItems = async () => {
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

      const { data, error } = await supabase
        .from('lost_laundry_items')
        .select(`
          *,
          claimed_user:users!lost_laundry_items_claimed_by_user_id_fkey(full_name, room_number)
        `)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setItems(data);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `lost_items/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('lost_items')
        .upload(filePath, file);

      if (uploadError) {
        // Fallback: Local Base64 preview
        const reader = new FileReader();
        reader.onloadend = () => {
          setImageUrl(reader.result);
          setUploadingImage(false);
        };
        reader.readAsDataURL(file);
      } else {
        const { data: { publicUrl } } = supabase.storage
          .from('lost_items')
          .getPublicUrl(filePath);
        setImageUrl(publicUrl);
        setUploadingImage(false);
      }
    } catch {
      setUploadingImage(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return alert('Lütfen eşya başlığı girin.');
    if (!imageUrl) return alert('Lütfen bir fotoğraf seçin veya link girin.');

    try {
      setSubmitting(true);
      const { data: { user } } = await supabase.auth.getUser();

      const { error } = await supabase.from('lost_laundry_items').insert({
        title: title.trim(),
        category,
        description: description.trim(),
        image_url: imageUrl,
        penalty_fee: Number(penaltyFee) || 25,
        found_location: foundLocation.trim(),
        status: 'unclaimed',
        created_by: user?.id
      });

      if (error) throw error;

      alert('Kayıp çamaşır ilanı başarıyla yayınlandı!');
      setIsModalOpen(false);
      setTitle('');
      setDescription('');
      setImageUrl('');
      fetchItems();
    } catch (err) {
      alert('Hata oluştu: ' + (err.message || 'Bilinmeyen hata'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bu kayıp çamaşır ilanını silmek istediğinize emin misiniz?')) return;
    try {
      const { error } = await supabase.from('lost_laundry_items').delete().eq('id', id);
      if (error) throw error;
      fetchItems();
    } catch (err) {
      alert('Silme hatası: ' + err.message);
    }
  };

  // İlanı teslim edildi olarak işaretleme (manuel teslimat)
  const handleMarkAsDelivered = async (item) => {
    const confirmDelivered = window.confirm(`"${item.title}" eşyasını talebeye fiziksel olarak teslim edildi olarak işaretlemek istiyor musunuz?`);
    if (!confirmDelivered) return;

    try {
      const { error } = await supabase
        .from('lost_laundry_items')
        .update({ status: 'claimed' })
        .eq('id', item.id);

      if (error) throw error;
      fetchItems();
    } catch (err) {
      alert('Hata: ' + err.message);
    }
  };

  const filteredItems = items.filter(item => {
    if (activeFilter === 'unclaimed' && item.status === 'claimed') return false;
    if (activeFilter === 'claimed' && item.status !== 'claimed') return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const title = (item.title || '').toLowerCase();
      const cat = (item.category || '').toLowerCase();
      const loc = (item.found_location || '').toLowerCase();
      const student = (item.claimed_user?.full_name || '').toLowerCase();
      return title.includes(q) || cat.includes(q) || loc.includes(q) || student.includes(q);
    }
    return true;
  });

  const unclaimedCount = items.filter(i => i.status === 'unclaimed').length;
  const claimedCount = items.filter(i => i.status === 'claimed').length;

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#07090e] font-sans text-slate-800 dark:text-white antialiased min-h-screen flex flex-col transition-colors duration-300">
      <AdminHeader title="KAYIP ÇAMAŞIR YÖNETİMİ" subtitle="İlan Paylaşımı & Ceza Bedeli Takibi" />

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 space-y-4 pb-safe pb-10">
        {/* Üst Eylem & İstatistik Barı */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Sahipsiz / Bekleyen</span>
            <span className="text-2xl font-black text-amber-500 mt-1 block">
              {unclaimedCount} Adet
            </span>
            <span className="text-[11px] text-slate-400">Çamaşırhanede Bekliyor</span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Ceza Ödendi & Teslim</span>
            <span className="text-2xl font-black text-emerald-500 mt-1 block">
              {claimedCount} Adet
            </span>
            <span className="text-[11px] text-slate-400">Talebelere Teslim Edildi</span>
          </div>

          <div className="col-span-2 sm:col-span-1 flex items-center">
            <button
              onClick={() => setIsModalOpen(true)}
              className="w-full h-full min-h-[72px] rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] hover:from-[#c29d2b] hover:to-[#b08b3a] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all p-4"
            >
              <span className="material-symbols-outlined text-[24px]">add_photo_alternate</span>
              <span>YENİ İLAN YÜKLE</span>
            </button>
          </div>
        </div>

        {/* Filtre ve Arama Çubuğu */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="flex items-center gap-1.5 p-1 bg-slate-200/80 dark:bg-white/5 rounded-2xl border border-slate-300/50 dark:border-white/10 shrink-0">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFilter === 'all'
                  ? 'bg-white dark:bg-[#0e1422] text-[#C5A059] shadow-sm font-black'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Tümü ({items.length})
            </button>
            <button
              onClick={() => setActiveFilter('unclaimed')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFilter === 'unclaimed'
                  ? 'bg-white dark:bg-[#0e1422] text-amber-500 shadow-sm font-black'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Sahipsiz ({unclaimedCount})
            </button>
            <button
              onClick={() => setActiveFilter('claimed')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFilter === 'claimed'
                  ? 'bg-white dark:bg-[#0e1422] text-emerald-500 shadow-sm font-black'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Teslim Edilen ({claimedCount})
            </button>
          </div>

          <div className="relative flex-1 max-w-sm">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="İlan başlığı, kategori veya talebe ara..."
              className="w-full pl-9 pr-4 py-2 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#C5A059]"
            />
          </div>
        </div>

        {/* İlanlar Listesi */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <div className="w-8 h-8 border-2 border-[#C5A059] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-400">İlanlar yükleniyor...</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 rounded-3xl p-6 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-400">
              <span className="material-symbols-outlined text-[32px]">checkroom</span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">İlan Bulunamadı</h3>
              <p className="text-xs text-slate-400 mt-1">
                Kayıp veya unutulan çamaşır olduğunda "Yeni İlan Yükle" butonuna tıklayarak fotoğraf ekleyebilirsiniz.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-12">
            {filteredItems.map(item => {
              const isClaimed = item.status === 'claimed';

              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-[#0e1422] rounded-3xl border border-slate-200/80 dark:border-white/10 p-4 shadow-sm flex gap-3.5 items-start justify-between relative overflow-hidden"
                >
                  {/* Fotoğraf */}
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-20 h-20 rounded-2xl object-cover bg-slate-100 dark:bg-white/5 shrink-0 border border-slate-200 dark:border-white/10"
                  />

                  {/* Detaylar */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                        {item.title}
                      </h4>
                      <span className="text-[9px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 uppercase font-bold text-slate-500">
                        {item.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-black text-[#C5A059]">
                        Ceza: {item.penalty_fee} AD Coin
                      </span>
                      <span className="text-[10px] text-slate-400 truncate">
                        • {item.found_location}
                      </span>
                    </div>

                    {isClaimed ? (
                      <div className="mt-2 text-[11px] text-emerald-500 font-bold flex items-center gap-1">
                        <span className="material-symbols-outlined text-[15px]">check_circle</span>
                        <span>Teslim: {item.claimed_user?.full_name || 'Talebe'} (Oda: {item.claimed_user?.room_number || '-'})</span>
                      </div>
                    ) : (
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full">
                          Sahipsiz / Bekliyor
                        </span>
                        <button
                          onClick={() => handleMarkAsDelivered(item)}
                          className="text-[10px] font-bold text-blue-500 hover:underline"
                        >
                          Teslim Et
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Sil Butonu */}
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-red-500/15 hover:text-red-500 text-slate-400 flex items-center justify-center transition-all shrink-0 active:scale-95"
                    title="İlanı Sil"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* MODAL: YENİ İLAN YÜKLE */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 pt-safe pb-safe animate-fade-in">
            <div className="bg-white dark:bg-[#0e1422] border border-slate-200 dark:border-white/10 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#C5A059]">
                  <span className="material-symbols-outlined text-[24px]">add_photo_alternate</span>
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Yeni Kayıp Çamaşır İlanı</h3>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/5 text-slate-400 hover:text-white flex items-center justify-center text-xs"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleCreate} className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Eşya Tanımı <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Örn: Siyah Nike Tişört, Gri Eşofman Altı..."
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    required
                    className="w-full mt-1 px-3 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#07090e] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Kategori</label>
                    <select
                      value={category}
                      onChange={e => setCategory(e.target.value)}
                      className="w-full mt-1 px-3 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#07090e] text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#C5A059]"
                    >
                      {categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                      Ceza (AD Coin) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      value={penaltyFee}
                      onChange={e => setPenaltyFee(e.target.value)}
                      required
                      min="0"
                      className="w-full mt-1 px-3 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#07090e] text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Bulunduğu Yer</label>
                  <input
                    type="text"
                    value={foundLocation}
                    onChange={e => setFoundLocation(e.target.value)}
                    className="w-full mt-1 px-3 py-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#07090e] text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Fotoğraf Yükle veya Görsel URL <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full mt-1 text-xs file:mr-2 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-[#C5A059] file:text-slate-950 file:font-black"
                  />
                  <input
                    type="url"
                    placeholder="veya görsel linki yapıştırın (https://...)"
                    value={imageUrl}
                    onChange={e => setImageUrl(e.target.value)}
                    className="w-full mt-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#07090e] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                {imageUrl && (
                  <div className="w-full h-28 rounded-2xl overflow-hidden bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                    <img src={imageUrl} alt="Önizleme" className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 text-xs font-bold"
                  >
                    Vazgeç
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || uploadingImage || !title || !imageUrl}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] disabled:opacity-50 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md shadow-amber-500/20 active:scale-95 transition-all"
                  >
                    {submitting ? 'Yayınlanıyor...' : 'İlanı Yayınla'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminLostLaundry;

import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import AdminHeader from '../components/AdminHeader';

const AdminStudents = () => {
  const [activeBlock, setActiveBlock] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastInfo, setToastInfo] = useState({ show: false, title: '', message: '' });
  const [editingId, setEditingId] = useState(null);

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [newStudent, setNewStudent] = useState({
    name: '',
    room: '',
    balance: 100,
    email: ''
  });

  const [editFormData, setEditFormData] = useState({});

  const showToast = (title, message) => {
    setToastInfo({ show: true, title, message });
    setTimeout(() => {
      setToastInfo({ show: false, title: '', message: '' });
    }, 4000);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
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

      const { data, error } = await supabase.from('users').select('*').order('full_name');
      if (data) {
        const formatted = data.map(u => ({
          id: u.id,
          name: u.full_name || 'İsimsiz',
          room: u.room_number || 'Belirtilmedi',
          block: (u.room_number || '').split('-')[0].trim().toUpperCase() + ' Blok',
          email: u.email || 'Yok',
          balance: u.balance || 0,
          initials: (u.full_name || 'X').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
        }));
        setStudents(formatted);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddStudent = async (e) => {
    e.preventDefault();
    if (!newStudent.name || !newStudent.room || !newStudent.email) return;

    try {
      const { error } = await supabase.rpc('admin_create_student', {
        email_param: newStudent.email,
        full_name_param: newStudent.name,
        room_number_param: newStudent.room,
        initial_balance_param: Number(newStudent.balance) || 0
      });

      if (error) throw error;

      showToast('Talebe Başarıyla Eklendi', `${newStudent.name} sisteme kaydedildi. Varsayılan şifre: 'alidayi'`);
      setNewStudent({ name: '', room: '', balance: 100, email: '' });
      setIsFormOpen(false);
      fetchUsers();
    } catch (error) {
      showToast('Kayıt Başarısız', error.message || 'Öğrenci eklenirken hata oluştu.');
    }
  };

  const handleRemoveStudent = async (id, name) => {
    if (!window.confirm(`${name} isimli talebeyi sistemden kalıcı olarak silmek istediğinize emin misiniz?\n\nBu işlem geri alınamaz.`)) return;

    try {
      const { data, error } = await supabase.rpc('admin_delete_student', {
        p_user_id: id
      });

      if (error) throw error;
      if (data?.success === false) throw new Error(data.error || 'Silme işlemi başarısız.');

      fetchUsers();
      showToast('Talebe Silindi', `${name} başarıyla sistemden kaldırıldı.`);
    } catch (err) {
      showToast('Hata', 'Silme işlemi başarısız: ' + (err.message || 'Bilinmeyen hata'));
    }
  };

  const handlePasswordReset = async (id, name) => {
    if (!window.confirm(`${name} isimli öğrencinin şifresini 'alidayi' olarak sıfırlamak istediğinize emin misiniz?`)) return;
    
    try {
      const { error } = await supabase.rpc('admin_reset_user_password', { student_id: id });
      if (error) throw error;
      
      showToast('Şifre Sıfırlandı', `${name} adlı öğrencinin şifresi "alidayi" yapıldı.`);
    } catch (error) {
      showToast('Hata', 'Şifre sıfırlanırken hata oluştu: ' + error.message);
    }
  };

  const startEditing = (student) => {
    if (editingId === student.id) {
      setEditingId(null);
    } else {
      setEditingId(student.id);
      setEditFormData({
        name: student.name,
        room: student.room,
        email: student.email,
        balance: student.balance
      });
    }
  };

  const saveEdit = async (id) => {
    try {
      const { error } = await supabase
        .from('users')
        .update({
          full_name: editFormData.name,
          room_number: editFormData.room,
          email: editFormData.email,
          balance: Number(editFormData.balance) || 0
        })
        .eq('id', id);

      if (error) throw error;

      setEditingId(null);
      fetchUsers();
      showToast('Güncellendi', `${editFormData.name} bilgileri başarıyla kaydedildi.`);
    } catch (error) {
      showToast('Güncelleme Başarısız', error.message);
    }
  };

  const filteredStudents = students.filter(s => {
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery = !query || s.name.toLowerCase().includes(query) || s.room.toLowerCase().includes(query) || s.email.toLowerCase().includes(query);
    const matchesBlock = activeBlock === 'ALL' || s.block === activeBlock;
    return matchesQuery && matchesBlock;
  });

  const availableBlocks = ['ALL', ...Array.from(new Set(students.map(s => s.block).filter(b => b && b !== 'Belirtilmedi Blok')))];

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#07090e] font-sans text-slate-800 dark:text-white antialiased min-h-screen flex flex-col transition-colors duration-300">
      <AdminHeader title="TALEBELER & YÖNETİM" subtitle="Talebe Rehberi, Oda, Bakiye & Şifre İşlemleri" />

      {/* Toast Bildirimi */}
      {toastInfo.show && (
        <div className="fixed top-28 sm:top-24 right-4 z-50 px-4 py-3 rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 bg-[#C5A059] text-slate-950 animate-bounce">
          <span className="material-symbols-outlined text-[18px]">verified_user</span>
          <div>
            <div className="font-black">{toastInfo.title}</div>
            <div className="text-[11px] font-medium opacity-90">{toastInfo.message}</div>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 space-y-4 pb-safe pb-10">
        {/* Üst İstatistikler & Yeni Talebe Ekle */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Kayıtlı Talebe</span>
            <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
              {students.length}
            </span>
            <span className="text-[11px] text-slate-400">Aktif Yurt Öğrencisi</span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Toplam Bakiye</span>
            <span className="text-2xl font-black text-emerald-500 mt-1 block">
              {students.reduce((acc, s) => acc + (Number(s.balance) || 0), 0).toLocaleString('tr-TR')}
            </span>
            <span className="text-[11px] text-slate-400">Cüzdanlardaki AD Coin</span>
          </div>

          <div className="col-span-2 sm:col-span-1 flex items-center">
            <button
              onClick={() => setIsFormOpen(!isFormOpen)}
              className="w-full h-full min-h-[72px] rounded-2xl bg-gradient-to-r from-[#D4AF37] to-[#C5A059] hover:from-[#c29d2b] hover:to-[#b08b3a] text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 active:scale-95 transition-all p-4"
            >
              <span className="material-symbols-outlined text-[24px]">person_add</span>
              <span>YENİ TALEBE EKLE</span>
            </button>
          </div>
        </div>

        {/* Yeni Talebe Ekleme Formu Açılır Paneli */}
        {isFormOpen && (
          <div className="p-5 rounded-3xl bg-white dark:bg-[#0e1422] border border-[#C5A059]/40 shadow-xl animate-fade-in space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#C5A059] flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]">person_add</span>
                Yeni Talebe Kaydı
              </h3>
              <button onClick={() => setIsFormOpen(false)} className="text-slate-400 text-xs">
                ✕ Kapat
              </button>
            </div>

            <form onSubmit={handleAddStudent} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Ad Soyad *</label>
                <input
                  type="text"
                  placeholder="Örn: Salih Zeki"
                  value={newStudent.name}
                  onChange={e => setNewStudent({ ...newStudent, name: e.target.value })}
                  required
                  className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#07090e] text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Oda No *</label>
                <input
                  type="text"
                  placeholder="Örn: B-304"
                  value={newStudent.room}
                  onChange={e => setNewStudent({ ...newStudent, room: e.target.value })}
                  required
                  className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#07090e] text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">E-Posta Adresi *</label>
                <input
                  type="email"
                  placeholder="Örn: salih@adyurt.com"
                  value={newStudent.email}
                  onChange={e => setNewStudent({ ...newStudent, email: e.target.value })}
                  required
                  className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#07090e] text-xs"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Başlangıç AD Coin</label>
                <input
                  type="number"
                  value={newStudent.balance}
                  onChange={e => setNewStudent({ ...newStudent, balance: e.target.value })}
                  className="w-full mt-1 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#07090e] text-xs"
                />
              </div>

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  className="w-full py-3 rounded-2xl bg-[#C5A059] text-slate-950 font-black text-xs uppercase tracking-wider active:scale-95 transition-all shadow-md"
                >
                  Talebeliği Kaydet (Varsayılan Şifre: alidayi)
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Filtre ve Arama */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          {/* Blok Sekmeleri */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-200/80 dark:bg-white/5 rounded-2xl border border-slate-300/50 dark:border-white/10 overflow-x-auto no-scrollbar shrink-0">
            {availableBlocks.map(block => (
              <button
                key={block}
                onClick={() => setActiveBlock(block)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  activeBlock === block
                    ? 'bg-white dark:bg-[#0e1422] text-[#C5A059] shadow-sm font-black'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {block === 'ALL' ? 'Tüm Odalar' : block}
              </button>
            ))}
          </div>

          <div className="relative flex-1 max-w-sm">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="İsim, oda veya e-posta ara..."
              className="w-full pl-9 pr-4 py-2 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#C5A059]"
            />
          </div>
        </div>

        {/* Talebe Listesi */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <div className="w-8 h-8 border-2 border-[#C5A059] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-400">Talebeler yükleniyor...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 bg-white dark:bg-[#0e1422] rounded-3xl border border-slate-200 dark:border-white/10">
            Aramanıza uygun talebe bulunamadı.
          </div>
        ) : (
          <div className="space-y-2.5 pb-12">
            {filteredStudents.map(student => {
              const isEditing = editingId === student.id;

              return (
                <div
                  key={student.id}
                  className="p-4 rounded-3xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 shadow-sm transition-all"
                >
                  {isEditing ? (
                    /* Düzenleme Formu */
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          value={editFormData.name}
                          onChange={e => setEditFormData({ ...editFormData, name: e.target.value })}
                          className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#07090e] border border-slate-200 dark:border-white/10 text-xs font-bold"
                          placeholder="Ad Soyad"
                        />
                        <input
                          type="text"
                          value={editFormData.room}
                          onChange={e => setEditFormData({ ...editFormData, room: e.target.value })}
                          className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#07090e] border border-slate-200 dark:border-white/10 text-xs font-bold"
                          placeholder="Oda No"
                        />
                        <input
                          type="number"
                          value={editFormData.balance}
                          onChange={e => setEditFormData({ ...editFormData, balance: e.target.value })}
                          className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#07090e] border border-slate-200 dark:border-white/10 text-xs font-bold"
                          placeholder="Bakiye (AD Coin)"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 text-xs font-bold"
                        >
                          İptal
                        </button>
                        <button
                          onClick={() => saveEdit(student.id)}
                          className="px-4 py-1.5 rounded-xl bg-[#C5A059] text-slate-950 text-xs font-black"
                        >
                          Kaydet
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Normal Görüntüleme */
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-[#C5A059] font-black text-xs flex items-center justify-center shrink-0">
                          {student.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                              {student.name}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400">
                              Oda: {student.room}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 truncate mt-0.5">
                            {student.email}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <div className="text-xs font-black text-[#C5A059]">
                            {student.balance} AD Coin
                          </div>
                          <div className="text-[10px] text-slate-400">Cüzdan</div>
                        </div>

                        {/* Aksiyon Butonları */}
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => startEditing(student)}
                            title="Bilgileri Düzenle"
                            className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-[#C5A059]/20 hover:text-[#C5A059] text-slate-400 flex items-center justify-center transition-all active:scale-95"
                          >
                            <span className="material-symbols-outlined text-[16px]">edit</span>
                          </button>
                          <button
                            onClick={() => handlePasswordReset(student.id, student.name)}
                            title="Şifreyi 'alidayi' olarak sıfırla"
                            className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-amber-500/20 hover:text-amber-500 text-slate-400 flex items-center justify-center transition-all active:scale-95"
                          >
                            <span className="material-symbols-outlined text-[16px]">lock_reset</span>
                          </button>
                          <button
                            onClick={() => handleRemoveStudent(student.id, student.name)}
                            title="Talebeliği Sil"
                            className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-red-500/20 hover:text-red-500 text-slate-400 flex items-center justify-center transition-all active:scale-95"
                          >
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminStudents;

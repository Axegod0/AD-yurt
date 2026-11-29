import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import AdminHeader from '../components/AdminHeader';

const AdminSupportTickets = () => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adminUser, setAdminUser] = useState(null);

  // States for interactive updates
  const [replyText, setReplyText] = useState('');
  const [activeTicketId, setActiveTicketId] = useState(null);

  useEffect(() => {
    fetchInitialData();
    const subscription = supabase
      .channel('public:support_tickets')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'support_tickets' }, () => {
        fetchInitialData();
      })
      .subscribe();
    return () => {
      supabase.removeChannel(subscription);
    };
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = '/login';
        return;
      }
      const { data: userData } = await supabase.from('users').select('*').eq('id', user.id).single();
      if (!userData || userData.role !== 'admin') {
        window.location.href = '/';
        return;
      }
      setAdminUser(userData);

      // Fetch tickets with user info and resolver info
      const { data: ticketData, error } = await supabase
        .from('support_tickets')
        .select(`
          *,
          users!support_tickets_user_id_fkey ( full_name, room_number ),
          resolved_by_user:users!support_tickets_resolved_by_fkey ( full_name )
        `)
        .order('created_at', { ascending: false });
      
      if (!error && ticketData) {
        setTickets(ticketData);
      }
    } catch (error) {
      console.error("Data fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (ticketId, newStatus, resolution = null) => {
    if (!adminUser) return alert("Admin yetkisi bulunamadı!");
    
    try {
      const updateData = { status: newStatus };
      if (newStatus === 'resolved') {
        updateData.resolution_note = resolution || replyText || 'Çözüldü olarak işaretlendi.';
        updateData.resolved_by = adminUser.id;
      }

      const { error } = await supabase
        .from('support_tickets')
        .update(updateData)
        .eq('id', ticketId);
        
      if (error) throw error;
      
      setReplyText('');
      setActiveTicketId(null);
      fetchInitialData();
    } catch (error) {
      console.error(error);
      alert("Durum güncellenirken hata oluştu: " + error.message);
    }
  };

  const getTicketTypeInfo = (type) => {
    switch (type) {
      case 'ariza':
        return { label: 'Arıza İhbarı', color: 'bg-red-500/15 text-red-500 border border-red-500/30', icon: 'build' };
      case 'sepet':
        return { label: 'Sepet / Eşya İhbarı', color: 'bg-amber-500/15 text-amber-500 border border-amber-500/30', icon: 'local_laundry_service' };
      case 'oneri':
        return { label: 'Öneri & Talep', color: 'bg-blue-500/15 text-blue-500 border border-blue-500/30', icon: 'lightbulb' };
      default:
        return { label: 'Genel Destek', color: 'bg-purple-500/15 text-purple-500 border border-purple-500/30', icon: 'support_agent' };
    }
  };

  const openCount = tickets.filter(t => t.status === 'open').length;
  const inProgressCount = tickets.filter(t => t.status === 'in_progress').length;
  const resolvedCount = tickets.filter(t => t.status === 'resolved').length;
  const activeCount = openCount + inProgressCount;

  const filteredTickets = tickets.filter(t => {
    // Çözülen sorunlar sadece "Çözülen" kısmında olsun, "Tümü" kısmında gösterilmesin
    if (activeFilter === 'all' && t.status === 'resolved') return false;
    if (activeFilter === 'open' && t.status !== 'open') return false;
    if (activeFilter === 'in_progress' && t.status !== 'in_progress') return false;
    if (activeFilter === 'resolved' && t.status !== 'resolved') return false;

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const userName = (t.users?.full_name || '').toLowerCase();
      const room = (t.users?.room_number || '').toLowerCase();
      const title = (t.title || '').toLowerCase();
      const desc = (t.description || '').toLowerCase();
      return userName.includes(q) || room.includes(q) || title.includes(q) || desc.includes(q);
    }
    return true;
  });

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#07090e] font-sans text-slate-800 dark:text-white antialiased min-h-screen flex flex-col transition-colors duration-300">
      <AdminHeader title="DESTEK TALEPLERİ" subtitle="Talebe Bildirimleri, Arıza & Öneri Yönetimi" />

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 space-y-4 pb-safe pb-10">
        {/* İstatistik Metrikleri */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Açık / Bekleyen</span>
            <span className="text-2xl font-black text-red-500 mt-1 block">
              {openCount}
            </span>
            <span className="text-[11px] text-slate-400">İncelenmeyi Bekliyor</span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">İşlemde</span>
            <span className="text-2xl font-black text-blue-500 mt-1 block">
              {inProgressCount}
            </span>
            <span className="text-[11px] text-slate-400">Görevli İlgileniyor</span>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Çözülen</span>
            <span className="text-2xl font-black text-emerald-500 mt-1 block">
              {resolvedCount}
            </span>
            <span className="text-[11px] text-slate-400">Sonuçlandırıldı</span>
          </div>
        </div>

        {/* Filtre ve Arama */}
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
              Tümü ({activeCount})
            </button>
            <button
              onClick={() => setActiveFilter('open')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFilter === 'open'
                  ? 'bg-white dark:bg-[#0e1422] text-red-500 shadow-sm font-black'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Açık ({openCount})
            </button>
            <button
              onClick={() => setActiveFilter('in_progress')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFilter === 'in_progress'
                  ? 'bg-white dark:bg-[#0e1422] text-blue-500 shadow-sm font-black'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              İşlemde ({inProgressCount})
            </button>
            <button
              onClick={() => setActiveFilter('resolved')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeFilter === 'resolved'
                  ? 'bg-white dark:bg-[#0e1422] text-emerald-500 shadow-sm font-black'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Çözülen ({resolvedCount})
            </button>
          </div>

          <div className="relative flex-1 max-w-sm">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[18px]">
              search
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Talebe adı, oda veya konu ara..."
              className="w-full pl-9 pr-4 py-2 rounded-2xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-[#C5A059]"
            />
          </div>
        </div>

        {/* Destek Talepleri Listesi */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-3">
            <div className="w-8 h-8 border-2 border-[#C5A059] border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-400">Talepler yükleniyor...</p>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 bg-white dark:bg-[#0e1422] rounded-3xl border border-slate-200 dark:border-white/10">
            Aramanıza uygun destek talebi bulunamadı.
          </div>
        ) : (
          <div className="space-y-3 pb-12">
            {filteredTickets.map(ticket => {
              const typeInfo = getTicketTypeInfo(ticket.type);
              const isOpen = ticket.status === 'open';
              const isInProgress = ticket.status === 'in_progress';
              const isResolved = ticket.status === 'resolved';

              return (
                <div
                  key={ticket.id}
                  className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#0e1422] border border-slate-200/80 dark:border-white/10 shadow-sm space-y-3"
                >
                  {/* Başlık & Gönderen */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
                        <span className="material-symbols-outlined text-[20px]">{typeInfo.icon}</span>
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${typeInfo.color}`}>
                            {typeInfo.label}
                          </span>
                          <h4 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                            {ticket.title || 'Başlıksız Talep'}
                          </h4>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          <strong>{ticket.users?.full_name || 'İsimsiz Talebe'}</strong> (Oda: {ticket.users?.room_number || '-'}) • {new Date(ticket.created_at).toLocaleString('tr-TR')}
                        </p>
                      </div>
                    </div>

                    <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider shrink-0 ${
                      isOpen ? 'bg-red-500/15 text-red-500 border border-red-500/30' :
                      isInProgress ? 'bg-blue-500/15 text-blue-500 border border-blue-500/30' :
                      'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                    }`}>
                      {isOpen ? 'Açık' : isInProgress ? 'İşlemde' : 'Çözüldü'}
                    </span>
                  </div>

                  {/* Mesaj / Açıklama */}
                  <p className="text-xs text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-[#07090e] p-3 rounded-2xl border border-slate-200/60 dark:border-white/5 leading-relaxed">
                    {ticket.description}
                  </p>

                  {/* Çözüm Notu varsa göster */}
                  {isResolved && ticket.resolution_note && (
                    <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 flex items-start gap-2">
                      <span className="material-symbols-outlined text-[16px] text-emerald-500 shrink-0 mt-0.5">check_circle</span>
                      <div>
                        <strong>Çözüm Notu:</strong> {ticket.resolution_note}
                        {ticket.resolved_by_user?.full_name && (
                          <span className="block text-[10px] text-emerald-500/80 mt-0.5">
                            Çözen Görevli: {ticket.resolved_by_user.full_name}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Yanıt / Çözüm Eylemleri */}
                  {!isResolved && (
                    <div className="pt-2 border-t border-slate-200 dark:border-white/5 space-y-2">
                      {activeTicketId === ticket.id ? (
                        <div className="space-y-2">
                          <textarea
                            rows={2}
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Talebeye iletilecek çözüm veya bilgilendirme notunu yazın..."
                            className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-[#07090e] border border-slate-200 dark:border-white/10 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#C5A059]"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => { setActiveTicketId(null); setReplyText(''); }}
                              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 text-xs font-bold"
                            >
                              Vazgeç
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(ticket.id, 'resolved', replyText)}
                              className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-md"
                            >
                              Çözüldü Olarak Kaydet
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-2">
                          {isOpen && (
                            <button
                              onClick={() => handleUpdateStatus(ticket.id, 'in_progress')}
                              className="px-3 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-500 text-xs font-bold transition-all active:scale-95"
                            >
                              İşleme Al
                            </button>
                          )}
                          <button
                            onClick={() => { setActiveTicketId(ticket.id); setReplyText(''); }}
                            className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 text-xs font-bold transition-all active:scale-95"
                          >
                            Çözüm Notu Ekle & Kapat
                          </button>
                        </div>
                      )}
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

export default AdminSupportTickets;

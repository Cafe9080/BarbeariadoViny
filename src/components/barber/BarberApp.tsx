import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { AppointmentStatus } from '../../types';
import { 
  Scissors, Calendar, Clock, CheckCircle2, Play, CheckCheck, XCircle, 
  UserX, Phone, MessageSquare, AlertCircle, Camera, Edit3, UserCheck, RefreshCw, User
} from 'lucide-react';
import { WhatsAppModal } from '../WhatsAppModal';

export const BarberApp: React.FC = () => {
  const { 
    barbers, appointments, waitlist, notifications, updateAppointmentStatus, 
    rescheduleAppointment, cancelAppointment, callNextInWaitlist, 
    activeBarberId, setActiveBarberId, shopConfig
  } = useStore();

  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'in_progress' | 'completed' | 'waitlist'>('all');
  const [dismissedNotifIds, setDismissedNotifIds] = useState<string[]>([]);

  // Notes & Photos Modal State
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [appNotes, setAppNotes] = useState('');
  const [appPhotoUrl, setAppPhotoUrl] = useState('');

  // WhatsApp Modal State
  const [waModal, setWaModal] = useState<{ isOpen: boolean; phone: string; message: string; name?: string }>({
    isOpen: false,
    phone: '',
    message: ''
  });

  const currentBarber = barbers.find(b => b.id === activeBarberId) || barbers[0];

  // Unread / Active Visual Alerts for Barber
  const activeAlerts = notifications.filter(n => 
    !dismissedNotifIds.includes(n.id) &&
    (n.title.toLowerCase().includes('novo') || n.title.includes('🔴') || n.title.toLowerCase().includes('agendamento') || n.title.toLowerCase().includes('fila'))
  );

  // Filter appointments for this barber and date
  const barberApps = appointments.filter(a => a.barberId === currentBarber?.id && a.date === selectedDate);
  const filteredApps = barberApps.filter(a => {
    if (statusFilter === 'all') return true;
    return a.status === statusFilter;
  });

  const inProgressApp = barberApps.find(a => a.status === 'in_progress');
  const activeWaitlist = waitlist.filter(w => w.status === 'waiting' || w.status === 'called');

  const handleStatusChange = (id: string, newStatus: AppointmentStatus) => {
    const app = appointments.find(a => a.id === id);
    updateAppointmentStatus(id, newStatus);

    if (app && (newStatus === 'in_progress' || newStatus === 'completed' || newStatus === 'cancelled')) {
      let statusText = '';
      if (newStatus === 'in_progress') statusText = '✂️ *Seu atendimento foi INICIADO!*';
      if (newStatus === 'completed') statusText = '✅ *Seu atendimento foi CONCLUÍDO!* Obrigado pela preferência!';
      if (newStatus === 'cancelled') statusText = '❌ *Seu agendamento foi cancelado.* Entre em contato se desejar reagendar.';

      const msg = `Olá *${app.clientName}*!\n\n${statusText}\n\n` +
        `💈 *${shopConfig.tenantName}* • Profissional: ${currentBarber.name}\n` +
        `✂️ *Serviço:* ${app.serviceName}\n` +
        `💰 *Valor:* R$ ${app.servicePrice.toFixed(2)}`;

      setWaModal({
        isOpen: true,
        phone: app.clientPhone,
        message: msg,
        name: app.clientName
      });
    }
  };

  const handleSaveNotes = () => {
    if (editingAppId) {
      updateAppointmentStatus(editingAppId, 'in_progress', appNotes, appPhotoUrl || undefined);
      setEditingAppId(null);
      setAppNotes('');
      setAppPhotoUrl('');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 w-full max-w-full sm:max-w-7xl overflow-x-hidden">
      {/* Top Header & Barber Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-subtle gap-4">
        <div>
          <span className="accent-text text-xs font-bold tracking-[0.25em] uppercase block mb-1 flex items-center space-x-2">
            <Scissors className="w-4 h-4 text-[#C5A059]" />
            <span>App do Barbeiro • Barbearia do Viny</span>
          </span>
          <h2 className="serif text-4xl text-white font-light">Agenda do Barbeiro</h2>
        </div>

        {/* Barber Account Selector */}
        <div className="flex items-center space-x-3 bg-[#121212] p-2 rounded-2xl border border-white/10">
          <span className="text-xs text-gray-400 pl-2">Barbeiro Ativo:</span>
          <select
            value={activeBarberId}
            onChange={(e) => setActiveBarberId(e.target.value)}
            className="bg-[#181818] text-xs font-bold text-white p-2 rounded-xl border border-white/10 focus:outline-none focus:border-[#C5A059]"
          >
            {barbers.map(b => (
              <option key={b.id} value={b.id}>{b.name} ({b.specialty})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Real-Time Red Visual Notification Alert Banner for Barber */}
      {activeAlerts.length > 0 && (
        <div className="mb-8 p-4 rounded-3xl bg-gradient-to-r from-red-950/90 via-red-900/60 to-[#120B0D] border-2 border-red-500 shadow-2xl shadow-red-600/30 animate-pulse flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="relative flex h-5 w-5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-5 w-5 bg-red-500 border-2 border-white"></span>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="bg-red-500 text-white font-black text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full">
                  ALERTA EM TEMPO REAL
                </span>
                <span className="text-xs font-bold text-red-200">🔴 Novo Agendamento Recebido!</span>
              </div>
              <p className="text-sm font-medium text-white mt-1">
                {activeAlerts[0].message}
              </p>
              <p className="text-[10px] text-red-300/80 mt-0.5">
                O cliente acabou de confirmar o agendamento pelo sistema.
              </p>
            </div>
          </div>
          <button
            onClick={() => setDismissedNotifIds(prev => [...prev, activeAlerts[0].id])}
            className="px-5 py-2.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider shrink-0 transition shadow-lg shadow-red-600/40"
          >
            Confirmar Leitura
          </button>
        </div>
      )}

      {/* Date & Quick Metrics Header */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
        <div className="glass rounded-2xl p-5 border-subtle flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase opacity-50 tracking-widest">Agendamentos Hoje</p>
            <p className="serif text-3xl font-bold text-white font-mono mt-1">{barberApps.length}</p>
          </div>
          <Calendar className="w-8 h-8 text-[#C5A059]/40" />
        </div>

        <div className="glass rounded-2xl p-5 border-subtle flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase opacity-50 tracking-widest">Em Atendimento</p>
            <p className="serif text-3xl font-bold text-emerald-400 font-mono mt-1">
              {barberApps.filter(a => a.status === 'in_progress').length}
            </p>
          </div>
          <Scissors className="w-8 h-8 text-emerald-400/40" />
        </div>

        <div className="glass rounded-2xl p-5 border-subtle flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase opacity-50 tracking-widest">Concluídos</p>
            <p className="serif text-3xl font-bold text-white font-mono mt-1">
              {barberApps.filter(a => a.status === 'completed').length}
            </p>
          </div>
          <CheckCheck className="w-8 h-8 text-[#C5A059]/40" />
        </div>

        <div className="glass rounded-2xl p-5 border-subtle flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase opacity-50 tracking-widest">Fila de Espera</p>
            <p className="serif text-3xl font-bold text-amber-400 font-mono mt-1">{activeWaitlist.length}</p>
          </div>
          <Clock className="w-8 h-8 text-amber-400/40" />
        </div>
      </div>

      {/* Date Picker & Status Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-subtle">
        <div className="flex items-center space-x-2">
          <label className="text-xs uppercase tracking-widest opacity-60">Filtrar Data:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-[#121212] border border-white/10 rounded-xl p-2 text-xs text-white focus:outline-none"
          />
        </div>

        <div className="flex items-center space-x-2 bg-[#121212] p-1 rounded-xl border border-white/10 overflow-x-auto">
          {[
            { id: 'all', label: 'Todos' },
            { id: 'confirmed', label: 'Confirmados' },
            { id: 'in_progress', label: 'Em Atendimento' },
            { id: 'completed', label: 'Concluídos' },
            { id: 'waitlist', label: 'Fila de Espera' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                statusFilter === tab.id
                  ? 'accent-bg text-black font-bold'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Layout */}
      {statusFilter === 'waitlist' ? (
        /* Waitlist Management for Barber */
        <div className="glass rounded-3xl p-8 border-subtle">
          <h3 className="serif text-2xl text-white mb-6">Fila de Espera Ativa no Estabelecimento</h3>
          {activeWaitlist.length === 0 ? (
            <p className="text-xs text-gray-400 italic">Nenhum cliente aguardando na fila de espera no momento.</p>
          ) : (
            <div className="space-y-4">
              {activeWaitlist.map((w) => (
                <div key={w.id} className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between border-subtle gap-4">
                  <div>
                    <div className="flex items-center space-x-3">
                      <span className="serif text-2xl text-[#C5A059] font-bold font-mono">#{w.position}</span>
                      <div>
                        <h4 className="text-base font-semibold text-white">{w.clientName || w.anonymousId}</h4>
                        <p className="text-xs text-gray-400">{w.serviceName} • Tel: {w.phone}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => callNextInWaitlist(w.id)}
                      className="accent-bg text-black px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center space-x-1.5"
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>Chamar Cliente</span>
                    </button>
                    <button
                      onClick={() => {
                        const msg = `Olá *${w.clientName || 'Cliente'}*! Chegou sua vez na *Barbearia do Viny*! Por favor dirija-se à cadeira do barbeiro *${currentBarber.name}*.`;
                        setWaModal({ isOpen: true, phone: w.phone, message: msg, name: w.clientName });
                      }}
                      className="glass px-4 py-2 rounded-xl text-xs font-bold text-emerald-400 border border-emerald-500/30 flex items-center space-x-1"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Avisar no WhatsApp</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Appointment Cards List */
        <div className="space-y-4">
          {filteredApps.length === 0 ? (
            <div className="glass rounded-3xl p-12 text-center border-subtle">
              <Calendar className="w-12 h-12 text-[#C5A059]/40 mx-auto mb-3" />
              <p className="serif text-2xl text-white">Nenhum agendamento encontrado</p>
              <p className="text-xs opacity-50 max-w-sm mx-auto mt-1">
                Não há compromissos cadastrados para esta data ou filtro selecionado.
              </p>
            </div>
          ) : (
            filteredApps.map((app) => (
              <div
                key={app.id}
                className={`glass-card rounded-2xl p-6 border transition-all ${
                  app.status === 'in_progress'
                    ? 'border-emerald-500/60 bg-emerald-950/10 shadow-xl'
                    : 'border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  {/* Left Client & Service Info */}
                  <div className="flex items-start space-x-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#141414] border border-[#C5A059]/30 flex flex-col items-center justify-center font-mono">
                      <span className="serif text-2xl text-[#C5A059] font-bold">{app.timeSlot}</span>
                    </div>

                    <div>
                      <div className="flex items-center space-x-3">
                        <h3 className="serif text-2xl font-semibold text-white">{app.clientName}</h3>
                        <span className={`text-[10px] px-3 py-0.5 rounded-full uppercase font-bold tracking-widest border ${
                          app.status === 'completed'
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                            : app.status === 'in_progress'
                            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300 animate-pulse'
                            : app.status === 'cancelled'
                            ? 'border-red-500/40 bg-red-500/10 text-red-400'
                            : 'border-amber-500/40 bg-amber-500/10 text-amber-400'
                        }`}>
                          {app.status === 'completed' ? 'Concluído' : app.status === 'in_progress' ? 'Em Atendimento' : app.status === 'cancelled' ? 'Cancelado' : 'Confirmado'}
                        </span>
                      </div>

                      <p className="text-sm font-medium text-gray-300 mt-1">
                        ✂️ {app.serviceName} • <span className="text-[#C5A059] font-mono font-bold">R$ {app.servicePrice.toFixed(2)}</span>
                      </p>

                      <p className="text-xs text-gray-400 mt-1 flex items-center space-x-2">
                        <Phone className="w-3.5 h-3.5 text-gray-500" />
                        <span>{app.clientPhone}</span>
                      </p>

                      {app.notes && (
                        <p className="text-xs text-amber-300/80 mt-2 bg-amber-950/20 p-2 rounded-lg border border-amber-800/30">
                          📝 Obs: {app.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    {(app.status === 'pending' || app.status === 'pending_confirmation') && (
                      <>
                        <button
                          onClick={() => handleStatusChange(app.id, 'confirmed')}
                          className="bg-emerald-500 hover:bg-emerald-400 text-black px-4 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-widest flex items-center space-x-1.5 shadow-lg shadow-emerald-500/20 transition-all hover:scale-105"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Confirmar Agendamento</span>
                        </button>
                        <button
                          onClick={() => handleStatusChange(app.id, 'cancelled')}
                          className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/40 px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center space-x-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Recusar</span>
                        </button>
                      </>
                    )}

                    {app.status === 'confirmed' && (
                      <>
                        <button
                          onClick={() => handleStatusChange(app.id, 'in_progress')}
                          className="accent-bg text-black px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest hover:brightness-110 flex items-center space-x-1.5 shadow-lg shadow-[#C5A059]/20"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Iniciar Atendimento</span>
                        </button>

                        <button
                          onClick={() => handleStatusChange(app.id, 'no_show')}
                          className="glass text-amber-400 border-amber-500/30 px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-amber-950/20 flex items-center space-x-1"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          <span>Não Compareceu</span>
                        </button>
                      </>
                    )}

                    {app.status === 'in_progress' && (
                      <>
                        <button
                          onClick={() => handleStatusChange(app.id, 'completed')}
                          className="bg-emerald-500 hover:bg-emerald-400 text-black px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center space-x-1.5 shadow-lg shadow-emerald-500/20"
                        >
                          <CheckCheck className="w-4 h-4" />
                          <span>Finalizar & Lançar Caixa</span>
                        </button>

                        <button
                          onClick={() => {
                            setEditingAppId(app.id);
                            setAppNotes(app.notes || '');
                          }}
                          className="glass text-gray-300 px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white/10 flex items-center space-x-1"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-[#C5A059]" />
                          <span>Observação</span>
                        </button>
                      </>
                    )}

                    {app.status !== 'cancelled' && app.status !== 'completed' && (
                      <button
                        onClick={() => cancelAppointment(app.id)}
                        className="glass text-red-400 hover:bg-red-950/20 px-3 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest border border-red-900/30"
                      >
                        Cancelar
                      </button>
                    )}

                    <button
                      onClick={() => {
                        const msg = `Olá *${app.clientName}*! Sou o barbeiro *${currentBarber.name}* da *Barbearia do Viny*.`;
                        setWaModal({ isOpen: true, phone: app.clientPhone, message: msg, name: app.clientName });
                      }}
                      className="glass text-gray-300 p-2.5 rounded-xl hover:bg-white/10 border border-white/10"
                      title="Enviar mensagem WhatsApp"
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-400" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* WhatsApp Modal */}
      <WhatsAppModal
        isOpen={waModal.isOpen}
        onClose={() => setWaModal(prev => ({ ...prev, isOpen: false }))}
        phone={waModal.phone}
        message={waModal.message}
        recipientName={waModal.name}
      />

      {/* Edit Notes & Photo Modal */}
      {editingAppId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0E0E0E] border border-[#C5A059]/40 rounded-3xl p-6 w-full max-w-md text-white">
            <h3 className="serif text-2xl mb-4">Adicionar Observações do Atendimento</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs uppercase tracking-widest opacity-60 block mb-1">Observação do Atendimento</label>
                <textarea
                  rows={3}
                  value={appNotes}
                  onChange={(e) => setAppNotes(e.target.value)}
                  placeholder="Ex: Cliente gosta da barba bem desenhada e degradê navalhado baixo..."
                  className="w-full bg-[#181818] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs uppercase tracking-widest opacity-60 block mb-1">Link de Foto do Resultado (Opcional)</label>
                <input
                  type="text"
                  value={appPhotoUrl}
                  onChange={(e) => setAppPhotoUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-[#181818] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setEditingAppId(null)}
                className="px-4 py-2 rounded-full border border-white/20 text-xs font-bold uppercase"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveNotes}
                className="px-6 py-2 rounded-full accent-bg text-black text-xs font-bold uppercase"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

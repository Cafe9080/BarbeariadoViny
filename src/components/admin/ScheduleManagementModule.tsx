import React, { useState, useMemo } from 'react';
import { useStore } from '../../context/StoreContext';
import { Appointment, Barber, ScheduleBlock, AppointmentStatus } from '../../types';
import { 
  Calendar, Clock, Filter, User, Search, Plus, Trash2, 
  CheckCircle2, AlertCircle, XCircle, ChevronLeft, ChevronRight, 
  Palmtree, Sun, Moon, Sparkles, RefreshCw, AlertTriangle, ShieldAlert,
  ArrowRightLeft, Settings, Ban, Coffee, Check, Layers, UserCheck, Scissors
} from 'lucide-react';

export const ScheduleManagementModule: React.FC = () => {
  const {
    appointments,
    barbers,
    services,
    scheduleBlocks,
    shopConfig,
    createAppointment,
    updateAppointmentStatus,
    rescheduleAppointment,
    transferAppointment,
    deleteAppointment,
    addScheduleBlock,
    removeScheduleBlock,
    updateBarber,
    updateShopConfig,
    sendWhatsAppMessage
  } = useStore();

  // Active Tab View Mode: 'timeline' | 'calendar' | 'list' | 'vacation' | 'special_hours' | 'barber_rules'
  const [activeTab, setActiveTab] = useState<'timeline' | 'calendar' | 'list' | 'vacation' | 'special_hours' | 'barber_rules'>('timeline');

  // Filters State
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [timelinePeriod, setTimelinePeriod] = useState<'day' | 'week' | 'month'>('day');
  const [selectedBarberId, setSelectedBarberId] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedServiceId, setSelectedServiceId] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Quick Manual Booking Modal
  const [showQuickBookModal, setShowQuickBookModal] = useState(false);
  const [quickBookForm, setQuickBookForm] = useState({
    clientName: '',
    clientPhone: '',
    barberId: barbers[0]?.id || '',
    serviceId: services[0]?.id || '',
    date: selectedDate,
    timeSlot: '09:00'
  });

  // Modals State
  const [showVacationModal, setShowVacationModal] = useState(false);
  const [vacationForm, setVacationForm] = useState({
    barberId: barbers[0]?.id || '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    reason: 'Férias Anuais'
  });

  const [showTimeOffModal, setShowTimeOffModal] = useState(false);
  const [timeOffForm, setTimeOffForm] = useState({
    barberId: barbers[0]?.id || '',
    date: new Date().toISOString().split('T')[0],
    timeSlot: '', // empty for full day
    type: 'timeoff' as 'block' | 'timeoff',
    reason: 'Folga Médica / Particular'
  });

  const [showSpecialHoursModal, setShowSpecialHoursModal] = useState(false);
  const [specialHoursForm, setSpecialHoursForm] = useState({
    barberId: 'ALL',
    date: new Date().toISOString().split('T')[0],
    startTime: '08:00',
    endTime: '22:00',
    label: 'Horário Estendido (Feriado / Promoção)',
    reason: 'Atendimento Especial'
  });

  const [showBlockShopDayModal, setShowBlockShopDayModal] = useState(false);
  const [blockShopDayForm, setBlockShopDayForm] = useState({
    date: new Date().toISOString().split('T')[0],
    reason: 'Manutenção / Feriado Geral'
  });

  // Transfer Appointment Modal
  const [transferModalApp, setTransferModalApp] = useState<Appointment | null>(null);
  const [targetBarberId, setTargetBarberId] = useState<string>('');

  // Barber Max Capacity & Hours Editing Modal
  const [editingBarber, setEditingBarber] = useState<Barber | null>(null);
  const [barberEditForm, setBarberEditForm] = useState({
    start: '09:00',
    end: '19:00',
    lunchStart: '12:00',
    lunchEnd: '13:00',
    maxDailyAppointments: 12,
    recurringDaysOff: ['Seg'] as string[]
  });

  // Navigation Date Handlers
  const handlePrevDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleToday = () => {
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  // Filtered Appointments
  const filteredAppointments = useMemo(() => {
    return appointments.filter(a => {
      const matchDate = activeTab === 'calendar' ? true : a.date === selectedDate;
      const matchBarber = selectedBarberId === 'ALL' || a.barberId === selectedBarberId;
      const matchStatus = selectedStatus === 'ALL' || a.status === selectedStatus;
      const matchService = selectedServiceId === 'ALL' || a.serviceId === selectedServiceId;
      const matchSearch = searchQuery.trim() === '' || 
        a.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.clientPhone.includes(searchQuery) ||
        a.serviceName.toLowerCase().includes(searchQuery.toLowerCase());

      return matchDate && matchBarber && matchStatus && matchService && matchSearch;
    });
  }, [appointments, selectedDate, selectedBarberId, selectedStatus, selectedServiceId, searchQuery, activeTab]);

  // Real-time Indicator Metrics for Selected Date
  const dateAppointments = appointments.filter(a => a.date === selectedDate);
  const pendingConfirmationCount = dateAppointments.filter(a => a.status === 'pending_confirmation' || a.status === 'pending').length;
  const confirmedCount = dateAppointments.filter(a => a.status === 'confirmed').length;
  const waitingCount = dateAppointments.filter(a => a.status === 'waiting').length;
  const inProgressCount = dateAppointments.filter(a => a.status === 'in_progress').length;
  const completedCount = dateAppointments.filter(a => a.status === 'completed').length;
  const cancelledCount = dateAppointments.filter(a => a.status === 'cancelled').length;
  const noShowCount = dateAppointments.filter(a => a.status === 'no_show').length;
  const rescheduledCount = dateAppointments.filter(a => a.status === 'rescheduled').length;

  // Time Slots Generation (08:00 to 21:00 every 30 mins)
  const timeSlotsList = useMemo(() => {
    const slots: string[] = [];
    for (let h = 8; h <= 21; h++) {
      slots.push(`${h.toString().padStart(2, '0')}:00`);
      slots.push(`${h.toString().padStart(2, '0')}:30`);
    }
    return slots;
  }, []);

  // Status Badge Formatting Helper
  const getStatusBadge = (status: AppointmentStatus) => {
    switch (status) {
      case 'pending_confirmation':
      case 'pending':
        return { label: '🟡 Pendente Confirmação', bg: 'bg-amber-500/20 text-amber-300 border-amber-500/40 animate-pulse' };
      case 'confirmed':
        return { label: '🟢 Confirmado', bg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' };
      case 'waiting':
        return { label: '⏳ Aguardando', bg: 'bg-blue-500/20 text-blue-400 border-blue-500/40' };
      case 'in_progress':
        return { label: '✂️ Em Atendimento', bg: 'bg-purple-500/20 text-purple-300 border-purple-500/40' };
      case 'completed':
        return { label: '✅ Concluído', bg: 'bg-emerald-600/20 text-emerald-300 border-emerald-600/40' };
      case 'cancelled':
        return { label: '🔴 Cancelado', bg: 'bg-rose-500/20 text-rose-400 border-rose-500/40' };
      case 'no_show':
        return { label: '🚫 Não Compareceu', bg: 'bg-gray-500/20 text-gray-400 border-gray-500/40' };
      case 'rescheduled':
        return { label: '🔄 Reagendado', bg: 'bg-amber-600/20 text-amber-300 border-amber-600/40' };
      default:
        return { label: status, bg: 'bg-gray-500/20 text-gray-400 border-gray-500/40' };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="glass-card p-6 rounded-3xl border-subtle relative overflow-hidden bg-gradient-to-r from-[#171422] via-[#0E0C15] to-[#1A162B]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-[#C5A059] text-xs font-bold uppercase tracking-widest mb-1">
              <Calendar className="w-4 h-4" />
              <span>Módulo de Gestão Avançada</span>
            </div>
            <h2 className="serif text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Agenda Inteligente & Controle de Horários
            </h2>
            <p className="text-xs sm:text-sm text-gray-400 mt-1 max-w-2xl">
              Gerencie a agenda geral, folgas, férias, exceções da barbearia, capacidade diária por barbeiro e transferências de atendimento em tempo real.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowVacationModal(true)}
              className="px-4 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 transition-all shadow-lg"
            >
              <Palmtree className="w-4 h-4" />
              <span>Lançar Férias</span>
            </button>

            <button
              onClick={() => setShowTimeOffModal(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 transition-all shadow-lg"
            >
              <Coffee className="w-4 h-4" />
              <span>Lançar Folga / Ausência</span>
            </button>

            <button
              onClick={() => setShowSpecialHoursModal(true)}
              className="px-4 py-2.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 transition-all shadow-lg"
            >
              <Sparkles className="w-4 h-4" />
              <span>Horário Especial</span>
            </button>

            <button
              onClick={() => setShowBlockShopDayModal(true)}
              className="px-4 py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-bold uppercase tracking-wider flex items-center space-x-1.5 transition-all shadow-lg"
            >
              <Ban className="w-4 h-4" />
              <span>Bloquear Dia</span>
            </button>
          </div>
        </div>
      </div>

      {/* Real-time Indicator Bar for Selected Date */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="glass-card p-3 rounded-2xl border-subtle flex flex-col items-center text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 mb-0.5">Pendentes</span>
          <span className="text-xl font-extrabold text-amber-400">{pendingConfirmationCount}</span>
        </div>
        <div className="glass-card p-3 rounded-2xl border-subtle flex flex-col items-center text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-0.5">Confirmados</span>
          <span className="text-xl font-extrabold text-emerald-400">{confirmedCount}</span>
        </div>
        <div className="glass-card p-3 rounded-2xl border-subtle flex flex-col items-center text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400 mb-0.5">Em Fila</span>
          <span className="text-xl font-extrabold text-blue-400">{waitingCount}</span>
        </div>
        <div className="glass-card p-3 rounded-2xl border-subtle flex flex-col items-center text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 mb-0.5">Atendimento</span>
          <span className="text-xl font-extrabold text-purple-300">{inProgressCount}</span>
        </div>
        <div className="glass-card p-3 rounded-2xl border-subtle flex flex-col items-center text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 mb-0.5">Concluídos</span>
          <span className="text-xl font-extrabold text-emerald-300">{completedCount}</span>
        </div>
        <div className="glass-card p-3 rounded-2xl border-subtle flex flex-col items-center text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 mb-0.5">Cancelados</span>
          <span className="text-xl font-extrabold text-rose-400">{cancelledCount}</span>
        </div>
        <div className="glass-card p-3 rounded-2xl border-subtle flex flex-col items-center text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Faltas</span>
          <span className="text-xl font-extrabold text-gray-400">{noShowCount}</span>
        </div>
        <div className="glass-card p-3 rounded-2xl border-subtle flex flex-col items-center text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-0.5">Reagendados</span>
          <span className="text-xl font-extrabold text-amber-300">{rescheduledCount}</span>
        </div>
      </div>

      {/* Navigation Controls & Tabs Bar */}
      <div className="glass-card p-4 rounded-2xl border-subtle flex flex-col md:flex-row items-center justify-between gap-4">
        {/* View Mode Tabs */}
        <div className="flex items-center space-x-1 bg-black/40 p-1 rounded-xl border border-white/10 overflow-x-auto max-w-full">
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center space-x-1.5 shrink-0 ${
              activeTab === 'timeline' ? 'bg-[#C5A059] text-black shadow-md' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Grade Timeline</span>
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center space-x-1.5 shrink-0 ${
              activeTab === 'calendar' ? 'bg-[#C5A059] text-black shadow-md' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Calendário Visão Geral</span>
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center space-x-1.5 shrink-0 ${
              activeTab === 'list' ? 'bg-[#C5A059] text-black shadow-md' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Lista Detalhada</span>
          </button>
          <button
            onClick={() => setActiveTab('vacation')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center space-x-1.5 shrink-0 ${
              activeTab === 'vacation' ? 'bg-cyan-500 text-black shadow-md' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Palmtree className="w-3.5 h-3.5" />
            <span>Férias & Folgas</span>
          </button>
          <button
            onClick={() => setActiveTab('special_hours')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center space-x-1.5 shrink-0 ${
              activeTab === 'special_hours' ? 'bg-purple-500 text-black shadow-md' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Horários Especiais</span>
          </button>
          <button
            onClick={() => setActiveTab('barber_rules')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center space-x-1.5 shrink-0 ${
              activeTab === 'barber_rules' ? 'bg-amber-500 text-black shadow-md' : 'text-gray-400 hover:text-white'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Capacidade & Barbeiros</span>
          </button>
        </div>

        {/* Date Navigator & DatePicker */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handlePrevDay}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10"
            title="Dia Anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <input
            type="date"
            value={selectedDate}
            onChange={e => setSelectedDate(e.target.value)}
            className="bg-[#14121C] border border-[#C5A059]/40 rounded-xl px-3 py-1.5 text-xs text-white font-bold focus:outline-none"
          />

          <button
            onClick={handleToday}
            className="px-3 py-1.5 rounded-xl bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/40 text-xs font-bold uppercase hover:bg-[#C5A059]/30"
          >
            Hoje
          </button>

          <button
            onClick={handleNextDay}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10"
            title="Próximo Dia"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="glass-card p-4 rounded-2xl border-subtle grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Barber Filter */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
            Filtrar por Barbeiro
          </label>
          <select
            value={selectedBarberId}
            onChange={e => setSelectedBarberId(e.target.value)}
            className="w-full bg-[#14121C] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]"
          >
            <option value="ALL">Todos os Barbeiros</option>
            {barbers.map(b => (
              <option key={b.id} value={b.id}>
                {b.name} ({b.specialty})
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
            Filtrar por Status
          </label>
          <select
            value={selectedStatus}
            onChange={e => setSelectedStatus(e.target.value)}
            className="w-full bg-[#14121C] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]"
          >
            <option value="ALL">Todos os Status</option>
            <option value="pending_confirmation">🟡 Pendente de Confirmação</option>
            <option value="confirmed">🟢 Confirmado</option>
            <option value="waiting">⏳ Cliente Aguardando</option>
            <option value="in_progress">✂️ Em Atendimento</option>
            <option value="completed">✅ Concluído</option>
            <option value="cancelled">🔴 Cancelado</option>
            <option value="no_show">🚫 Não Compareceu</option>
            <option value="rescheduled">🔄 Reagendado</option>
          </select>
        </div>

        {/* Service Filter */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
            Filtrar por Serviço
          </label>
          <select
            value={selectedServiceId}
            onChange={e => setSelectedServiceId(e.target.value)}
            className="w-full bg-[#14121C] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]"
          >
            <option value="ALL">Todos os Serviços</option>
            {services.map(s => (
              <option key={s.id} value={s.id}>
                {s.name} (R$ {s.price})
              </option>
            ))}
          </select>
        </div>

        {/* Search Input */}
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
            Buscar Cliente / Tel / Serviço
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Nome, telefone..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-[#14121C] border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-[#C5A059]"
            />
          </div>
        </div>
      </div>

      {/* MAIN TAB CONTENT */}

      {/* 1. TIMELINE GRID VIEW */}
      {activeTab === 'timeline' && (
        <div className="glass-card p-4 sm:p-6 rounded-3xl border-subtle space-y-4">
          {/* Header & View Period Selector (Dia | Semana | Mês) */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div>
              <h3 className="serif text-lg font-bold text-white flex items-center space-x-2">
                <Clock className="w-5 h-5 text-[#C5A059]" />
                <span>Grade / Timeline de Horários</span>
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Atualização em tempo real • {selectedDate.split('-').reverse().join('/')}
              </p>
            </div>

            {/* Selector Dia | Semana | Mês */}
            <div className="flex items-center space-x-1.5 p-1 bg-black/40 border border-white/10 rounded-2xl">
              {[
                { id: 'day', label: 'Dia' },
                { id: 'week', label: 'Semana' },
                { id: 'month', label: 'Mês' }
              ].map(period => (
                <button
                  key={period.id}
                  onClick={() => setTimelinePeriod(period.id as any)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                    timelinePeriod === period.id
                      ? 'bg-[#C5A059] text-black shadow-lg shadow-[#C5A059]/20 font-extrabold'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {period.label}
                </button>
              ))}
            </div>
          </div>

          {/* Color Legend Bar */}
          <div className="flex items-center flex-wrap gap-2 text-[10px] sm:text-xs py-2 px-3 bg-black/30 rounded-xl border border-white/5">
            <span className="text-gray-400 font-semibold mr-1">Legenda:</span>
            <span className="flex items-center space-x-1 text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">🟢 Confirmado</span>
            <span className="flex items-center space-x-1 text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/30">🔵 Em atendimento</span>
            <span className="flex items-center space-x-1 text-gray-300 bg-gray-500/10 px-2 py-0.5 rounded border border-gray-500/30">⚫ Concluído</span>
            <span className="flex items-center space-x-1 text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/30">🔴 Cancelado</span>
            <span className="flex items-center space-x-1 text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">🟡 Aguardando</span>
            <span className="flex items-center space-x-1 text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/30">🟣 Não compareceu</span>
            <span className="flex items-center space-x-1 text-gray-400 bg-white/5 px-2 py-0.5 rounded border border-dashed border-white/20">⚪ Disponível</span>
          </div>

          {/* A) VISÃO DIA */}
          {timelinePeriod === 'day' && (
            <div className="space-y-3">
              {/* Barbers Header Filter Pill */}
              <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2">
                <span className="text-xs font-bold text-gray-300 whitespace-nowrap">Equipe:</span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setSelectedBarberId('ALL')}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                      selectedBarberId === 'ALL'
                        ? 'bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]'
                        : 'bg-white/5 text-gray-400 border border-white/10 hover:text-white'
                    }`}
                  >
                    Todos os Barbeiros
                  </button>
                  {barbers.map(b => (
                    <button
                      key={b.id}
                      onClick={() => setSelectedBarberId(b.id)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 whitespace-nowrap ${
                        selectedBarberId === b.id
                          ? 'bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]'
                          : 'bg-white/5 text-gray-400 border border-white/10 hover:text-white'
                      }`}
                    >
                      <img src={b.photoUrl} alt={b.name} className="w-4 h-4 rounded-full object-cover" />
                      <span>{b.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Timeline Cards Grid */}
              <div className="space-y-2.5">
                {timeSlotsList.map(slot => {
                  const activeBarbersList = selectedBarberId === 'ALL' ? barbers : barbers.filter(b => b.id === selectedBarberId);

                  return (
                    <div key={slot} className="p-3 bg-[#14121C] rounded-2xl border border-white/10 space-y-2">
                      <div className="flex items-center justify-between border-b border-white/5 pb-2">
                        <span className="font-mono text-sm font-extrabold text-[#C5A059] flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-[#C5A059]" />
                          <span>{slot}</span>
                        </span>
                        <span className="text-[10px] text-gray-400 font-mono">
                          {selectedDate.split('-').reverse().join('/')}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {activeBarbersList.map(barber => {
                          const app = appointments.find(a =>
                            a.date === selectedDate &&
                            a.barberId === barber.id &&
                            a.timeSlot === slot
                          );

                          const block = scheduleBlocks.find(sb =>
                            (sb.barberId === 'ALL' || sb.barberId === barber.id) &&
                            (sb.date === selectedDate || sb.date === 'ALL' || (sb.endDate && selectedDate >= sb.date && selectedDate <= sb.endDate)) &&
                            (!sb.timeSlot || sb.timeSlot === slot)
                          );

                          if (block) {
                            return (
                              <div key={barber.id} className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs space-y-1">
                                <div className="flex items-center justify-between font-bold">
                                  <span className="text-white">{barber.name}</span>
                                  <span className="text-[9px] uppercase px-1.5 py-0.5 bg-rose-500/20 rounded border border-rose-500/40 text-rose-400">
                                    {block.type}
                                  </span>
                                </div>
                                <div className="text-[11px] text-gray-300">{block.reason}</div>
                              </div>
                            );
                          }

                          if (app) {
                            let badge = { label: '🟢 Confirmado', bg: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' };
                            if (app.status === 'pending_confirmation' || app.status === 'pending') {
                              badge = { label: '🟡 Aguardando Confirmação', bg: 'bg-amber-500/15 border-amber-500/40 text-amber-300' };
                            } else if (app.status === 'confirmed') {
                              badge = { label: '🟢 Confirmado', bg: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' };
                            } else if (app.status === 'in_progress' || app.status === 'waiting') {
                              badge = { label: '🔵 Em Atendimento', bg: 'bg-blue-500/15 border-blue-500/40 text-blue-300' };
                            } else if (app.status === 'completed') {
                              badge = { label: '⚫ Concluído', bg: 'bg-neutral-800 border-gray-600 text-gray-300' };
                            } else if (app.status === 'cancelled') {
                              badge = { label: '🔴 Cancelado', bg: 'bg-rose-500/15 border-rose-500/40 text-rose-400' };
                            } else if (app.status === 'no_show') {
                              badge = { label: '🟣 Não Compareceu', bg: 'bg-purple-500/15 border-purple-500/40 text-purple-300' };
                            }

                            return (
                              <div key={barber.id} className={`p-3 rounded-xl border flex flex-col justify-between space-y-2 ${badge.bg}`}>
                                <div>
                                  <div className="flex items-center justify-between">
                                    <span className="font-extrabold text-sm text-white">{app.clientName}</span>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.bg}`}>
                                      {badge.label}
                                    </span>
                                  </div>
                                  <div className="text-xs text-gray-300 font-medium mt-1">
                                    {app.serviceName} • R$ {app.servicePrice.toFixed(2)}
                                  </div>
                                  <div className="text-[11px] text-gray-400">
                                    Barbeiro: <strong className="text-gray-200">{app.barberName}</strong>
                                  </div>

                                  {app.confirmedAt && (
                                    <div className="text-[10px] text-emerald-400 mt-1 font-mono">
                                      ✓ Confirmado às {new Date(app.confirmedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                  )}
                                </div>

                                {/* Quick Actions */}
                                <div className="pt-2 border-t border-white/10 flex items-center gap-1.5 flex-wrap">
                                  {/* Confirmar */}
                                  <button
                                    onClick={() => {
                                      updateAppointmentStatus(app.id, 'confirmed');
                                      sendWhatsAppMessage(app.clientPhone, `💈 *${shopConfig.appName}*: Seu agendamento foi *CONFIRMADO* para ${app.date.split('-').reverse().join('/')} às ${app.timeSlot}!`);
                                    }}
                                    className="px-2 py-1 rounded-lg bg-emerald-500 text-black font-extrabold text-[10px] hover:bg-emerald-400 transition-colors"
                                  >
                                    🟢 Confirmar
                                  </button>

                                  {/* Concluir */}
                                  <button
                                    onClick={() => updateAppointmentStatus(app.id, 'completed')}
                                    className="px-2 py-1 rounded-lg bg-black/40 text-gray-200 hover:bg-black/80 font-bold text-[10px] border border-white/20"
                                  >
                                    ⚫ Concluir
                                  </button>

                                  {/* Cancelar */}
                                  <button
                                    onClick={() => updateAppointmentStatus(app.id, 'cancelled')}
                                    className="px-2 py-1 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/40 font-bold text-[10px] border border-rose-500/40"
                                  >
                                    🔴 Cancelar
                                  </button>

                                  {/* Não compareceu */}
                                  <button
                                    onClick={() => updateAppointmentStatus(app.id, 'no_show')}
                                    className="px-2 py-1 rounded-lg bg-purple-500/20 text-purple-300 hover:bg-purple-500/40 font-bold text-[10px] border border-purple-500/40"
                                  >
                                    🟣 Ausente
                                  </button>

                                  {/* Transferir */}
                                  <button
                                    onClick={() => {
                                      setTransferModalApp(app);
                                      setTargetBarberId('');
                                    }}
                                    className="px-2 py-1 rounded-lg bg-blue-500/20 text-blue-300 hover:bg-blue-500/40 font-bold text-[10px] border border-blue-500/40"
                                  >
                                    🔄 Transferir
                                  </button>

                                  {/* Excluir */}
                                  <button
                                    onClick={() => {
                                      if (window.confirm(`Tem certeza que deseja EXCLUIR permanentemente o agendamento de ${app.clientName}?`)) {
                                        deleteAppointment(app.id);
                                      }
                                    }}
                                    className="px-2 py-1 rounded-lg bg-red-600/20 text-red-300 hover:bg-red-600/40 font-bold text-[10px] border border-red-600/40"
                                    title="Excluir permanentemente este agendamento"
                                  >
                                    🗑️ Excluir
                                  </button>
                                </div>
                              </div>
                            );
                          }

                          return (
                            <div
                              key={barber.id}
                              onClick={() => {
                                setQuickBookForm({
                                  clientName: '',
                                  clientPhone: '(82) 99999-9999',
                                  barberId: barber.id,
                                  serviceId: services[0]?.id || '',
                                  date: selectedDate,
                                  timeSlot: slot
                                });
                                setShowQuickBookModal(true);
                              }}
                              className="p-3 rounded-xl bg-white/[0.02] border border-dashed border-white/15 text-gray-500 text-xs flex items-center justify-between hover:border-[#C5A059]/60 hover:bg-[#C5A059]/5 transition-all cursor-pointer group"
                            >
                              <div className="flex items-center space-x-2">
                                <span className="w-2 h-2 rounded-full bg-white/30"></span>
                                <span className="text-[11px] font-semibold text-gray-400">{barber.name}</span>
                              </div>
                              <span className="text-[10px] font-bold text-[#C5A059] bg-[#C5A059]/10 px-2 py-0.5 rounded border border-[#C5A059]/30 group-hover:bg-[#C5A059] group-hover:text-black transition-colors">
                                ⚪ Horário disponível +
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* B) VISÃO SEMANA */}
          {timelinePeriod === 'week' && (() => {
            const nowSel = new Date(selectedDate + 'T00:00:00');
            const dayOfWeek = nowSel.getDay(); // 0 is Sun
            const monDiff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
            const monday = new Date(nowSel);
            monday.setDate(nowSel.getDate() + monDiff);

            const weekDays: Date[] = [];
            for (let i = 0; i < 7; i++) {
              const d = new Date(monday);
              d.setDate(monday.getDate() + i);
              weekDays.push(d);
            }

            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-black/30 p-3 rounded-2xl border border-white/10">
                  <span className="text-xs font-bold text-[#C5A059]">
                    Semana de {weekDays[0].toLocaleDateString('pt-BR')} até {weekDays[6].toLocaleDateString('pt-BR')}
                  </span>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        const prevW = new Date(selectedDate + 'T00:00:00');
                        prevW.setDate(prevW.getDate() - 7);
                        setSelectedDate(prevW.toISOString().split('T')[0]);
                      }}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 text-xs font-bold"
                    >
                      &larr; Anterior
                    </button>
                    <button
                      onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
                      className="px-2.5 py-1.5 rounded-lg bg-[#C5A059]/20 text-[#C5A059] hover:bg-[#C5A059]/30 border border-[#C5A059]/40 text-xs font-bold"
                    >
                      Hoje
                    </button>
                    <button
                      onClick={() => {
                        const nextW = new Date(selectedDate + 'T00:00:00');
                        nextW.setDate(nextW.getDate() + 7);
                        setSelectedDate(nextW.toISOString().split('T')[0]);
                      }}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 text-xs font-bold"
                    >
                      Próxima &rarr;
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
                  {weekDays.map(dayDate => {
                    const dStr = dayDate.toISOString().split('T')[0];
                    const isToday = dStr === new Date().toISOString().split('T')[0];
                    const isSelected = dStr === selectedDate;
                    const dayApps = appointments.filter(a => a.date === dStr);

                    return (
                      <div
                        key={dStr}
                        onClick={() => setSelectedDate(dStr)}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                          isSelected
                            ? 'border-[#C5A059] bg-[#C5A059]/10'
                            : isToday
                            ? 'border-blue-500/50 bg-blue-500/5'
                            : 'border-white/10 bg-[#14121C] hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                          <div>
                            <div className="text-xs font-extrabold text-white">
                              {dayDate.toLocaleDateString('pt-BR', { weekday: 'short' }).toUpperCase()}
                            </div>
                            <div className="text-[11px] text-gray-400">{dStr.split('-').reverse().join('/')}</div>
                          </div>
                          <span className="text-[10px] font-bold text-[#C5A059] bg-black/40 px-1.5 py-0.5 rounded">
                            {dayApps.length}
                          </span>
                        </div>

                        <div className="space-y-1.5 max-h-80 overflow-y-auto custom-scrollbar">
                          {dayApps.length === 0 ? (
                            <div className="text-[10px] text-gray-500 py-3 text-center italic">Nenhum agendamento</div>
                          ) : (
                            dayApps.map(app => {
                              let dotColor = 'bg-emerald-400';
                              if (app.status === 'pending_confirmation' || app.status === 'pending') dotColor = 'bg-amber-400';
                              if (app.status === 'cancelled') dotColor = 'bg-rose-400';
                              if (app.status === 'no_show') dotColor = 'bg-purple-400';
                              if (app.status === 'completed') dotColor = 'bg-gray-400';

                              return (
                                <div key={app.id} className="p-2 bg-black/40 rounded-xl border border-white/5 text-[11px] space-y-1">
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-white truncate">{app.clientName}</span>
                                    <span className="text-[9px] font-mono text-[#C5A059]">{app.timeSlot}</span>
                                  </div>
                                  <div className="text-[10px] text-gray-400 truncate">{app.serviceName}</div>
                                  <div className="flex items-center justify-between pt-1">
                                    <span className={`w-2 h-2 rounded-full ${dotColor}`}></span>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        updateAppointmentStatus(app.id, 'confirmed');
                                      }}
                                      className="text-[9px] font-bold text-emerald-400 hover:underline"
                                    >
                                      Confirmar
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* C) VISÃO MÊS */}
          {timelinePeriod === 'month' && (() => {
            const currentYearMonth = selectedDate.substring(0, 7); // YYYY-MM
            const monthApps = appointments.filter(a => a.date.startsWith(currentYearMonth));
            const yearNum = parseInt(currentYearMonth.split('-')[0], 10);
            const monthNum = parseInt(currentYearMonth.split('-')[1], 10) - 1; // 0-indexed

            const daysInMonth = new Date(yearNum, monthNum + 1, 0).getDate();
            const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

            return (
              <div className="space-y-4">
                <div className="flex items-center justify-between bg-black/30 p-3 rounded-2xl border border-white/10">
                  <span className="text-sm font-bold text-[#C5A059] capitalize">
                    {new Date(yearNum, monthNum, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                  </span>
                  <div className="text-xs text-gray-400">
                    Total no Mês: <strong className="text-white">{monthApps.length}</strong> agendamentos
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
                  {daysArray.map(dayNum => {
                    const padDay = dayNum < 10 ? `0${dayNum}` : `${dayNum}`;
                    const padMonth = (monthNum + 1) < 10 ? `0${monthNum + 1}` : `${monthNum + 1}`;
                    const dStr = `${yearNum}-${padMonth}-${padDay}`;
                    const dApps = monthApps.filter(a => a.date === dStr);
                    const isSelected = dStr === selectedDate;
                    const isToday = dStr === new Date().toISOString().split('T')[0];

                    const confirmedCount = dApps.filter(a => a.status === 'confirmed').length;
                    const pendingCount = dApps.filter(a => a.status === 'pending' || a.status === 'pending_confirmation').length;
                    const completedCount = dApps.filter(a => a.status === 'completed').length;
                    const cancelledCount = dApps.filter(a => a.status === 'cancelled').length;

                    return (
                      <div
                        key={dStr}
                        onClick={() => {
                          setSelectedDate(dStr);
                          setTimelinePeriod('day');
                        }}
                        className={`p-2.5 rounded-2xl border cursor-pointer transition-all space-y-1.5 ${
                          isSelected
                            ? 'border-[#C5A059] bg-[#C5A059]/20 shadow-lg'
                            : isToday
                            ? 'border-blue-500/50 bg-blue-500/10'
                            : 'border-white/10 bg-[#14121C] hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-black text-white">{dayNum}</span>
                          <span className="text-[10px] font-bold text-[#C5A059] bg-black/40 px-1.5 py-0.5 rounded">
                            {dApps.length}
                          </span>
                        </div>

                        <div className="flex items-center flex-wrap gap-1 text-[9px]">
                          {confirmedCount > 0 && <span className="text-emerald-400">🟢 {confirmedCount}</span>}
                          {pendingCount > 0 && <span className="text-amber-300">🟡 {pendingCount}</span>}
                          {completedCount > 0 && <span className="text-gray-400">⚫ {completedCount}</span>}
                          {cancelledCount > 0 && <span className="text-rose-400">🔴 {cancelledCount}</span>}
                          {dApps.length === 0 && <span className="text-gray-600 italic">⚪ Livre</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* 2. CALENDAR OVERVIEW */}
      {activeTab === 'calendar' && (
        <div className="glass-card p-6 rounded-3xl border-subtle space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="serif text-lg font-bold text-white flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-[#C5A059]" />
              <span>Visão Geral do Mês e Ocupação</span>
            </h3>
            <span className="text-xs text-gray-400">Clique em qualquer dia para selecioná-lo</span>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-[#C5A059] uppercase tracking-wider py-2 border-b border-white/10">
            <div>Dom</div>
            <div>Seg</div>
            <div>Ter</div>
            <div>Qua</div>
            <div>Qui</div>
            <div>Sex</div>
            <div>Sáb</div>
          </div>

          {/* Render Calendar Grid Days */}
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 31 }, (_, i) => {
              const dayNum = i + 1;
              const dateStr = `2026-08-${dayNum.toString().padStart(2, '0')}`;
              const dayApps = appointments.filter(a => a.date === dateStr && a.status !== 'cancelled');
              const isSelected = selectedDate === dateStr;
              const isToday = new Date().toISOString().split('T')[0] === dateStr;

              // Check for blocks on this day
              const dayBlocks = scheduleBlocks.filter(sb => 
                sb.date === dateStr || (sb.endDate && dateStr >= sb.date && dateStr <= sb.endDate)
              );

              return (
                <div
                  key={dayNum}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`p-3 rounded-2xl border cursor-pointer transition-all min-h-[90px] flex flex-col justify-between ${
                    isSelected 
                      ? 'bg-[#C5A059]/20 border-[#C5A059] text-white shadow-lg shadow-[#C5A059]/20 scale-105'
                      : 'bg-[#14121C] border-white/10 hover:border-white/30 text-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-extrabold px-2 py-0.5 rounded-lg ${isToday ? 'bg-[#C5A059] text-black' : 'text-gray-300'}`}>
                      {dayNum}
                    </span>
                    {dayApps.length > 0 && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {dayApps.length} agend.
                      </span>
                    )}
                  </div>

                  {dayBlocks.length > 0 && (
                    <div className="text-[9px] font-bold text-rose-400 bg-rose-500/20 px-1 py-0.5 rounded border border-rose-500/30 truncate">
                      {dayBlocks[0].type.toUpperCase()}: {dayBlocks[0].reason}
                    </div>
                  )}

                  <div className="text-[10px] text-gray-400 text-right">
                    {dayApps.length === 0 ? 'Livre' : `${dayApps.filter(a => a.status === 'completed').length} conc.`}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. DETAILED LIST VIEW */}
      {activeTab === 'list' && (
        <div className="glass-card p-6 rounded-3xl border-subtle space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="serif text-lg font-bold text-white flex items-center space-x-2">
              <Layers className="w-5 h-5 text-[#C5A059]" />
              <span>Lista Filtrada de Agendamentos ({filteredAppointments.length})</span>
            </h3>
          </div>

          {filteredAppointments.length === 0 ? (
            <div className="p-8 text-center text-gray-400 bg-white/5 rounded-2xl border border-dashed border-white/10">
              Nenhum agendamento encontrado para os filtros selecionados.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAppointments.map(app => {
                const badge = getStatusBadge(app.status);

                return (
                  <div key={app.id} className="p-4 rounded-2xl bg-[#14121C] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#C5A059]/20 border border-[#C5A059]/40 flex flex-col items-center justify-center font-mono text-xs font-bold text-[#C5A059]">
                        <span>{app.timeSlot}</span>
                        <span className="text-[9px] text-gray-400">{app.date.split('-').reverse().join('/')}</span>
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="text-sm font-bold text-white">{app.clientName}</h4>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badge.bg}`}>
                            {badge.label}
                          </span>
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {app.serviceName} • R$ {app.servicePrice.toFixed(2)} • Barbeiro: <strong className="text-gray-200">{app.barberName}</strong> • Tel: {app.clientPhone}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 flex-wrap gap-1">
                      <button
                        onClick={() => {
                          setTransferModalApp(app);
                          setTargetBarberId('');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 border border-blue-500/40 text-xs font-bold uppercase tracking-wider flex items-center space-x-1"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                        <span>Transferir</span>
                      </button>

                      {(app.status === 'pending_confirmation' || app.status === 'pending') && (
                        <button
                          onClick={() => {
                            updateAppointmentStatus(app.id, 'confirmed');
                            sendWhatsAppMessage(app.clientPhone, `💈 *${shopConfig.appName}*: Seu agendamento foi *CONFIRMADO*!`);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black text-xs font-extrabold uppercase"
                        >
                          Confirmar
                        </button>
                      )}

                      <button
                        onClick={() => updateAppointmentStatus(app.id, 'completed')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold uppercase"
                      >
                        Concluir
                      </button>

                      <button
                        onClick={() => updateAppointmentStatus(app.id, 'cancelled')}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold uppercase"
                      >
                        Cancelar
                      </button>

                      <button
                        onClick={() => {
                          if (window.confirm(`Tem certeza que deseja EXCLUIR permanentemente o agendamento de ${app.clientName}?`)) {
                            deleteAppointment(app.id);
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl bg-red-600/20 text-red-400 border border-red-600/30 text-xs font-bold uppercase hover:bg-red-600/40"
                        title="Excluir permanentemente este agendamento"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4. VACATION & FOLGAS TAB */}
      {activeTab === 'vacation' && (
        <div className="glass-card p-6 rounded-3xl border-subtle space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="serif text-lg font-bold text-white flex items-center space-x-2">
              <Palmtree className="w-5 h-5 text-cyan-400" />
              <span>Gestão de Férias e Folgas Cadastradas</span>
            </h3>
            <button
              onClick={() => setShowVacationModal(true)}
              className="px-4 py-2 rounded-xl bg-cyan-500 text-black font-extrabold text-xs uppercase shadow-lg shadow-cyan-500/20 flex items-center space-x-1"
            >
              <Plus className="w-4 h-4" />
              <span>Cadastrar Férias</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {scheduleBlocks.filter(sb => sb.type === 'vacation' || sb.type === 'timeoff').map(sb => {
              const barberName = sb.barberId === 'ALL' ? 'Toda a Barbearia' : (barbers.find(b => b.id === sb.barberId)?.name || sb.barberId);

              return (
                <div key={sb.id} className="p-4 rounded-2xl bg-[#14121C] border border-cyan-500/30 relative flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 uppercase">
                      {sb.type === 'vacation' ? '🏝️ FÉRIAS' : '☕ FOLGA'}
                    </span>
                    <button
                      onClick={() => removeScheduleBlock(sb.id)}
                      className="text-gray-400 hover:text-rose-400 p-1 rounded-lg hover:bg-rose-500/20"
                      title="Excluir Bloqueio"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white">{barberName}</h4>
                    <p className="text-xs text-gray-300 mt-1">
                      Período: <strong className="text-cyan-300">{sb.date.split('-').reverse().join('/')}</strong> {sb.endDate ? `até ${sb.endDate.split('-').reverse().join('/')}` : ''}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5 italic">Motivo: {sb.reason}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. SPECIAL HOURS TAB */}
      {activeTab === 'special_hours' && (
        <div className="glass-card p-6 rounded-3xl border-subtle space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="serif text-lg font-bold text-white flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <span>Horários Especiais e Exceções</span>
            </h3>
            <button
              onClick={() => setShowSpecialHoursModal(true)}
              className="px-4 py-2 rounded-xl bg-purple-500 text-black font-extrabold text-xs uppercase shadow-lg shadow-purple-500/20 flex items-center space-x-1"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Horário Especial</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {scheduleBlocks.filter(sb => sb.type === 'special_hours' || sb.type === 'block').map(sb => {
              const barberName = sb.barberId === 'ALL' ? 'Toda a Barbearia' : (barbers.find(b => b.id === sb.barberId)?.name || sb.barberId);

              return (
                <div key={sb.id} className="p-4 rounded-2xl bg-[#14121C] border border-purple-500/30 relative flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/40 uppercase">
                      {sb.type === 'special_hours' ? '✨ HORÁRIO ESPECIAL' : '🚫 DIA BLOQUEADO'}
                    </span>
                    <button
                      onClick={() => removeScheduleBlock(sb.id)}
                      className="text-gray-400 hover:text-rose-400 p-1 rounded-lg hover:bg-rose-500/20"
                      title="Excluir Exceção"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white">{barberName}</h4>
                    <p className="text-xs text-gray-300 mt-1">
                      Data: <strong className="text-purple-300">{sb.date.split('-').reverse().join('/')}</strong>
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5 italic">Detalhe: {sb.reason}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. BARBER CAPACITY & RULES TAB */}
      {activeTab === 'barber_rules' && (
        <div className="glass-card p-6 rounded-3xl border-subtle space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="serif text-lg font-bold text-white flex items-center space-x-2">
              <UserCheck className="w-5 h-5 text-amber-400" />
              <span>Controle de Capacidade Máxima e Horários por Barbeiro</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {barbers.map(barber => (
              <div key={barber.id} className="p-5 rounded-2xl bg-[#14121C] border border-white/10 space-y-4">
                <div className="flex items-center space-x-3">
                  <img src={barber.photoUrl} alt={barber.name} className="w-12 h-12 rounded-full object-cover border-2 border-[#C5A059]" />
                  <div>
                    <h4 className="text-sm font-bold text-white">{barber.name}</h4>
                    <p className="text-xs text-[#C5A059]">{barber.specialty}</p>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-gray-300 bg-black/30 p-3 rounded-xl border border-white/5">
                  <div className="flex items-center justify-between">
                    <span>Expediente:</span>
                    <strong className="text-white">{barber.workingHours.start} - {barber.workingHours.end}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Almoço:</span>
                    <strong className="text-white">{barber.workingHours.lunchStart || '12:00'} - {barber.workingHours.lunchEnd || '13:00'}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Capacidade Máxima:</span>
                    <strong className="text-amber-400 font-extrabold">{barber.maxDailyAppointments || 12} atendimentos/dia</strong>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setEditingBarber(barber);
                    setBarberEditForm({
                      start: barber.workingHours.start,
                      end: barber.workingHours.end,
                      lunchStart: barber.workingHours.lunchStart || '12:00',
                      lunchEnd: barber.workingHours.lunchEnd || '13:00',
                      maxDailyAppointments: barber.maxDailyAppointments || 12,
                      recurringDaysOff: barber.recurringDaysOff || ['Seg']
                    });
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#C5A059]/20 hover:bg-[#C5A059]/30 text-[#C5A059] border border-[#C5A059]/40 text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-1"
                >
                  <Settings className="w-4 h-4" />
                  <span>Ajustar Horários e Limite</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL: TRANSFER APPOINTMENT */}
      {transferModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0E0C15] border border-[#C5A059]/40 rounded-3xl p-6 sm:p-8 w-full max-w-md text-white space-y-6 shadow-2xl relative">
            <button
              onClick={() => setTransferModalApp(null)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10"
            >
              <XCircle className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
                <ArrowRightLeft className="w-5 h-5" />
              </div>
              <div>
                <h3 className="serif text-xl font-bold text-white">Transferir Agendamento</h3>
                <p className="text-xs text-gray-400">{transferModalApp.clientName} • {transferModalApp.serviceName}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-3 bg-black/40 rounded-xl border border-white/5 text-xs text-gray-300">
                Data: <strong className="text-white">{transferModalApp.date.split('-').reverse().join('/')}</strong> às <strong className="text-white">{transferModalApp.timeSlot}</strong><br />
                Barbeiro Atual: <strong className="text-amber-400">{transferModalApp.barberName}</strong>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Selecione o Novo Barbeiro
                </label>
                <select
                  value={targetBarberId}
                  onChange={e => setTargetBarberId(e.target.value)}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                >
                  <option value="">-- Escolha um barbeiro --</option>
                  {barbers.filter(b => b.id !== transferModalApp.barberId).map(b => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.specialty})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setTransferModalApp(null)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase text-gray-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={!targetBarberId}
                onClick={() => {
                  const targetB = barbers.find(b => b.id === targetBarberId);
                  if (targetB && transferModalApp) {
                    const res = transferAppointment(transferModalApp.id, targetB.id, targetB.name);
                    alert(res.message);
                    setTransferModalApp(null);
                  }
                }}
                className="px-6 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#D4AF37] disabled:opacity-50 text-black font-extrabold text-xs uppercase shadow-lg shadow-[#C5A059]/20"
              >
                Confirmar Transferência
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: VACATION */}
      {showVacationModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0E0C15] border border-cyan-500/40 rounded-3xl p-6 sm:p-8 w-full max-w-md text-white space-y-6 shadow-2xl relative">
            <button
              onClick={() => setShowVacationModal(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10"
            >
              <XCircle className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                <Palmtree className="w-5 h-5" />
              </div>
              <div>
                <h3 className="serif text-xl font-bold text-white">Cadastrar Férias do Barbeiro</h3>
                <p className="text-xs text-gray-400">Bloqueio automático de agenda para novos agendamentos</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Barbeiro
                </label>
                <select
                  value={vacationForm.barberId}
                  onChange={e => setVacationForm({ ...vacationForm, barberId: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  {barbers.map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Data de Início
                </label>
                <input
                  type="date"
                  value={vacationForm.startDate}
                  onChange={e => setVacationForm({ ...vacationForm, startDate: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Data de Término
                </label>
                <input
                  type="date"
                  value={vacationForm.endDate}
                  onChange={e => setVacationForm({ ...vacationForm, endDate: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Motivo (Opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ex: Férias anuais regulamentares"
                  value={vacationForm.reason}
                  onChange={e => setVacationForm({ ...vacationForm, reason: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowVacationModal(false)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase text-gray-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = addScheduleBlock({
                    barberId: vacationForm.barberId,
                    date: vacationForm.startDate,
                    endDate: vacationForm.endDate,
                    type: 'vacation',
                    reason: vacationForm.reason || 'Férias'
                  });
                  alert(res.message);
                  setShowVacationModal(false);
                }}
                className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs uppercase shadow-lg shadow-cyan-500/20"
              >
                Salvar Férias
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: TIME OFF / FOLGA */}
      {showTimeOffModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0E0C15] border border-amber-500/40 rounded-3xl p-6 sm:p-8 w-full max-w-md text-white space-y-6 shadow-2xl relative">
            <button
              onClick={() => setShowTimeOffModal(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10"
            >
              <XCircle className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <Coffee className="w-5 h-5" />
              </div>
              <div>
                <h3 className="serif text-xl font-bold text-white">Lançar Folga ou Ausência</h3>
                <p className="text-xs text-gray-400">Bloqueio de horários para folga pontual ou atestado</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Barbeiro
                </label>
                <select
                  value={timeOffForm.barberId}
                  onChange={e => setTimeOffForm({ ...timeOffForm, barberId: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400"
                >
                  {barbers.map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Data da Folga
                </label>
                <input
                  type="date"
                  value={timeOffForm.date}
                  onChange={e => setTimeOffForm({ ...timeOffForm, date: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Horário Específico (Opcional - Vazio para o Dia Todo)
                </label>
                <input
                  type="text"
                  placeholder="Ex: 14:00 (deixe em branco se for o dia inteiro)"
                  value={timeOffForm.timeSlot}
                  onChange={e => setTimeOffForm({ ...timeOffForm, timeSlot: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Motivo da Ausência
                </label>
                <input
                  type="text"
                  placeholder="Ex: Consulta Médica / Folga Semanal"
                  value={timeOffForm.reason}
                  onChange={e => setTimeOffForm({ ...timeOffForm, reason: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowTimeOffModal(false)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase text-gray-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = addScheduleBlock({
                    barberId: timeOffForm.barberId,
                    date: timeOffForm.date,
                    timeSlot: timeOffForm.timeSlot || undefined,
                    type: 'timeoff',
                    reason: timeOffForm.reason || 'Folga'
                  });
                  alert(res.message);
                  setShowTimeOffModal(false);
                }}
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs uppercase shadow-lg shadow-amber-500/20"
              >
                Salvar Folga
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: SPECIAL HOURS */}
      {showSpecialHoursModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0E0C15] border border-purple-500/40 rounded-3xl p-6 sm:p-8 w-full max-w-md text-white space-y-6 shadow-2xl relative">
            <button
              onClick={() => setShowSpecialHoursModal(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10"
            >
              <XCircle className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="serif text-xl font-bold text-white">Criar Horário Especial</h3>
                <p className="text-xs text-gray-400">Atendimento estendido, feriados, domingos ou eventos</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Barbeiro ou Toda a Barbearia
                </label>
                <select
                  value={specialHoursForm.barberId}
                  onChange={e => setSpecialHoursForm({ ...specialHoursForm, barberId: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-400"
                >
                  <option value="ALL">Toda a Barbearia</option>
                  {barbers.map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Data Especial
                </label>
                <input
                  type="date"
                  value={specialHoursForm.date}
                  onChange={e => setSpecialHoursForm({ ...specialHoursForm, date: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Título / Nome da Exceção
                </label>
                <input
                  type="text"
                  placeholder="Ex: Atendimento Especial Feriado / Horário Noturno"
                  value={specialHoursForm.label}
                  onChange={e => setSpecialHoursForm({ ...specialHoursForm, label: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-400"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSpecialHoursModal(false)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase text-gray-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = addScheduleBlock({
                    barberId: specialHoursForm.barberId,
                    date: specialHoursForm.date,
                    type: 'special_hours',
                    reason: specialHoursForm.label || 'Horário Especial',
                    specialHoursConfig: {
                      start: specialHoursForm.startTime,
                      end: specialHoursForm.endTime,
                      label: specialHoursForm.label
                    }
                  });
                  alert(res.message);
                  setShowSpecialHoursModal(false);
                }}
                className="px-6 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-black font-extrabold text-xs uppercase shadow-lg shadow-purple-500/20"
              >
                Salvar Horário Especial
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: BLOCK ENTIRE SHOP DAY */}
      {showBlockShopDayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0E0C15] border border-rose-500/40 rounded-3xl p-6 sm:p-8 w-full max-w-md text-white space-y-6 shadow-2xl relative">
            <button
              onClick={() => setShowBlockShopDayModal(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10"
            >
              <XCircle className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                <Ban className="w-5 h-5" />
              </div>
              <div>
                <h3 className="serif text-xl font-bold text-white">Bloquear Dia da Barbearia</h3>
                <p className="text-xs text-gray-400">Impede novos agendamentos em todos os barbeiros</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Data
                </label>
                <input
                  type="date"
                  value={blockShopDayForm.date}
                  onChange={e => setBlockShopDayForm({ ...blockShopDayForm, date: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Motivo do Fechamento
                </label>
                <input
                  type="text"
                  placeholder="Ex: Feriado Nacional / Treinamento de Equipe"
                  value={blockShopDayForm.reason}
                  onChange={e => setBlockShopDayForm({ ...blockShopDayForm, reason: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowBlockShopDayModal(false)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase text-gray-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const res = addScheduleBlock({
                    barberId: 'ALL',
                    date: blockShopDayForm.date,
                    type: 'block',
                    reason: blockShopDayForm.reason || 'Barbearia Fechada'
                  });
                  alert(res.message);
                  setShowBlockShopDayModal(false);
                }}
                className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs uppercase shadow-lg shadow-rose-600/30"
              >
                Confirmar Bloqueio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDIT BARBER CAPACITY & WORKING HOURS */}
      {editingBarber && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0E0C15] border border-[#C5A059]/40 rounded-3xl p-6 sm:p-8 w-full max-w-md text-white space-y-6 shadow-2xl relative">
            <button
              onClick={() => setEditingBarber(null)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10"
            >
              <XCircle className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059]">
                <Settings className="w-5 h-5" />
              </div>
              <div>
                <h3 className="serif text-xl font-bold text-white">Horários de Trabalho e Capacidade</h3>
                <p className="text-xs text-gray-400">{editingBarber.name}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-300 block mb-1">Início Expediente</label>
                  <input
                    type="time"
                    value={barberEditForm.start}
                    onChange={e => setBarberEditForm({ ...barberEditForm, start: e.target.value })}
                    className="w-full bg-[#14121C] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-300 block mb-1">Fim Expediente</label>
                  <input
                    type="time"
                    value={barberEditForm.end}
                    onChange={e => setBarberEditForm({ ...barberEditForm, end: e.target.value })}
                    className="w-full bg-[#14121C] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-300 block mb-1">Início Almoço</label>
                  <input
                    type="time"
                    value={barberEditForm.lunchStart}
                    onChange={e => setBarberEditForm({ ...barberEditForm, lunchStart: e.target.value })}
                    className="w-full bg-[#14121C] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-300 block mb-1">Fim Almoço</label>
                  <input
                    type="time"
                    value={barberEditForm.lunchEnd}
                    onChange={e => setBarberEditForm({ ...barberEditForm, lunchEnd: e.target.value })}
                    className="w-full bg-[#14121C] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-gray-300 block mb-1">
                  Capacidade Máxima de Atendimentos por Dia
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={barberEditForm.maxDailyAppointments}
                  onChange={e => setBarberEditForm({ ...barberEditForm, maxDailyAppointments: parseInt(e.target.value) || 12 })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  Ao atingir este número de agendamentos no dia, novos horários serão bloqueados automaticamente.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingBarber(null)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase text-gray-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (editingBarber) {
                    updateBarber({
                      ...editingBarber,
                      workingHours: {
                        start: barberEditForm.start,
                        end: barberEditForm.end,
                        lunchStart: barberEditForm.lunchStart,
                        lunchEnd: barberEditForm.lunchEnd
                      },
                      maxDailyAppointments: barberEditForm.maxDailyAppointments,
                      recurringDaysOff: barberEditForm.recurringDaysOff
                    });
                    alert('Horários e limite atualizados!');
                    setEditingBarber(null);
                  }
                }}
                className="px-6 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#D4AF37] text-black font-extrabold text-xs uppercase shadow-lg shadow-[#C5A059]/20"
              >
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NOVO AGENDAMENTO RÁPIDO (PROPRIETÁRIO) */}
      {showQuickBookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0E0C15] border border-[#C5A059]/40 rounded-3xl p-6 sm:p-8 w-full max-w-md text-white space-y-5 shadow-2xl relative">
            <button
              onClick={() => setShowQuickBookModal(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10"
            >
              <XCircle className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059]">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="serif text-xl font-bold text-white">Agendamento Manual Direto</h3>
                <p className="text-xs text-gray-400">Insira um cliente no horário livre selecionado</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Nome do Cliente *
                </label>
                <input
                  type="text"
                  placeholder="Ex: João da Silva"
                  value={quickBookForm.clientName}
                  onChange={e => setQuickBookForm({ ...quickBookForm, clientName: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Telefone / WhatsApp
                </label>
                <input
                  type="text"
                  placeholder="(82) 99999-9999"
                  value={quickBookForm.clientPhone}
                  onChange={e => setQuickBookForm({ ...quickBookForm, clientPhone: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                    Barbeiro
                  </label>
                  <select
                    value={quickBookForm.barberId}
                    onChange={e => setQuickBookForm({ ...quickBookForm, barberId: e.target.value })}
                    className="w-full bg-[#14121C] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                  >
                    {barbers.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                    Horário
                  </label>
                  <input
                    type="text"
                    value={quickBookForm.timeSlot}
                    onChange={e => setQuickBookForm({ ...quickBookForm, timeSlot: e.target.value })}
                    className="w-full bg-[#14121C] border border-white/10 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Serviço
                </label>
                <select
                  value={quickBookForm.serviceId}
                  onChange={e => setQuickBookForm({ ...quickBookForm, serviceId: e.target.value })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                >
                  {services.map(s => (
                    <option key={s.id} value={s.id}>{s.name} - R$ {s.price.toFixed(2)} ({s.durationMinutes} min)</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowQuickBookModal(false)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase text-gray-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!quickBookForm.clientName.trim()) {
                    alert('Por favor, informe o nome do cliente.');
                    return;
                  }
                  const selBarber = barbers.find(b => b.id === quickBookForm.barberId) || barbers[0];
                  const selService = services.find(s => s.id === quickBookForm.serviceId) || services[0];

                  createAppointment({
                    clientName: quickBookForm.clientName.trim(),
                    clientPhone: quickBookForm.clientPhone.trim() || '(82) 99999-9999',
                    barberId: selBarber.id,
                    barberName: selBarber.name,
                    serviceId: selService.id,
                    serviceName: selService.name,
                    servicePrice: selService.price,
                    date: quickBookForm.date,
                    timeSlot: quickBookForm.timeSlot,
                    status: 'confirmed',
                    paymentStatus: 'pending',
                    paymentMethod: 'pay_at_shop'
                  });

                  setShowQuickBookModal(false);
                }}
                className="px-6 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#D4AF37] text-black font-extrabold text-xs uppercase shadow-lg shadow-[#C5A059]/20"
              >
                Confirmar Agendamento
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

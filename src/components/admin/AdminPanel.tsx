import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { 
  Barber, Service, InventoryItem, Transaction, ShopConfig, Appointment, ScheduleBlockType, ScheduleBlock, ClientProfile,
  PaymentMethodType, PaymentStatusType
} from '../../types';
import { 
  LayoutDashboard, Users, Scissors, Package, DollarSign, 
  Settings, Award, TrendingUp, Calendar, Plus, Edit2, Trash2, 
  Download, ShieldAlert, CheckCircle2, Check, Ban, AlertCircle, Lock, MessageSquare, Bell, Link2, ShieldCheck, FileText, Smartphone,
  Clock, PauseCircle, CalendarRange, Star, UserCheck, Eye, EyeOff, Shield, Key,
  Palette, Globe, Type, Image, Sparkles, Save, Instagram, Facebook, Search, Phone, User, X,
  SlidersHorizontal, CreditCard, Wallet, Layers, Sliders
} from 'lucide-react';
import { Logo } from '../Logo';
import { ImageUploadInput } from '../common/ImageUploadInput';
import { DashboardCustomizerModal } from './DashboardCustomizerModal';
import { ClientRegistrationConfigModal } from './ClientRegistrationConfigModal';
import { BookingConfirmationConfigModal } from './BookingConfirmationConfigModal';
import { ScheduleManagementModule } from './ScheduleManagementModule';
import { InventoryManagementModule } from './InventoryManagementModule';
import { CashierManagementModule } from './CashierManagementModule';
import { OccupancyBadge } from '../common/OccupancyBadge';
import { AdminBottomNavigation } from './AdminBottomNavigation';

export const AdminPanel: React.FC = () => {
  const { 
    shopConfig, barbers, services, categories, appointments, waitlist, 
    inventory, transactions, clients, notifications, scheduleBlocks,
    addBarber, updateBarber, addService, updateService, deleteService, 
    addInventoryItem, adjustInventoryStock, addTransaction, updateShopConfig,
    updateAppointmentStatus, updateAppointmentPaymentStatus, deleteAppointment, addScheduleBlock, removeScheduleBlock, sendWhatsAppMessage,
    updateClientByAdmin, removeClientByAdmin, resetAllDataForProduction
  } = useStore();

  const [adminTab, setAdminTab] = useState<
    'dashboard' | 'agenda' | 'barbeiros' | 'clientes' | 'servicos' | 'estoque' | 'caixa' | 'financeiro' | 'relatorios' | 'config' | 'logs'
  >('dashboard');

  // Client management states
  const [clientSearchTerm, setClientSearchTerm] = useState('');
  const [showClientModal, setShowClientModal] = useState(false);
  const [showClientDeleteModal, setShowClientDeleteModal] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientProfile | null>(null);
  const [clientToDelete, setClientToDelete] = useState<ClientProfile | null>(null);
  const [clientToast, setClientToast] = useState('');

  const [clientForm, setClientForm] = useState<Partial<ClientProfile>>({
    name: '',
    phone: '',
    photoUrl: '',
    birthdate: '',
    observations: '',
    preferences: '',
    additionalInfo: '',
    status: 'active',
    isVerified: true
  });

  // Modals
  const [showDashboardCustomizer, setShowDashboardCustomizer] = useState(false);
  const [showRegistrationConfigModal, setShowRegistrationConfigModal] = useState(false);
  const [showBookingConfirmationModal, setShowBookingConfirmationModal] = useState(false);

  // Refuse & Reschedule Modals
  const [refuseModalApp, setRefuseModalApp] = useState<Appointment | null>(null);
  const [refuseReason, setRefuseReason] = useState('');
  const [rescheduleModalApp, setRescheduleModalApp] = useState<Appointment | null>(null);
  const [newRescheduleDate, setNewRescheduleDate] = useState('');
  const [newRescheduleTime, setNewRescheduleTime] = useState('');

  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);

  const [showBarberModal, setShowBarberModal] = useState(false);
  const [editingBarber, setEditingBarber] = useState<Barber | null>(null);

  const [showBlockModal, setShowBlockModal] = useState(false);
  const [showInventoryModal, setShowInventoryModal] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);

  // Integrated Payment Modal State
  const [paymentModalApp, setPaymentModalApp] = useState<Appointment | null>(null);
  const [paymentForm, setPaymentForm] = useState<{
    method: PaymentMethodType;
    status: PaymentStatusType;
    amount: number;
  }>({
    method: 'pix',
    status: 'paid',
    amount: 0
  });

  // Form states
  const [serviceForm, setServiceForm] = useState({
    name: '',
    categoryId: 'cat1',
    price: 65,
    durationMinutes: 45,
    description: '',
    photoUrl: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=400&auto=format&fit=crop&q=80',
    colorBadge: '#C5A059'
  });

  const [barberForm, setBarberForm] = useState({
    name: '',
    phone: '(82) 99999-9999',
    email: '',
    specialty: 'Master Barber',
    bio: '',
    photoUrl: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=400&auto=format&fit=crop&q=80',
    status: 'active' as 'active' | 'busy' | 'off',
    workingHours: { start: '09:00', end: '19:00', lunchStart: '12:00', lunchEnd: '13:00' },
    availableDays: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
    commissionRate: 50,
    colorBadge: '#C5A059'
  });

  const [blockForm, setBlockForm] = useState({
    barberId: barbers[0]?.id || 'b1',
    date: new Date().toISOString().split('T')[0],
    timeSlot: '',
    type: 'block' as ScheduleBlockType,
    reason: 'Folga do proprietário'
  });

  const [invForm, setInvForm] = useState({
    name: '',
    category: 'Consumíveis',
    quantity: 10,
    minQuantity: 5,
    unitPrice: 30,
    supplier: 'Distribuidora Pro'
  });

  const [txForm, setTxForm] = useState({
    type: 'income' as 'income' | 'expense',
    category: 'Atendimento',
    description: '',
    amount: 100,
    paymentMethod: 'PIX' as 'PIX' | 'Cartão' | 'Dinheiro'
  });

  // Config Form & Sub-tabs State
  const [configForm, setConfigForm] = useState<ShopConfig>({ ...shopConfig });
  const [configSubTab, setConfigSubTab] = useState<
    'identity' | 'visual' | 'booking' | 'client' | 'messages' | 'permissions' | 'financial' | 'website' | 'banners' | 'security'
  >('identity');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [showAdminPin, setShowAdminPin] = useState(false);
  const [newBanner, setNewBanner] = useState({ title: '', subtitle: '', imageUrl: '', buttonText: '' });
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [newBlockedDate, setNewBlockedDate] = useState('');
  const [configToast, setConfigToast] = useState('');

  const handleSaveConfig = () => {
    updateShopConfig(configForm);
    setConfigToast('✨ Personalização do sistema salva e aplicada em tempo real!');
    setTimeout(() => setConfigToast(''), 4000);
  };

  const handleOpenEditClient = (c: ClientProfile) => {
    setEditingClient(c);
    setClientForm({
      name: c.name,
      phone: c.phone,
      photoUrl: c.photoUrl || '',
      birthdate: c.birthdate || '',
      observations: c.observations || '',
      preferences: c.preferences || '',
      additionalInfo: c.additionalInfo || '',
      status: c.status || 'active',
      isVerified: c.isVerified ?? true
    });
    setShowClientModal(true);
  };

  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient) return;

    const updatedClient: ClientProfile = {
      ...editingClient,
      name: clientForm.name || editingClient.name,
      phone: clientForm.phone || editingClient.phone,
      photoUrl: clientForm.photoUrl,
      birthdate: clientForm.birthdate,
      observations: clientForm.observations,
      preferences: clientForm.preferences,
      additionalInfo: clientForm.additionalInfo,
      status: (clientForm.status as any) || 'active',
      isVerified: clientForm.isVerified !== undefined ? clientForm.isVerified : editingClient.isVerified
    };

    updateClientByAdmin(updatedClient);
    setShowClientModal(false);
    setClientToast(`✨ Cliente "${updatedClient.name}" atualizado com sucesso!`);
    setTimeout(() => setClientToast(''), 4000);
  };

  const handleConfirmRemoveClient = () => {
    if (!clientToDelete) return;
    removeClientByAdmin(clientToDelete.id);
    setShowClientDeleteModal(false);
    setClientToast(`🗑️ Cliente "${clientToDelete.name}" foi removido com sucesso.`);
    setClientToDelete(null);
    setTimeout(() => setClientToast(''), 4000);
  };

  const handleAddBanner = () => {
    if (!newBanner.title || !newBanner.imageUrl) return;
    const bannerItem = {
      id: `banner-${Date.now()}`,
      title: newBanner.title,
      subtitle: newBanner.subtitle || '',
      imageUrl: newBanner.imageUrl,
      buttonText: newBanner.buttonText || 'Aproveitar'
    };
    setConfigForm({
      ...configForm,
      promotionalBanners: [...(configForm.promotionalBanners || []), bannerItem]
    });
    setNewBanner({ title: '', subtitle: '', imageUrl: '', buttonText: '' });
  };

  const handleRemoveBanner = (id: string) => {
    setConfigForm({
      ...configForm,
      promotionalBanners: (configForm.promotionalBanners || []).filter(b => b.id !== id)
    });
  };

  const handleAddPhoto = () => {
    if (!newPhotoUrl.trim()) return;
    setConfigForm({
      ...configForm,
      galleryPhotos: [...(configForm.galleryPhotos || []), newPhotoUrl.trim()]
    });
    setNewPhotoUrl('');
  };

  const handleRemovePhoto = (index: number) => {
    const updated = [...(configForm.galleryPhotos || [])];
    updated.splice(index, 1);
    setConfigForm({ ...configForm, galleryPhotos: updated });
  };

  // Real-Time Dashboard Metrics
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter(a => a.date === todayStr);

  const scheduledTodayCount = todayAppointments.length;
  const pendingConfirmationCount = appointments.filter(a => a.status === 'pending_confirmation' || a.status === 'pending').length;
  const confirmedCount = appointments.filter(a => a.status === 'confirmed').length;
  const inProgressTodayCount = todayAppointments.filter(a => a.status === 'in_progress').length;
  const waitingTodayCount = waitlist.filter(w => w.status === 'waiting').length;
  const completedTodayCount = todayAppointments.filter(a => a.status === 'completed').length;
  const cancelledTodayCount = todayAppointments.filter(a => a.status === 'cancelled').length;

  const todayTransactions = transactions.filter(t => t.date === todayStr);
  const todayRevenue = todayTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);

  // Financial Metrics: Total Received, Total Pending, Average Ticket, Top Payment Method
  const totalReceivedVal = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0) +
    appointments.filter(a => a.paymentStatus === 'paid').reduce((sum, a) => sum + (a.paidAmount || a.servicePrice), 0);

  const totalPendingVal = appointments.filter(a => a.paymentStatus === 'pending' && a.status !== 'cancelled').reduce((sum, a) => sum + a.servicePrice, 0);

  const totalCompletedAppointments = appointments.filter(a => a.status === 'completed').length;
  const avgTicketVal = totalCompletedAppointments > 0 ? (totalReceivedVal / totalCompletedAppointments).toFixed(2) : '55.00';

  // Payment Method Frequency
  const pmCounts: { [m: string]: number } = {};
  appointments.forEach(a => {
    if (a.paymentMethod) {
      pmCounts[a.paymentMethod] = (pmCounts[a.paymentMethod] || 0) + 1;
    }
  });
  const sortedPMs = Object.entries(pmCounts).sort((a, b) => b[1] - a[1]);
  const pmLabels: Record<string, string> = {
    pix: '⚡ PIX',
    cash: '💵 Dinheiro',
    debit_card: '💳 Débito',
    credit_card: '💳 Crédito',
    pay_at_shop: '🏢 Presencial',
    pending: '⏳ Pendente'
  };
  const topPaymentMethodStr = sortedPMs[0] ? `${pmLabels[sortedPMs[0][0]] || sortedPMs[0][0]}` : '⚡ PIX (Mais Usado)';

  // Weekly & Monthly Revenue Calculations
  const now = new Date();
  const weekAgoStr = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const currentMonthPrefix = todayStr.substring(0, 7); // YYYY-MM

  const weeklyRevenue = transactions
    .filter(t => t.type === 'income' && t.date >= weekAgoStr)
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyRevenue = transactions
    .filter(t => t.type === 'income' && t.date.startsWith(currentMonthPrefix))
    .reduce((sum, t) => sum + t.amount, 0);

  // Top Service Calculation
  const serviceCounts: { [name: string]: number } = {};
  appointments.forEach(a => {
    if (a.serviceName) {
      serviceCounts[a.serviceName] = (serviceCounts[a.serviceName] || 0) + 1;
    }
  });
  const sortedServices = Object.entries(serviceCounts).sort((a, b) => b[1] - a[1]);
  const topServiceName = sortedServices[0] ? `${sortedServices[0][0]} (${sortedServices[0][1]}x)` : 'Corte & Barba Master';

  // Top Barber Calculation
  const barberCounts: { [name: string]: number } = {};
  appointments.forEach(a => {
    if (a.barberName) {
      barberCounts[a.barberName] = (barberCounts[a.barberName] || 0) + 1;
    }
  });
  const sortedBarbers = Object.entries(barberCounts).sort((a, b) => b[1] - a[1]);
  const topBarberName = sortedBarbers[0] ? `${sortedBarbers[0][0]} (${sortedBarbers[0][1]} atend.)` : (barbers[0]?.name || 'Equipe');

  // Busy Hours Calculation
  const hourCounts: { [hour: string]: number } = {};
  appointments.forEach(a => {
    if (a.timeSlot) {
      hourCounts[a.timeSlot] = (hourCounts[a.timeSlot] || 0) + 1;
    }
  });
  const sortedHours = Object.entries(hourCounts).sort((a, b) => b[1] - a[1]);
  const busyHourStr = sortedHours[0] ? `${sortedHours[0][0]}h (${sortedHours[0][1]} agend.)` : '14:30 - 18:00';

  // Average Rating
  const totalBarberRatings = barbers.reduce((acc, b) => acc + b.rating, 0);
  const avgRatingVal = barbers.length > 0 ? (totalBarberRatings / barbers.length).toFixed(1) : '5.0';

  const nextAppointment = todayAppointments
    .filter(a => a.status === 'confirmed')
    .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot))[0];

  const avgServiceTime = shopConfig.waitlistSettings?.avgServiceTimeMinutes || 35;

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingService) {
      updateService({ ...editingService, ...serviceForm });
    } else {
      addService(serviceForm);
    }
    setShowServiceModal(false);
    setEditingService(null);
  };

  const handleSaveBarber = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barberForm.name.trim()) {
      alert('Por favor, informe o nome do barbeiro.');
      return;
    }

    const cleanDigits = barberForm.phone.replace(/\D/g, '');
    if (cleanDigits.length < 10) {
      alert('Por favor, informe um número de WhatsApp válido com DDD (ex: 82 99999-9999).');
      return;
    }

    let countryCodeDigits = cleanDigits;
    if (!countryCodeDigits.startsWith('55') && (countryCodeDigits.length === 10 || countryCodeDigits.length === 11)) {
      countryCodeDigits = '55' + countryCodeDigits;
    }

    const ddd = countryCodeDigits.substring(2, 4);
    const num = countryCodeDigits.substring(4);
    const formattedDisplay = `(${ddd}) ${num.length === 9 ? num.substring(0, 5) + '-' + num.substring(5) : num}`;

    const barberPayload = {
      ...barberForm,
      phone: formattedDisplay
    };

    if (editingBarber) {
      updateBarber({ ...editingBarber, ...barberPayload });
    } else {
      addBarber(barberPayload);
    }
    setShowBarberModal(false);
    setEditingBarber(null);
  };

  const handleSaveBlock = (e: React.FormEvent) => {
    e.preventDefault();
    addScheduleBlock(blockForm);
    setShowBlockModal(false);
  };

  const handleSaveInventory = (e: React.FormEvent) => {
    e.preventDefault();
    addInventoryItem(invForm);
    setShowInventoryModal(false);
  };

  const handleSaveTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    addTransaction(txForm);
    setShowTransactionModal(false);
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ shopConfig, barbers, services, appointments, transactions, inventory, clients }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `backup_${shopConfig.tenantName.replace(/\s+/g, '_')}_v2_${todayStr}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 pb-28 md:pb-8 animate-fade-in w-full max-w-full sm:max-w-7xl overflow-x-hidden">
      {/* Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-subtle gap-4">
        <div className="flex items-center space-x-4">
          <Logo size="lg" showText={false} />
          <div>
            <span className="accent-text text-xs font-bold tracking-[0.25em] uppercase block mb-1 flex items-center space-x-2">
              <Lock className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Painel do Administrador (Proprietário) • Versão 2.0</span>
            </span>
            <h2 className="serif text-3xl sm:text-4xl font-light text-white">{shopConfig.tenantName}</h2>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportData}
            className="glass px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest text-gray-300 hover:bg-white/10 flex items-center space-x-2"
          >
            <Download className="w-4 h-4 text-[#C5A059]" />
            <span>Backup / Exportar</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center space-x-2 sm:space-x-3 mb-8 pb-4 border-b border-subtle overflow-x-auto">
        {[
          { id: 'dashboard', label: 'Dashboard 2.0', icon: LayoutDashboard },
          { id: 'agenda', label: 'Agenda & Bloqueios', icon: Calendar },
          { id: 'barbeiros', label: 'Barbeiros', icon: UserCheck },
          { id: 'servicos', label: 'Serviços', icon: Scissors },
          { id: 'clientes', label: 'Clientes', icon: Users },
          { id: 'estoque', label: 'Estoque', icon: Package },
          { id: 'caixa', label: 'Caixa & Receita', icon: DollarSign },
          { id: 'financeiro', label: 'DRE Financeiro', icon: TrendingUp },
          { id: 'relatorios', label: 'Relatórios', icon: FileText },
          { id: 'config', label: 'Configurações', icon: Settings },
          { id: 'logs', label: 'Logs & Segurança', icon: Shield }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = adminTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setAdminTab(tab.id as any)}
              className={`flex items-center space-x-2 px-3.5 py-2.5 rounded-xl text-[11px] font-bold tracking-wider uppercase transition-all whitespace-nowrap ${
                isActive
                  ? 'accent-bg text-black shadow-lg shadow-[#C5A059]/20'
                  : 'glass text-gray-400 hover:text-white border-white/10'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: DASHBOARD INTELIGENTE EDITÁVEL 2.0 */}
      {adminTab === 'dashboard' && (() => {
        const dashConf = shopConfig.dashboardConfig || {
          enabledCards: [
            'daily_appointments', 'clients_waiting', 'clients_in_service', 'clients_completed',
            'cancellations', 'daily_revenue', 'weekly_revenue', 'monthly_revenue',
            'top_services', 'top_barber', 'busy_hours', 'client_ratings'
          ],
          favoriteKPIs: ['daily_appointments', 'clients_waiting', 'daily_revenue', 'weekly_revenue']
        };

        const getCardInfo = (id: string) => {
          switch (id) {
            case 'daily_appointments':
              return { value: scheduledTodayCount, label: 'Agendamentos do Dia', color: 'text-white', icon: '📅' };
            case 'pending_confirmation_count':
              return { value: pendingConfirmationCount, label: 'Pendentes Confirmação', color: 'text-amber-400', icon: '🟡' };
            case 'confirmed_count':
              return { value: confirmedCount, label: 'Confirmados', color: 'text-emerald-400', icon: '🟢' };
            case 'clients_waiting':
              return { value: waitingTodayCount, label: 'Fila de Espera', color: 'text-blue-400', icon: '⏳' };
            case 'clients_in_service':
              return { value: inProgressTodayCount, label: 'Em Atendimento', color: 'text-purple-400', icon: '✂️' };
            case 'clients_completed':
              return { value: completedTodayCount, label: 'Concluídos Hoje', color: 'text-emerald-400', icon: '✅' };
            case 'cancellations':
              return { value: cancelledTodayCount, label: 'Cancelamentos', color: 'text-rose-400', icon: '🔴' };
            case 'next_appointment':
              return { value: nextAppointment ? `${nextAppointment.clientName} (${nextAppointment.timeSlot})` : 'Nenhum', label: 'Próximo Atendimento', color: 'text-cyan-300', icon: '⏭️' };
            case 'daily_revenue':
              return { value: `R$ ${todayRevenue.toFixed(2)}`, label: 'Faturamento Dia', color: 'text-emerald-400', icon: '💰' };
            case 'weekly_revenue':
              return { value: `R$ ${weeklyRevenue.toFixed(2)}`, label: 'Faturamento Semanal', color: 'text-[#C5A059]', icon: '📈' };
            case 'monthly_revenue':
              return { value: `R$ ${monthlyRevenue.toFixed(2)}`, label: 'Faturamento Mensal', color: 'text-emerald-300', icon: '💵' };
            case 'total_received':
              return { value: `R$ ${totalReceivedVal.toFixed(2)}`, label: 'Total Recebido', color: 'text-emerald-400', icon: '❇️' };
            case 'total_pending':
              return { value: `R$ ${totalPendingVal.toFixed(2)}`, label: 'Valor Pendente', color: 'text-amber-300', icon: '⏳' };
            case 'average_ticket':
              return { value: `R$ ${avgTicketVal}`, label: 'Ticket Médio', color: 'text-purple-300', icon: '🏷️' };
            case 'top_payment_method':
              return { value: topPaymentMethodStr, label: 'Pgto Mais Usado', color: 'text-blue-300', icon: '💳' };
            case 'top_services':
              return { value: topServiceName, label: 'Mais Vendido', color: 'text-purple-300', icon: '💈' };
            case 'top_barber':
              return { value: topBarberName, label: 'Barbeiro Destaque', color: 'text-amber-300', icon: '👑' };
            case 'busy_hours':
              return { value: busyHourStr, label: 'Pico de Horários', color: 'text-cyan-300', icon: '⏰' };
            case 'clients_registered':
              return { value: `${clients.length}`, label: 'Clientes Cadastrados', color: 'text-blue-400', icon: '👤' };
            case 'caixa_saldo': {
              const inc = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
              const exp = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
              const bal = inc - exp;
              return { value: `R$ ${bal.toFixed(2)}`, label: 'Saldo do Caixa', color: bal >= 0 ? 'text-emerald-400' : 'text-red-400', icon: '💵' };
            }
            case 'total_expenses': {
              const exp = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
              return { value: `R$ ${exp.toFixed(2)}`, label: 'Despesas Registradas', color: 'text-red-400', icon: '📉' };
            }
            case 'net_profit': {
              const inc = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
              const exp = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
              const profit = inc - exp;
              return { value: `R$ ${profit.toFixed(2)}`, label: 'Lucro Líquido', color: profit >= 0 ? 'text-[#C5A059]' : 'text-rose-400', icon: '💎' };
            }
            case 'inventory_low_alert': {
              const lowCount = inventory.filter(i => i.quantity <= i.minQuantity).length;
              return { value: `${lowCount} item(s)`, label: 'Estoque Baixo', color: lowCount > 0 ? 'text-amber-400 font-bold' : 'text-emerald-400', icon: '📦' };
            }
            case 'client_ratings':
              return { value: `★ ${avgRatingVal}`, label: 'Média Avaliações', color: 'text-amber-400', icon: '⭐' };
            default:
              return { value: '-', label: id, color: 'text-white', icon: '📊' };
          }
        };

        return (
          <div className="space-y-8">
            {/* Dashboard Customization Top Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass p-4 rounded-2xl border-subtle">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059]">
                  <SlidersHorizontal className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="serif text-lg font-bold text-white flex items-center space-x-2">
                    <span>Dashboard Personalizado do Proprietário</span>
                    <Sparkles className="w-4 h-4 text-[#C5A059]" />
                  </h3>
                  <p className="text-xs text-gray-400">
                    Exibindo {dashConf.enabledCards.length} indicadores ativos. Escolha quais cards e KPIs deseja visualizar.
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 w-full sm:w-auto">
                <OccupancyBadge showDetails className="hidden md:flex" />
                <button
                  onClick={() => setShowDashboardCustomizer(true)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-[#C5A059] hover:bg-[#D4AF37] shadow-lg flex items-center justify-center space-x-2 transition-all"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Personalizar Dashboard</span>
                </button>
              </div>
            </div>

            {/* Favorite Spotlight KPIs */}
            {dashConf.favoriteKPIs && dashConf.favoriteKPIs.length > 0 && (
              <div>
                <span className="text-[10px] font-bold text-[#C5A059] uppercase tracking-widest block mb-3 flex items-center space-x-1.5">
                  <Star className="w-3.5 h-3.5 fill-[#C5A059]" />
                  <span>Indicadores Favoritos do Proprietário</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {dashConf.favoriteKPIs.map(cardId => {
                    const info = getCardInfo(cardId);
                    return (
                      <div key={cardId} className="glass-gold p-5 rounded-2xl border border-[#C5A059]/40 relative overflow-hidden shadow-xl">
                        <div className="flex items-center justify-between text-xs text-gray-400 font-bold uppercase tracking-wider">
                          <span>{info.label}</span>
                          <span className="text-lg">{info.icon}</span>
                        </div>
                        <div className={`serif text-3xl font-bold mt-2 ${info.color}`}>
                          {info.value}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Dynamic Enabled Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {dashConf.enabledCards.map(cardId => {
                const info = getCardInfo(cardId);
                return (
                  <div key={cardId} className="glass rounded-2xl p-4 border-subtle hover:border-[#C5A059]/40 transition-all">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] uppercase font-bold tracking-wider text-gray-400 truncate">
                        {info.label}
                      </span>
                      <span className="text-xs">{info.icon}</span>
                    </div>
                    <p className={`serif text-2xl font-bold mt-1 truncate ${info.color}`}>
                      {info.value}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Main Today's Appointments & Integrated Payment Status */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 glass rounded-3xl p-6 sm:p-8 border-subtle">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h3 className="serif text-2xl text-white font-light">Atendimentos do Dia ({todayStr.split('-').reverse().join('/')})</h3>
                    <p className="text-xs text-gray-400 mt-0.5">Gerencie atendimentos e pagamentos em tempo real.</p>
                  </div>
                  <span className="text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30 font-bold">
                    ● Realtime Sync
                  </span>
                </div>

                <div className="space-y-3">
                  {todayAppointments.length === 0 ? (
                    <p className="text-xs text-gray-500 text-center py-8">Nenhum agendamento registrado para hoje.</p>
                  ) : (
                    todayAppointments.map((app) => {
                      const service = services.find(s => s.id === app.serviceId);
                      const price = app.totalPrice || service?.price || 65;
                      const payStatus = app.paymentStatus || 'pending';
                      const payMethod = app.paymentMethod || 'pay_at_shop';

                      // Appointment Status Badge Logic
                      let appStatusBadge = { label: 'Confirmado', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' };
                      if (app.status === 'pending_confirmation' || app.status === 'pending') {
                        appStatusBadge = { label: '🟡 Aguardando Confirmação', color: 'bg-amber-500/20 text-amber-400 border-amber-500/40 animate-pulse' };
                      } else if (app.status === 'confirmed') {
                        appStatusBadge = { label: '🟢 Confirmado', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' };
                      } else if (app.status === 'waiting') {
                        appStatusBadge = { label: '⏳ Cliente Aguardando', color: 'bg-blue-500/20 text-blue-400 border-blue-500/40' };
                      } else if (app.status === 'in_progress') {
                        appStatusBadge = { label: '✂️ Em Atendimento', color: 'bg-purple-500/20 text-purple-400 border-purple-500/40' };
                      } else if (app.status === 'completed') {
                        appStatusBadge = { label: '✅ Concluído', color: 'bg-emerald-600/20 text-emerald-300 border-emerald-600/40' };
                      } else if (app.status === 'cancelled') {
                        appStatusBadge = { label: '🔴 Cancelado', color: 'bg-rose-500/20 text-rose-400 border-rose-500/40' };
                      } else if (app.status === 'no_show') {
                        appStatusBadge = { label: '🚫 Não Compareceu', color: 'bg-gray-500/20 text-gray-400 border-gray-500/40' };
                      } else if (app.status === 'rescheduled') {
                        appStatusBadge = { label: '🔄 Reagendado', color: 'bg-amber-600/20 text-amber-300 border-amber-600/40' };
                      }

                      return (
                        <div key={app.id} className="glass-card p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between border-subtle gap-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 rounded-2xl bg-[#1A1A1A] border border-[#C5A059]/40 flex items-center justify-center font-mono text-[#C5A059] text-xs font-bold">
                              {app.timeSlot}
                            </div>
                            <div>
                              <div className="flex items-center space-x-2 flex-wrap gap-1">
                                <h4 className="text-sm font-semibold text-white">{app.clientName}</h4>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${appStatusBadge.color}`}>
                                  {appStatusBadge.label}
                                </span>
                              </div>
                              <p className="text-xs text-gray-400 mt-0.5">
                                {app.serviceName} • R$ {price.toFixed(2)} • Tel: {app.clientPhone} • {app.barberName}
                              </p>
                              {app.confirmedAt && (
                                <p className="text-[10px] text-emerald-400 mt-0.5 font-mono">
                                  ✓ Confirmado em {new Date(app.confirmedAt).toLocaleDateString('pt-BR')} às {new Date(app.confirmedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              )}
                              {app.cancellationReason && (
                                <p className="text-[10px] text-rose-400 mt-0.5 italic">
                                  Motivo Cancelamento: {app.cancellationReason}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center space-x-2 justify-end flex-wrap gap-1.5">
                            {/* Action 1: Confirmar */}
                            <button
                              type="button"
                              onClick={() => {
                                updateAppointmentStatus(app.id, 'confirmed');
                                sendWhatsAppMessage(
                                  app.clientPhone,
                                  `💈 *${shopConfig.appName}*: Olá ${app.clientName}, seu agendamento de *${app.serviceName}* com *${app.barberName}* para *${app.date.split('-').reverse().join('/')} às ${app.timeSlot}* foi *CONFIRMADO*! Te esperamos!`
                                );
                              }}
                              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center space-x-1 ${
                                app.status === 'confirmed'
                                  ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/50'
                                  : 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/40'
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Confirmar</span>
                            </button>

                            {/* Action 2: Concluir */}
                            <button
                              type="button"
                              onClick={() => updateAppointmentStatus(app.id, 'completed')}
                              className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/40 text-xs font-bold uppercase flex items-center space-x-1"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Concluir</span>
                            </button>

                            {/* Action 3: Cancelar */}
                            <button
                              type="button"
                              onClick={() => {
                                setRefuseModalApp(app);
                                setRefuseReason('');
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border border-rose-500/40 text-xs font-bold uppercase flex items-center space-x-1"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Cancelar</span>
                            </button>

                            {/* Action 4: Não Compareceu */}
                            <button
                              type="button"
                              onClick={() => updateAppointmentStatus(app.id, 'no_show')}
                              className="px-2.5 py-1.5 rounded-xl bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 border border-purple-500/40 text-xs font-bold uppercase flex items-center space-x-1"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>Não Compareceu</span>
                            </button>

                            {/* Action 5: Pagamento */}
                            <button
                              type="button"
                              onClick={() => {
                                setPaymentModalApp(app);
                                setPaymentForm({
                                  method: payMethod,
                                  status: payStatus,
                                  amount: price
                                });
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-[#C5A059]/20 text-[#C5A059] hover:bg-[#C5A059]/30 border border-[#C5A059]/40 text-xs font-bold uppercase tracking-wider flex items-center space-x-1"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              <span>Pagamento</span>
                            </button>

                            {/* Action 6: Excluir */}
                            <button
                              type="button"
                              onClick={() => {
                                if (window.confirm(`Tem certeza que deseja EXCLUIR permanentemente o agendamento de ${app.clientName}?`)) {
                                  deleteAppointment(app.id);
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-red-600/20 text-red-400 hover:bg-red-600/40 border border-red-600/40 text-xs font-bold uppercase flex items-center space-x-1"
                              title="Excluir permanentemente este agendamento"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Excluir</span>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Barbers & Waitlist Status */}
              <div className="lg:col-span-4 space-y-6">
                <div className="glass rounded-3xl p-6 border-subtle">
                  <h4 className="serif text-xl text-white mb-4">Equipe de Barbeiros</h4>
                  <div className="space-y-3">
                    {barbers.map(b => (
                      <div key={b.id} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl">
                        <div className="flex items-center space-x-3">
                          <img src={b.photoUrl} alt={b.name} className="w-10 h-10 rounded-full object-cover" />
                          <div>
                            <p className="text-xs font-bold text-white">{b.name}</p>
                            <p className="text-[10px] text-gray-400">{b.specialty}</p>
                          </div>
                        </div>
                        <span className="text-xs font-mono font-bold text-amber-400">★ {b.rating.toFixed(1)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Waitlist Box */}
                <div className="glass rounded-3xl p-6 border-subtle space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="serif text-lg text-white">Fila de Espera Ativa</h4>
                    <span className="text-xs bg-amber-500/20 text-amber-400 font-bold px-2.5 py-0.5 rounded-full border border-amber-500/30">
                      {waitlist.filter(w => w.status === 'waiting').length} aguardando
                    </span>
                  </div>

                  {waitlist.filter(w => w.status === 'waiting').length === 0 ? (
                    <p className="text-xs text-gray-500 py-3 text-center">Nenhum cliente na fila de espera no momento.</p>
                  ) : (
                    waitlist.filter(w => w.status === 'waiting').map(entry => (
                      <div key={entry.id} className="p-3 bg-white/5 rounded-2xl flex items-center justify-between">
                        <div>
                          <p className="text-xs font-bold text-white">#{entry.position} - {entry.clientName}</p>
                          <p className="text-[10px] text-gray-400">{entry.serviceName} • Tel: {entry.phone}</p>
                        </div>
                        <span className="text-[10px] text-gray-400 font-mono">{entry.joinedAt}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* TAB 2: AGENDA DO PROPRIETÁRIO & BLOQUEIOS */}
      {adminTab === 'agenda' && <ScheduleManagementModule />}

      {/* TAB 3: BARBEIROS */}
      {adminTab === 'barbeiros' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="serif text-2xl text-white">Cadastro de Barbeiros & Equipe</h3>
              <p className="text-xs text-gray-400">Gerencie a equipe, horários de atendimento e o WhatsApp cadastrado de cada profissional.</p>
            </div>
            <button
              onClick={() => {
                setEditingBarber(null);
                setBarberForm({
                  name: '',
                  phone: '(82) 99999-9999',
                  email: '',
                  specialty: 'Master Barber',
                  bio: '',
                  photoUrl: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=400&auto=format&fit=crop&q=80',
                  status: 'active',
                  workingHours: { start: '09:00', end: '19:00', lunchStart: '12:00', lunchEnd: '13:00' },
                  availableDays: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
                  commissionRate: 50,
                  colorBadge: '#C5A059'
                });
                setShowBarberModal(true);
              }}
              className="accent-bg text-black px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center space-x-2 shadow-lg shadow-[#C5A059]/20 hover:scale-105 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Barbeiro</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {barbers.map((b) => {
              const waClean = b.phone ? b.phone.replace(/\D/g, '') : '';
              const waNumber = waClean.startsWith('55') ? waClean : `55${waClean}`;

              return (
                <div key={b.id} className="glass rounded-3xl p-6 border-subtle flex flex-col justify-between space-y-4 hover:border-[#C5A059]/40 transition-all shadow-xl">
                  <div className="flex items-start space-x-4">
                    <img src={b.photoUrl} alt={b.name} className="w-20 h-20 rounded-2xl object-cover border border-[#C5A059] shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="text-lg font-bold text-white truncate">{b.name}</h4>
                        <span className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                          b.status === 'active' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' :
                          b.status === 'busy' ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' :
                          'bg-red-500/20 text-red-300 border-red-500/40'
                        }`}>
                          {b.status === 'active' ? '🟢 Ativo' : b.status === 'busy' ? '🟡 Ocupado' : '🔴 Inativo / Off'}
                        </span>
                      </div>

                      <p className="text-xs font-bold text-[#C5A059] mt-0.5">{b.specialty}</p>

                      <div className="mt-2 space-y-1 text-xs">
                        {/* WhatsApp Number */}
                        <div className="flex items-center space-x-1.5 text-emerald-400 font-mono">
                          <MessageSquare className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                          <span className="font-bold">{b.phone || '(82) 99999-9999'}</span>
                          <a
                            href={`https://wa.me/${waNumber}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30 hover:bg-emerald-500/40 ml-1 font-sans"
                          >
                            Testar WhatsApp
                          </a>
                        </div>

                        {/* Email */}
                        {b.email && (
                          <div className="flex items-center space-x-1.5 text-gray-400">
                            <span className="text-gray-500">📧</span>
                            <span>{b.email}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {b.bio && (
                    <p className="text-xs text-gray-300 bg-white/5 p-3 rounded-2xl border border-white/5 italic">
                      "{b.bio}"
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-white/5 p-3 rounded-2xl border border-white/5 font-mono text-gray-300">
                    <div>
                      <span className="text-gray-500 uppercase block text-[9px]">Horários</span>
                      <span className="font-bold text-white">{b.workingHours?.start || '09:00'} às {b.workingHours?.end || '19:00'}</span>
                    </div>
                    <div>
                      <span className="text-gray-500 uppercase block text-[9px]">Almoço</span>
                      <span className="text-gray-400">{b.workingHours?.lunchStart || '12:00'} - {b.workingHours?.lunchEnd || '13:00'}</span>
                    </div>
                    <div className="col-span-2 pt-1 border-t border-white/5 flex items-center justify-between">
                      <div>
                        <span className="text-gray-500 uppercase text-[9px] block">Dias de Trabalho</span>
                        <div className="flex flex-wrap gap-1 mt-0.5">
                          {(b.availableDays || ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']).map(day => (
                            <span key={day} className="px-1.5 py-0.5 bg-white/10 rounded text-[9px] text-gray-300">{day}</span>
                          ))}
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-amber-400 font-bold block font-sans">★ {(b.rating || 5.0).toFixed(1)}</span>
                        <span className="text-gray-500 text-[9px] font-sans">{b.totalReviews || 0} avaliações</span>
                      </div>
                    </div>
                  </div>

                  {/* Edit Button */}
                  <div className="flex items-center justify-end space-x-2 pt-2 border-t border-white/10">
                    <button
                      onClick={() => {
                        setEditingBarber(b);
                        setBarberForm({
                          name: b.name,
                          phone: b.phone || '(82) 99999-9999',
                          email: b.email || '',
                          specialty: b.specialty || 'Master Barber',
                          bio: b.bio || '',
                          photoUrl: b.photoUrl || '',
                          status: b.status || 'active',
                          workingHours: b.workingHours || { start: '09:00', end: '19:00', lunchStart: '12:00', lunchEnd: '13:00' },
                          availableDays: b.availableDays || ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
                          commissionRate: b.commissionRate || 50,
                          colorBadge: b.colorBadge || '#C5A059'
                        });
                        setShowBarberModal(true);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#C5A059]/20 hover:bg-[#C5A059]/30 text-[#C5A059] border border-[#C5A059]/40 text-xs font-bold uppercase tracking-wider flex items-center space-x-2 transition-all"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Editar Barbeiro</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: SERVIÇOS */}
      {adminTab === 'servicos' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="serif text-2xl text-white">Catálogo de Serviços com Fotos e Cores na Agenda</h3>
            <button
              onClick={() => {
                setEditingService(null);
                setServiceForm({ name: '', categoryId: 'cat1', price: 65, durationMinutes: 45, description: '', photoUrl: '', colorBadge: '#C5A059' });
                setShowServiceModal(true);
              }}
              className="accent-bg text-black px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Serviço</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map((s) => (
              <div key={s.id} className="glass rounded-2xl p-5 flex items-center justify-between border-subtle">
                <div className="flex items-center space-x-4">
                  {s.photoUrl && <img src={s.photoUrl} alt={s.name} className="w-14 h-14 rounded-2xl object-cover" />}
                  <div>
                    <h4 className="text-base font-semibold text-white">{s.name}</h4>
                    <p className="text-xs text-gray-400 mt-1">{s.description}</p>
                    <p className="text-[11px] text-gray-500 mt-1">⏱️ {s.durationMinutes} min</p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="serif text-2xl font-bold text-[#C5A059]">R$ {s.price.toFixed(2)}</p>
                  <button onClick={() => deleteService(s.id)} className="text-[10px] text-red-400 uppercase mt-2">Excluir</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CLIENTES */}
      {adminTab === 'clientes' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#0E0C15] p-6 rounded-3xl border border-white/10">
            <div>
              <span className="accent-text text-[10px] font-bold tracking-[0.25em] uppercase block mb-1">
                Gestão da Base de Clientes
              </span>
              <h3 className="serif text-2xl sm:text-3xl text-white font-bold">Clientes Cadastrados</h3>
              <p className="text-xs text-gray-400 mt-1">
                Edite foto, contatos, observações e controle a remoção de cadastros mantendo auditoria.
              </p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={clientSearchTerm}
                  onChange={(e) => setClientSearchTerm(e.target.value)}
                  placeholder="Buscar cliente ou celular..."
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                />
              </div>
              <span className="bg-[#C5A059]/20 text-[#C5A059] px-3.5 py-2 rounded-xl text-xs font-bold font-mono border border-[#C5A059]/30 shrink-0">
                {clients.length} Total
              </span>
            </div>
          </div>

          {clientToast && (
            <div className="p-4 bg-[#C5A059]/20 border border-[#C5A059] rounded-2xl text-center text-xs font-bold text-[#C5A059] animate-fade-in">
              {clientToast}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {clients
              .filter(c => 
                c.name.toLowerCase().includes(clientSearchTerm.toLowerCase()) || 
                c.phone.includes(clientSearchTerm)
              )
              .map((c) => {
                const clientApps = appointments.filter(a => a.clientId === c.id || a.clientPhone === c.phone);
                const lastApp = [...clientApps].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

                return (
                  <div key={c.id} className="glass rounded-3xl p-6 border-subtle flex flex-col justify-between space-y-4 hover:border-[#C5A059]/40 transition-all bg-gradient-to-b from-[#14121C] to-[#0A090F]">
                    <div className="space-y-4">
                      {/* Top Header with Avatar & Status */}
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center space-x-3">
                          {c.photoUrl ? (
                            <img
                              src={c.photoUrl}
                              alt={c.name}
                              className="w-14 h-14 rounded-full object-cover border-2 border-[#C5A059] shrink-0 shadow-lg"
                              onError={(e) => {
                                (e.target as HTMLElement).style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="w-14 h-14 rounded-full bg-[#C5A059]/20 text-[#C5A059] font-bold text-xl flex items-center justify-center border-2 border-[#C5A059]/40 shrink-0 uppercase shadow-lg font-serif">
                              {c.name ? c.name.trim().charAt(0) : 'C'}
                            </div>
                          )}

                          <div className="space-y-0.5">
                            <h4 className="text-base font-bold text-white line-clamp-1">{c.name}</h4>
                            <p className="text-xs text-gray-400 font-mono flex items-center gap-1">
                              <Phone className="w-3 h-3 text-[#C5A059]" />
                              {c.phone}
                            </p>
                            <p className="text-[10px] text-gray-500">
                              Cadastrado em: {c.createdAt ? new Date(c.createdAt).toLocaleDateString('pt-BR') : 'Data recente'}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1 shrink-0">
                          {c.isVerified && (
                            <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30 font-bold uppercase tracking-wider">
                              Verificado
                            </span>
                          )}
                          {c.status === 'vip' ? (
                            <span className="text-[9px] bg-[#C5A059]/20 text-[#C5A059] px-2 py-0.5 rounded-full border border-[#C5A059]/40 font-bold uppercase tracking-wider">
                              VIP
                            </span>
                          ) : c.status === 'inactive' ? (
                            <span className="text-[9px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/30 font-bold uppercase tracking-wider">
                              Inativo
                            </span>
                          ) : (
                            <span className="text-[9px] bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full border border-blue-500/30 font-bold uppercase tracking-wider">
                              Ativo
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Info & Last Appointment */}
                      <div className="p-3 bg-white/5 rounded-2xl border border-white/5 space-y-1.5 text-xs">
                        <div className="flex justify-between items-center text-gray-400">
                          <span>Último Agendamento:</span>
                          <span className="font-semibold text-white font-mono">
                            {lastApp ? `${lastApp.date} (${lastApp.timeSlot})` : 'Nenhum'}
                          </span>
                        </div>
                        {lastApp && (
                          <p className="text-[11px] text-[#C5A059] font-medium">
                            {lastApp.serviceName} com {lastApp.barberName}
                          </p>
                        )}
                        {c.observations && (
                          <p className="text-[11px] text-gray-400 italic pt-1 border-t border-white/5 line-clamp-2">
                            Obs: "{c.observations}"
                          </p>
                        )}
                      </div>

                      {/* Loyalty & Cashback Stats */}
                      <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
                        <div className="p-2 rounded-xl bg-white/5 border border-white/5">
                          <span className="text-gray-400 block text-[10px]">Agendamentos</span>
                          <span className="font-bold text-white font-mono text-xs">{clientApps.length || c.totalAppointments}</span>
                        </div>
                        <div className="p-2 rounded-xl bg-white/5 border border-white/5">
                          <span className="text-gray-400 block text-[10px]">Cashback</span>
                          <span className="font-bold text-[#C5A059] font-mono text-xs">R$ {(c.cashbackBalance || 0).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons: WhatsApp, Editar e Remover */}
                    <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                      <button
                        onClick={() => sendWhatsAppMessage(c.phone, `Olá ${c.name}! Tudo bem? Falamos da ${shopConfig.tenantName}.`)}
                        className="p-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/20 transition-all"
                        title="Enviar WhatsApp para o cliente"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleOpenEditClient(c)}
                        className="flex-1 glass py-2.5 px-3 rounded-xl text-xs font-bold text-white hover:bg-white/10 border border-white/15 transition-all flex items-center justify-center space-x-1.5"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-[#C5A059]" />
                        <span>Editar Cliente</span>
                      </button>

                      <button
                        onClick={() => {
                          setClientToDelete(c);
                          setShowClientDeleteModal(true);
                        }}
                        className="glass py-2.5 px-3 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-all flex items-center justify-center space-x-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remover</span>
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* TAB 6: ESTOQUE */}
      {adminTab === 'estoque' && (
        <InventoryManagementModule />
      )}

      {/* TAB 7: CAIXA */}
      {adminTab === 'caixa' && (
        <CashierManagementModule />
      )}

      {/* TAB 8: FINANCEIRO */}
      {adminTab === 'financeiro' && (
        <CashierManagementModule />
      )}

      {/* TAB 9: RELATÓRIOS */}
      {adminTab === 'relatorios' && (
        <div className="glass rounded-3xl p-8 border-subtle text-center space-y-4">
          <FileText className="w-12 h-12 text-[#C5A059] mx-auto" />
          <h3 className="serif text-2xl text-white">Relatórios do Sistema</h3>
          <button onClick={handleExportData} className="accent-bg text-black px-6 py-3 rounded-full text-xs font-bold uppercase">
            Baixar Backup em JSON
          </button>
        </div>
      )}

      {/* TAB 10: PERSONALIZAÇÃO DO SISTEMA (CONFIGURAÇÕES SAAS WHITE LABEL) */}
      {adminTab === 'config' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="accent-text text-[10px] font-bold tracking-[0.25em] uppercase block mb-1">
                SaaS White Label Customizer
              </span>
              <h3 className="serif text-2xl sm:text-3xl text-white">Personalização do Sistema</h3>
              <p className="text-xs text-gray-400 mt-1">
                Altere nome, identidade visual, textos, banners e o site integrado em tempo real sem precisar mexer no código.
              </p>
            </div>

            <button
              onClick={handleSaveConfig}
              className="px-6 py-3.5 rounded-full accent-bg text-black font-extrabold text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-[#C5A059]/20 flex items-center justify-center space-x-2 shrink-0"
            >
              <Save className="w-4 h-4" />
              <span>Salvar Alterações</span>
            </button>
          </div>

          {configToast && (
            <div className="p-4 bg-[#C5A059]/20 border border-[#C5A059] rounded-2xl text-center text-xs font-bold text-[#C5A059] animate-fade-in">
              {configToast}
            </div>
          )}

          {/* Sub-Tabs Switcher */}
          <div className="flex bg-[#12101A] p-1.5 rounded-2xl border border-white/10 overflow-x-auto gap-2">
            {[
              { id: 'identity', label: '1. Barbearia & Horários' },
              { id: 'visual', label: '2. Identidade Visual' },
              { id: 'booking', label: '3. Regras de Agendamento' },
              { id: 'client', label: '4. Cadastro de Clientes' },
              { id: 'messages', label: '5. Mensagens Automáticas' },
              { id: 'permissions', label: '6. Permissões de Acesso' },
              { id: 'financial', label: '7. Financeiro & Pagamentos' },
              { id: 'website', label: '8. Conteúdo & Redes' },
              { id: 'banners', label: '9. Banners & Galeria' },
              { id: 'security', label: '10. Credenciais & Senha Admin' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setConfigSubTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap flex items-center space-x-2 ${
                  configSubTab === tab.id
                    ? 'accent-bg text-black shadow-lg'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* SUB-TAB 1: BARBEARIA & HORÁRIOS */}
          {configSubTab === 'identity' && (
            <div className="glass rounded-3xl p-6 sm:p-8 border-subtle space-y-8">
              <div>
                <h4 className="serif text-xl text-white font-bold">Informações Básicas da Barbearia</h4>
                <p className="text-xs text-gray-400 mt-1">
                  Defina nome, endereço, telefone, mapa e dias/horários de atendimento do estabelecimento.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Nome Oficial da Barbearia *</label>
                  <input
                    type="text"
                    value={configForm.tenantName}
                    onChange={(e) => setConfigForm({ ...configForm, tenantName: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Nome do Aplicativo (App Title) *</label>
                  <input
                    type="text"
                    value={configForm.appName}
                    onChange={(e) => setConfigForm({ ...configForm, appName: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Nome Exibido para o Cliente *</label>
                  <input
                    type="text"
                    value={configForm.clientDisplayName || configForm.appName}
                    onChange={(e) => setConfigForm({ ...configForm, clientDisplayName: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Nome na Tela de Login *</label>
                  <input
                    type="text"
                    value={configForm.loginScreenTitle || configForm.appName}
                    onChange={(e) => setConfigForm({ ...configForm, loginScreenTitle: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Telefone Principal</label>
                  <input
                    type="text"
                    value={configForm.phone}
                    onChange={(e) => setConfigForm({ ...configForm, phone: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">WhatsApp de Atendimento (com DDD)</label>
                  <input
                    type="text"
                    value={configForm.whatsappNumber}
                    onChange={(e) => setConfigForm({ ...configForm, whatsappNumber: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059] font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Cidade</label>
                  <input
                    type="text"
                    value={configForm.tenantCity || 'Maceió'}
                    onChange={(e) => setConfigForm({ ...configForm, tenantCity: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Estado (UF)</label>
                  <input
                    type="text"
                    value={configForm.tenantState || 'AL'}
                    onChange={(e) => setConfigForm({ ...configForm, tenantState: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Endereço Completo com Número e Bairro</label>
                  <input
                    type="text"
                    value={configForm.address}
                    onChange={(e) => setConfigForm({ ...configForm, address: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Link do Google Maps / Localização</label>
                  <input
                    type="text"
                    value={configForm.googleMapsUrl || ''}
                    onChange={(e) => setConfigForm({ ...configForm, googleMapsUrl: e.target.value })}
                    placeholder="https://maps.google.com/?q=..."
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Slogan / Frase de Impacto</label>
                  <input
                    type="text"
                    value={configForm.slogan}
                    onChange={(e) => setConfigForm({ ...configForm, slogan: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Descrição Curta sobre a Barbearia</label>
                  <textarea
                    rows={3}
                    value={configForm.description}
                    onChange={(e) => setConfigForm({ ...configForm, description: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>
              </div>

              {/* Seção Horários e Dias de Funcionamento */}
              <div className="pt-6 border-t border-white/10 space-y-6">
                <div>
                  <h5 className="text-base font-bold text-white flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#C5A059]" />
                    Horário de Funcionamento & Dias de Atendimento
                  </h5>
                  <p className="text-xs text-gray-400">Configure os horários em que os agendamentos ficam liberados.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Horário de Abertura (Início)</label>
                    <input
                      type="time"
                      value={configForm.workingHours?.start || '09:00'}
                      onChange={(e) => setConfigForm({
                        ...configForm,
                        workingHours: { ...configForm.workingHours, start: e.target.value }
                      })}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                    />
                  </div>

                  <div>
                    <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Horário de Fechamento (Fim)</label>
                    <input
                      type="time"
                      value={configForm.workingHours?.end || '20:00'}
                      onChange={(e) => setConfigForm({
                        ...configForm,
                        workingHours: { ...configForm.workingHours, end: e.target.value }
                      })}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-2">Dias de Atendimento na Semana</label>
                  <div className="flex flex-wrap gap-2">
                    {['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'].map(day => {
                      const isSelected = (configForm.openingDays || []).includes(day);
                      return (
                        <button
                          key={day}
                          type="button"
                          onClick={() => {
                            const current = configForm.openingDays || [];
                            const updated = current.includes(day)
                              ? current.filter(d => d !== day)
                              : [...current, day];
                            setConfigForm({ ...configForm, openingDays: updated });
                          }}
                          className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                            isSelected
                              ? 'bg-[#C5A059] text-black border-[#C5A059]'
                              : 'bg-white/5 text-gray-400 border-white/10 hover:border-white/20'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Feriados e Datas Bloqueadas */}
                <div className="pt-4 border-t border-white/10 space-y-3">
                  <label className="text-xs uppercase font-bold text-gray-400 block">Feriados e Datas Bloqueadas Gerais</label>
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={newBlockedDate}
                      onChange={(e) => setNewBlockedDate(e.target.value)}
                      className="bg-[#1A1A1A] border border-white/10 rounded-xl p-2.5 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newBlockedDate) return;
                        const current = configForm.blockedDates || [];
                        if (!current.includes(newBlockedDate)) {
                          setConfigForm({ ...configForm, blockedDates: [...current, newBlockedDate] });
                        }
                        setNewBlockedDate('');
                      }}
                      className="accent-bg text-black px-4 rounded-xl text-xs font-bold uppercase shrink-0"
                    >
                      Bloquear Data
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    {(configForm.blockedDates || []).length === 0 ? (
                      <span className="text-xs text-gray-500 italic">Nenhuma data específica bloqueada.</span>
                    ) : (
                      (configForm.blockedDates || []).map(dateStr => (
                        <span key={dateStr} className="bg-red-500/20 text-red-400 px-3 py-1 rounded-xl border border-red-500/30 text-xs font-mono flex items-center gap-2">
                          <span>{dateStr}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const current = configForm.blockedDates || [];
                              setConfigForm({ ...configForm, blockedDates: current.filter(d => d !== dateStr) });
                            }}
                            className="hover:text-white"
                          >
                            ×
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 2: IDENTIDADE VISUAL & MÍDIA */}
          {configSubTab === 'visual' && (
            <div className="glass rounded-3xl p-6 sm:p-8 border-subtle space-y-6">
              <h4 className="serif text-xl text-white font-bold">Logotipos, Imagens da Marca & Cores</h4>
              <p className="text-xs text-gray-400">
                Faça upload do seu dispositivo ou insira o link direto da imagem com pré-visualização instantânea em tempo real.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <ImageUploadInput
                  label="1. Logo Principal da Barbearia"
                  value={configForm.logoUrl}
                  onChange={(url) => setConfigForm({ ...configForm, logoUrl: url })}
                  placeholder="Upload da logo oficial..."
                />

                <ImageUploadInput
                  label="2. Logo Exclusivo da Tela de Login"
                  value={configForm.loginLogoUrl || configForm.logoUrl}
                  onChange={(url) => setConfigForm({ ...configForm, loginLogoUrl: url })}
                  placeholder="Upload da logo da tela de login..."
                />

                <ImageUploadInput
                  label="3. Ícone do Aplicativo (App Icon / Mobile)"
                  value={configForm.appIconUrl}
                  onChange={(url) => setConfigForm({ ...configForm, appIconUrl: url })}
                  placeholder="Upload do ícone do aplicativo..."
                />

                <ImageUploadInput
                  label="4. Imagem de Capa (Banner Hero)"
                  value={configForm.mainBannerUrl}
                  onChange={(url) => setConfigForm({ ...configForm, mainBannerUrl: url, coverImageUrl: url })}
                  placeholder="Upload da imagem de capa..."
                />

                <ImageUploadInput
                  label="5. Favicon do Navegador"
                  value={configForm.faviconUrl || configForm.appIconUrl}
                  onChange={(url) => setConfigForm({ ...configForm, faviconUrl: url })}
                  placeholder="Upload do favicon..."
                />

                <ImageUploadInput
                  label="6. Tela Inicial (Splash Screen / Abertura Mobile)"
                  value={configForm.splashScreenUrl}
                  onChange={(url) => setConfigForm({ ...configForm, splashScreenUrl: url })}
                  placeholder="Upload da tela de abertura..."
                />

                <div className="pt-4 border-t border-white/10 sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div>
                    <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Cor Primária do Sistema (Hex Code)</label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="color"
                        value={configForm.primaryColor}
                        onChange={(e) => setConfigForm({ ...configForm, primaryColor: e.target.value })}
                        className="w-12 h-10 rounded-lg cursor-pointer border-0 bg-transparent"
                      />
                      <input
                        type="text"
                        value={configForm.primaryColor}
                        onChange={(e) => setConfigForm({ ...configForm, primaryColor: e.target.value })}
                        className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Tema Padrão do Sistema</label>
                    <select
                      value={configForm.themeMode}
                      onChange={(e) => setConfigForm({ ...configForm, themeMode: e.target.value as any })}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white"
                    >
                      <option value="dark">Escuro (Dark Luxury / Vintage)</option>
                      <option value="light">Claro (Clean Barber)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Estilo Tipográfico (Fonte)</label>
                    <select
                      value={configForm.fontStyle}
                      onChange={(e) => setConfigForm({ ...configForm, fontStyle: e.target.value as any })}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white"
                    >
                      <option value="serif">Playfair / Serif Clássica</option>
                      <option value="sans">Plus Jakarta / Sans Moderna</option>
                      <option value="mono">Fira Code / Mono Industrial</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 3: REGRAS DE AGENDAMENTO */}
          {configSubTab === 'booking' && (
            <div className="glass rounded-3xl p-6 sm:p-8 border-subtle space-y-6">
              <div>
                <h4 className="serif text-xl text-white font-bold">Regras e Políticas de Agendamento</h4>
                <p className="text-xs text-gray-400 mt-1">
                  Configure tempos, tolerância, limites, cancelamentos e reagendamentos dos clientes.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Intervalo Padrão entre Horários</label>
                  <select
                    value={configForm.defaultServiceIntervalMinutes || 30}
                    onChange={(e) => setConfigForm({ ...configForm, defaultServiceIntervalMinutes: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white"
                  >
                    <option value={15}>15 minutos</option>
                    <option value={30}>30 minutos (Recomendado)</option>
                    <option value={45}>45 minutos</option>
                    <option value={60}>60 minutos (1 hora)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Qtd Máxima de Clientes por Horário</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={configForm.maxClientsPerSlot || 1}
                    onChange={(e) => setConfigForm({ ...configForm, maxClientsPerSlot: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Antecedência Mínima para Agendamento</label>
                  <select
                    value={configForm.minAdvanceBookingHours || 1}
                    onChange={(e) => setConfigForm({ ...configForm, minAdvanceBookingHours: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white"
                  >
                    <option value={0}>Sem antecedência (Imediato)</option>
                    <option value={0.5}>30 minutos antes</option>
                    <option value={1}>1 hora antes</option>
                    <option value={2}>2 horas antes</option>
                    <option value={24}>24 horas antes</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Limite de Agendamentos Ativos por Cliente</label>
                  <select
                    value={configForm.maxOpenBookingsPerClient || 3}
                    onChange={(e) => setConfigForm({ ...configForm, maxOpenBookingsPerClient: Number(e.target.value) })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white"
                  >
                    <option value={1}>Máximo 1 agendamento aberto</option>
                    <option value={2}>Máximo 2 agendamentos abertos</option>
                    <option value={3}>Máximo 3 agendamentos abertos</option>
                    <option value={5}>Máximo 5 agendamentos abertos</option>
                    <option value={99}>Ilimitado</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-4">
                <h5 className="text-sm font-bold text-[#C5A059] uppercase tracking-wider">Permissões de Ação do Cliente</h5>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div>
                      <span className="text-xs font-bold text-white block">Permitir Cancelamento pelo Cliente</span>
                      <span className="text-[10px] text-gray-400">Cliente pode cancelar agendamentos via app</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={configForm.allowClientCancellation ?? true}
                      onChange={(e) => setConfigForm({ ...configForm, allowClientCancellation: e.target.checked })}
                      className="w-5 h-5 accent-[#C5A059] rounded cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div>
                      <span className="text-xs font-bold text-white block">Permitir Reagendamento pelo Cliente</span>
                      <span className="text-[10px] text-gray-400">Cliente pode alterar data e hora da reserva</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={configForm.allowClientReschedule ?? true}
                      onChange={(e) => setConfigForm({ ...configForm, allowClientReschedule: e.target.checked })}
                      className="w-5 h-5 accent-[#C5A059] rounded cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div>
                      <span className="text-xs font-bold text-white block">Ativar Fila de Espera Digital</span>
                      <span className="text-[10px] text-gray-400">Notificar se surgir desistência em horários cheios</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={configForm.enableWaitlist ?? true}
                      onChange={(e) => setConfigForm({ ...configForm, enableWaitlist: e.target.checked })}
                      className="w-5 h-5 accent-[#C5A059] rounded cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                    <div>
                      <span className="text-xs font-bold text-white block">Agendamento Sem Login (Modo Convidado)</span>
                      <span className="text-[10px] text-gray-400">Permite agendar informando apenas nome e celular</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={configForm.allowGuestBooking ?? false}
                      onChange={(e) => setConfigForm({ ...configForm, allowGuestBooking: e.target.checked })}
                      className="w-5 h-5 accent-[#C5A059] rounded cursor-pointer"
                    />
                  </div>
                </div>

                <div className="p-5 bg-gradient-to-r from-[#191522] to-[#110E18] rounded-2xl border border-[#C5A059]/40 flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059]">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className="text-sm font-bold text-white">Fluxo de Aprovação de Agendamentos (Aguardando Confirmação)</h5>
                      <p className="text-xs text-gray-400">Exigir confirmação manual pelo proprietário/barbeiro, prazos, permissões e mensagens por status.</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowBookingConfirmationModal(true)}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-[#C5A059] hover:bg-[#D4AF37] shadow-lg flex items-center space-x-2 shrink-0"
                  >
                    <Settings className="w-4 h-4" />
                    <span>Configurar Aprovação de Horários</span>
                  </button>
                </div>

                <div className="p-5 bg-gradient-to-r from-[#191522] to-[#110E18] rounded-2xl border border-[#C5A059]/40 flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059]">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className="text-sm font-bold text-white">Campos e Segurança do Cadastro do Cliente</h5>
                      <p className="text-xs text-gray-400">Personalize quais campos são solicitados, validação SMS/WhatsApp e fotos.</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowRegistrationConfigModal(true)}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-[#C5A059] hover:bg-[#D4AF37] shadow-lg flex items-center space-x-2 shrink-0"
                  >
                    <Settings className="w-4 h-4" />
                    <span>Configurar Form de Cadastro</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 4: CADASTRO DE CLIENTES */}
          {configSubTab === 'client' && (
            <div className="glass rounded-3xl p-6 sm:p-8 border-subtle space-y-6">
              <div>
                <h4 className="serif text-xl text-white font-bold">Regras e Campos Obrigatórios do Cadastro</h4>
                <p className="text-xs text-gray-400 mt-1">
                  Defina quais campos são necessários e habilite métodos de autenticação rápida.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                  <div>
                    <span className="text-xs font-bold text-white block">Exigir Celular com DDD</span>
                    <span className="text-[10px] text-gray-400">Mandar confirmações e avisos via WhatsApp</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={configForm.requirePhoneInRegistration ?? true}
                    onChange={(e) => setConfigForm({ ...configForm, requirePhoneInRegistration: e.target.checked })}
                    className="w-5 h-5 accent-[#C5A059] rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10">
                  <div>
                    <span className="text-xs font-bold text-white block">Exigir Endereço do Cliente</span>
                    <span className="text-[10px] text-gray-400">Pedir endereço completo no cadastro</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={configForm.requireAddressInRegistration ?? false}
                    onChange={(e) => setConfigForm({ ...configForm, requireAddressInRegistration: e.target.checked })}
                    className="w-5 h-5 accent-[#C5A059] rounded cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/10 sm:col-span-2">
                  <div>
                    <span className="text-xs font-bold text-white block">Autenticação Rápida por Código SMS OTP</span>
                    <span className="text-[10px] text-gray-400">Enviar código de verificação para o celular sem senha</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={configForm.enableSmsRegistration ?? true}
                    onChange={(e) => setConfigForm({ ...configForm, enableSmsRegistration: e.target.checked })}
                    className="w-5 h-5 accent-[#C5A059] rounded cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Mensagem Inicial do Aplicativo (Boas-Vindas)</label>
                <textarea
                  rows={3}
                  value={configForm.welcomeMessage}
                  onChange={(e) => setConfigForm({ ...configForm, welcomeMessage: e.target.value })}
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                />
              </div>
            </div>
          )}

          {/* SUB-TAB 5: MENSAGENS AUTOMÁTICAS DE WHATSAPP */}
          {configSubTab === 'messages' && (
            <div className="glass rounded-3xl p-6 sm:p-8 border-subtle space-y-6">
              <div>
                <h4 className="serif text-xl text-white font-bold">Mensagens Automáticas e Templates de WhatsApp</h4>
                <p className="text-xs text-gray-400 mt-1">
                  Personalize os textos enviados automaticamente para os clientes com suporte a variáveis dinâmicas.
                </p>
              </div>

              {/* Botões de inserção de variáveis */}
              <div className="p-4 bg-[#12101A] rounded-2xl border border-white/10 space-y-2">
                <span className="text-[11px] font-bold uppercase text-[#C5A059] block">Variáveis Automáticas Disponíveis (Clique para Copiar / Inserir):</span>
                <div className="flex flex-wrap gap-2 text-xs font-mono">
                  {['{CLIENTE}', '{SERVICO}', '{DATA}', '{HORARIO}', '{BARBEIRO}', '{BARBEARIA}'].map(tag => (
                    <span key={tag} className="px-2.5 py-1 bg-white/10 text-white rounded-lg border border-white/15">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">1. Confirmação de Agendamento</label>
                  <textarea
                    rows={3}
                    value={configForm.whatsappTemplateConfirmation || configForm.customWhatsappTemplate || ''}
                    onChange={(e) => setConfigForm({ ...configForm, whatsappTemplateConfirmation: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs font-mono text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">2. Lembrete de Horário Próximo</label>
                  <textarea
                    rows={3}
                    value={configForm.whatsappTemplateReminder || ''}
                    onChange={(e) => setConfigForm({ ...configForm, whatsappTemplateReminder: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs font-mono text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">3. Notificação de Cancelamento</label>
                  <textarea
                    rows={3}
                    value={configForm.whatsappTemplateCancellation || ''}
                    onChange={(e) => setConfigForm({ ...configForm, whatsappTemplateCancellation: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs font-mono text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">4. Confirmar Reagendamento</label>
                  <textarea
                    rows={3}
                    value={configForm.whatsappTemplateReschedule || ''}
                    onChange={(e) => setConfigForm({ ...configForm, whatsappTemplateReschedule: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs font-mono text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">5. Alerta de Vaga na Fila de Espera</label>
                  <textarea
                    rows={3}
                    value={configForm.whatsappTemplateWaitlist || ''}
                    onChange={(e) => setConfigForm({ ...configForm, whatsappTemplateWaitlist: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs font-mono text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">6. Agradecimento Pós-Atendimento & Avaliação</label>
                  <textarea
                    rows={3}
                    value={configForm.whatsappTemplateThankYou || ''}
                    onChange={(e) => setConfigForm({ ...configForm, whatsappTemplateThankYou: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs font-mono text-white focus:border-[#C5A059]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 6: PERMISSÕES DE ACESSO POR PERFIL */}
          {configSubTab === 'permissions' && (
            <div className="glass rounded-3xl p-6 sm:p-8 border-subtle space-y-6">
              <div className="p-5 bg-gradient-to-r from-[#191522] to-[#110E18] rounded-2xl border border-[#C5A059]/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059]">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-white">E-mail e Senha de Acesso do Administrador</h5>
                    <p className="text-xs text-gray-400">E-mail atual do admin: <span className="font-mono text-[#C5A059] font-bold">{configForm.adminEmail}</span></p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfigSubTab('security')}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-[#C5A059] hover:bg-[#D4AF37] shadow-lg flex items-center space-x-2 shrink-0"
                >
                  <Lock className="w-4 h-4" />
                  <span>Editar Senha e E-mail Admin</span>
                </button>
              </div>

              <div>
                <h4 className="serif text-xl text-white font-bold">Controle de Permissões por Perfil de Acesso</h4>
                <p className="text-xs text-gray-400 mt-1">
                  Defina o que cada função de usuário pode visualizar e manipular no sistema.
                </p>
              </div>

              <div className="space-y-6">
                {[
                  { role: 'owner', name: 'Proprietário / Dono', desc: 'Acesso irrestrito a todas as funções, relatórios e configurações' },
                  { role: 'admin', name: 'Administrador Gerente', desc: 'Acesso amplo com gestão operacional e financeira' },
                  { role: 'barber', name: 'Barbeiro / Profissional', desc: 'Acesso à própria agenda de atendimentos e clientes' },
                  { role: 'receptionist', name: 'Recepcionista', desc: 'Agendamentos, caixa diário e recepção de clientes' },
                  { role: 'client', name: 'Cliente do App', desc: 'Realizar e acompanhar agendamentos e pontos de fidelidade' }
                ].map(({ role, name, desc }) => {
                  const rolePerms = configForm.rolePermissions?.[role as keyof typeof configForm.rolePermissions] || [];

                  return (
                    <div key={role} className="p-5 bg-[#12101A] rounded-2xl border border-white/10 space-y-3">
                      <div>
                        <span className="font-bold text-white text-sm block">{name}</span>
                        <span className="text-xs text-gray-400">{desc}</span>
                      </div>

                      <div className="flex flex-wrap gap-3 pt-2">
                        {[
                          { id: 'agenda', label: 'Agenda & Atendimentos' },
                          { id: 'clientes', label: 'Gestão de Clientes' },
                          { id: 'servicos', label: 'Cadastro de Serviços' },
                          { id: 'barbeiros', label: 'Gestão de Barbeiros' },
                          { id: 'financeiro', label: 'Módulo Financeiro' },
                          { id: 'relatorios', label: 'Relatórios & Desempenho' },
                          { id: 'configuracoes', label: 'Configurações Globais' }
                        ].map(p => {
                          const hasPerm = rolePerms.includes(p.id);
                          return (
                            <label
                              key={p.id}
                              className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl border text-xs cursor-pointer transition-all ${
                                hasPerm
                                  ? 'bg-[#C5A059]/20 border-[#C5A059] text-white font-bold'
                                  : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={hasPerm}
                                onChange={() => {
                                  const currentObj = configForm.rolePermissions || {
                                    owner: ['agenda', 'clientes', 'servicos', 'barbeiros', 'financeiro', 'relatorios', 'configuracoes'],
                                    admin: ['agenda', 'clientes', 'servicos', 'barbeiros', 'financeiro', 'relatorios', 'configuracoes'],
                                    barber: ['agenda', 'clientes'],
                                    receptionist: ['agenda', 'clientes', 'servicos', 'financeiro'],
                                    client: ['agendar', 'meus_agendamentos', 'perfil']
                                  };
                                  const list = currentObj[role as keyof typeof currentObj] || [];
                                  const updatedList = list.includes(p.id)
                                    ? list.filter((item: string) => item !== p.id)
                                    : [...list, p.id];

                                  setConfigForm({
                                    ...configForm,
                                    rolePermissions: {
                                      ...currentObj,
                                      [role]: updatedList
                                    }
                                  });
                                }}
                                className="w-3.5 h-3.5 accent-[#C5A059] rounded"
                              />
                              <span>{p.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SUB-TAB 7: FINANCEIRO & PAGAMENTOS */}
          {configSubTab === 'financial' && (
            <div className="glass rounded-3xl p-6 sm:p-8 border-subtle space-y-6">
              <div>
                <h4 className="serif text-xl text-white font-bold">Configurações Financeiras & Formas de Pagamento</h4>
                <p className="text-xs text-gray-400 mt-1">
                  Configure Chave PIX, formas de pagamento aceitas, regras de cashback e fidelidade.
                </p>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-2">Formas de Pagamento Aceitas no Estabelecimento</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { key: 'pix', label: 'PIX Instantâneo' },
                      { key: 'cash', label: 'Dinheiro' },
                      { key: 'creditCard', label: 'Cartão de Crédito' },
                      { key: 'debitCard', label: 'Cartão de Débito' }
                    ].map(method => {
                      const isChecked = configForm.paymentMethods?.[method.key as keyof typeof configForm.paymentMethods] ?? true;
                      return (
                        <label
                          key={method.key}
                          className={`flex items-center space-x-2.5 p-3.5 rounded-2xl border text-xs font-bold cursor-pointer transition-all ${
                            isChecked
                              ? 'bg-[#C5A059]/20 border-[#C5A059] text-white'
                              : 'bg-white/5 border-white/10 text-gray-400'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              const current = configForm.paymentMethods || { pix: true, cash: true, creditCard: true, debitCard: true };
                              setConfigForm({
                                ...configForm,
                                paymentMethods: {
                                  ...current,
                                  [method.key]: e.target.checked
                                }
                              });
                            }}
                            className="w-4 h-4 accent-[#C5A059] rounded"
                          />
                          <span>{method.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-white/10">
                  <div>
                    <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Tipo de Chave PIX</label>
                    <select
                      value={configForm.pixKeyType || 'phone'}
                      onChange={(e) => setConfigForm({ ...configForm, pixKeyType: e.target.value as any })}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white"
                    >
                      <option value="phone">Telefone Celular</option>
                      <option value="cpf">CPF</option>
                      <option value="cnpj">CNPJ</option>
                      <option value="email">E-mail</option>
                      <option value="random">Chave Aleatória (EVP)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Chave PIX Oficial</label>
                    <input
                      type="text"
                      value={configForm.pixKey}
                      onChange={(e) => setConfigForm({ ...configForm, pixKey: e.target.value })}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:border-[#C5A059]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Instruções de Pagamento PIX</label>
                    <input
                      type="text"
                      value={configForm.pixInstructions || 'Chave PIX oficial da barbearia. Por favor envie o comprovante no WhatsApp.'}
                      onChange={(e) => setConfigForm({ ...configForm, pixInstructions: e.target.value })}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                    />
                  </div>

                  <div>
                    <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Percentual de Cashback (% por Atendimento)</label>
                    <input
                      type="number"
                      min={0}
                      max={50}
                      value={configForm.cashbackRate || 5}
                      onChange={(e) => setConfigForm({ ...configForm, cashbackRate: Number(e.target.value) })}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Meta do Cartão Fidelidade (Cortes p/ 1 Grátis)</label>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={configForm.loyaltyThreshold || 10}
                      onChange={(e) => setConfigForm({ ...configForm, loyaltyThreshold: Number(e.target.value) })}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 8: CONTEÚDO & REDES */}
          {configSubTab === 'website' && (
            <div className="glass rounded-3xl p-6 sm:p-8 border-subtle space-y-6">
              <h4 className="serif text-xl text-white font-bold">Conteúdo do Site & Redes Sociais</h4>

              <div className="space-y-4">
                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Quem Somos / História da Barbearia</label>
                  <textarea
                    rows={4}
                    value={configForm.aboutUsText}
                    onChange={(e) => setConfigForm({ ...configForm, aboutUsText: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs uppercase font-bold text-gray-400 block mb-1">URL do Instagram</label>
                    <input
                      type="text"
                      value={configForm.instagramUrl}
                      onChange={(e) => setConfigForm({ ...configForm, instagramUrl: e.target.value })}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                    />
                  </div>

                  <div>
                    <label className="text-xs uppercase font-bold text-gray-400 block mb-1">URL do Facebook</label>
                    <input
                      type="text"
                      value={configForm.facebookUrl}
                      onChange={(e) => setConfigForm({ ...configForm, facebookUrl: e.target.value })}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                    />
                  </div>

                  <div>
                    <label className="text-xs uppercase font-bold text-gray-400 block mb-1">URL do TikTok</label>
                    <input
                      type="text"
                      value={configForm.tiktokUrl || ''}
                      onChange={(e) => setConfigForm({ ...configForm, tiktokUrl: e.target.value })}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Texto do Rodapé (Footer)</label>
                  <input
                    type="text"
                    value={configForm.footerText}
                    onChange={(e) => setConfigForm({ ...configForm, footerText: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Política de Privacidade</label>
                    <textarea
                      rows={3}
                      value={configForm.privacyPolicy}
                      onChange={(e) => setConfigForm({ ...configForm, privacyPolicy: e.target.value })}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                    />
                  </div>

                  <div>
                    <label className="text-xs uppercase font-bold text-gray-400 block mb-1">Termos de Uso</label>
                    <textarea
                      rows={3}
                      value={configForm.termsOfUse}
                      onChange={(e) => setConfigForm({ ...configForm, termsOfUse: e.target.value })}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                    />
                  </div>
                </div>

                {/* Editor de Diferenciais / Destaques da Tela de Entrada */}
                <div className="bg-[#12101A] p-5 rounded-2xl border border-white/10 space-y-4 mt-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h5 className="text-sm font-bold text-white flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[#C5A059]" />
                        <span>Diferenciais & Destaques da Tela de Entrada</span>
                      </h5>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        Edite os títulos e descrições dos cartões de destaque exibidos na apresentação (Visagismo, Barboterapia, Exclusividade).
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {((configForm.featureHighlights && configForm.featureHighlights.length > 0)
                      ? configForm.featureHighlights
                      : [
                          { title: 'Visagismo', description: 'Cortes personalizados para o formato do seu rosto.' },
                          { title: 'Barboterapia', description: 'Toalha quente, óleos essenciais e barbear tradicional.' },
                          { title: 'Exclusividade', description: 'Ambiente exclusivo climatizado e atendimento com hora marcada.' }
                        ]
                    ).map((fh, idx) => (
                      <div key={idx} className="bg-[#1A1A1A] p-4 rounded-xl border border-white/10 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-[#C5A059] uppercase tracking-wider bg-[#C5A059]/10 px-2 py-0.5 rounded border border-[#C5A059]/30">
                            Destaque #{idx + 1}
                          </span>
                        </div>
                        <div>
                          <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Título do Destaque</label>
                          <input
                            type="text"
                            value={fh.title}
                            onChange={(e) => {
                              const list = [...(configForm.featureHighlights || [
                                { title: 'Visagismo', description: 'Cortes personalizados para o formato do seu rosto.' },
                                { title: 'Barboterapia', description: 'Toalha quente, óleos essenciais e barbear tradicional.' },
                                { title: 'Exclusividade', description: 'Ambiente exclusivo climatizado e atendimento com hora marcada.' }
                              ])];
                              list[idx] = { ...list[idx], title: e.target.value };
                              setConfigForm({ ...configForm, featureHighlights: list });
                            }}
                            className="w-full bg-[#12101A] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-[#C5A059]"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Descrição Curta</label>
                          <textarea
                            rows={2}
                            value={fh.description}
                            onChange={(e) => {
                              const list = [...(configForm.featureHighlights || [
                                { title: 'Visagismo', description: 'Cortes personalizados para o formato do seu rosto.' },
                                { title: 'Barboterapia', description: 'Toalha quente, óleos essenciais e barbear tradicional.' },
                                { title: 'Exclusividade', description: 'Ambiente exclusivo climatizado e atendimento com hora marcada.' }
                              ])];
                              list[idx] = { ...list[idx], description: e.target.value };
                              setConfigForm({ ...configForm, featureHighlights: list });
                            }}
                            className="w-full bg-[#12101A] border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-[#C5A059]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 9: BANNERS & GALERIA */}
          {configSubTab === 'banners' && (
            <div className="space-y-6">
              {/* Banners Promocionais */}
              <div className="glass rounded-3xl p-6 border-subtle space-y-4">
                <h4 className="serif text-xl text-white font-bold">Banners Promocionais no Site</h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-[#12101A] rounded-2xl border border-white/10">
                  <input
                    type="text"
                    placeholder="Título da Oferta (Ex: Combo Terça Amigo)"
                    value={newBanner.title}
                    onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
                    className="bg-[#1A1A1A] border border-white/10 rounded-xl p-2.5 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Subtítulo (Ex: Traga 1 amigo e ganhe 20% off)"
                    value={newBanner.subtitle}
                    onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })}
                    className="bg-[#1A1A1A] border border-white/10 rounded-xl p-2.5 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="URL da Imagem Ilustrativa"
                    value={newBanner.imageUrl}
                    onChange={(e) => setNewBanner({ ...newBanner, imageUrl: e.target.value })}
                    className="bg-[#1A1A1A] border border-white/10 rounded-xl p-2.5 text-xs text-white"
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Texto do Botão (Ex: Quero Desconto)"
                      value={newBanner.buttonText}
                      onChange={(e) => setNewBanner({ ...newBanner, buttonText: e.target.value })}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-2.5 text-xs text-white"
                    />
                    <button
                      onClick={handleAddBanner}
                      className="accent-bg text-black px-4 rounded-xl text-xs font-bold uppercase shrink-0"
                    >
                      Adicionar
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(configForm.promotionalBanners || []).map((b) => (
                    <div key={b.id} className="p-4 bg-[#14121C] rounded-2xl border border-white/10 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-white text-xs">{b.title}</p>
                        <p className="text-[11px] text-gray-400">{b.subtitle}</p>
                      </div>
                      <button onClick={() => handleRemoveBanner(b.id)} className="text-red-400 hover:text-red-300 p-2">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Galeria de Fotos */}
              <div className="glass rounded-3xl p-6 border-subtle space-y-4">
                <h4 className="serif text-xl text-white font-bold">Galeria de Fotos do Estabelecimento</h4>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Cole a URL de uma foto..."
                    value={newPhotoUrl}
                    onChange={(e) => setNewPhotoUrl(e.target.value)}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white"
                  />
                  <button onClick={handleAddPhoto} className="accent-bg text-black px-6 rounded-xl text-xs font-bold uppercase shrink-0">
                    Adicionar Foto
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {(configForm.galleryPhotos || []).map((url, idx) => (
                    <div key={idx} className="relative h-28 rounded-2xl overflow-hidden group border border-white/10">
                      <img src={url} alt={`Galeria ${idx}`} className="w-full h-full object-cover" />
                      <button
                        onClick={() => handleRemovePhoto(idx)}
                        className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full opacity-80 hover:opacity-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 10: CREDENCIAIS & SENHA ADMIN */}
          {configSubTab === 'security' && (
            <div className="glass rounded-3xl p-6 sm:p-8 border-subtle space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059]">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="serif text-xl text-white font-bold">Credenciais do Administrador (E-mail e Senha)</h4>
                    <p className="text-xs text-gray-400 mt-1">
                      Altere o e-mail de login, a senha do administrador e o PIN de segurança para acesso ao painel.
                    </p>
                  </div>
                </div>
                <div className="bg-[#C5A059]/10 border border-[#C5A059]/30 rounded-2xl px-4 py-2 text-[11px] text-[#C5A059] flex items-center space-x-2 shrink-0">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Proteção de Acesso Administrativo</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* E-mail do Admin */}
                <div className="sm:col-span-2 bg-[#12101A] p-5 rounded-2xl border border-white/10 space-y-2">
                  <label className="text-xs uppercase font-bold text-gray-300 block">
                    E-mail de Login do Administrador *
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={configForm.adminEmail || ''}
                      onChange={(e) => setConfigForm({ ...configForm, adminEmail: e.target.value })}
                      placeholder="admin@barbeariadoviny.com"
                      required
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3.5 pl-10 text-xs text-white focus:border-[#C5A059] font-mono"
                    />
                    <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                  </div>
                  <p className="text-[11px] text-gray-400">
                    Este e-mail é utilizado no campo "Usuário ou E-mail" na tela de login administrativo do sistema.
                  </p>
                </div>

                {/* Senha do Admin */}
                <div className="bg-[#12101A] p-5 rounded-2xl border border-white/10 space-y-2">
                  <label className="text-xs uppercase font-bold text-gray-300 block">
                    Nova Senha do Administrador *
                  </label>
                  <div className="relative">
                    <input
                      type={showAdminPassword ? 'text' : 'password'}
                      value={configForm.adminPassword || ''}
                      onChange={(e) => setConfigForm({ ...configForm, adminPassword: e.target.value })}
                      placeholder="Digite a nova senha..."
                      required
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3.5 pl-10 pr-10 text-xs text-white focus:border-[#C5A059] font-mono"
                    />
                    <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                    <button
                      type="button"
                      onClick={() => setShowAdminPassword(!showAdminPassword)}
                      className="absolute right-3.5 top-3.5 text-gray-400 hover:text-white"
                      title={showAdminPassword ? 'Ocultar senha' : 'Exibir senha'}
                    >
                      {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[11px] text-gray-400">
                    Senha exigida na etapa 1 de login do painel de administração.
                  </p>
                </div>

                {/* PIN de Segurança */}
                <div className="bg-[#12101A] p-5 rounded-2xl border border-white/10 space-y-2">
                  <label className="text-xs uppercase font-bold text-gray-300 block">
                    PIN de Segurança (4 a 8 Dígitos) *
                  </label>
                  <div className="relative">
                    <input
                      type={showAdminPin ? 'text' : 'password'}
                      maxLength={8}
                      value={configForm.adminPin || ''}
                      onChange={(e) => setConfigForm({ ...configForm, adminPin: e.target.value.replace(/\D/g, '') })}
                      placeholder="Ex: 1234"
                      required
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3.5 pl-10 pr-10 text-xs text-white focus:border-[#C5A059] font-mono tracking-widest"
                    />
                    <Key className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                    <button
                      type="button"
                      onClick={() => setShowAdminPin(!showAdminPin)}
                      className="absolute right-3.5 top-3.5 text-gray-400 hover:text-white"
                      title={showAdminPin ? 'Ocultar PIN' : 'Exibir PIN'}
                    >
                      {showAdminPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-[11px] text-gray-400">
                    PIN de autorização e confirmação rápida de ações restritas (etapa 2).
                  </p>
                </div>
              </div>

              <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-start space-x-3 text-xs text-amber-200">
                <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Informação Importante:</p>
                  <p className="text-amber-300/80 mt-0.5">
                    Lembre-se de clicar em <strong>"Salvar Alterações"</strong> no botão fixo do topo do painel para aplicar as novas credenciais de login e e-mail.
                  </p>
                </div>
              </div>

              {/* Seção Reset para Uso em Produção */}
              <div className="p-5 bg-red-950/20 border border-red-500/30 rounded-2xl space-y-3">
                <div className="flex items-center space-x-2 text-red-400 font-bold text-sm">
                  <Trash2 className="w-4 h-4" />
                  <span>Limpar Dados de Exemplo / Preparar para Produção</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Remova todos os agendamentos, clientes de teste, lançamentos financeiros e dados fictícios do sistema de uma só vez, mantendo suas configurações e catálogo de serviços prontos para operar em ambiente real.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Tem certeza que deseja zerar a base de dados de teste? Todos os agendamentos, clientes e histórico de teste serão limpos para você usar em produção.')) {
                      const res = resetAllDataForProduction();
                      alert(res.message);
                    }
                  }}
                  className="px-4 py-2.5 bg-red-600/80 hover:bg-red-600 text-white font-bold text-xs rounded-xl uppercase tracking-wider transition-all shadow-lg flex items-center space-x-2"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Zerar Dados de Exemplo (Produção Limpa)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 11: LOGS DE SEGURANÇA */}
      {adminTab === 'logs' && (
        <div className="space-y-4">
          <h3 className="serif text-2xl text-white">Registro (Log) de Auditoria e Ações</h3>
          <div className="space-y-2">
            {shopConfig.auditLogs.map((log) => (
              <div key={log.id} className="glass rounded-2xl p-4 border-subtle flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-white">{log.event}</p>
                  <p className="text-gray-400">{log.details}</p>
                </div>
                <span className="font-mono text-gray-500">{new Date(log.timestamp).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Block Schedule */}
      {showBlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <form onSubmit={handleSaveBlock} className="bg-[#0E0E0E] border border-white/20 rounded-3xl p-6 w-full max-w-md text-white space-y-4">
            <h3 className="serif text-2xl">Bloquear Agenda / Criar Férias</h3>
            <div>
              <label className="text-xs uppercase text-gray-400 block mb-1">Tipo de Indisponibilidade</label>
              <select
                value={blockForm.type}
                onChange={(e) => setBlockForm({ ...blockForm, type: e.target.value as any })}
                className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white"
              >
                <option value="block">Bloqueio de Horário Específico</option>
                <option value="vacation">Férias do Profissional</option>
                <option value="timeoff">Folga / Almoço</option>
                <option value="special_hours">Horário Especial</option>
              </select>
            </div>
            <div>
              <label className="text-xs uppercase text-gray-400 block mb-1">Data</label>
              <input
                type="date"
                value={blockForm.date}
                onChange={(e) => setBlockForm({ ...blockForm, date: e.target.value })}
                required
                className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs uppercase text-gray-400 block mb-1">Horário (Deixe em branco para o dia todo)</label>
              <input
                type="text"
                placeholder="Ex: 12:00"
                value={blockForm.timeSlot}
                onChange={(e) => setBlockForm({ ...blockForm, timeSlot: e.target.value })}
                className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="text-xs uppercase text-gray-400 block mb-1">Motivo / Descrição</label>
              <input
                type="text"
                value={blockForm.reason}
                onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })}
                required
                className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white"
              />
            </div>
            <div className="flex justify-end space-x-3 pt-4">
              <button type="button" onClick={() => setShowBlockModal(false)} className="px-4 py-2 text-xs uppercase">Cancelar</button>
              <button type="submit" className="accent-bg text-black px-6 py-2 rounded-full text-xs font-bold uppercase">Salvar Bloqueio</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Barber (Cadastrar / Editar Barbeiro) */}
      {showBarberModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="bg-[#0E0C15] border border-white/20 rounded-3xl p-6 sm:p-8 w-full max-w-2xl text-white space-y-6 my-8 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-[#C5A059]/20 rounded-2xl border border-[#C5A059]/40 text-[#C5A059]">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="serif text-xl sm:text-2xl font-bold text-white">
                    {editingBarber ? '👨💼 Editar Barbeiro' : '👨💼 Cadastrar Novo Barbeiro'}
                  </h3>
                  <p className="text-xs text-gray-400">Informações do profissional e número para notificações diretas</p>
                </div>
              </div>
              <button
                onClick={() => setShowBarberModal(false)}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBarber} className="space-y-5">
              {/* Photo Upload Component */}
              <ImageUploadInput
                label="🖼️ Foto do Barbeiro"
                value={barberForm.photoUrl}
                onChange={(url) => setBarberForm({ ...barberForm, photoUrl: url })}
                placeholder="Upload da foto ou cole a URL da imagem..."
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                    👤 Nome do Barbeiro *
                  </label>
                  <input
                    type="text"
                    value={barberForm.name}
                    onChange={(e) => setBarberForm({ ...barberForm, name: e.target.value })}
                    required
                    placeholder="Ex: João Silva"
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059] transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                    📱 WhatsApp do Barbeiro *
                  </label>
                  <input
                    type="text"
                    value={barberForm.phone}
                    onChange={(e) => setBarberForm({ ...barberForm, phone: e.target.value })}
                    required
                    placeholder="(82) 99999-9999"
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:border-[#C5A059] transition-all"
                  />
                  <p className="text-[10px] text-emerald-400/90 mt-1 flex items-center space-x-1">
                    <span>⚡ Validado e armazenado com o código do país +55.</span>
                  </p>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                    📧 E-mail do Barbeiro
                  </label>
                  <input
                    type="email"
                    value={barberForm.email}
                    onChange={(e) => setBarberForm({ ...barberForm, email: e.target.value })}
                    placeholder="barbeiro@barbearia.com"
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059] transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                    ✂️ Especialidade / Cargo *
                  </label>
                  <input
                    type="text"
                    value={barberForm.specialty}
                    onChange={(e) => setBarberForm({ ...barberForm, specialty: e.target.value })}
                    required
                    placeholder="Ex: Master Barber & Visagismo"
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                  📝 Biografia Resumida
                </label>
                <textarea
                  rows={2}
                  value={barberForm.bio}
                  onChange={(e) => setBarberForm({ ...barberForm, bio: e.target.value })}
                  placeholder="Ex: Especialista em degradê, corte tesoura e barba alinhada com 8 anos de experiência."
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059] transition-all"
                />
              </div>

              {/* Working Hours & Status */}
              <div className="pt-2 border-t border-white/10 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#C5A059] flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-[#C5A059]" />
                  <span>🕐 Horários de Atendimento & Expediente</span>
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-[9px] font-bold uppercase text-gray-400 block mb-1">Início Expediente</label>
                    <input
                      type="text"
                      value={barberForm.workingHours.start}
                      onChange={(e) => setBarberForm({
                        ...barberForm,
                        workingHours: { ...barberForm.workingHours, start: e.target.value }
                      })}
                      required
                      placeholder="09:00"
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-2.5 text-xs text-white text-center font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] font-bold uppercase text-gray-400 block mb-1">Fim Expediente</label>
                    <input
                      type="text"
                      value={barberForm.workingHours.end}
                      onChange={(e) => setBarberForm({
                        ...barberForm,
                        workingHours: { ...barberForm.workingHours, end: e.target.value }
                      })}
                      required
                      placeholder="19:00"
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-2.5 text-xs text-white text-center font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] font-bold uppercase text-gray-400 block mb-1">Início Almoço</label>
                    <input
                      type="text"
                      value={barberForm.workingHours.lunchStart || '12:00'}
                      onChange={(e) => setBarberForm({
                        ...barberForm,
                        workingHours: { ...barberForm.workingHours, lunchStart: e.target.value }
                      })}
                      placeholder="12:00"
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-2.5 text-xs text-white text-center font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] font-bold uppercase text-gray-400 block mb-1">Fim Almoço</label>
                    <input
                      type="text"
                      value={barberForm.workingHours.lunchEnd || '13:00'}
                      onChange={(e) => setBarberForm({
                        ...barberForm,
                        workingHours: { ...barberForm.workingHours, lunchEnd: e.target.value }
                      })}
                      placeholder="13:00"
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-2.5 text-xs text-white text-center font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Working Days Toggles */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                  📅 Dias de Trabalho Ativos
                </label>
                <div className="flex flex-wrap gap-2">
                  {['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map(day => {
                    const currentDays = barberForm.availableDays || [];
                    const isSelected = currentDays.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => {
                          const updated = isSelected
                            ? currentDays.filter(d => d !== day)
                            : [...currentDays, day];
                          setBarberForm({ ...barberForm, availableDays: updated });
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                          isSelected
                            ? 'accent-bg text-black shadow-md shadow-[#C5A059]/20'
                            : 'bg-white/5 text-gray-400 hover:text-white border border-white/10'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Status and Commission */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                    🟢 Status do Profissional
                  </label>
                  <select
                    value={barberForm.status}
                    onChange={(e) => setBarberForm({ ...barberForm, status: e.target.value as any })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  >
                    <option value="active">🟢 Ativo (Recebendo Agendamentos)</option>
                    <option value="busy">🟡 Ocupado (Em Atendimento)</option>
                    <option value="off">🔴 Inativo / Folga</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                    💰 Comissão de Atendimentos (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={barberForm.commissionRate}
                    onChange={(e) => setBarberForm({ ...barberForm, commissionRate: parseInt(e.target.value) || 0 })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowBarberModal(false)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl accent-bg text-black font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#C5A059]/20 hover:scale-105 transition-all"
                >
                  Salvar Barbeiro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Service */}
      {showServiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <form onSubmit={handleSaveService} className="bg-[#0E0E0E] border border-white/20 rounded-3xl p-6 w-full max-w-md text-white space-y-4">
            <h3 className="serif text-2xl">Cadastrar Serviço</h3>
            <input
              type="text"
              placeholder="Nome do Serviço"
              value={serviceForm.name}
              onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
              required
              className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white"
            />
            <input
              type="number"
              placeholder="Preço (R$)"
              value={serviceForm.price}
              onChange={(e) => setServiceForm({ ...serviceForm, price: parseFloat(e.target.value) || 0 })}
              required
              className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white"
            />
            <input
              type="text"
              placeholder="URL da Foto Ilustrativa"
              value={serviceForm.photoUrl}
              onChange={(e) => setServiceForm({ ...serviceForm, photoUrl: e.target.value })}
              className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white"
            />
            <div className="flex justify-end space-x-3 pt-4">
              <button type="button" onClick={() => setShowServiceModal(false)} className="px-4 py-2 text-xs uppercase">Cancelar</button>
              <button type="submit" className="accent-bg text-black px-6 py-2 rounded-full text-xs font-bold uppercase">Salvar Serviço</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Inventory */}
      {showInventoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <form onSubmit={handleSaveInventory} className="bg-[#0E0E0E] border border-white/20 rounded-3xl p-6 w-full max-w-md text-white space-y-4">
            <h3 className="serif text-2xl">Item ao Estoque</h3>
            <input
              type="text"
              placeholder="Nome do Produto"
              value={invForm.name}
              onChange={(e) => setInvForm({ ...invForm, name: e.target.value })}
              required
              className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white"
            />
            <input
              type="number"
              placeholder="Quantidade Inicial"
              value={invForm.quantity}
              onChange={(e) => setInvForm({ ...invForm, quantity: parseInt(e.target.value) || 0 })}
              required
              className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white"
            />
            <div className="flex justify-end space-x-3 pt-4">
              <button type="button" onClick={() => setShowInventoryModal(false)} className="px-4 py-2 text-xs uppercase">Cancelar</button>
              <button type="submit" className="accent-bg text-black px-6 py-2 rounded-full text-xs font-bold uppercase">Salvar</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Editar Cliente */}
      {showClientModal && editingClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
          <div className="bg-[#0E0C15] border border-white/20 rounded-3xl p-6 w-full max-w-2xl text-white space-y-6 my-8 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-[#C5A059]/20 rounded-2xl border border-[#C5A059]/40 text-[#C5A059]">
                  <Edit2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="serif text-xl font-bold text-white">Editar Cliente</h3>
                  <p className="text-xs text-gray-400">ID: {editingClient.id}</p>
                </div>
              </div>
              <button
                onClick={() => setShowClientModal(false)}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClient} className="space-y-5">
              {/* Image Upload Component for Client Photo */}
              <ImageUploadInput
                label="Foto do Cliente"
                value={clientForm.photoUrl || ''}
                onChange={(url) => setClientForm({ ...clientForm, photoUrl: url })}
                placeholder="Upload da foto do cliente ou cole a URL..."
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    value={clientForm.name || ''}
                    onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                    required
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Número de Celular *</label>
                  <input
                    type="text"
                    value={clientForm.phone || ''}
                    onChange={(e) => setClientForm({ ...clientForm, phone: e.target.value })}
                    required
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Data de Nascimento</label>
                  <input
                    type="date"
                    value={clientForm.birthdate || ''}
                    onChange={(e) => setClientForm({ ...clientForm, birthdate: e.target.value })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Status do Cliente</label>
                  <select
                    value={clientForm.status || 'active'}
                    onChange={(e) => setClientForm({ ...clientForm, status: e.target.value as any })}
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                  >
                    <option value="active">Ativo (Padrão)</option>
                    <option value="vip">VIP (Cliente Prioritário)</option>
                    <option value="inactive">Inativo / Bloqueado</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 bg-white/5 rounded-2xl border border-white/10">
                <input
                  type="checkbox"
                  id="isVerifiedCheck"
                  checked={!!clientForm.isVerified}
                  onChange={(e) => setClientForm({ ...clientForm, isVerified: e.target.checked })}
                  className="w-4 h-4 accent-[#C5A059] rounded"
                />
                <label htmlFor="isVerifiedCheck" className="text-xs text-gray-300 font-medium cursor-pointer">
                  Cliente Verificado (Autenticação SMS / Social Confirmada)
                </label>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 block mb-1">Observações Internas (Visível apenas para o admin)</label>
                <textarea
                  rows={2}
                  value={clientForm.observations || ''}
                  onChange={(e) => setClientForm({ ...clientForm, observations: e.target.value })}
                  placeholder="Ex: Prefere corte na tesoura, alérgico a certas loções..."
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:border-[#C5A059]"
                />
              </div>

              {/* Histórico de Agendamentos do Cliente */}
              <div className="pt-2 border-t border-white/10 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#C5A059] flex items-center justify-between">
                  <span>Histórico de Agendamentos & Atendimentos</span>
                  <span className="text-[10px] text-gray-400">
                    {appointments.filter(a => a.clientId === editingClient.id || a.clientPhone === editingClient.phone).length} Registros
                  </span>
                </h4>

                <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                  {appointments.filter(a => a.clientId === editingClient.id || a.clientPhone === editingClient.phone).length === 0 ? (
                    <p className="text-xs text-gray-500 italic py-2">Nenhum agendamento encontrado no histórico deste cliente.</p>
                  ) : (
                    appointments
                      .filter(a => a.clientId === editingClient.id || a.clientPhone === editingClient.phone)
                      .map(a => (
                        <div key={a.id} className="p-2.5 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-white block">{a.serviceName}</span>
                            <span className="text-[10px] text-gray-400">Barbeiro: {a.barberName} | {a.date} às {a.timeSlot}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-mono text-[#C5A059] font-bold block">R$ {a.servicePrice?.toFixed(2) || '0.00'}</span>
                            <span className={`text-[9px] uppercase px-2 py-0.5 rounded font-bold ${
                              a.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
                              a.status === 'cancelled' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'
                            }`}>
                              {a.status === 'completed' ? 'Concluído' : a.status === 'cancelled' ? 'Cancelado' : 'Agendado'}
                            </span>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowClientModal(false)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl accent-bg text-black font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#C5A059]/20 hover:scale-105 transition-all"
                >
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Confirmar Remoção do Cliente */}
      {showClientDeleteModal && clientToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-[#0E0C15] border border-red-500/40 rounded-3xl p-6 w-full max-w-md text-white space-y-5 shadow-2xl animate-fade-in">
            <div className="flex items-center space-x-3 text-red-400">
              <div className="p-3 bg-red-500/20 rounded-2xl border border-red-500/30">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <h3 className="serif text-xl font-bold text-white">Remover Cliente</h3>
                <p className="text-xs text-red-400/80">Confirmação de Exclusão</p>
              </div>
            </div>

            <div className="space-y-3 bg-white/5 p-4 rounded-2xl border border-white/10 text-xs">
              <p className="text-gray-300 font-medium text-sm">
                Tem certeza que deseja remover este cliente?
              </p>
              <div className="space-y-1 text-gray-400 pt-2 border-t border-white/10">
                <p><strong className="text-white">Nome:</strong> {clientToDelete.name}</p>
                <p><strong className="text-white">Celular:</strong> {clientToDelete.phone}</p>
                <p><strong className="text-white">ID:</strong> {clientToDelete.id}</p>
              </div>
              <p className="text-[11px] text-amber-400/90 pt-2 italic">
                ℹ️ O histórico de agendamentos será mantido para fins de auditoria financeira.
              </p>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowClientDeleteModal(false);
                  setClientToDelete(null);
                }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-gray-400 hover:text-white hover:bg-white/5 transition-all"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmRemoveClient}
                className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-red-600/30 hover:scale-105 transition-all flex items-center space-x-2"
              >
                <Trash2 className="w-4 h-4" />
                <span>Confirmar Remoção</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Personalizar Dashboard */}
      <DashboardCustomizerModal
        isOpen={showDashboardCustomizer}
        onClose={() => setShowDashboardCustomizer(false)}
        shopConfig={shopConfig}
        onSaveConfig={(updatedConfig) => updateShopConfig(updatedConfig)}
      />

      {/* Modal Configuração do Cadastro do Cliente */}
      <ClientRegistrationConfigModal
        isOpen={showRegistrationConfigModal}
        onClose={() => setShowRegistrationConfigModal(false)}
        shopConfig={shopConfig}
        onSaveConfig={(updatedConfig) => updateShopConfig(updatedConfig)}
      />

      {/* Modal de Pagamento Integrado do Agendamento */}
      {paymentModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-[#0E0C15] border border-[#C5A059]/40 rounded-3xl p-6 sm:p-8 w-full max-w-md text-white space-y-6 shadow-2xl relative animate-fade-in">
            <button
              onClick={() => setPaymentModalApp(null)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059]">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="serif text-xl font-bold text-white">Receber / Alterar Pagamento</h3>
                <p className="text-xs text-gray-400">{paymentModalApp.clientName} • {paymentModalApp.serviceName}</p>
              </div>
            </div>

            <div className="space-y-4 bg-white/5 p-4 rounded-2xl border border-white/10">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Forma de Pagamento
                </label>
                <select
                  value={paymentForm.method}
                  onChange={e => setPaymentForm({ ...paymentForm, method: e.target.value as PaymentMethodType })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                >
                  <option value="cash">💵 Dinheiro Espécie</option>
                  <option value="pix">⚡ Chave PIX Instantâneo</option>
                  <option value="debit">💳 Cartão de Débito</option>
                  <option value="credit">💳 Cartão de Crédito</option>
                  <option value="comped">🎁 Cortesia / Isento</option>
                  <option value="pay_at_shop">🏢 Pagar Presencialmente na Barbearia</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Status do Pagamento
                </label>
                <select
                  value={paymentForm.status}
                  onChange={e => setPaymentForm({ ...paymentForm, status: e.target.value as PaymentStatusType })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                >
                  <option value="paid">✅ Pago (Lançar no Caixa)</option>
                  <option value="pending">⏳ Aguardando Pagamento (Pendente)</option>
                  <option value="partial">🔵 Pagamento Parcial / Sinal</option>
                  <option value="canceled">🔴 Cancelado / Estornado</option>
                  <option value="comped">🎁 Cortesia</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Valor (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={paymentForm.amount}
                  onChange={e => setPaymentForm({ ...paymentForm, amount: Number(e.target.value) })}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              <p className="text-[11px] text-emerald-400 bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20">
                💡 Ao selecionar "Pago", o sistema registra automaticamente a transação de entrada na aba <strong>Caixa & Receita</strong>.
              </p>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setPaymentModalApp(null)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase text-gray-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (paymentModalApp) {
                    updateAppointmentPaymentStatus(
                      paymentModalApp.id,
                      paymentForm.status,
                      paymentForm.method,
                      paymentForm.amount
                    );
                    setPaymentModalApp(null);
                  }
                }}
                className="px-6 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#D4AF37] text-black font-extrabold text-xs uppercase shadow-lg shadow-[#C5A059]/20"
              >
                Confirmar Pagamento
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal Configuração de Confirmação de Agendamentos */}
      <BookingConfirmationConfigModal
        isOpen={showBookingConfirmationModal}
        onClose={() => setShowBookingConfirmationModal(false)}
        shopConfig={shopConfig}
        onSaveConfig={(updatedConfig) => updateShopConfig(updatedConfig)}
      />

      {/* Modal para Recusar Agendamento com Motivo */}
      {refuseModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0E0C15] border border-rose-500/40 rounded-3xl p-6 sm:p-8 w-full max-w-md text-white space-y-6 shadow-2xl relative">
            <button
              onClick={() => setRefuseModalApp(null)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
                <X className="w-5 h-5" />
              </div>
              <div>
                <h3 className="serif text-xl font-bold text-white">Recusar / Cancelar Agendamento</h3>
                <p className="text-xs text-gray-400">{refuseModalApp.clientName} • {refuseModalApp.serviceName}</p>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block">
                Motivo da Recusa (Opcional)
              </label>
              <textarea
                rows={3}
                value={refuseReason}
                onChange={e => setRefuseReason(e.target.value)}
                placeholder="Ex: Barbeiro ausente por emergência medica / Indisponibilidade na agenda"
                className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-rose-500"
              />
              <p className="text-[11px] text-gray-400">
                O horário será liberado na agenda automaticamente e o cliente será notificado.
              </p>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setRefuseModalApp(null)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase text-gray-400 hover:text-white"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={() => {
                  updateAppointmentStatus(refuseModalApp.id, 'cancelled');
                  if (refuseReason.trim()) {
                    refuseModalApp.cancellationReason = refuseReason.trim();
                  }
                  sendWhatsAppMessage(
                    refuseModalApp.clientPhone,
                    `❌ *${shopConfig.appName}*: Olá ${refuseModalApp.clientName}, seu agendamento do dia ${refuseModalApp.date.split('-').reverse().join('/')} às ${refuseModalApp.timeSlot} foi recusado/cancelado. ${refuseReason ? `Motivo: ${refuseReason}.` : ''} Acesse o app para reagendar um novo horário!`
                  );
                  setRefuseModalApp(null);
                }}
                className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs uppercase shadow-lg shadow-rose-600/30"
              >
                Confirmar Recusa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal para Solicitar Reagendamento */}
      {rescheduleModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0E0C15] border border-[#C5A059]/40 rounded-3xl p-6 sm:p-8 w-full max-w-md text-white space-y-6 shadow-2xl relative">
            <button
              onClick={() => setRescheduleModalApp(null)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="serif text-xl font-bold text-white">Solicitar Reagendamento</h3>
                <p className="text-xs text-gray-400">{rescheduleModalApp.clientName} • {rescheduleModalApp.serviceName}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Nova Data
                </label>
                <input
                  type="date"
                  value={newRescheduleDate}
                  onChange={e => setNewRescheduleDate(e.target.value)}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-gray-300 block mb-1">
                  Novo Horário
                </label>
                <input
                  type="text"
                  placeholder="Ex: 15:30"
                  value={newRescheduleTime}
                  onChange={e => setNewRescheduleTime(e.target.value)}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setRescheduleModalApp(null)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase text-gray-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (rescheduleModalApp) {
                    rescheduleModalApp.date = newRescheduleDate || rescheduleModalApp.date;
                    rescheduleModalApp.timeSlot = newRescheduleTime || rescheduleModalApp.timeSlot;
                    updateAppointmentStatus(rescheduleModalApp.id, 'rescheduled');
                    sendWhatsAppMessage(
                      rescheduleModalApp.clientPhone,
                      `🔄 *${shopConfig.appName}*: Olá ${rescheduleModalApp.clientName}, seu agendamento foi REAGENDADO para *${rescheduleModalApp.date.split('-').reverse().join('/')} às ${rescheduleModalApp.timeSlot}* com *${rescheduleModalApp.barberName}*!`
                    );
                    setRescheduleModalApp(null);
                  }
                }}
                className="px-6 py-2.5 rounded-xl bg-[#C5A059] hover:bg-[#D4AF37] text-black font-extrabold text-xs uppercase shadow-lg shadow-[#C5A059]/20"
              >
                Confirmar Reagendamento
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar for Admin */}
      <AdminBottomNavigation
        activeTab={adminTab}
        setActiveTab={setAdminTab}
        pendingCount={pendingConfirmationCount}
      />
    </div>
  );
};

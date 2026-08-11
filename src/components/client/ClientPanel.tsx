import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Service, Barber, Appointment, PaymentMethodType } from '../../types';
import { 
  Calendar, Clock, Scissors, User, Phone, CheckCircle2, 
  AlertCircle, ChevronRight, ChevronLeft, X, MessageSquare, RefreshCw, XCircle, Sparkles, Shield, Camera, Lock, Check,
  Star, Heart, ThumbsUp, Zap, LogOut, ArrowRight, Award, FileText, MapPin, Edit3, Send, CreditCard, Wallet,
  Settings, Bell, ShieldCheck, QrCode, Copy
} from 'lucide-react';
import { WhatsAppModal } from '../WhatsAppModal';
import { Logo } from '../Logo';
import { BottomNavigation } from '../BottomNavigation';
import { LandingSite } from './LandingSite';
import { ImageUploadInput } from '../common/ImageUploadInput';
import { OccupancyBadge } from '../common/OccupancyBadge';
import { ShopStatusBanner } from '../common/ShopStatusBanner';

export const ClientPanel: React.FC = () => {
  const { 
    services, categories, appointments, waitlist, barbers, slotAlerts, notifications, clients, scheduleBlocks,
    createAppointment, cancelAppointment, rescheduleAppointment, joinWaitlist, leaveWaitlist, acceptSlotAlert,
    currentClientSession, sendSmsOtp, verifySmsOtpAndLogin, logoutClient, updateClientProfile, updateAppointmentStatus, updateAppointmentPaymentStatus,
    toggleFavoriteBarber, toggleFavoriteService, submitAppointmentRating, shopConfig, sendWhatsAppMessage, checkSlotAvailable
  } = useStore();

  // Selected Payment Method during booking
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethodType>('pay_at_shop');

  // Active tab defaults to profile once authenticated
  const [activeTab, setActiveTab] = useState<'site' | 'booking' | 'barbers' | 'history' | 'waitlist' | 'profile'>('profile');

  // Client Auth Modal State (Exclusively via Phone SMS OTP)
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authTab, setAuthTab] = useState<'existing' | 'new'>('existing'); // "Já sou cliente" vs "Novo cliente"
  const [inputPhone, setInputPhone] = useState(currentClientSession?.phone || '(82) 99999-9999');
  const [inputName, setInputName] = useState(currentClientSession?.name || '');
  const [inputPhoto, setInputPhoto] = useState(currentClientSession?.photoUrl || '');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [activeLegalModal, setActiveLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const [otpStep, setOtpStep] = useState<false | 'sent'>(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [inputOtpCode, setInputOtpCode] = useState('');
  const [authError, setAuthError] = useState('');
  const [otpMessageToast, setOtpMessageToast] = useState('');

  // Selected Barber for Booking & Step-by-Step Flow
  const [selectedBarberId, setSelectedBarberId] = useState<string>(barbers[0]?.id || 'b1');
  const [selectedServiceId, setSelectedServiceId] = useState<string>(services[0]?.id || 's1');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('14:30');
  const [bookingStep, setBookingStep] = useState<1 | 2 | 3 | 4>(1);
  const [showCancelModal, setShowCancelModal] = useState<boolean>(false);

  // Quick Spontaneous Booking Modal State (Agendamento rápido sem cadastro prévio)
  const [showQuickBookingModal, setShowQuickBookingModal] = useState(false);
  const [quickName, setQuickName] = useState(currentClientSession?.name || '');
  const [quickPhone, setQuickPhone] = useState(currentClientSession?.phone || '');

  // PIX Real-Time Checkout Modal
  const [pixPaymentModal, setPixPaymentModal] = useState<{
    isOpen: boolean;
    appointmentId: string;
    clientName: string;
    serviceName: string;
    barberName: string;
    date: string;
    timeSlot: string;
    price: number;
    pixCode: string;
    targetBarberPhone: string;
    targetBarberMsg: string;
    isVerifying: boolean;
    isConfirmed: boolean;
    copied: boolean;
  } | null>(null);

  // Sub-tab in Profile Panel
  const [profileSubTab, setProfileSubTab] = useState<'my_barber' | 'agendas' | 'edit_profile' | 'favorites'>('edit_profile');

  // Client Profile Form State
  const clientPhone = currentClientSession?.phone || inputPhone || '';
  const clientName = currentClientSession?.name || inputName || '';

  const clientProfile = currentClientSession 
    ? clients.find(c => (c.phone || '').replace(/\D/g, '') === (currentClientSession.phone || '').replace(/\D/g, '')) 
    : null;

  const [editName, setEditName] = useState(clientProfile?.name || currentClientSession?.name || '');
  const [editPhone, setEditPhone] = useState(clientProfile?.phone || currentClientSession?.phone || '');
  const [editWhatsapp, setEditWhatsapp] = useState(clientProfile?.whatsapp || clientProfile?.phone || '');
  const [editPhoto, setEditPhoto] = useState(clientProfile?.photoUrl || currentClientSession?.photoUrl || '');
  const [editAddress, setEditAddress] = useState(clientProfile?.address || '');
  const [editNumber, setEditNumber] = useState(clientProfile?.number || '');
  const [editNeighborhood, setEditNeighborhood] = useState(clientProfile?.neighborhood || '');
  const [editCity, setEditCity] = useState(clientProfile?.city || '');
  const [editState, setEditState] = useState(clientProfile?.state || '');
  const [editBirthdate, setEditBirthdate] = useState(clientProfile?.birthdate || '');
  const [editPreferences, setEditPreferences] = useState(clientProfile?.preferences || '');
  const [editObservations, setEditObservations] = useState(clientProfile?.observations || '');
  const [profileSavedToast, setProfileSavedToast] = useState('');

  // Rating Modal
  const [ratingAppId, setRatingAppId] = useState<string | null>(null);
  const [starCount, setStarCount] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');

  // WhatsApp Notification Dispatch Modal
  const [waModal, setWaModal] = useState<{ isOpen: boolean; phone: string; message: string; name?: string }>({
    isOpen: false,
    phone: '',
    message: ''
  });

  // Success Confirmation Modal
  const [bookingSuccessModal, setBookingSuccessModal] = useState<{
    isOpen: boolean;
    type: 'appointment' | 'waitlist';
    clientName: string;
    barberName: string;
    serviceName: string;
    date?: string;
    timeSlot?: string;
    price?: number;
    position?: number;
    barberPhone?: string;
    barberMessage?: string;
  }>({
    isOpen: false,
    type: 'appointment',
    clientName: '',
    barberName: '',
    serviceName: ''
  });

  // Reschedule Modal
  const [rescheduleAppId, setRescheduleAppId] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [rescheduleTime, setRescheduleTime] = useState<string>('16:00');

  // My Appointments
  const myAppointments = appointments.filter(a => 
    (a.clientPhone || '').replace(/\D/g, '') === clientPhone.replace(/\D/g, '') || 
    (a.clientName || '').toLowerCase() === clientName.toLowerCase()
  );
  const activeAppointment = myAppointments.find(a => a.status === 'confirmed' || a.status === 'in_progress');

  // My Waitlist Entry
  const myWaitEntry = waitlist.find(w => (w.phone || '').replace(/\D/g, '') === clientPhone.replace(/\D/g, '') && (w.status === 'waiting' || w.status === 'called' || w.status === 'notified'));

  // Pending Waitlist Slot Alert for Client
  const mySlotAlert = slotAlerts.find(a => (a.clientPhone || '').replace(/\D/g, '') === clientPhone.replace(/\D/g, '') && a.status === 'pending');

  // Available Time Slots
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 19; hour++) {
      const hStr = hour < 10 ? `0${hour}` : `${hour}`;
      slots.push(`${hStr}:00`);
      slots.push(`${hStr}:30`);
    }
    return slots;
  };
  const availableSlots = generateTimeSlots();

  // Handle SMS OTP Sending
  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = inputPhone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 8) {
      setAuthError('Por favor, informe um número de celular válido com DDD.');
      return;
    }

    const res = sendSmsOtp(inputPhone);
    setGeneratedCode(res.code);
    setOtpStep('sent');
    setAuthError('');
    setOtpMessageToast(`📱 CÓDIGO SMS ENVIADO: ${res.code}`);
  };

  // Handle SMS OTP Verification
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const res = verifySmsOtpAndLogin(
      inputPhone, 
      generatedCode, 
      inputOtpCode, 
      inputName, 
      inputPhoto
    );

    if (res.success) {
      setShowAuthModal(false);
      setOtpStep(false);
      setInputOtpCode('');
      setAuthError('');
    } else {
      setAuthError(res.message);
    }
  };

  // Execute Booking Creation Helper
  const executeBookingCreation = (name: string, phone: string, photo?: string) => {
    const service = services.find(s => s.id === selectedServiceId);
    const barber = barbers.find(b => b.id === selectedBarberId) || barbers[0];
    if (!service) return;

    verifySmsOtpAndLogin(phone, '1234', '1234', name, photo);

    // CRITICAL RULE: All new appointments start with paymentStatus = 'pending' (Valor Previsto).
    // Money only enters Caixa as 'Valor Recebido' after transaction confirmation.
    const res = createAppointment({
      clientId: `cli-${Date.now()}`,
      clientName: name,
      clientPhone: phone,
      clientPhoto: photo,
      barberId: barber.id,
      barberName: barber.name,
      serviceId: service.id,
      serviceName: service.name,
      servicePrice: service.price,
      totalPrice: service.price,
      date: selectedDate,
      timeSlot: selectedTimeSlot,
      status: 'pending',
      paymentMethod: selectedPaymentMethod,
      paymentStatus: 'pending'
    });

    if (res.success && res.appointment) {
      setShowQuickBookingModal(false);
      setBookingStep(1);

      const targetBarberPhone = res.barberPhone || res.ownerPhone || shopConfig.whatsappNumber;
      const targetBarberMsg = res.barberWhatsAppMsg || res.whatsappFormattedMessage || '';

      if (selectedPaymentMethod === 'pix') {
        const pixKey = shopConfig.whatsappNumber || '11999998888';
        const cleanKey = pixKey.replace(/\D/g, '') || '11999998888';
        const pixCode = `00020126580014BR.GOV.BCB.PIX0136+55${cleanKey}520400005303986540${service.price.toFixed(2)}5802BR5920BARBEARIA DO VINY6009SAO PAULO62070503***6304${res.appointment.id.slice(-4).toUpperCase()}`;

        setPixPaymentModal({
          isOpen: true,
          appointmentId: res.appointment.id,
          clientName: name,
          serviceName: service.name,
          barberName: res.barberName || barber.name,
          date: selectedDate,
          timeSlot: selectedTimeSlot,
          price: service.price,
          pixCode,
          targetBarberPhone,
          targetBarberMsg,
          isVerifying: false,
          isConfirmed: false,
          copied: false
        });
      } else {
        setBookingSuccessModal({
          isOpen: true,
          type: 'appointment',
          clientName: name,
          barberName: res.barberName || barber.name,
          serviceName: service.name,
          date: selectedDate,
          timeSlot: selectedTimeSlot,
          price: service.price,
          barberPhone: targetBarberPhone,
          barberMessage: targetBarberMsg
        });

        setActiveTab('profile');
        setProfileSubTab('agendas');
      }
    } else {
      alert(res.message);
    }
  };

  // Handle Booking Submission
  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentClientSession?.isLoggedIn) {
      setShowQuickBookingModal(true);
      return;
    }

    executeBookingCreation(currentClientSession.name, currentClientSession.phone, currentClientSession.photoUrl);
  };

  const handleJoinWaitlistSubmit = () => {
    if (!currentClientSession?.isLoggedIn) {
      setShowQuickBookingModal(true);
      return;
    }

    const service = services.find(s => s.id === selectedServiceId);
    if (!service) return;

    const res = joinWaitlist({
      clientName: currentClientSession.name,
      phone: currentClientSession.phone,
      preferredBarberId: selectedBarberId,
      serviceId: service.id,
      serviceName: service.name
    });

    const targetBarberPhone = res.barberPhone || shopConfig.whatsappNumber;

    setBookingSuccessModal({
      isOpen: true,
      type: 'waitlist',
      clientName: currentClientSession.name,
      barberName: res.barberName,
      serviceName: service.name,
      position: res.entry.position,
      barberPhone: targetBarberPhone,
      barberMessage: res.barberWhatsAppMsg
    });

    setActiveTab('waitlist');
  };

  // UNAUTHENTICATED CLIENT INITIAL ENTRY SCREEN
  if (!currentClientSession?.isLoggedIn) {
    return (
      <div className="max-w-3xl mx-auto py-8 sm:py-12 px-4 space-y-8">
        {/* App Initial Entrance Screen / Card */}
        <div className="glass rounded-3xl p-8 sm:p-12 text-center border-[#C5A059]/30 relative overflow-hidden bg-gradient-to-b from-[#181522] via-[#0D0B12] to-[#08070A] shadow-2xl space-y-8">
          <div className="flex justify-center mb-2">
            <Logo size="lg" />
          </div>

          <div className="space-y-3">
            <span className="text-[10px] bg-[#C5A059]/20 text-[#C5A059] px-3.5 py-1 rounded-full uppercase font-bold tracking-[0.25em] border border-[#C5A059]/30">
              {shopConfig.tenantCity}, {shopConfig.tenantState}
            </span>
            <h1 className="serif text-3xl sm:text-4xl font-bold text-white tracking-tight">
              {shopConfig.tenantName}
            </h1>
            <p className="sans text-sm text-gray-300 max-w-md mx-auto leading-relaxed">
              Atendimento exclusivo de Barboterapia & Visagismo Masculino.
              Agendamento prático e personalizado.
            </p>
          </div>

          {/* Presentation Cards / Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-left">
            {(shopConfig.featureHighlights && shopConfig.featureHighlights.length > 0
              ? shopConfig.featureHighlights
              : [
                  { title: 'Visagismo', description: 'Cortes personalizados para o formato do seu rosto.' },
                  { title: 'Barboterapia', description: 'Toalha quente, óleos essenciais e barbear tradicional.' },
                  { title: 'Exclusividade', description: 'Ambiente exclusivo climatizado e atendimento com hora marcada.' }
                ]
            ).map((item, idx) => (
              <div key={idx} className="glass p-4 rounded-2xl border-white/5 bg-white/5 space-y-1">
                <div className="text-[#C5A059] font-bold text-sm flex items-center gap-1.5">
                  {idx === 0 ? <Scissors className="w-4 h-4" /> : idx === 1 ? <Sparkles className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                  <span>{item.title}</span>
                </div>
                <p className="text-[11px] text-gray-400">{item.description}</p>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-2xl bg-[#14121C] border border-[#C5A059]/20 text-gray-300 text-xs text-center space-y-1">
            <p className="font-bold text-[#C5A059] flex items-center justify-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> Acesso Privado ao Painel do Cliente
            </p>
            <p className="text-[11px] text-gray-400">
              Para realizar agendamentos, escolher barbeiros, consultar o catálogo de cortes e acessar seu perfil, faça login ou cadastre-se via código SMS.
            </p>
          </div>

          {/* Action Buttons: Entrar e Cadastrar */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              onClick={() => {
                setAuthTab('existing');
                setShowAuthModal(true);
              }}
              className="flex-1 accent-bg text-black py-4 rounded-2xl text-xs font-bold uppercase tracking-widest hover:brightness-110 transition-all shadow-xl shadow-[#C5A059]/20 flex items-center justify-center space-x-2"
            >
              <User className="w-4 h-4" />
              <span>Entrar</span>
            </button>

            <button
              onClick={() => {
                setAuthTab('new');
                setShowAuthModal(true);
              }}
              className="flex-1 glass py-4 rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-all text-white border border-white/15 flex items-center justify-center space-x-2"
            >
              <Sparkles className="w-4 h-4 text-[#C5A059]" />
              <span>Cadastrar</span>
            </button>
          </div>
        </div>

        {/* Client Auth SMS OTP Verification Modal */}
        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <div className="bg-[#0E0C15] border border-[#C5A059]/40 rounded-3xl p-6 sm:p-8 w-full max-w-md text-white shadow-2xl relative">
              <button
                onClick={() => setShowAuthModal(false)}
                className="absolute top-5 right-5 text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10"
              >
                <XCircle className="w-6 h-6" />
              </button>

              <div className="text-center mb-6">
                <Logo size="sm" />
                <h3 className="serif text-2xl font-bold text-white mt-3">
                  {authTab === 'existing' ? 'Acessar Meu Perfil' : 'Criar Nova Conta'}
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Verificação rápida e segura via código SMS de 4 dígitos.
                </p>
              </div>

              {/* Tab Selector inside Modal */}
              <div className="flex bg-[#14121C] p-1 rounded-xl mb-6 border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('existing');
                    setOtpStep(false);
                    setAuthError('');
                  }}
                  className={`w-1/2 py-2.5 text-xs font-bold uppercase rounded-lg transition-all ${
                    authTab === 'existing' ? 'accent-bg text-black shadow' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Entrar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('new');
                    setOtpStep(false);
                    setAuthError('');
                  }}
                  className={`w-1/2 py-2.5 text-xs font-bold uppercase rounded-lg transition-all ${
                    authTab === 'new' ? 'accent-bg text-black shadow' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Cadastrar
                </button>
              </div>

              {/* OTP Toast Notification Simulation */}
              {otpMessageToast && (
                <div className="mb-4 p-3 bg-[#C5A059]/15 border border-[#C5A059] rounded-xl text-center text-xs font-mono font-bold text-[#C5A059]">
                  {otpMessageToast}
                </div>
              )}

              {!otpStep ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  {authTab === 'new' && (
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                        Nome Completo *
                      </label>
                      <input
                        type="text"
                        value={inputName}
                        onChange={(e) => setInputName(e.target.value)}
                        placeholder="Ex: João Silva"
                        required
                        className="w-full bg-[#14121C] border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      Número do Celular (WhatsApp) *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        value={inputPhone}
                        onChange={(e) => setInputPhone(e.target.value)}
                        placeholder="(82) 99999-9999"
                        required
                        className="w-full bg-[#14121C] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-xs text-white focus:outline-none focus:border-[#C5A059] font-mono"
                      />
                    </div>
                  </div>

                  {authTab === 'new' && (
                    <ImageUploadInput
                      label="Foto de Perfil (Upload do Dispositivo ou URL)"
                      value={inputPhoto}
                      onChange={setInputPhoto}
                      placeholder="Sua foto ou avatar..."
                    />
                  )}

                  {authError && (
                    <p className="text-xs text-red-400 bg-red-950/40 p-2.5 rounded-xl border border-red-800/40">
                      {authError}
                    </p>
                  )}

                  <div className="flex space-x-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAuthModal(false)}
                      className="w-1/3 py-3.5 rounded-full border border-white/20 text-xs font-bold uppercase text-gray-300"
                    >
                      Fechar
                    </button>
                    <button
                      type="submit"
                      className="w-2/3 py-3.5 rounded-full accent-bg text-black font-bold text-xs uppercase tracking-widest transition-all shadow-lg shadow-[#C5A059]/20 hover:brightness-110"
                    >
                      {authTab === 'existing' ? 'Enviar Código SMS' : 'Cadastrar e Enviar Código'}
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-5">
                  <div className="text-center">
                    <p className="text-xs text-gray-300">
                      Digite o código de 4 dígitos enviado por SMS para <span className="font-mono text-[#C5A059]">{inputPhone}</span>:
                    </p>

                    <input
                      type="text"
                      maxLength={4}
                      value={inputOtpCode}
                      onChange={(e) => setInputOtpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="• • • •"
                      autoFocus
                      className="w-full my-4 bg-[#14121C] border border-[#C5A059] rounded-2xl py-4 text-center text-3xl font-mono tracking-[0.5em] text-[#C5A059] focus:outline-none"
                    />
                  </div>

                  {authError && (
                    <p className="text-xs text-red-400 text-center bg-red-950/40 p-2.5 rounded-xl border border-red-800/40">
                      {authError}
                    </p>
                  )}

                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onClick={() => setOtpStep(false)}
                      className="w-1/2 py-3 rounded-full border border-white/20 text-xs font-bold uppercase text-gray-300"
                    >
                      Voltar
                    </button>
                    <button
                      type="submit"
                      disabled={inputOtpCode.length < 4}
                      className="w-1/2 py-3 rounded-full accent-bg text-black font-bold text-xs uppercase tracking-widest"
                    >
                      Confirmar
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8 pb-28 md:pb-12 overflow-x-hidden">
      {/* REALTIME PENDING SLOT ALERT NOTIFICATION */}
      {mySlotAlert && (
        <div className="bg-gradient-to-r from-amber-600 to-amber-800 text-white rounded-3xl p-6 shadow-2xl border-2 border-amber-400 animate-pulse flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <Zap className="w-8 h-8 text-amber-200 shrink-0" />
            <div>
              <h4 className="font-bold text-lg">⚡ Vaga de Encaixe Liberada!</h4>
              <p className="text-xs text-amber-100">
                Horário vago em {mySlotAlert.date.split('-').reverse().join('/')} às {mySlotAlert.timeSlot} com {mySlotAlert.barberName}.
              </p>
            </div>
          </div>
          <div className="flex space-x-3 w-full md:w-auto">
            <button
              onClick={() => {
                acceptSlotAlert(mySlotAlert.id);
                alert('Vaga confirmada! Agendamento registrado.');
              }}
              className="w-full md:w-auto bg-white text-black px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest hover:bg-amber-100 shadow-md"
            >
              Aceitar Vaga
            </button>
          </div>
        </div>
      )}

      {/* REAL-TIME SHOP STATUS BANNER REMOVED AS REQUESTED */}

      {/* CLIENT TOP BAR HEADER */}
      <div className="glass rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between border-subtle gap-6 bg-gradient-to-r from-[#121018] via-[#0D0B12] to-[#0A090E]">
        <div className="flex items-center space-x-5">
          <Logo size="md" />
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="serif text-2xl font-bold text-white">{shopConfig.tenantName}</h2>
              <span className="text-[9px] bg-[#C5A059]/20 text-[#C5A059] px-2 py-0.5 rounded-full uppercase font-bold tracking-widest border border-[#C5A059]/30">
                {shopConfig.tenantCity}, {shopConfig.tenantState}
              </span>
            </div>
            <p className="sans text-xs text-gray-300 mt-1">
              Agendamento de Barboterapia & Visagismo com Atendimento Exclusivo
            </p>
          </div>
        </div>

        {/* Client Login Status Badge */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-3 bg-white/5 border border-white/10 rounded-2xl p-2 pr-4">
            <img
              src={currentClientSession?.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
              alt={currentClientSession?.name}
              className="w-10 h-10 rounded-xl object-cover border border-[#C5A059]"
            />
            <div className="text-left">
              <p className="text-xs font-bold text-white leading-none">{currentClientSession?.name}</p>
              <p className="text-[10px] text-gray-400 font-mono mt-1">{currentClientSession?.phone}</p>
            </div>
            <button
              onClick={logoutClient}
              className="p-1.5 hover:bg-red-500/20 text-gray-400 hover:text-red-400 rounded-lg transition-all ml-2"
              title="Sair"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* DESKTOP NAVIGATION TABS (Exibidas apenas para clientes autenticados) */}
      <div className="hidden md:flex space-x-2 bg-[#0E0C15] p-1.5 rounded-2xl border border-white/10 overflow-x-auto">
        {[
          { id: 'profile', label: 'Perfil', icon: User },
          { id: 'barbers', label: 'Meu Barbeiro', icon: Scissors },
          { id: 'booking', label: 'Agendar Horário', icon: Calendar }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center space-x-2 whitespace-nowrap ${
              activeTab === tab.id
                ? 'accent-bg text-black shadow-lg shadow-[#C5A059]/20 font-bold'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 0: SITE INTEGRADO & QUEM SOMOS (Acesso livre sem login prévio) */}
      {activeTab === 'site' && (
        <LandingSite onGoToBooking={() => setActiveTab('booking')} />
      )}

      {/* TAB 1: NEW BOOKING - COMPACT 4-STEP MOBILE WIZARD */}
      {activeTab === 'booking' && (
        <div className="max-w-3xl mx-auto space-y-6">
          {/* BARRA DE PROGRESSO COMPACTA DO AGENDAMENTO */}
          <div className="glass rounded-2xl p-3 border-subtle bg-gradient-to-r from-[#14121C] to-[#0D0B12] shadow-lg">
            <div className="flex items-center justify-between gap-1 overflow-x-auto py-1">
              {[
                { step: 1, label: '① Profissional', icon: User },
                { step: 2, label: '② Serviço', icon: Scissors },
                { step: 3, label: '③ Horário', icon: Clock },
                { step: 4, label: '④ Confirmar', icon: CheckCircle2 }
              ].map((s, idx, arr) => {
                const isCurrent = bookingStep === s.step;
                const isCompleted = bookingStep > s.step;
                return (
                  <React.Fragment key={s.step}>
                    <button
                      type="button"
                      onClick={() => setBookingStep(s.step as 1 | 2 | 3 | 4)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 whitespace-nowrap ${
                        isCurrent
                          ? 'accent-bg text-black font-extrabold shadow-lg shadow-[#C5A059]/20 scale-105'
                          : isCompleted
                          ? 'bg-[#C5A059]/20 text-[#C5A059] border border-[#C5A059]/40 hover:bg-[#C5A059]/30'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <s.icon className="w-3.5 h-3.5" />
                      <span>{s.label}</span>
                      {isCompleted && <Check className="w-3 h-3 text-[#C5A059] ml-0.5" />}
                    </button>
                    {idx < arr.length - 1 && (
                      <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${bookingStep > s.step ? 'text-[#C5A059]' : 'text-gray-600'}`} />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* STEP 1: ESCOLHA O PROFISSIONAL */}
          {bookingStep === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="glass rounded-3xl p-6 sm:p-8 border-subtle space-y-6">
                <div className="border-b border-white/10 pb-4">
                  <span className="accent-text text-[10px] font-bold tracking-[0.25em] uppercase block mb-1">
                    Passo 1 de 4
                  </span>
                  <h3 className="serif text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                    <span>👤</span>
                    <span>Quem vai realizar seu atendimento?</span>
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {barbers.map((barber) => {
                    const isSelected = selectedBarberId === barber.id;
                    const isFav = (clientProfile?.favoriteBarberIds || []).includes(barber.id);
                    return (
                      <div
                        key={barber.id}
                        onClick={() => setSelectedBarberId(barber.id)}
                        className={`cursor-pointer rounded-2xl p-4 sm:p-5 border transition-all relative group flex flex-col justify-between ${
                          isSelected
                            ? 'glass-gold border-[#C5A059] shadow-xl shadow-[#C5A059]/10 ring-2 ring-[#C5A059]/50 scale-[1.01]'
                            : 'glass hover:bg-white/5 border-white/10'
                        }`}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavoriteBarber(barber.id);
                          }}
                          className="absolute top-3 right-3 p-2 rounded-full glass hover:scale-110 transition-all text-rose-500 z-10"
                          title="Favoritar Barbeiro"
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-gray-400'}`} />
                        </button>

                        <div className="flex items-center space-x-4">
                          <img
                            src={barber.photoUrl}
                            alt={barber.name}
                            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-[#C5A059]/40 shadow-md shrink-0"
                          />
                          <div className="space-y-1 pr-6">
                            <h4 className="text-base font-bold text-white group-hover:text-[#C5A059] transition-colors">
                              {barber.name}
                            </h4>
                            <div className="flex items-center space-x-1 text-amber-400 text-xs font-mono font-bold">
                              <Star className="w-3.5 h-3.5 fill-amber-400" />
                              <span>{barber.rating.toFixed(1)}</span>
                              <span className="text-gray-400 text-[10px]">({barber.totalReviews})</span>
                            </div>
                            <div className="flex items-center space-x-1 pt-1">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                              <span className="text-[11px] font-bold text-emerald-400">🟢 Disponível</span>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
                          <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                            Especialidade: {barber.specialty}
                          </span>
                          <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-xl ${
                            isSelected 
                              ? 'accent-bg text-black' 
                              : 'bg-white/5 text-gray-300 group-hover:bg-white/10'
                          }`}>
                            {isSelected ? '✓ Selecionado' : 'Selecionar'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Footer Navegação Passo 1 */}
                <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setShowCancelModal(true)}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 transition-all order-2 sm:order-1"
                  >
                    <X className="w-4 h-4" />
                    <span>✕ Cancelar agendamento</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBookingStep(2)}
                    disabled={!selectedBarberId}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-xl accent-bg text-black text-xs font-extrabold uppercase tracking-widest hover:brightness-110 transition-all shadow-lg shadow-[#C5A059]/20 flex items-center justify-center space-x-2 order-1 sm:order-2"
                  >
                    <span>Continuar →</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: ESCOLHA O SERVIÇO */}
          {bookingStep === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div className="glass rounded-3xl p-6 sm:p-8 border-subtle space-y-6">
                <div className="border-b border-white/10 pb-4">
                  <span className="accent-text text-[10px] font-bold tracking-[0.25em] uppercase block mb-1">
                    Passo 2 de 4
                  </span>
                  <h3 className="serif text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                    <span>✂️</span>
                    <span>Escolha o serviço desejado</span>
                  </h3>
                </div>

                <div className="space-y-3">
                  {services.map((service) => {
                    const isSelected = selectedServiceId === service.id;
                    const isFav = (clientProfile?.favoriteServiceIds || []).includes(service.id);
                    return (
                      <div
                        key={service.id}
                        onClick={() => setSelectedServiceId(service.id)}
                        className={`cursor-pointer rounded-2xl p-4 sm:p-5 border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                          isSelected
                            ? 'glass-gold border-[#C5A059] shadow-xl shadow-[#C5A059]/10 ring-2 ring-[#C5A059]/50'
                            : 'glass hover:bg-white/5 border-white/10'
                        }`}
                      >
                        <div className="flex items-center space-x-4 w-full sm:w-auto">
                          {service.photoUrl ? (
                            <img src={service.photoUrl} alt={service.name} className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl object-cover border border-white/10 shrink-0" />
                          ) : (
                            <div className="w-16 h-16 rounded-2xl border border-white/10 flex items-center justify-center serif text-2xl italic text-[#C5A059] bg-[#121212] shrink-0">
                              {service.name.charAt(0)}
                            </div>
                          )}
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <h4 className="text-base font-bold text-white">{service.name}</h4>
                              {service.popular && (
                                <span className="text-[9px] bg-[#C5A059]/20 text-[#C5A059] px-2 py-0.5 rounded-full uppercase font-bold tracking-widest border border-[#C5A059]/30">
                                  Destaque
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-300">{service.description}</p>
                            <div className="flex items-center space-x-3 text-xs text-gray-400 font-mono pt-0.5">
                              <span>⏱️ {service.durationMinutes} min</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end space-x-4 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-0 border-white/10">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavoriteService(service.id);
                            }}
                            className="p-2 rounded-full glass hover:scale-110 transition-all text-rose-500"
                            title="Favoritar Serviço"
                          >
                            <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-gray-400'}`} />
                          </button>

                          <div className="text-right">
                            <p className="serif text-2xl font-bold text-white">💰 R$ {service.price.toFixed(2)}</p>
                            <span className={`inline-block mt-1 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-xl transition-all ${
                              isSelected ? 'accent-bg text-black' : 'bg-white/10 text-gray-300'
                            }`}>
                              {isSelected ? '✓ Selecionado' : 'Selecionar'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Footer Navegação Passo 2 */}
                <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setBookingStep(1)}
                      className="flex-1 sm:flex-none px-5 py-3 rounded-xl glass hover:bg-white/10 text-gray-300 text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 transition-all border border-white/10"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>← Voltar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowCancelModal(true)}
                      className="flex-1 sm:flex-none px-4 py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-1 transition-all"
                    >
                      <X className="w-4 h-4" />
                      <span>✕ Cancelar</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setBookingStep(3)}
                    disabled={!selectedServiceId}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-xl accent-bg text-black text-xs font-extrabold uppercase tracking-widest hover:brightness-110 transition-all shadow-lg shadow-[#C5A059]/20 flex items-center justify-center space-x-2"
                  >
                    <span>Continuar →</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: ESCOLHA DATA E HORÁRIO */}
          {bookingStep === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="glass rounded-3xl p-6 sm:p-8 border-subtle space-y-6">
                <div className="border-b border-white/10 pb-4">
                  <span className="accent-text text-[10px] font-bold tracking-[0.25em] uppercase block mb-1">
                    Passo 3 de 4
                  </span>
                  <h3 className="serif text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                    <span>📅</span>
                    <span>Escolha data e horário</span>
                  </h3>
                </div>

                {/* Seleção Rápida de Datas */}
                <div className="space-y-3">
                  <label className="text-xs uppercase tracking-widest text-gray-400 block font-bold">
                    Selecione a Data
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(() => {
                      const today = new Date();
                      const tomorrow = new Date(today);
                      tomorrow.setDate(tomorrow.getDate() + 1);

                      const todayISO = today.toISOString().split('T')[0];
                      const tomorrowISO = tomorrow.toISOString().split('T')[0];

                      return (
                        <>
                          <button
                            type="button"
                            onClick={() => setSelectedDate(todayISO)}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                              selectedDate === todayISO 
                                ? 'accent-bg text-black border-[#C5A059]' 
                                : 'glass text-gray-300 border-white/10 hover:border-white/20'
                            }`}
                          >
                            Hoje — {todayISO.split('-').reverse().slice(0, 2).join('/')}
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedDate(tomorrowISO)}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                              selectedDate === tomorrowISO 
                                ? 'accent-bg text-black border-[#C5A059]' 
                                : 'glass text-gray-300 border-white/10 hover:border-white/20'
                            }`}
                          >
                            Amanhã — {tomorrowISO.split('-').reverse().slice(0, 2).join('/')}
                          </button>
                        </>
                      );
                    })()}

                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="bg-[#121212] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>
                </div>

                {/* Alerta de Bloqueio Geral de Agenda */}
                {(() => {
                  const fullDayBlock = scheduleBlocks.find(sb =>
                    (sb.barberId === 'ALL' || sb.barberId === selectedBarberId) &&
                    (sb.date === selectedDate || sb.date === 'ALL' || (sb.endDate && selectedDate >= sb.date && selectedDate <= sb.endDate)) &&
                    !sb.timeSlot
                  );
                  if (!fullDayBlock) return null;

                  return (
                    <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs space-y-2">
                      <div className="flex items-center space-x-2 font-bold text-sm text-rose-300">
                        <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
                        <span>⚠️ Barbearia ou Profissional Indisponível Nesta Data</span>
                      </div>
                      <p className="text-gray-300 text-xs">
                        Motivo: <span className="text-white font-bold">{fullDayBlock.reason}</span>
                      </p>
                    </div>
                  );
                })()}

                {/* Grid de Horários Disponíveis */}
                <div className="space-y-3">
                  <label className="text-xs uppercase tracking-widest text-gray-400 block font-bold">
                    Horários Disponíveis na Agenda
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
                    {availableSlots.map((slot) => {
                      const check = checkSlotAvailable(selectedBarberId, selectedDate, slot);
                      const isAvailable = check.available;
                      const isSelected = selectedTimeSlot === slot;

                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => {
                            if (isAvailable) {
                              setSelectedTimeSlot(slot);
                            } else {
                              alert(`⚠️ Horário Indisponível!\n\nMotivo: ${check.reason || 'Ocupado/Bloqueado'}`);
                            }
                          }}
                          disabled={!isAvailable}
                          className={`py-3 px-2 rounded-xl text-xs font-mono font-bold transition-all flex flex-col items-center justify-center relative ${
                            !isAvailable
                              ? 'opacity-40 bg-rose-950/20 text-rose-400 border border-rose-900/40 cursor-not-allowed line-through'
                              : isSelected
                              ? 'accent-bg text-black font-extrabold shadow-lg shadow-[#C5A059]/30 scale-105 ring-2 ring-[#C5A059]'
                              : 'glass hover:bg-white/10 text-gray-300 border-white/10'
                          }`}
                        >
                          <span>{slot}</span>
                          {!isAvailable && (
                            <span className="text-[8px] font-sans no-underline text-rose-400 mt-0.5 uppercase font-bold">
                              Ocupado
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Footer Navegação Passo 3 */}
                <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setBookingStep(2)}
                      className="flex-1 sm:flex-none px-5 py-3 rounded-xl glass hover:bg-white/10 text-gray-300 text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 transition-all border border-white/10"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>← Voltar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowCancelModal(true)}
                      className="flex-1 sm:flex-none px-4 py-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-1 transition-all"
                    >
                      <X className="w-4 h-4" />
                      <span>✕ Cancelar</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setBookingStep(4)}
                    disabled={!selectedTimeSlot}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-xl accent-bg text-black text-xs font-extrabold uppercase tracking-widest hover:brightness-110 transition-all shadow-lg shadow-[#C5A059]/20 flex items-center justify-center space-x-2"
                  >
                    <span>Avançar para Resumo →</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: CONFIRMAR AGENDAMENTO */}
          {bookingStep === 4 && (
            <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
              <div className="glass rounded-3xl p-6 sm:p-8 border-subtle space-y-6 bg-gradient-to-b from-[#14121C] via-[#0E0C15] to-[#0A090E]">
                <div className="border-b border-white/10 pb-4 flex items-center justify-between">
                  <div>
                    <span className="accent-text text-[10px] font-bold tracking-[0.25em] uppercase block mb-1">
                      Passo 4 de 4
                    </span>
                    <h3 className="serif text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                      <span>✅</span>
                      <span>Resumo do Agendamento</span>
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => setBookingStep(1)}
                    className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold border border-white/10 flex items-center gap-1.5 transition-all"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-[#C5A059]" />
                    <span>[ ← Alterar ]</span>
                  </button>
                </div>

                {/* Card de Resumo Completo */}
                <div className="space-y-3 bg-white/5 p-5 rounded-2xl border border-white/10 text-sm">
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-gray-400 flex items-center gap-2">
                      <span>👤</span>
                      <span>Profissional:</span>
                    </span>
                    <span className="font-bold text-white">
                      {barbers.find(b => b.id === selectedBarberId)?.name || 'Viny'}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-gray-400 flex items-center gap-2">
                      <span>✂️</span>
                      <span>Serviço:</span>
                    </span>
                    <span className="font-bold text-white">
                      {services.find(s => s.id === selectedServiceId)?.name}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-gray-400 flex items-center gap-2">
                      <span>📅</span>
                      <span>Data:</span>
                    </span>
                    <span className="font-mono text-[#C5A059] font-bold">
                      {selectedDate.split('-').reverse().join('/')}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-gray-400 flex items-center gap-2">
                      <span>🕐</span>
                      <span>Horário:</span>
                    </span>
                    <span className="font-mono text-[#C5A059] font-bold">
                      {selectedTimeSlot}
                    </span>
                  </div>

                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-400 flex items-center gap-2">
                      <span>💰</span>
                      <span>Valor Total:</span>
                    </span>
                    <span className="serif text-2xl font-bold text-white">
                      R$ {services.find(s => s.id === selectedServiceId)?.price.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Forma de Pagamento */}
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase tracking-widest text-gray-300 block">
                    Escolha a Forma de Pagamento
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { id: 'pix', label: '⚡ PIX Instantâneo', desc: 'Gerar QR Code e chave PIX Copia e Cola com confirmação' },
                      { id: 'card', label: '💳 Cartão de Crédito / Débito', desc: 'Pagar na maquininha durante o atendimento' },
                      { id: 'cash', label: '💵 Dinheiro em Espécie', desc: 'Pagar em dinheiro presencialmente' },
                      { id: 'pay_at_shop', label: '🏢 Pagamento no Estabelecimento', desc: 'Acertar na recepção após o serviço' },
                      { id: 'other', label: '🔄 Outro', desc: 'Outra forma de pagamento combinada' }
                    ].map(pm => (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setSelectedPaymentMethod(pm.id as PaymentMethodType)}
                        className={`p-3.5 rounded-2xl border text-left transition-all ${
                          selectedPaymentMethod === pm.id
                            ? 'border-[#C5A059] bg-[#C5A059]/15 text-white font-bold ring-1 ring-[#C5A059]'
                            : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'
                        }`}
                      >
                        <div className="text-xs flex items-center justify-between">
                          <span>{pm.label}</span>
                          {selectedPaymentMethod === pm.id && <Check className="w-4 h-4 text-[#C5A059]" />}
                        </div>
                        <p className="text-[10px] text-gray-400 font-normal mt-0.5">{pm.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Footer Navegação Passo 4 */}
                <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={handleBookingSubmit}
                    className="w-full py-4 rounded-2xl accent-bg text-black font-extrabold text-xs uppercase tracking-widest hover:brightness-110 transition-all shadow-xl shadow-[#C5A059]/30 flex items-center justify-center space-x-2"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    <span>[ ✅ CONFIRMAR AGENDAMENTO ]</span>
                  </button>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setBookingStep(3)}
                      className="px-4 py-2.5 rounded-xl glass hover:bg-white/10 text-gray-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1 border border-white/10"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>← Voltar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowCancelModal(true)}
                      className="px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold uppercase tracking-wider flex items-center gap-1"
                    >
                      <X className="w-4 h-4" />
                      <span>✕ Cancelar</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODAL DE CONFIRMAÇÃO DE CANCELAMENTO DO AGENDAMENTO */}
          {showCancelModal && (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
              <div className="glass rounded-3xl p-6 sm:p-8 max-w-md w-full border-rose-500/30 bg-[#120A0D] text-center space-y-6 shadow-2xl relative">
                <div className="w-16 h-16 rounded-3xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto text-2xl">
                  ⚠️
                </div>

                <div className="space-y-2">
                  <h3 className="serif text-2xl font-bold text-white">Cancelar agendamento?</h3>
                  <p className="text-xs text-gray-300">
                    Suas escolhas serão descartadas.
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCancelModal(false)}
                    className="w-full py-3.5 rounded-2xl accent-bg text-black text-xs font-extrabold uppercase tracking-widest hover:brightness-110 transition-all shadow-lg shadow-[#C5A059]/20"
                  >
                    [ Continuar agendamento ]
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowCancelModal(false);
                      setBookingStep(1);
                    }}
                    className="w-full py-3 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-bold uppercase tracking-widest transition-all"
                  >
                    [ Sim, cancelar ]
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MEU BARBEIRO */}
      {activeTab === 'barbers' && (
        <div className="space-y-8 max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="accent-text text-xs font-bold tracking-[0.25em] uppercase block mb-2">
              Atendimento Exclusivo
            </span>
            <h3 className="serif text-3xl text-white font-bold">Meu Barbeiro</h3>
            <p className="text-xs text-gray-400 mt-2">
              Informações do profissional, especialidades, horário de atendimento, contato direto via WhatsApp e avaliações dos clientes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {barbers.map((barber) => {
              const rawPhone = barber.phone || shopConfig.whatsappNumber || '(82) 99999-9999';
              const cleanPhone = rawPhone.replace(/\D/g, '');
              const whatsappUrl = `https://api.whatsapp.com/send?phone=55${cleanPhone}&text=${encodeURIComponent(`Olá ${barber.name}, gostaria de tirar uma dúvida sobre os serviços.`)}`;

              return (
                <div key={barber.id} className="glass rounded-3xl p-6 sm:p-8 border-subtle flex flex-col justify-between space-y-6 relative overflow-hidden bg-gradient-to-br from-[#121018] to-[#0A090E] shadow-2xl">
                  {/* Foto, Nome, WhatsApp e Especialidades */}
                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
                      <img
                        src={barber.photoUrl}
                        alt={barber.name}
                        className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl object-cover border-2 border-[#C5A059] shadow-2xl shrink-0"
                      />
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-widest bg-[#C5A059]/20 text-[#C5A059] px-3 py-1 rounded-full border border-[#C5A059]/30">
                            {barber.specialty}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-widest bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full border border-emerald-500/30">
                            {barber.status === 'active' ? 'Ativo' : 'Disponível'}
                          </span>
                        </div>

                        <h4 className="serif text-2xl font-bold text-white">{barber.name}</h4>
                        <p className="text-xs text-gray-300 leading-relaxed">{barber.bio}</p>

                        {/* WhatsApp do barbeiro */}
                        <div className="pt-1">
                          <a
                            href={whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full text-xs font-bold transition-all"
                          >
                            <Send className="w-3.5 h-3.5 text-emerald-400" />
                            <span>WhatsApp: {rawPhone}</span>
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Horário de atendimento */}
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/10 space-y-2 text-xs">
                      <div className="flex items-center justify-between text-gray-300">
                        <span className="flex items-center gap-1.5 font-bold text-[#C5A059]">
                          <Clock className="w-4 h-4" /> Horário de Atendimento:
                        </span>
                        <span className="font-mono font-bold text-white">
                          {barber.workingHours?.start || '09:00'} às {barber.workingHours?.end || '19:00'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-gray-400 text-[11px] pt-1 border-t border-white/5">
                        <span>Dias de Funcionamento:</span>
                        <span className="text-gray-200 font-medium">
                          {barber.availableDays && barber.availableDays.length > 0
                            ? barber.availableDays.join(', ')
                            : 'Segunda a Sábado'}
                        </span>
                      </div>
                    </div>

                    {/* Avaliações */}
                    <div className="p-4 bg-amber-500/5 rounded-2xl border border-amber-500/20 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
                          <Star className="w-4 h-4 fill-amber-400 text-amber-400" /> Avaliações do Barbeiro
                        </span>
                        <span className="text-xs font-mono font-bold text-amber-400">
                          {barber.rating.toFixed(1)} / 5.0
                        </span>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-gray-300 font-mono">
                        <span>★ {barber.totalReviews} avaliações</span>
                        <span>• {barber.totalAppointmentsDone} cortes executados</span>
                      </div>

                      <div className="space-y-1.5 pt-1 text-[11px] text-gray-300 italic">
                        <p className="bg-black/20 p-2 rounded-xl">"Corte e barba excelentes, profissionalismo nota 10!"</p>
                        <p className="bg-black/20 p-2 rounded-xl">"Pontual e com excelente atendimento de visagismo."</p>
                      </div>
                    </div>
                  </div>

                  {/* Agendar Horário */}
                  <button
                    onClick={() => {
                      setSelectedBarberId(barber.id);
                      setActiveTab('booking');
                    }}
                    className="w-full accent-bg text-black py-3.5 rounded-2xl text-xs font-bold uppercase tracking-widest hover:brightness-110 shadow-lg shadow-[#C5A059]/20 flex items-center justify-center space-x-2"
                  >
                    <span>Agendar com {barber.name.split(' ')[0]}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: MY APPOINTMENTS */}
      {activeTab === 'history' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6">
            <div className="glass rounded-3xl p-8 flex flex-col justify-between border-subtle relative overflow-hidden min-h-[320px] bg-gradient-to-br from-[#121212] to-[#080808]">
              {activeAppointment ? (
                <>
                  <div>
                    <span className="accent-text text-[10px] font-bold tracking-[0.3em] uppercase block mb-4 flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                      <span>Próximo Atendimento Confirmado</span>
                    </span>
                    <h3 className="serif text-4xl text-white mb-2">{activeAppointment.serviceName}</h3>
                    <p className="sans text-sm text-gray-300">
                      Profissional: <span className="text-white font-medium">{activeAppointment.barberName}</span>
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Data: {activeAppointment.date.split('-').reverse().join('/')}
                    </p>
                  </div>

                  <div className="flex items-end justify-between mt-8 pt-6 border-t border-white/10">
                    <div>
                      <p className="text-5xl sans font-light tracking-tighter text-white font-mono">
                        {activeAppointment.timeSlot}
                      </p>
                      <div className="mt-2">
                        <span className={`text-[10px] px-3 py-1 rounded-full uppercase font-extrabold tracking-widest border inline-flex items-center gap-1.5 ${
                          activeAppointment.status === 'confirmed'
                            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-400'
                            : activeAppointment.status === 'in_progress'
                            ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-300'
                            : 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                        }`}>
                          {activeAppointment.status === 'confirmed' ? (
                            <>
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                              <span>🟢 Confirmado</span>
                            </>
                          ) : activeAppointment.status === 'in_progress' ? (
                            '✂️ Em Atendimento'
                          ) : (
                            <>
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                              <span>🟡 Aguardando confirmação</span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      {activeAppointment.status !== 'cancelled' && (
                        <button
                          onClick={() => setRescheduleAppId(activeAppointment.id)}
                          className="border border-white/20 hover:border-white/40 rounded-full px-4 py-2 text-[10px] uppercase font-bold tracking-widest text-white transition-all"
                        >
                          Reagendar
                        </button>
                      )}
                      {activeAppointment.status !== 'cancelled' && activeAppointment.status !== 'completed' && (
                        <button
                          onClick={() => cancelAppointment(activeAppointment.id)}
                          className="bg-red-900/20 text-red-400 hover:bg-red-900/40 rounded-full px-4 py-2 text-[10px] uppercase font-bold tracking-widest transition-all"
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center py-12">
                  <Calendar className="w-12 h-12 text-[#C5A059]/40 mb-3" />
                  <p className="serif text-2xl text-white">Nenhum agendamento ativo</p>
                  <p className="text-xs text-gray-400 max-w-xs mt-1">
                    Você não tem nenhum atendimento pendente no momento.
                  </p>
                  <button
                    onClick={() => setActiveTab('booking')}
                    className="mt-6 accent-bg text-black px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest"
                  >
                    Agendar Agora
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div className="glass rounded-3xl p-6 border-subtle space-y-4">
              <h3 className="serif text-xl text-white font-bold border-b border-white/10 pb-3 flex items-center justify-between">
                <span>Catálogo de Cortes & Serviços</span>
                <span className="text-xs font-sans text-[#C5A059] font-normal">{services.length} serviços disponíveis</span>
              </h3>
              <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                {services.map(s => (
                  <div key={s.id} className="p-3.5 bg-white/5 rounded-2xl border border-white/10 flex items-center justify-between hover:border-[#C5A059]/50 transition-all">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-bold text-white text-xs">{s.name}</h4>
                        {s.popular && (
                          <span className="text-[8px] bg-[#C5A059]/20 text-[#C5A059] px-2 py-0.5 rounded-full font-bold uppercase">Popular</span>
                        )}
                      </div>
                      <p className="text-[11px] text-gray-400 line-clamp-1">{s.description}</p>
                      <span className="text-[10px] text-gray-500 block">⏱️ {s.durationMinutes} minutos</span>
                    </div>
                    <div className="text-right space-y-1 shrink-0 ml-3">
                      <span className="font-mono font-bold text-[#C5A059] text-sm block">R$ {s.price.toFixed(2)}</span>
                      <button
                        onClick={() => {
                          setSelectedServiceId(s.id);
                          setActiveTab('booking');
                        }}
                        className="accent-bg text-black px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider hover:brightness-110"
                      >
                        Agendar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <h3 className="serif text-2xl text-white font-light border-b border-subtle pb-3">
              Histórico de Atendimentos & Avaliações
            </h3>

            {myAppointments.length === 0 ? (
              <p className="text-xs text-gray-500 italic py-4">Nenhum histórico registrado.</p>
            ) : (
              <div className="space-y-3">
                {myAppointments.map((app) => (
                  <div key={app.id} className="glass rounded-2xl p-5 flex flex-col space-y-3 border-subtle">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-white">{app.serviceName}</h4>
                        <p className="text-xs text-gray-400">
                          {app.date.split('-').reverse().join('/')} às {app.timeSlot} • Barbeiro: {app.barberName}
                        </p>
                        <p className="text-[11px] text-[#C5A059] mt-1 font-mono">
                          R$ {app.servicePrice.toFixed(2)}
                        </p>
                      </div>

                      <span className={`text-[10px] px-3 py-1 rounded-full uppercase font-bold tracking-widest border ${
                        app.status === 'completed'
                          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                          : app.status === 'cancelled'
                          ? 'border-red-500/40 bg-red-500/10 text-red-400'
                          : 'border-amber-500/40 bg-amber-500/10 text-amber-400'
                      }`}>
                        {app.status === 'completed' ? 'Concluído' : app.status === 'cancelled' ? 'Cancelado' : 'Confirmado'}
                      </span>
                    </div>

                    {/* Notice for Cancelled Appointment by Shop Block */}
                    {app.status === 'cancelled' && (
                      <div className="pt-2 border-t border-white/5 space-y-2">
                        <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs space-y-1">
                          <p className="font-bold flex items-center space-x-1.5 text-amber-300">
                            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                            <span>⚠️ Este horário foi cancelado pelo estabelecimento. Por favor, escolha outro horário disponível.</span>
                          </p>
                          {app.cancellationReason && (
                            <p className="text-[11px] text-gray-300 pl-5">
                              Motivo: {app.cancellationReason}
                            </p>
                          )}
                          <div className="pt-1 pl-5">
                            <button
                              onClick={() => {
                                setSelectedBarberId(app.barberId);
                                setSelectedServiceId(app.serviceId);
                                setActiveTab('booking');
                              }}
                              className="px-3 py-1.5 rounded-lg accent-bg text-black font-extrabold text-[10px] uppercase tracking-wider hover:brightness-110 inline-flex items-center space-x-1"
                            >
                              <span>Reagendar para outro horário</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Rating Section for Completed Appointment */}
                    {app.status === 'completed' && (
                      <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                        {app.rating ? (
                          <div className="flex items-center space-x-1 text-xs text-amber-400">
                            {[1, 2, 3, 4, 5].map(s => (
                              <Star key={s} className={`w-3.5 h-3.5 ${s <= app.rating! ? 'fill-amber-400' : 'text-gray-600'}`} />
                            ))}
                            <span className="text-gray-300 ml-2 italic">"{app.reviewComment || 'Excelente!'}"</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setRatingAppId(app.id);
                              setStarCount(5);
                              setReviewComment('');
                            }}
                            className="text-[11px] accent-text font-bold uppercase tracking-wider hover:underline flex items-center gap-1"
                          >
                            <Star className="w-3.5 h-3.5" /> Avaliar este atendimento
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: SMART WAITLIST */}
      {activeTab === 'waitlist' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-12">
            <OccupancyBadge showDetails className="w-full" />
          </div>

          <div className="lg:col-span-7 glass rounded-3xl p-8 sm:p-10 flex flex-col items-center justify-center text-center border-subtle relative overflow-hidden">
            <span className="text-[11px] text-gray-400 uppercase tracking-[0.3em] block mb-4">
              Fila de Espera Digital em Tempo Real
            </span>

            <div className="relative inline-block my-4">
              <svg className="w-48 h-48 transform -rotate-90">
                <circle cx="96" cy="96" r="88" stroke="rgba(255,255,255,0.05)" strokeWidth="6" fill="none" />
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="#C5A059"
                  strokeWidth="6"
                  fill="none"
                  strokeDasharray="552.9"
                  strokeDashoffset={myWaitEntry ? 552.9 - (552.9 * (1 / (myWaitEntry.position || 1))) : 400}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="serif text-6xl font-light text-white font-mono">
                  {myWaitEntry ? `0${myWaitEntry.position}` : '01'}
                </span>
                <span className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">Sua Posição na Fila</span>
              </div>
            </div>

            <p className="text-xl serif italic mt-6 accent-text">
              ⏱️ Tempo Estimado: ~{myWaitEntry ? myWaitEntry.estimatedMinutes : 15} minutos
            </p>

            <p className="text-xs text-gray-300 max-w-sm mt-2 sans">
              Clientes à sua frente: <span className="font-bold text-white font-mono">{myWaitEntry ? myWaitEntry.position - 1 : 0} clientes</span>.
            </p>

            {myWaitEntry ? (
              <div className="mt-8 flex space-x-3">
                <button
                  onClick={() => leaveWaitlist(myWaitEntry.id)}
                  className="px-6 py-2.5 rounded-full border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs uppercase font-bold tracking-widest"
                >
                  Sair da Fila
                </button>
              </div>
            ) : (
              <button
                onClick={handleJoinWaitlistSubmit}
                className="mt-8 accent-bg text-black px-8 py-3 rounded-full text-xs font-bold tracking-widest uppercase hover:brightness-110 shadow-lg shadow-[#C5A059]/20"
              >
                Entrar na Fila de Espera Agora
              </button>
            )}
          </div>

          <div className="lg:col-span-5 bg-[#0A0A0A] p-8 rounded-3xl border border-subtle flex flex-col">
            <h5 className="text-[10px] text-gray-400 uppercase tracking-[0.2em] border-b border-subtle pb-4 mb-6">
              Sequência Anonimizada da Fila
            </h5>

            <div className="space-y-4 flex-1">
              {waitlist.map((w) => {
                const isMe = w.phone === clientPhone;
                return (
                  <div
                    key={w.id}
                    className={`flex items-center justify-between p-3.5 rounded-2xl transition-all ${
                      isMe
                        ? 'accent-text bg-white/5 border border-[#C5A059]/30 font-bold'
                        : 'text-gray-300 bg-white/5'
                    }`}
                  >
                    <span className="sans text-xs tracking-widest font-mono">
                      {isMe ? `VOCÊ (${w.anonymousId})` : w.anonymousId}
                    </span>

                    <span className="text-[10px] px-2.5 py-1 rounded uppercase font-bold tracking-wider bg-white/10 text-[#C5A059]">
                      Posição #{w.position}
                    </span>
                  </div>
                );
              })}
            </div>
            
            <p className="text-[10px] text-gray-500 text-center mt-6">
              🔒 Por razões de privacidade e segurança, nomes e valores não são exibidos na lista.
            </p>
          </div>
        </div>
      )}

      {/* TAB: PERFIL DO CLIENTE */}
      {activeTab === 'profile' && (
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Top Header Card - Dados Pessoais */}
          <div className="glass rounded-3xl p-6 sm:p-8 border-subtle relative overflow-hidden bg-gradient-to-r from-[#121018] to-[#0A090E] space-y-6 shadow-2xl">
            <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
              <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-5 text-center sm:text-left">
                <img
                  src={clientProfile?.photoUrl || currentClientSession?.photoUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80'}
                  alt={clientName}
                  className="w-24 h-24 rounded-3xl object-cover border-2 border-[#C5A059] shadow-2xl"
                />
                <div className="space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#C5A059] block">
                    Dados Pessoais
                  </span>
                  <h3 className="serif text-3xl font-bold text-white">{clientName || 'Cliente Viny'}</h3>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs text-gray-300 font-mono pt-1">
                    <span>📞 {clientPhone || 'Não informado'}</span>
                    <span className="hidden sm:inline">•</span>
                    <span>✉️ {clientProfile?.email || 'cliente@barbearia.com'}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={logoutClient}
                className="px-5 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-2xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all shrink-0"
              >
                <LogOut className="w-4 h-4" />
                <span>Sair da conta</span>
              </button>
            </div>

            {/* Grid de Acesso Direto do Perfil */}
            <div className="pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => setActiveTab('booking')}
                className="p-4 rounded-2xl bg-[#C5A059] hover:bg-[#b08c48] text-black text-xs font-bold transition-all flex flex-col items-center justify-center gap-2 text-center shadow-lg shadow-[#C5A059]/20"
              >
                <Calendar className="w-5 h-5 text-black" />
                <span className="font-extrabold uppercase">Agendar Horário</span>
              </button>

              <button
                onClick={() => setProfileSubTab('agendas')}
                className={`p-4 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-2 text-center ${
                  profileSubTab === 'agendas' ? 'bg-[#C5A059]/20 border-[#C5A059] text-[#C5A059]' : 'glass border-white/10 text-white hover:bg-white/10'
                }`}
              >
                <Clock className="w-5 h-5 text-[#C5A059]" />
                <span>Histórico de Agendamentos</span>
              </button>

              <button
                onClick={() => setProfileSubTab('edit_profile')}
                className={`p-4 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-2 text-center ${
                  profileSubTab === 'edit_profile' ? 'bg-[#C5A059]/20 border-[#C5A059] text-[#C5A059]' : 'glass border-white/10 text-white hover:bg-white/10'
                }`}
              >
                <User className="w-5 h-5 text-[#C5A059]" />
                <span>Editar Perfil</span>
              </button>
            </div>
          </div>

          {/* Sub Navegação do Perfil */}
          <div className="flex overflow-x-auto gap-2 p-1.5 bg-[#14121C] rounded-2xl border border-white/10">
            <button
              onClick={() => setProfileSubTab('edit_profile')}
              className={`px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all flex items-center gap-2 ${
                profileSubTab === 'edit_profile' ? 'accent-bg text-black shadow-lg' : 'text-gray-400 hover:text-white'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Editar Perfil</span>
            </button>

            <button
              onClick={() => setProfileSubTab('agendas')}
              className={`px-5 py-3 rounded-xl text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all flex items-center gap-2 ${
                profileSubTab === 'agendas' ? 'accent-bg text-black shadow-lg' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Histórico de Agendamentos ({myAppointments.length})</span>
            </button>
          </div>

          {/* SUBTAB: HISTÓRICO DE AGENDAMENTOS */}
          {profileSubTab === 'agendas' && (
            <div className="space-y-6">
              <h4 className="serif text-2xl text-white font-light">Histórico de Agendamentos</h4>

              {myAppointments.length === 0 ? (
                <div className="glass rounded-3xl p-8 text-center text-gray-400 space-y-3">
                  <Calendar className="w-10 h-10 mx-auto text-[#C5A059]/40" />
                  <p className="serif text-xl text-white">Nenhum agendamento encontrado</p>
                  <button
                    onClick={() => setActiveTab('booking')}
                    className="accent-bg text-black px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest"
                  >
                    Agendar Horário Agora
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {myAppointments.map((app) => (
                    <div key={app.id} className="glass rounded-3xl p-6 border-subtle space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <h5 className="serif text-xl font-bold text-white">{app.serviceName}</h5>
                            <span className={`text-[10px] px-3 py-1 rounded-full uppercase font-extrabold tracking-widest border flex items-center gap-1.5 ${
                              app.status === 'confirmed'
                                ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-400 shadow-sm shadow-emerald-500/20'
                                : app.status === 'completed'
                                ? 'border-blue-500/40 bg-blue-500/10 text-blue-400'
                                : app.status === 'cancelled'
                                ? 'border-red-500/40 bg-red-500/10 text-red-400'
                                : 'border-amber-500/50 bg-amber-500/15 text-amber-300 shadow-sm shadow-amber-500/20'
                            }`}>
                              {app.status === 'confirmed' ? (
                                <>
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                  <span>🟢 Confirmado</span>
                                </>
                              ) : app.status === 'completed' ? (
                                'Concluído'
                              ) : app.status === 'cancelled' ? (
                                '🔴 Cancelado'
                              ) : (
                                <>
                                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span>
                                  <span>🟡 Aguardando confirmação</span>
                                </>
                              )}
                            </span>
                          </div>
                          <p className="text-xs text-gray-300 mt-1.5">
                            📅 {app.date.split('-').reverse().join('/')} às <strong className="text-[#C5A059]">{app.timeSlot}</strong> • Profissional: {app.barberName}
                          </p>
                          {app.status === 'confirmed' && app.confirmedAt && (
                            <p className="text-[11px] text-emerald-400/90 mt-1 flex items-center gap-1 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Confirmado em {new Date(app.confirmedAt).toLocaleDateString('pt-BR')} às {new Date(app.confirmedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                            </p>
                          )}
                        </div>

                        <div className="text-right">
                          <p className="serif text-2xl font-bold text-white">R$ {app.servicePrice.toFixed(2)}</p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs text-gray-400 italic font-medium">
                          {(app.status === 'pending' || app.status === 'pending_confirmation') && (
                            <span className="text-amber-300/90 flex items-center gap-1">
                              🟡 Agendamento enviado ao barbeiro. Aguardando confirmação no sistema.
                            </span>
                          )}
                          {app.status === 'confirmed' && (
                            <span className="text-emerald-400/90 flex items-center gap-1">
                              🟢 Agendamento confirmado pelo barbeiro!
                            </span>
                          )}
                          {app.status === 'cancelled' && (
                            <span className="text-red-400/90 flex items-center gap-1">
                              🔴 Agendamento cancelado.
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          {app.status !== 'cancelled' && (
                            <button
                              onClick={() => setRescheduleAppId(app.id)}
                              className="px-4 py-2 glass hover:bg-white/10 text-white rounded-xl text-xs font-bold uppercase tracking-wider border border-white/20 transition-all"
                            >
                              Reagendar
                            </button>
                          )}
                          {app.status !== 'cancelled' && app.status !== 'completed' && (
                            <button
                              onClick={() => cancelAppointment(app.id)}
                              className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl text-xs font-bold uppercase tracking-wider border border-red-500/30 transition-all"
                            >
                              Cancelar
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SUBTAB: EDITAR PERFIL */}
          {profileSubTab === 'edit_profile' && (
            <div className="glass rounded-3xl p-8 border-subtle space-y-6">
              <div className="border-b border-subtle pb-4">
                <span className="accent-text text-[10px] font-bold tracking-[0.25em] uppercase block mb-1">
                  Dados Pessoais
                </span>
                <h4 className="serif text-2xl text-white font-bold">Editar Perfil do Cliente</h4>
                <p className="text-xs text-gray-400">Atualize suas informações para um atendimento personalizado.</p>
              </div>

              {profileSavedToast && (
                <div className="p-3 bg-emerald-500/20 border border-emerald-500 text-emerald-400 rounded-2xl text-center text-xs font-bold">
                  {profileSavedToast}
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = updateClientProfile({
                    name: editName,
                    phone: editPhone,
                    whatsapp: editWhatsapp,
                    photoUrl: editPhoto,
                    address: editAddress,
                    number: editNumber,
                    neighborhood: editNeighborhood,
                    city: editCity,
                    state: editState,
                    birthdate: editBirthdate,
                    preferences: editPreferences,
                    observations: editObservations
                  });
                  setProfileSavedToast(res.message);
                  setTimeout(() => setProfileSavedToast(''), 3000);
                }}
                className="space-y-6"
              >
                {/* Photo Upload with ImageUploadInput */}
                <ImageUploadInput
                  label="Foto de Perfil (Upload do Dispositivo ou URL)"
                  value={editPhoto}
                  onChange={setEditPhoto}
                  placeholder="Selecione um arquivo de foto no seu dispositivo ou cole o link..."
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      Nome Completo *
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      required
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      Telefone Principal *
                    </label>
                    <input
                      type="text"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      required
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      WhatsApp
                    </label>
                    <input
                      type="text"
                      value={editWhatsapp}
                      onChange={(e) => setEditWhatsapp(e.target.value)}
                      placeholder="(82) 99999-9999"
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      Data de Nascimento
                    </label>
                    <input
                      type="date"
                      value={editBirthdate}
                      onChange={(e) => setEditBirthdate(e.target.value)}
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      Endereço / Logradouro
                    </label>
                    <input
                      type="text"
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                      placeholder="Rua, Avenida..."
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      Número
                    </label>
                    <input
                      type="text"
                      value={editNumber}
                      onChange={(e) => setEditNumber(e.target.value)}
                      placeholder="123"
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      Bairro
                    </label>
                    <input
                      type="text"
                      value={editNeighborhood}
                      onChange={(e) => setEditNeighborhood(e.target.value)}
                      placeholder="Ponta Verde"
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      Cidade
                    </label>
                    <input
                      type="text"
                      value={editCity}
                      onChange={(e) => setEditCity(e.target.value)}
                      placeholder="Maceió"
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      Estado (UF)
                    </label>
                    <input
                      type="text"
                      value={editState}
                      onChange={(e) => setEditState(e.target.value)}
                      placeholder="AL"
                      className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                    Preferências de Corte / Estilo
                  </label>
                  <textarea
                    value={editPreferences}
                    onChange={(e) => setEditPreferences(e.target.value)}
                    placeholder="Ex: Taper fade baixo, tesoura no topo, barba degradê..."
                    className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full accent-bg text-black py-4 rounded-2xl text-xs font-bold uppercase tracking-widest hover:brightness-110 shadow-xl shadow-[#C5A059]/20"
                >
                  Salvar Alterações do Perfil
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* QUICK SPONTANEOUS BOOKING MODAL (Sem cadastro prévio) */}
      {showQuickBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0E0C15] border border-[#C5A059] rounded-3xl p-8 w-full max-w-md text-white space-y-6 shadow-2xl">
            <div className="text-center">
              <span className="accent-text text-[10px] font-bold tracking-[0.25em] uppercase block mb-1">
                Agendamento Rápido Instantâneo
              </span>
              <h3 className="serif text-2xl font-bold">Finalizar Agendamento</h3>
              <p className="text-xs text-gray-300 mt-1">
                Informe apenas seu nome e WhatsApp para confirmar e agendar.
              </p>
            </div>

            <div className="p-4 bg-white/5 rounded-2xl border border-white/10 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-400">Barbeiro:</span>
                <span className="font-bold text-white">{barbers.find(b => b.id === selectedBarberId)?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Serviço:</span>
                <span className="font-bold text-white">{services.find(s => s.id === selectedServiceId)?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Data & Horário:</span>
                <span className="font-bold text-[#C5A059]">{selectedDate.split('-').reverse().join('/')} às {selectedTimeSlot}</span>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!quickName || !quickPhone) return;
                executeBookingCreation(quickName, quickPhone);
              }}
              className="space-y-4"
            >
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                  Seu Nome Completo *
                </label>
                <input
                  type="text"
                  value={quickName}
                  onChange={(e) => setQuickName(e.target.value)}
                  placeholder="Ex: Marcos Santos"
                  required
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                  Seu Número de Celular / WhatsApp *
                </label>
                <input
                  type="text"
                  value={quickPhone}
                  onChange={(e) => setQuickPhone(e.target.value)}
                  placeholder="(82) 99999-9999"
                  required
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-[#C5A059]"
                />
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowQuickBookingModal(false)}
                  className="w-1/2 py-3 rounded-full border border-white/20 text-xs font-bold uppercase text-gray-300"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-3 rounded-full accent-bg text-black font-bold text-xs uppercase tracking-widest hover:brightness-110"
                >
                  Confirmar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RATING MODAL */}
      {ratingAppId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-[#0E0E0E] border border-[#C5A059] rounded-3xl p-8 w-full max-w-md text-white space-y-6">
            <div className="text-center">
              <Star className="w-10 h-10 fill-amber-400 text-amber-400 mx-auto mb-2" />
              <h3 className="serif text-2xl font-bold">Avaliar Atendimento</h3>
              <p className="text-xs text-gray-400">Sua opinião é fundamental para a Barbearia do Viny!</p>
            </div>

            <div className="flex justify-center space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setStarCount(star)}
                  className="p-1 text-2xl hover:scale-125 transition-transform"
                >
                  <Star className={`w-8 h-8 ${star <= starCount ? 'fill-amber-400 text-amber-400' : 'text-gray-600'}`} />
                </button>
              ))}
            </div>

            <textarea
              placeholder="Escreva um comentário sobre seu corte ou barboterapia..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="w-full bg-[#1A1A1A] border border-white/10 rounded-2xl p-4 text-xs text-white focus:outline-none focus:border-[#C5A059]"
            />

            <div className="flex space-x-3">
              <button
                type="button"
                onClick={() => setRatingAppId(null)}
                className="w-1/2 py-3 rounded-full border border-white/20 text-xs font-bold uppercase"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  submitAppointmentRating(ratingAppId, starCount, reviewComment);
                  setRatingAppId(null);
                }}
                className="w-1/2 py-3 rounded-full accent-bg text-black font-bold text-xs uppercase"
              >
                Enviar Avaliação
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CLIENT AUTH MODAL (EXCLUSIVAMENTE CELULAR COM OTP SMS) */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-[#0D0B12] border border-[#C5A059]/40 rounded-3xl p-8 shadow-2xl text-white">
            <div className="flex flex-col items-center text-center mb-6">
              <Logo size="lg" showText={false} className="mb-3" />
              <span className="text-[10px] font-bold tracking-[0.25em] uppercase accent-text mb-1">
                Acesso do Cliente • {shopConfig.tenantName}
              </span>
              <h3 className="serif text-2xl text-white font-light">
                Autenticação do Cliente
              </h3>
            </div>

            {/* Mode Switcher: "Já sou cliente" vs "Novo cliente" */}
            <div className="flex bg-[#14121C] p-1 rounded-xl mb-6 border border-white/10">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('existing');
                  setOtpStep(false);
                  setAuthError('');
                }}
                className={`w-1/2 py-2.5 text-xs font-bold uppercase rounded-lg transition-all ${
                  authTab === 'existing' ? 'accent-bg text-black shadow' : 'text-gray-400 hover:text-white'
                }`}
              >
                Já sou cliente
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('new');
                  setOtpStep(false);
                  setAuthError('');
                }}
                className={`w-1/2 py-2.5 text-xs font-bold uppercase rounded-lg transition-all ${
                  authTab === 'new' ? 'accent-bg text-black shadow' : 'text-gray-400 hover:text-white'
                }`}
              >
                Novo cliente
              </button>
            </div>

            {/* OTP Toast Notification Simulation */}
            {otpMessageToast && (
              <div className="mb-4 p-3 bg-[#C5A059]/15 border border-[#C5A059] rounded-xl text-center text-xs font-mono font-bold text-[#C5A059]">
                {otpMessageToast}
              </div>
            )}

            {!otpStep ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                {authTab === 'new' && (
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                      Nome Completo *
                    </label>
                    <input
                      type="text"
                      value={inputName}
                      onChange={(e) => setInputName(e.target.value)}
                      placeholder="Ex: João Silva"
                      required
                      className="w-full bg-[#14121C] border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>
                )}

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1">
                    Número do Celular (WhatsApp) *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={inputPhone}
                      onChange={(e) => setInputPhone(e.target.value)}
                      placeholder="(82) 99999-9999"
                      required
                      className="w-full bg-[#14121C] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-xs text-white focus:outline-none focus:border-[#C5A059] font-mono"
                    />
                  </div>
                </div>

                {authTab === 'new' && (
                  <ImageUploadInput
                    label="Foto de Perfil (Upload do Dispositivo ou URL)"
                    value={inputPhoto}
                    onChange={setInputPhoto}
                    placeholder="Sua foto ou avatar..."
                  />
                )}

                {authError && (
                  <p className="text-xs text-red-400 bg-red-950/40 p-2.5 rounded-xl border border-red-800/40">
                    {authError}
                  </p>
                )}

                <div className="flex space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAuthModal(false)}
                    className="w-1/3 py-3.5 rounded-full border border-white/20 text-xs font-bold uppercase text-gray-300"
                  >
                    Fechar
                  </button>
                  <button
                    type="submit"
                    className="w-2/3 py-3.5 rounded-full accent-bg text-black font-bold text-xs uppercase tracking-widest transition-all shadow-lg shadow-[#C5A059]/20 hover:brightness-110"
                  >
                    {authTab === 'existing' ? 'Enviar Código SMS' : 'Cadastrar e Enviar Código'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div className="text-center">
                  <p className="text-xs text-gray-300">
                    Digite o código de 4 dígitos enviado por SMS para <span className="font-mono text-[#C5A059]">{inputPhone}</span>:
                  </p>

                  <input
                    type="text"
                    maxLength={4}
                    value={inputOtpCode}
                    onChange={(e) => setInputOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="• • • •"
                    autoFocus
                    className="w-full my-4 bg-[#14121C] border border-[#C5A059] rounded-2xl py-4 text-center text-3xl font-mono tracking-[0.5em] text-[#C5A059] focus:outline-none"
                  />
                </div>

                {authError && (
                  <p className="text-xs text-red-400 text-center bg-red-950/40 p-2.5 rounded-xl border border-red-800/40">
                    {authError}
                  </p>
                )}

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setOtpStep(false)}
                    className="w-1/2 py-3 rounded-full border border-white/20 text-xs font-bold uppercase text-gray-300"
                  >
                    Voltar
                  </button>
                  <button
                    type="submit"
                    disabled={inputOtpCode.length < 4}
                    className="w-1/2 py-3 rounded-full accent-bg text-black font-bold text-xs uppercase tracking-widest"
                  >
                    Confirmar
                  </button>
                </div>
              </form>
            )}
          </div>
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

      {/* Reschedule Modal */}
      {rescheduleAppId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-[#0E0E0E] border border-white/20 rounded-3xl p-6 w-full max-w-md text-white">
            <h3 className="serif text-2xl mb-4">Reagendar Atendimento</h3>
            <div className="space-y-4">
              <div>
                <label className="text-xs uppercase tracking-widest text-gray-400 block mb-1">Nova Data</label>
                <input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs uppercase tracking-widest text-gray-400 block mb-1">Novo Horário</label>
                <select
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl p-3 text-sm text-white"
                >
                  {availableSlots.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setRescheduleAppId(null)}
                className="px-4 py-2 rounded-full border border-white/20 text-xs uppercase"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  const res = rescheduleAppointment(rescheduleAppId, rescheduleDate, rescheduleTime);
                  alert(res.message);
                  setRescheduleAppId(null);
                }}
                className="px-6 py-2 rounded-full accent-bg text-black text-xs font-bold uppercase"
              >
                Salvar Reagendamento
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Success Confirmation Modal */}
      {bookingSuccessModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0E1511] border-2 border-emerald-500/50 rounded-3xl p-6 sm:p-8 max-w-lg w-full text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center mx-auto text-emerald-400 animate-bounce">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full inline-block mb-2">
                  🟡 Aguardando Confirmação do Barbeiro
                </span>
                <h3 className="serif text-3xl font-bold text-white">
                  {bookingSuccessModal.type === 'appointment' ? 'Agendamento Solicitado! 💈' : 'Entrada na Fila Confirmada! ⏳'}
                </h3>
                <p className="text-xs text-gray-300 mt-2">
                  Seu agendamento foi enviado automaticamente ao barbeiro. Assim que ele confirmar pelo painel do sistema, seu histórico será atualizado em verde!
                </p>
              </div>

              {/* Summary Details */}
              <div className="bg-[#121E17] border border-emerald-500/30 rounded-2xl p-4 text-left space-y-2.5 text-xs text-emerald-100">
                <div className="flex justify-between border-b border-emerald-500/20 pb-2">
                  <span className="text-gray-400">👤 Cliente:</span>
                  <span className="font-bold text-white">{bookingSuccessModal.clientName}</span>
                </div>
                <div className="flex justify-between border-b border-emerald-500/20 pb-2">
                  <span className="text-gray-400">👨💼 Barbeiro:</span>
                  <span className="font-bold text-[#C5A059]">{bookingSuccessModal.barberName}</span>
                </div>
                <div className="flex justify-between border-b border-emerald-500/20 pb-2">
                  <span className="text-gray-400">✂️ Serviço:</span>
                  <span className="font-bold text-white">{bookingSuccessModal.serviceName}</span>
                </div>
                {bookingSuccessModal.type === 'appointment' ? (
                  <>
                    <div className="flex justify-between border-b border-emerald-500/20 pb-2">
                      <span className="text-gray-400">📅 Data & Horário:</span>
                      <span className="font-bold text-emerald-400">
                        {bookingSuccessModal.date?.split('-').reverse().join('/')} às {bookingSuccessModal.timeSlot}
                      </span>
                    </div>
                    {bookingSuccessModal.price !== undefined && (
                      <div className="flex justify-between border-b border-emerald-500/20 pb-2">
                        <span className="text-gray-400">💰 Valor:</span>
                        <span className="font-bold text-emerald-400 font-mono">R$ {bookingSuccessModal.price.toFixed(2)}</span>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex justify-between border-b border-emerald-500/20 pb-2">
                    <span className="text-gray-400">📍 Posição na Fila:</span>
                    <span className="font-bold text-amber-400 font-mono">#{bookingSuccessModal.position}º lugar</span>
                  </div>
                )}
                <div className="flex justify-between pt-1">
                  <span className="text-gray-400">Status no Sistema:</span>
                  <span className="font-bold text-amber-400 uppercase tracking-wider">🟡 Aguardando confirmação</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 space-y-3">
                <button
                  onClick={() => {
                    const cleanPhone = (bookingSuccessModal.barberPhone || shopConfig.whatsappNumber || '').replace(/\D/g, '');
                    const targetPhone = (cleanPhone.startsWith('55') && cleanPhone.length >= 12) ? cleanPhone : `55${cleanPhone}`;
                    const defaultMsg = `Olá, barbeiro ${bookingSuccessModal.barberName}! Solicitei um agendamento de ${bookingSuccessModal.serviceName} para ${bookingSuccessModal.date?.split('-').reverse().join('/')} às ${bookingSuccessModal.timeSlot}.`;
                    const msg = bookingSuccessModal.barberMessage || defaultMsg;
                    const url = `https://api.whatsapp.com/send?phone=${targetPhone}&text=${encodeURIComponent(msg)}`;
                    window.open(url, '_blank');
                  }}
                  className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-widest flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/25 transition-all hover:scale-[1.01]"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Enviar para o Barbeiro no WhatsApp</span>
                </button>

                <button
                  onClick={() => {
                    setBookingSuccessModal(prev => ({ ...prev, isOpen: false }));
                    setActiveTab('profile');
                    setProfileSubTab('agendas');
                  }}
                  className="w-full py-3 rounded-2xl border border-white/20 text-xs font-bold uppercase tracking-widest text-gray-300 hover:bg-white/10 transition-all"
                >
                  Concluir e Ver Meus Agendamentos
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: PAGAMENTO PIX EM TEMPO REAL */}
      {pixPaymentModal?.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-[#0E0C12] border border-[#C5A059]/40 rounded-3xl shadow-2xl p-6 text-white space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center space-x-2">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="serif text-lg font-bold text-white">Pagamento PIX Instantâneo</h3>
                  <p className="text-[10px] text-gray-400">Confirmação em tempo real com lançamento no Caixa</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPixPaymentModal(null)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Valor & Resumo */}
            <div className="bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-2xl p-4 text-center space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-widest text-gray-400">Valor Total a Pagar</span>
              <div className="text-3xl font-mono font-extrabold text-[#C5A059]">
                R$ {pixPaymentModal.price.toFixed(2)}
              </div>
              <div className="grid grid-cols-2 gap-2 text-left pt-2 border-t border-white/10 text-[11px] text-gray-300">
                <div><span className="text-gray-500 block text-[9px] uppercase font-bold">Cliente</span>{pixPaymentModal.clientName}</div>
                <div><span className="text-gray-500 block text-[9px] uppercase font-bold">Serviço</span>{pixPaymentModal.serviceName}</div>
                <div><span className="text-gray-500 block text-[9px] uppercase font-bold">Barbeiro</span>{pixPaymentModal.barberName}</div>
                <div><span className="text-gray-500 block text-[9px] uppercase font-bold">Data/Hora</span>{pixPaymentModal.date.split('-').reverse().join('/')} às {pixPaymentModal.timeSlot}</div>
              </div>
            </div>

            {/* Visual QR Code Container */}
            <div className="bg-white p-4 rounded-2xl text-center flex flex-col items-center justify-center space-y-2 shadow-inner">
              <div className="w-44 h-44 bg-gray-900 rounded-xl p-2 flex items-center justify-center relative overflow-hidden group">
                <svg viewBox="0 0 100 100" className="w-full h-full text-white fill-current">
                  <path d="M0,0 h30 v30 h-30 z M10,10 h10 v10 h-10 z M70,0 h30 v30 h-30 z M80,10 h10 v10 h-10 z M0,70 h30 v30 h-30 z M10,80 h10 v10 h-10 z M35,5 h10 v10 h-10 z M50,5 h15 v5 h-15 z M40,20 h10 v15 h-10 z M60,20 h10 v10 h-10 z M5,35 h20 v10 h-20 z M35,35 h15 v15 h-15 z M55,35 h20 v10 h-20 z M80,35 h15 v20 h-15 z M5,55 h15 v10 h-15 z M25,55 h10 v20 h-10 z M45,55 h20 v10 h-20 z M70,60 h25 v10 h-25 z M35,75 h15 v20 h-15 z M55,75 h20 v10 h-20 z M80,80 h15 v15 h-15 z" />
                </svg>
                <div className="absolute inset-0 bg-[#0E0C12]/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-[10px] text-[#C5A059] font-bold uppercase tracking-wider px-2 py-1 border border-[#C5A059]/40 rounded-lg">PIX Copia e Cola</span>
                </div>
              </div>
              <p className="text-[11px] font-bold text-gray-800">
                Aabra o app do seu banco e escaneie o código
              </p>
            </div>

            {/* PIX Copia e Cola */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400 block">
                Código PIX Copia e Cola
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  readOnly
                  value={pixPaymentModal.pixCode}
                  className="w-full bg-[#14121C] border border-white/10 rounded-xl px-3 py-2.5 text-[11px] font-mono text-gray-300 truncate focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(pixPaymentModal.pixCode);
                    setPixPaymentModal({ ...pixPaymentModal, copied: true });
                    setTimeout(() => {
                      if (pixPaymentModal) setPixPaymentModal(p => p ? ({ ...p, copied: false }) : null);
                    }, 3000);
                  }}
                  className="px-4 py-2.5 bg-[#C5A059]/20 hover:bg-[#C5A059]/30 text-[#C5A059] border border-[#C5A059]/40 rounded-xl text-xs font-bold whitespace-nowrap flex items-center space-x-1.5 transition-all"
                >
                  {pixPaymentModal.copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Status do Pagamento Banner */}
            <div className={`p-3 rounded-2xl border text-xs leading-relaxed ${
              pixPaymentModal.isConfirmed
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
            }`}>
              <div className="flex items-center space-x-2 font-bold mb-1">
                {pixPaymentModal.isConfirmed ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>🟢 Pagamento Confirmado e Lançado no Caixa!</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-4 h-4 text-amber-400 animate-spin" />
                    <span>🟡 Aguardando Confirmação da Transação...</span>
                  </>
                )}
              </div>
              <p className="text-[10px] text-gray-400">
                {pixPaymentModal.isConfirmed
                  ? 'O valor do serviço foi creditado e registrado com sucesso no Caixa Oficial da Barbearia.'
                  : 'O agendamento foi registrado como receita prevista. Ao confirmar o pagamento abaixo, o valor será transferido para o Caixa.'}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 space-y-2">
              {!pixPaymentModal.isConfirmed ? (
                <button
                  type="button"
                  disabled={pixPaymentModal.isVerifying}
                  onClick={() => {
                    setPixPaymentModal(p => p ? ({ ...p, isVerifying: true }) : null);
                    setTimeout(() => {
                      updateAppointmentPaymentStatus(
                        pixPaymentModal.appointmentId,
                        'pix',
                        'paid',
                        pixPaymentModal.price
                      );
                      setPixPaymentModal(p => p ? ({ ...p, isVerifying: false, isConfirmed: true }) : null);

                      setTimeout(() => {
                        const targetBarberPhone = pixPaymentModal.targetBarberPhone;
                        const targetBarberMsg = pixPaymentModal.targetBarberMsg;
                        const clientName = pixPaymentModal.clientName;
                        const barberName = pixPaymentModal.barberName;
                        const serviceName = pixPaymentModal.serviceName;
                        const date = pixPaymentModal.date;
                        const timeSlot = pixPaymentModal.timeSlot;
                        const price = pixPaymentModal.price;

                        setPixPaymentModal(null);

                        setBookingSuccessModal({
                          isOpen: true,
                          type: 'appointment',
                          clientName,
                          barberName,
                          serviceName,
                          date,
                          timeSlot,
                          price,
                          barberPhone: targetBarberPhone,
                          barberMessage: targetBarberMsg
                        });

                        setActiveTab('profile');
                        setProfileSubTab('agendas');
                      }, 1500);
                    }, 1200);
                  }}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 text-black font-extrabold text-xs uppercase tracking-widest hover:brightness-110 transition-all shadow-lg shadow-emerald-500/25 flex items-center justify-center space-x-2"
                >
                  {pixPaymentModal.isVerifying ? (
                    <>
                      <Clock className="w-4 h-4 animate-spin" />
                      <span>Verificando com o Banco...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>[ 🔴 Confirmar e Validar Pagamento PIX ]</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setPixPaymentModal(null)}
                  className="w-full py-3.5 rounded-2xl bg-emerald-500 text-black font-extrabold text-xs uppercase tracking-widest flex items-center justify-center space-x-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Concluir e Ver Meus Agendamentos</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setPixPaymentModal(null)}
                className="w-full py-2.5 rounded-2xl border border-white/10 text-gray-400 text-xs font-bold uppercase hover:bg-white/5"
              >
                Pagar Depois na Recepção
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LEGAL MODAL (TERMOS DE USO E POLÍTICA DE PRIVACIDADE) */}
      {activeLegalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-[#0E0C15] border border-[#C5A059]/40 rounded-3xl p-6 sm:p-8 w-full max-w-lg text-white space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="serif text-xl font-bold flex items-center gap-2 text-white">
                <FileText className="w-5 h-5 text-[#C5A059]" />
                <span>{activeLegalModal === 'privacy' ? 'Política de Privacidade' : 'Termos de Uso'}</span>
              </h3>
              <button 
                onClick={() => setActiveLegalModal(null)}
                className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs text-gray-300 space-y-3 max-h-80 overflow-y-auto leading-relaxed pr-2 font-sans">
              {activeLegalModal === 'privacy' ? (
                <p>{shopConfig.privacyPolicy || 'Respeitamos a sua privacidade. Seus dados pessoais (nome e telefone) são armazenados com segurança e utilizados exclusivamente para gestão de agendamentos, avisos de atendimento e clube de fidelidade da barbearia. Não compartilhamos seus dados com terceiros.'}</p>
              ) : (
                <p>{shopConfig.termsOfUse || shopConfig.termsText || 'Ao cadastrar-se e utilizar os serviços da Barbearia do Viny, você concorda com nossas regras de agendamento, horários de atendimento e políticas de cancelamento. Solicitamos pontualidade para garantir a melhor experiência a todos os clientes.'}</p>
              )}
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row gap-3">
              <button 
                type="button"
                onClick={() => setActiveLegalModal(null)}
                className="flex-1 py-3 rounded-xl border border-white/20 text-xs font-bold uppercase text-gray-300 hover:bg-white/5 transition-all"
              >
                Fechar
              </button>
              <button 
                type="button"
                onClick={() => {
                  setAcceptedTerms(true);
                  setAuthError('');
                  setActiveLegalModal(null);
                }}
                className="flex-1 py-3 rounded-xl accent-bg text-black font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-[#C5A059]/20 hover:scale-105 transition-all flex items-center justify-center space-x-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Aceitar e Concordar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <BottomNavigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        myAppointmentsCount={myAppointments.length}
        myWaitlistPos={myWaitEntry?.position}
      />
    </div>
  );
};

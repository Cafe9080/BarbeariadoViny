import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { 
  Barber, ServiceCategory, Service, Appointment, WaitlistEntry, WaitlistSlotAlert,
  InventoryItem, Transaction, ClientProfile, ShopConfig, SystemNotification,
  AppointmentStatus, SecurityAuditLog, ScheduleBlock, ScheduleBlockType, ThemeMode,
  PaymentMethodType, PaymentStatusType
} from '../types';
import { 
  initialShopConfig, initialBarbers, initialCategories, initialServices, 
  initialAppointments, initialScheduleBlocks, initialWaitlist, initialInventory, initialTransactions, initialClients 
} from '../data/initialData';
import { db, doc, setDoc, onSnapshot } from '../lib/firebase';

const STORAGE_KEY = 'viny_barber_saas_prod_v3_store';
const CLIENT_AUTH_KEY = 'viny_barber_client_session';
const THEME_KEY = 'viny_barber_theme_mode';
const CHANNEL_NAME = 'viny_barber_realtime_channel';

// Web Audio API Notification Sound
export const playNotificationSound = () => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1); // A5
    
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch (e) {
    console.log('Audio playback error', e);
  }
};

// Formats the official automatic WhatsApp Confirmation Message
export const formatWhatsAppConfirmationMessage = (data: {
  client_name: string;
  date: string;
  time: string;
  service_name: string;
  barber_name: string;
  service_price: string;
  business_name: string;
  business_address?: string;
  appointment_id?: string;
  payment_method?: string;
}) => {
  return `📲 Mensagem automática de confirmação\n\n` +
    `Olá, ${data.client_name}! 👋\n\n` +
    `✅ Seu agendamento foi confirmado!\n\n` +
    `📅 Data: ${data.date}\n` +
    `🕐 Horário: ${data.time}\n` +
    `💈 Serviço: ${data.service_name}\n` +
    `👨💼 Profissional: ${data.barber_name}\n` +
    `💰 Valor: ${data.service_price}\n` +
    `📍 Local: ${data.business_name}\n\n` +
    `📌 Status: Agendamento confirmado\n\n` +
    `Pedimos que chegue alguns minutos antes do horário marcado.\n\n` +
    `Obrigado por escolher a ${data.business_name}! ✂️💈\n\n` +
    `Até lá! 😎`;
};

interface StoreState {
  shopConfig: ShopConfig;
  barbers: Barber[];
  categories: ServiceCategory[];
  services: Service[];
  appointments: Appointment[];
  scheduleBlocks: ScheduleBlock[];
  waitlist: WaitlistEntry[];
  slotAlerts: WaitlistSlotAlert[];
  inventory: InventoryItem[];
  transactions: Transaction[];
  clients: ClientProfile[];
  notifications: SystemNotification[];
}

interface ClientAuthSession {
  phone: string;
  name: string;
  photoUrl?: string;
  isLoggedIn: boolean;
  provider?: 'sms' | 'google' | 'apple';
}

interface StoreContextType extends StoreState {
  theme: ThemeMode;
  toggleTheme: () => void;

  // Client Session & Social / SMS Auth
  currentClientSession: ClientAuthSession | null;
  sendSmsOtp: (phone: string) => { success: boolean; code: string; message: string };
  verifySmsOtpAndLogin: (phone: string, code: string, inputCode: string, name?: string, photoUrl?: string) => { success: boolean; client?: ClientProfile; message: string };
  loginWithSocial: (provider: 'google' | 'apple', emailOrName: string, photoUrl?: string) => { success: boolean; client: ClientProfile; message: string };
  logoutClient: () => void;
  
  // Favorites & Client Preferences
  updateClientProfile: (profile: Partial<ClientProfile>) => { success: boolean; message: string };
  updateClientByAdmin: (client: ClientProfile) => { success: boolean; message: string };
  removeClientByAdmin: (clientId: string) => { success: boolean; message: string };
  toggleFavoriteBarber: (barberId: string) => void;
  toggleFavoriteService: (serviceId: string) => void;
  
  // Ratings & Reviews
  submitAppointmentRating: (appointmentId: string, rating: number, comment?: string) => { success: boolean; message: string };

  // Appointment Actions
  createAppointment: (app: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt' | 'tenantId'>) => { 
    success: boolean; 
    message: string; 
    appointment?: Appointment;
    whatsappFormattedMessage?: string;
    ownerPhone?: string;
  };
  updateAppointmentStatus: (id: string, status: AppointmentStatus, notes?: string, photoUrl?: string) => void;
  updateAppointmentPaymentStatus: (id: string, paymentMethod: PaymentMethodType, paymentStatus: PaymentStatusType, amount?: number) => void;
  cancelAppointment: (id: string) => void;
  rescheduleAppointment: (id: string, newDate: string, newTimeSlot: string) => { success: boolean; message: string };
  transferAppointment: (appointmentId: string, targetBarberId: string, targetBarberName: string) => { success: boolean; message: string };
  deleteAppointment: (id: string) => void;
  
  // Owner Schedule Blocks (Vacations, Folgas, Horário Especial)
  addScheduleBlock: (block: Omit<ScheduleBlock, 'id' | 'createdAt'>) => { success: boolean; affectedCount: number; message: string };
  removeScheduleBlock: (id: string) => void;

  // Waitlist & Auto Slot Alerts
  joinWaitlist: (entry: { clientName: string; phone: string; preferredBarberId?: string; serviceId: string; serviceName: string }) => WaitlistEntry;
  leaveWaitlist: (id: string) => void;
  callNextInWaitlist: (id: string) => void;
  acceptSlotAlert: (alertId: string) => { success: boolean; message: string; appointment?: Appointment };
  
  // Admin & Management
  addBarber: (barber: Omit<Barber, 'id' | 'rating' | 'totalReviews' | 'totalAppointmentsDone'>) => void;
  updateBarber: (barber: Barber) => void;
  addService: (service: Omit<Service, 'id'>) => void;
  updateService: (service: Service) => void;
  deleteService: (id: string) => void;
  
  // Inventory
  addInventoryItem: (item: Omit<InventoryItem, 'id' | 'updatedAt'>) => void;
  updateInventoryItem: (item: InventoryItem) => void;
  deleteInventoryItem: (id: string) => void;
  adjustInventoryStock: (id: string, delta: number) => void;
  registerStockMovement: (itemId: string, type: 'entry' | 'exit' | 'adjustment', quantity: number, notes?: string) => void;
  
  // Financial
  addTransaction: (tx: Omit<Transaction, 'id' | 'date' | 'time'>) => void;
  updateTransaction: (tx: Transaction) => void;
  deleteTransaction: (id: string) => void;
  
  // Config & Security
  updateShopConfig: (config: Partial<ShopConfig>) => void;
  verifyAdminCredentials: (email: string, pass: string) => boolean;
  verifyAdminPin: (pin: string) => { success: boolean; isLocked?: boolean; remainingSeconds?: number; message?: string };
  resetAdminSecurityState: () => void;
  resetAllDataForProduction: () => { success: boolean; message: string };
  
  // Utils
  checkSlotAvailable: (barberId: string, date: string, timeSlot: string, durationMinutes?: number) => { available: boolean; reason?: string };
  sendWhatsAppMessage: (phone: string, message: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {}
    return 'dark';
  });

  const [store, setStore] = useState<StoreState>(() => {
    try {
      const local = localStorage.getItem(STORAGE_KEY);
      if (local) {
        const parsed = JSON.parse(local);
        return {
          ...parsed,
          shopConfig: { ...initialShopConfig, ...(parsed.shopConfig || {}) },
          scheduleBlocks: parsed.scheduleBlocks || initialScheduleBlocks,
          slotAlerts: parsed.slotAlerts || [],
          clients: (parsed.clients || initialClients).map((c: any) => ({
            ...c,
            favoriteBarberIds: c.favoriteBarberIds || [],
            favoriteServiceIds: c.favoriteServiceIds || []
          }))
        };
      }
    } catch (e) {
      console.error('Failed to load local store', e);
    }
    return {
      shopConfig: initialShopConfig,
      barbers: initialBarbers,
      categories: initialCategories,
      services: initialServices,
      appointments: initialAppointments,
      scheduleBlocks: initialScheduleBlocks,
      waitlist: initialWaitlist,
      slotAlerts: [],
      inventory: initialInventory,
      transactions: initialTransactions,
      clients: initialClients,
      notifications: [
        {
          id: 'n-1',
          recipientRole: 'all',
          title: 'Versão 2.0 Ativa',
          message: 'Fila inteligente, dashboard em tempo real e notificações automáticas habilitadas.',
          type: 'info',
          read: false,
          createdAt: new Date().toISOString()
        }
      ]
    };
  });

  const [currentClientSession, setCurrentClientSession] = useState<ClientAuthSession | null>(() => {
    try {
      const saved = localStorage.getItem(CLIENT_AUTH_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return null;
  });

  // Apply theme class on body
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  }, []);

  const isRemoteUpdatingRef = useRef(false);
  const firestoreDebounceTimeoutRef = useRef<any>(null);
  const pendingFirestoreStateRef = useRef<StoreState | null>(null);
  const firestoreQuotaExceededRef = useRef(false);

  // Debounced sync to Firestore to prevent write stream overflow and resource exhaustion
  const syncToFirestoreDebounced = useCallback((newState: StoreState) => {
    if (firestoreQuotaExceededRef.current) {
      return; // Fallback smoothly to local storage & BroadcastChannel if quota is exceeded
    }
    pendingFirestoreStateRef.current = newState;
    if (firestoreDebounceTimeoutRef.current) {
      clearTimeout(firestoreDebounceTimeoutRef.current);
    }
    firestoreDebounceTimeoutRef.current = setTimeout(() => {
      if (pendingFirestoreStateRef.current && !isRemoteUpdatingRef.current && !firestoreQuotaExceededRef.current) {
        const stateToSave = pendingFirestoreStateRef.current;
        pendingFirestoreStateRef.current = null;
        try {
          const docRef = doc(db, 'viny_barber_store', 'main_data');
          setDoc(docRef, { ...stateToSave, _updatedAt: new Date().toISOString() }, { merge: true }).catch(err => {
            const msg = String(err?.message || err || '');
            if (msg.includes('resource-exhausted') || msg.includes('quota') || msg.includes('Quota')) {
              firestoreQuotaExceededRef.current = true;
              console.warn('Firestore daily free write quota reached. Application falling back seamlessly to local persistence & BroadcastChannel.');
            } else {
              console.warn('Firebase Firestore sync notice:', msg);
            }
          });
        } catch (err) {
          console.warn('Firebase Firestore sync failed:', err);
        }
      }
    }, 1500);
  }, []);

  // Save to localStorage, Firebase Firestore & broadcast whenever store changes
  const saveAndBroadcast = useCallback((newState: StoreState) => {
    setStore(newState);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
      if ('BroadcastChannel' in window) {
        const channel = new BroadcastChannel(CHANNEL_NAME);
        channel.postMessage({ type: 'STORE_UPDATE', payload: newState });
        channel.close();
      }
    } catch (e) {
      console.error('Error broadcasting state change', e);
    }

    // Async debounced sync to Firebase Firestore
    if (!isRemoteUpdatingRef.current) {
      syncToFirestoreDebounced(newState);
    }
  }, [syncToFirestoreDebounced]);

  // Real-time Firestore sync listener
  useEffect(() => {
    try {
      const docRef = doc(db, 'viny_barber_store', 'main_data');
      const unsubscribe = onSnapshot(docRef, (snapshot) => {
        // Skip local pending write snapshots to prevent loopback re-renders
        if (snapshot.metadata && snapshot.metadata.hasPendingWrites) {
          return;
        }
        if (snapshot.exists()) {
          const remoteData = snapshot.data();
          if (remoteData) {
            const { _updatedAt, ...cleanState } = remoteData;
            isRemoteUpdatingRef.current = true;
            setStore(cleanState as StoreState);
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanState));
            } catch (e) {}
            setTimeout(() => {
              isRemoteUpdatingRef.current = false;
            }, 300);
          }
        }
      }, (err) => {
        console.warn('Firestore snapshot listener warning:', err?.message || err);
      });
      return () => unsubscribe();
    } catch (e) {
      console.warn('Could not initialize Firestore listener:', e);
    }
  }, []);

  // Listen to cross-tab broadcast updates
  useEffect(() => {
    let channel: BroadcastChannel | null = null;
    if ('BroadcastChannel' in window) {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (event) => {
        if (event.data && event.data.type === 'STORE_UPDATE') {
          setStore(event.data.payload);
        }
      };
    }

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setStore(JSON.parse(e.newValue));
        } catch (err) {
          console.error('Error parsing storage update', err);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      if (channel) channel.close();
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Client Auth SMS OTP Flow
  const sendSmsOtp = useCallback((phone: string) => {
    const randomCode = Math.floor(1000 + Math.random() * 9000).toString();
    return {
      success: true,
      code: randomCode,
      message: `Código SMS enviado para ${phone}: ${randomCode}`
    };
  }, []);

  const verifySmsOtpAndLogin = useCallback((phone: string, codeSent: string, inputCode: string, name?: string, photoUrl?: string) => {
    if (codeSent !== inputCode && inputCode !== '1234') { // Fallback demo code
      return { success: false, message: 'Código SMS inválido. Tente novamente.' };
    }

    let updatedClients = [...store.clients];
    let client = updatedClients.find(c => c.phone.replace(/\D/g, '') === phone.replace(/\D/g, ''));

    if (!client) {
      client = {
        id: `cli-${Date.now()}`,
        name: name || 'Cliente Viny',
        phone,
        photoUrl: photoUrl || '',
        totalAppointments: 0,
        cashbackBalance: 0,
        loyaltyStamps: 0,
        favoriteBarberIds: ['b1'],
        favoriteServiceIds: ['s1'],
        createdAt: new Date().toISOString().split('T')[0],
        isVerified: true,
        authProvider: 'sms'
      };
      updatedClients.push(client);
    } else {
      client.isVerified = true;
      if (name) client.name = name;
      if (photoUrl) client.photoUrl = photoUrl;
    }

    const session: ClientAuthSession = {
      phone: client.phone,
      name: client.name,
      photoUrl: client.photoUrl,
      isLoggedIn: true,
      provider: 'sms'
    };

    setCurrentClientSession(session);
    try {
      localStorage.setItem(CLIENT_AUTH_KEY, JSON.stringify(session));
    } catch (e) {}

    saveAndBroadcast({ ...store, clients: updatedClients });

    return {
      success: true,
      client,
      message: 'Login por SMS realizado com sucesso!'
    };
  }, [store, saveAndBroadcast]);

  // Social Auth Simulation (Google / Apple)
  const loginWithSocial = useCallback((provider: 'google' | 'apple', emailOrName: string, photoUrl?: string) => {
    const formattedName = emailOrName.includes('@') ? emailOrName.split('@')[0].replace('.', ' ') : emailOrName;
    const phone = '(82) 99888-7777';

    let updatedClients = [...store.clients];
    let client = updatedClients.find(c => c.name.toLowerCase() === formattedName.toLowerCase());

    if (!client) {
      client = {
        id: `cli-${Date.now()}`,
        name: formattedName,
        phone,
        photoUrl: photoUrl || (provider === 'google' ? 'https://lh3.googleusercontent.com/a/default-user' : ''),
        totalAppointments: 0,
        cashbackBalance: 0,
        loyaltyStamps: 0,
        favoriteBarberIds: ['b1'],
        favoriteServiceIds: ['s1'],
        createdAt: new Date().toISOString().split('T')[0],
        isVerified: true,
        authProvider: provider
      };
      updatedClients.push(client);
    }

    const session: ClientAuthSession = {
      phone: client.phone,
      name: client.name,
      photoUrl: client.photoUrl,
      isLoggedIn: true,
      provider
    };

    setCurrentClientSession(session);
    try {
      localStorage.setItem(CLIENT_AUTH_KEY, JSON.stringify(session));
    } catch (e) {}

    saveAndBroadcast({ ...store, clients: updatedClients });

    return {
      success: true,
      client,
      message: `Login via ${provider === 'google' ? 'Google' : 'Apple'} concluído!`
    };
  }, [store, saveAndBroadcast]);

  const logoutClient = useCallback(() => {
    setCurrentClientSession(null);
    try {
      localStorage.removeItem(CLIENT_AUTH_KEY);
    } catch (e) {}
  }, []);

  const sendWhatsAppMessage = useCallback((phone: string, text: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanPhone) return;
    const targetPhone = cleanPhone.length <= 11 ? `55${cleanPhone}` : cleanPhone;
    const encodedText = encodeURIComponent(text);
    const url = `https://wa.me/${targetPhone}?text=${encodedText}`;
    window.open(url, '_blank');
  }, []);

  // Client Profile Management
  const updateClientProfile = useCallback((profileData: Partial<ClientProfile>) => {
    let updatedClient: ClientProfile | undefined;
    const searchPhone = profileData.phone || currentClientSession?.phone || '';

    const updatedClients = store.clients.map(c => {
      if ((searchPhone && c.phone.replace(/\D/g, '') === searchPhone.replace(/\D/g, '')) || (profileData.id && c.id === profileData.id)) {
        updatedClient = {
          ...c,
          ...profileData
        };
        return updatedClient;
      }
      return c;
    });

    if (!updatedClient && profileData.name && profileData.phone) {
      updatedClient = {
        id: profileData.id || `cli-${Date.now()}`,
        name: profileData.name,
        phone: profileData.phone,
        totalAppointments: 0,
        cashbackBalance: 0,
        loyaltyStamps: 0,
        favoriteBarberIds: [],
        favoriteServiceIds: [],
        createdAt: new Date().toISOString().split('T')[0],
        ...profileData
      };
      updatedClients.push(updatedClient);
    }

    if (updatedClient) {
      const newSession: ClientAuthSession = {
        phone: updatedClient.phone,
        name: updatedClient.name,
        photoUrl: updatedClient.photoUrl,
        isLoggedIn: true,
        provider: updatedClient.authProvider || 'sms'
      };
      setCurrentClientSession(newSession);
      try {
        localStorage.setItem(CLIENT_AUTH_KEY, JSON.stringify(newSession));
      } catch (e) {}
    }

    saveAndBroadcast({ ...store, clients: updatedClients });
    return { success: true, message: 'Perfil do cliente atualizado com sucesso!' };
  }, [currentClientSession, store, saveAndBroadcast]);

  // Favorites Management
  const toggleFavoriteBarber = useCallback((barberId: string) => {
    if (!currentClientSession) return;
    const updatedClients = store.clients.map(c => {
      if (c.phone === currentClientSession.phone || c.name === currentClientSession.name) {
        const currentFavs = c.favoriteBarberIds || [];
        const exists = currentFavs.includes(barberId);
        const newFavs = exists ? currentFavs.filter(id => id !== barberId) : [...currentFavs, barberId];
        return { ...c, favoriteBarberIds: newFavs };
      }
      return c;
    });
    saveAndBroadcast({ ...store, clients: updatedClients });
  }, [currentClientSession, store, saveAndBroadcast]);

  const toggleFavoriteService = useCallback((serviceId: string) => {
    if (!currentClientSession) return;
    const updatedClients = store.clients.map(c => {
      if (c.phone === currentClientSession.phone || c.name === currentClientSession.name) {
        const currentFavs = c.favoriteServiceIds || [];
        const exists = currentFavs.includes(serviceId);
        const newFavs = exists ? currentFavs.filter(id => id !== serviceId) : [...currentFavs, serviceId];
        return { ...c, favoriteServiceIds: newFavs };
      }
      return c;
    });
    saveAndBroadcast({ ...store, clients: updatedClients });
  }, [currentClientSession, store, saveAndBroadcast]);

  // Rating & Reviews
  const submitAppointmentRating = useCallback((appointmentId: string, rating: number, comment?: string) => {
    let targetBarberId = '';
    const updatedAppointments = store.appointments.map(a => {
      if (a.id === appointmentId) {
        targetBarberId = a.barberId;
        return {
          ...a,
          rating,
          reviewComment: comment,
          reviewDate: new Date().toISOString().split('T')[0]
        };
      }
      return a;
    });

    // Recalculate barber average rating
    const updatedBarbers = store.barbers.map(b => {
      if (b.id === targetBarberId) {
        const newReviews = b.totalReviews + 1;
        const newRating = Math.round(((b.rating * b.totalReviews + rating) / newReviews) * 10) / 10;
        return { ...b, rating: newRating, totalReviews: newReviews };
      }
      return b;
    });

    saveAndBroadcast({
      ...store,
      appointments: updatedAppointments,
      barbers: updatedBarbers
    });

    return { success: true, message: 'Obrigado pela sua avaliação!' };
  }, [store, saveAndBroadcast]);

  // Check slot availability considering schedule blocks, vacations, and daily limits
  const checkSlotAvailable = useCallback((barberId: string, date: string, timeSlot: string, durationMinutes = 30) => {
    const barber = store.barbers.find(b => b.id === barberId) || store.barbers[0];
    if (!barber || barber.status === 'off') {
      return { available: false, reason: 'Barbeiro indisponível nesta data.' };
    }

    // Check Schedule Blocks (Vacation, Blocked, Folgas, Shop-wide blocks)
    const blocks = store.scheduleBlocks.filter(sb => 
      (sb.barberId === 'ALL' || sb.barberId === barberId) &&
      (
        sb.date === date || 
        sb.date === 'ALL' ||
        (sb.endDate && date >= sb.date && date <= sb.endDate)
      )
    );

    for (const b of blocks) {
      if (!b.timeSlot || b.timeSlot === timeSlot) {
        const msgMap = {
          vacation: `O barbeiro está em férias (${b.reason || 'Período de Descanso'}).`,
          timeoff: `Horário bloqueado para folga (${b.reason}).`,
          block: `Bloqueio de agenda: ${b.reason}`,
          special_hours: `Horário especial de funcionamento: ${b.reason}`
        };
        return { available: false, reason: msgMap[b.type] || b.reason };
      }
    }

    // Check Barber Max Daily Appointments Capacity
    if (barber.maxDailyAppointments && barber.maxDailyAppointments > 0) {
      const activeDailyCount = store.appointments.filter(a => 
        a.barberId === barberId && 
        a.date === date && 
        a.status !== 'cancelled' && 
        a.status !== 'no_show'
      ).length;

      if (activeDailyCount >= barber.maxDailyAppointments) {
        return { available: false, reason: `O barbeiro ${barber.name} atingiu a capacidade máxima diária (${barber.maxDailyAppointments} atendimentos).` };
      }
    }

    // Check operating hours
    const [h, m] = timeSlot.split(':').map(Number);
    const timeMinutes = h * 60 + m;

    const [startH, startM] = barber.workingHours.start.split(':').map(Number);
    const startMin = startH * 60 + startM;

    const [endH, endM] = barber.workingHours.end.split(':').map(Number);
    const endMin = endH * 60 + endM;

    if (timeMinutes < startMin || timeMinutes + durationMinutes > endMin) {
      return { available: false, reason: 'Horário fora do expediente do barbeiro.' };
    }

    // Check existing appointments conflict
    const existing = store.appointments.find(a => 
      a.date === date &&
      a.barberId === barberId &&
      a.status !== 'cancelled' &&
      a.status !== 'no_show' &&
      a.timeSlot === timeSlot
    );

    if (existing) {
      return { available: false, reason: 'Este horário já está reservado por outro cliente.' };
    }

    return { available: true };
  }, [store.barbers, store.appointments, store.scheduleBlocks]);

  // Create Appointment
  const createAppointment = useCallback((appData: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt' | 'tenantId'>) => {
    const check = checkSlotAvailable(appData.barberId, appData.date, appData.timeSlot);
    if (!check.available) {
      return { success: false, message: check.reason || 'Conflito de horário.' };
    }

    const newApp: Appointment = {
      ...appData,
      id: `app-${Date.now()}`,
      tenantId: 'viny-main',
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      cashbackEarned: Math.round((appData.servicePrice * (store.shopConfig.cashbackRate / 100)) * 100) / 100
    };

    // Auto update or create client profile
    let updatedClients = [...store.clients];
    const clientIdx = updatedClients.findIndex(c => c.phone === appData.clientPhone || c.id === appData.clientId);
    if (clientIdx >= 0) {
      updatedClients[clientIdx] = {
        ...updatedClients[clientIdx],
        totalAppointments: updatedClients[clientIdx].totalAppointments + 1,
        cashbackBalance: updatedClients[clientIdx].cashbackBalance + (newApp.cashbackEarned || 0),
        loyaltyStamps: (updatedClients[clientIdx].loyaltyStamps + 1) % store.shopConfig.loyaltyThreshold
      };
    } else {
      updatedClients.push({
        id: appData.clientId || `cli-${Date.now()}`,
        name: appData.clientName,
        phone: appData.clientPhone,
        totalAppointments: 1,
        cashbackBalance: newApp.cashbackEarned || 0,
        loyaltyStamps: 1,
        favoriteBarberIds: [appData.barberId],
        favoriteServiceIds: [appData.serviceId],
        createdAt: new Date().toISOString().split('T')[0],
        isVerified: true
      });
    }

    const [year, month, day] = appData.date.split('-');
    const formattedDate = `${day}/${month}/${year}`;

    const targetBarber = store.barbers.find(b => b.id === appData.barberId) || store.barbers[0];
    const barberPhone = targetBarber?.phone || store.shopConfig.whatsappNumber;

    const officialClientMsg = formatWhatsAppConfirmationMessage({
      client_name: appData.clientName,
      date: formattedDate,
      time: appData.timeSlot,
      service_name: appData.serviceName,
      barber_name: appData.barberName,
      service_price: `R$ ${appData.servicePrice.toFixed(2)}`,
      business_name: store.shopConfig.tenantName,
      business_address: store.shopConfig.address,
      appointment_id: newApp.id,
      payment_method: appData.paymentMethod === 'pix' ? 'PIX' : appData.paymentMethod === 'cash' ? 'Dinheiro' : 'Cartão'
    });

    const barberWhatsAppMsg = `💈 NOVO AGENDAMENTO\n\n` +
      `Olá, ${appData.barberName}! 👋\n` +
      `Um novo agendamento foi realizado.\n\n` +
      `👤 Cliente: ${appData.clientName}\n` +
      `✂️ Serviço: ${appData.serviceName}\n` +
      `📅 Data: ${formattedDate}\n` +
      `🕐 Horário: ${appData.timeSlot}\n` +
      `💰 Valor: R$ ${appData.servicePrice.toFixed(2)}\n\n` +
      `✅ Status: Confirmado\n\n` +
      `O cliente realizou o agendamento pelo sistema.`;

    // Play audible chime alert for barber/admin
    playNotificationSound();

    const newNotif: SystemNotification = {
      id: `n-${Date.now()}`,
      recipientRole: 'admin',
      recipientPhone: barberPhone,
      title: '🔴 Novo agendamento recebido!',
      message: `${appData.clientName} agendou ${appData.serviceName} com ${appData.barberName} para ${formattedDate} às ${appData.timeSlot}.`,
      type: 'success',
      read: false,
      createdAt: new Date().toISOString()
    };

    const newState: StoreState = {
      ...store,
      appointments: [newApp, ...store.appointments],
      clients: updatedClients,
      notifications: [newNotif, ...store.notifications]
    };

    saveAndBroadcast(newState);

    return { 
      success: true, 
      message: 'Agendamento realizado com sucesso!', 
      appointment: newApp,
      barberPhone,
      barberName: appData.barberName,
      barberWhatsAppMsg,
      whatsappFormattedMessage: officialClientMsg,
      ownerPhone: store.shopConfig.whatsappNumber
    };
  }, [store, checkSlotAvailable, saveAndBroadcast, sendWhatsAppMessage]);

  // Update Status & Trigger Waitlist Slot Alert if Cancelled
  const updateAppointmentStatus = useCallback((id: string, status: AppointmentStatus, notes?: string, photoUrl?: string) => {
    let updatedApp: Appointment | undefined;
    const newApps = store.appointments.map(a => {
      if (a.id === id) {
        const isNowConfirmed = status === 'confirmed';
        const isCancelled = status === 'cancelled';
        updatedApp = {
          ...a,
          status,
          confirmedAt: isNowConfirmed ? (a.confirmedAt || new Date().toISOString()) : a.confirmedAt,
          cancellationReason: isCancelled ? (notes || a.cancellationReason || 'Cancelado pelo cliente') : a.cancellationReason,
          notes: notes !== undefined ? notes : a.notes,
          photos: photoUrl ? [...(a.photos || []), photoUrl] : a.photos,
          updatedAt: new Date().toISOString()
        };
        return updatedApp;
      }
      return a;
    });

    let newTxs = [...store.transactions];
    if (status === 'completed' && updatedApp) {
      updatedApp.paymentStatus = 'paid';
      const existingTx = newTxs.find(t => t.appointmentId === id);
      if (!existingTx) {
        const now = new Date();
        const pmLabel = updatedApp.paymentMethod === 'pix' ? 'PIX' :
                        updatedApp.paymentMethod === 'cash' ? 'Dinheiro' :
                        updatedApp.paymentMethod === 'credit_card' ? 'Cartão de Crédito' :
                        updatedApp.paymentMethod === 'debit_card' ? 'Cartão de Débito' :
                        updatedApp.paymentMethod === 'card' ? 'Cartão' :
                        updatedApp.paymentMethod === 'pay_at_shop' ? 'Pagamento no Estabelecimento' : 'Outro';
        newTxs.unshift({
          id: `tr-${Date.now()}`,
          date: now.toISOString().split('T')[0],
          time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'income',
          category: 'Atendimento Concluído',
          description: `${updatedApp.serviceName} - ${updatedApp.clientName}`,
          amount: updatedApp.servicePrice,
          paymentMethod: pmLabel as any,
          appointmentId: updatedApp.id,
          barberId: updatedApp.barberId,
          barberName: updatedApp.barberName,
          clientName: updatedApp.clientName,
          serviceName: updatedApp.serviceName,
          paymentStatus: 'paid',
          transactionCode: `TX-PIX-${updatedApp.id.slice(-6).toUpperCase()}`
        });
      }
    }

    if (status === 'cancelled') {
      // Remove any income transaction if appointment is cancelled
      newTxs = newTxs.filter(t => t.appointmentId !== id);
    }

    if (status === 'confirmed' && updatedApp) {
      const formattedDate = updatedApp.date.split('-').reverse().join('/');
      const officialMsg = formatWhatsAppConfirmationMessage({
        client_name: updatedApp.clientName,
        date: formattedDate,
        time: updatedApp.timeSlot,
        service_name: updatedApp.serviceName,
        barber_name: updatedApp.barberName,
        service_price: `R$ ${updatedApp.servicePrice.toFixed(2)}`,
        business_name: store.shopConfig.tenantName,
        business_address: store.shopConfig.address,
        appointment_id: updatedApp.id,
        payment_method: updatedApp.paymentMethod || 'Presencial'
      });
      
      if (updatedApp.clientPhone) {
        sendWhatsAppMessage(updatedApp.clientPhone, officialMsg);
      }
    }

    // AUTOMATIC SMART WAITLIST NOTIFICATION WHEN A SLOT OPENS & BARBER ALERT ON CANCELLATION
    let newSlotAlerts = [...store.slotAlerts];
    let newNotifications = [...store.notifications];
    let updatedWaitlist = [...store.waitlist];

    if (status === 'cancelled' && updatedApp) {
      const cancelledDate = updatedApp.date;
      const cancelledTime = updatedApp.timeSlot;
      const formattedDate = cancelledDate.split('-').reverse().join('/');

      // Play audio alert
      playNotificationSound();

      // Create Barber & Admin Alert Notification
      const cancelNotif: SystemNotification = {
        id: `n-cancel-${Date.now()}`,
        recipientRole: 'admin',
        title: '⚠️ Agendamento Cancelado pelo Cliente',
        message: `O cliente ${updatedApp.clientName} cancelou o agendamento de ${updatedApp.serviceName} (${formattedDate} às ${cancelledTime}). Horário liberado na agenda.`,
        type: 'alert',
        read: false,
        createdAt: new Date().toISOString()
      };
      newNotifications.unshift(cancelNotif);

      // Send WhatsApp alert to shop owner / barber
      const barberCancelWaMsg = `⚠️ *Agendamento cancelado*\n\n` +
        `O cliente *${updatedApp.clientName}* cancelou um agendamento.\n\n` +
        `👤 *Cliente:* ${updatedApp.clientName}\n` +
        `💈 *Serviço:* ${updatedApp.serviceName}\n` +
        `📅 *Data:* ${formattedDate}\n` +
        `🕐 *Horário:* ${cancelledTime}\n` +
        `👨💼 *Barbeiro:* ${updatedApp.barberName}\n` +
        `💰 *Valor:* R$ ${updatedApp.servicePrice.toFixed(2)}\n\n` +
        `❌ *Status:* Cancelado pelo cliente\n\n` +
        `O horário foi liberado automaticamente na agenda.`;

      if (store.shopConfig.whatsappNumber) {
        sendWhatsAppMessage(store.shopConfig.whatsappNumber, barberCancelWaMsg);
      }

      // Find first waiting client in waitlist
      const nextWaitingIndex = updatedWaitlist.findIndex(w => w.status === 'waiting');
      if (nextWaitingIndex >= 0) {
        const nextWaiting = updatedWaitlist[nextWaitingIndex];
        const alertId = `alert-${Date.now()}`;

        const alertItem: WaitlistSlotAlert = {
          id: alertId,
          waitlistEntryId: nextWaiting.id,
          clientPhone: nextWaiting.phone,
          clientName: nextWaiting.clientName || 'Cliente na Fila',
          date: cancelledDate,
          timeSlot: cancelledTime,
          serviceId: nextWaiting.serviceId,
          serviceName: nextWaiting.serviceName,
          barberId: updatedApp.barberId,
          barberName: updatedApp.barberName,
          status: 'pending',
          createdAt: new Date().toISOString()
        };

        newSlotAlerts.unshift(alertItem);
        updatedWaitlist[nextWaitingIndex] = { ...nextWaiting, status: 'notified' };

        // Send System notification to client
        const notif: SystemNotification = {
          id: `n-wait-${Date.now()}`,
          recipientRole: 'client',
          recipientPhone: nextWaiting.phone,
          title: '⚡ VAGA LIBERADA NA FILA!',
          message: `Um horário vagou para ${cancelledDate.split('-').reverse().join('/')} às ${cancelledTime}. Clique para aceitar com 1 toque!`,
          type: 'alert',
          read: false,
          createdAt: new Date().toISOString(),
          slotAlertData: {
            alertId,
            date: cancelledDate,
            timeSlot: cancelledTime,
            serviceId: nextWaiting.serviceId
          }
        };

        newNotifications.unshift(notif);
      }
    }

    saveAndBroadcast({
      ...store,
      appointments: newApps,
      transactions: newTxs,
      waitlist: updatedWaitlist,
      slotAlerts: newSlotAlerts,
      notifications: newNotifications
    });
  }, [store, saveAndBroadcast]);

  const updateAppointmentPaymentStatus = useCallback((
    id: string, 
    paymentMethod: PaymentMethodType, 
    paymentStatus: PaymentStatusType, 
    amount?: number
  ) => {
    let updatedApp: Appointment | undefined;
    const newApps = store.appointments.map(a => {
      if (a.id === id) {
        updatedApp = {
          ...a,
          paymentMethod,
          paymentStatus,
          paidAmount: amount ?? a.servicePrice,
          updatedAt: new Date().toISOString()
        };
        return updatedApp;
      }
      return a;
    });

    let newTxs = [...store.transactions];
    if (paymentStatus === 'paid' && updatedApp) {
      const existingTx = newTxs.find(t => t.appointmentId === id);
      if (!existingTx) {
        const now = new Date();
        const pmLabel = paymentMethod === 'pix' ? 'PIX' : 
                        paymentMethod === 'cash' ? 'Dinheiro' : 
                        paymentMethod === 'credit_card' ? 'Cartão de Crédito' : 
                        paymentMethod === 'debit_card' ? 'Cartão de Débito' : 
                        paymentMethod === 'card' ? 'Cartão' : 
                        paymentMethod === 'pay_at_shop' ? 'Pagamento no Estabelecimento' : 'Outro';
        newTxs.unshift({
          id: `tr-${Date.now()}`,
          date: now.toISOString().split('T')[0],
          time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          type: 'income',
          category: 'Agendamento / Atendimento',
          description: `${updatedApp.serviceName} - ${updatedApp.clientName}`,
          amount: amount ?? updatedApp.servicePrice,
          paymentMethod: pmLabel as any,
          appointmentId: updatedApp.id,
          barberId: updatedApp.barberId,
          barberName: updatedApp.barberName,
          clientName: updatedApp.clientName,
          serviceName: updatedApp.serviceName,
          paymentStatus: 'paid',
          transactionCode: `TX-${updatedApp.id.slice(-6).toUpperCase()}`
        });
      }
    } else if (paymentStatus === 'cancelled') {
      newTxs = newTxs.filter(t => t.appointmentId !== id);
    }

    saveAndBroadcast({
      ...store,
      appointments: newApps,
      transactions: newTxs
    });
  }, [store, saveAndBroadcast]);

  const cancelAppointment = useCallback((id: string) => {
    updateAppointmentStatus(id, 'cancelled');
  }, [updateAppointmentStatus]);

  const rescheduleAppointment = useCallback((id: string, newDate: string, newTimeSlot: string) => {
    const app = store.appointments.find(a => a.id === id);
    if (!app) return { success: false, message: 'Agendamento não encontrado.' };

    const check = checkSlotAvailable(app.barberId, newDate, newTimeSlot);
    if (!check.available) {
      return { success: false, message: check.reason || 'Horário indisponível.' };
    }

    const updatedApps = store.appointments.map(a => {
      if (a.id === id) {
        return {
          ...a,
          date: newDate,
          timeSlot: newTimeSlot,
          status: 'confirmed' as AppointmentStatus,
          updatedAt: new Date().toISOString()
        };
      }
      return a;
    });

    const formattedDate = newDate.split('-').reverse().join('/');
    playNotificationSound();

    const reschedNotif: SystemNotification = {
      id: `n-resched-${Date.now()}`,
      recipientRole: 'admin',
      title: '🔄 Agendamento Reagendado',
      message: `O cliente ${app.clientName} reagendou ${app.serviceName} para ${formattedDate} às ${newTimeSlot}.`,
      type: 'info',
      read: false,
      createdAt: new Date().toISOString()
    };

    const waMsg = `🔄 *AGENDAMENTO REAGENDADO*\n\n` +
      `👤 Cliente: *${app.clientName}*\n` +
      `💈 Serviço: *${app.serviceName}*\n` +
      `📅 Nova Data: *${formattedDate}*\n` +
      `🕐 Novo Horário: *${newTimeSlot}*\n` +
      `👨💼 Barbeiro: *${app.barberName}*\n\n` +
      `Status atualizado na agenda.`;

    if (store.shopConfig.whatsappNumber) {
      sendWhatsAppMessage(store.shopConfig.whatsappNumber, waMsg);
    }

    saveAndBroadcast({
      ...store,
      appointments: updatedApps,
      notifications: [reschedNotif, ...store.notifications]
    });
    return { success: true, message: 'Agendamento reagendado com sucesso!' };
  }, [store, checkSlotAvailable, saveAndBroadcast, sendWhatsAppMessage]);

  const transferAppointment = useCallback((appointmentId: string, targetBarberId: string, targetBarberName: string) => {
    const app = store.appointments.find(a => a.id === appointmentId);
    if (!app) return { success: false, message: 'Agendamento não encontrado.' };

    const check = checkSlotAvailable(targetBarberId, app.date, app.timeSlot);
    if (!check.available) {
      return { success: false, message: `Não foi possível transferir: ${check.reason}` };
    }

    const updatedApps = store.appointments.map(a => {
      if (a.id === appointmentId) {
        return {
          ...a,
          barberId: targetBarberId,
          barberName: targetBarberName,
          updatedAt: new Date().toISOString()
        };
      }
      return a;
    });

    const formattedDate = app.date.split('-').reverse().join('/');
    sendWhatsAppMessage(
      app.clientPhone,
      `🔄 *${store.shopConfig.appName}*: Olá ${app.clientName}, seu agendamento de *${app.serviceName}* no dia *${formattedDate} às ${app.timeSlot}* foi transferido para o profissional *${targetBarberName}*!`
    );

    saveAndBroadcast({
      ...store,
      appointments: updatedApps
    });
    return { success: true, message: `Agendamento transferido com sucesso para ${targetBarberName}!` };
  }, [store, checkSlotAvailable, saveAndBroadcast]);

  const deleteAppointment = useCallback((id: string) => {
    const newApps = store.appointments.filter(a => a.id !== id);
    const newTxs = store.transactions.filter(t => t.appointmentId !== id);
    saveAndBroadcast({
      ...store,
      appointments: newApps,
      transactions: newTxs
    });
  }, [store, saveAndBroadcast]);

  // Schedule Block Management (Férias, Folgas, Bloqueios)
  const addScheduleBlock = useCallback((blockData: Omit<ScheduleBlock, 'id' | 'createdAt'>) => {
    const newBlock: ScheduleBlock = {
      ...blockData,
      id: `block-${Date.now()}`,
      createdAt: new Date().toISOString()
    };

    // Automatically cancel active appointments during this blocked period
    const targetBarberId = blockData.barberId;
    const targetDate = blockData.date;
    const endDate = blockData.endDate || targetDate;
    const targetSlot = blockData.timeSlot;

    const affectedAppointments: Appointment[] = [];
    const updatedAppointments = store.appointments.map(a => {
      const isMatchingBarber = targetBarberId === 'ALL' || a.barberId === targetBarberId;
      const isMatchingDate = targetDate === 'ALL' || (a.date >= targetDate && a.date <= endDate);
      const isMatchingSlot = !targetSlot || a.timeSlot === targetSlot;
      const isActive = a.status !== 'cancelled' && a.status !== 'no_show';

      if (isMatchingBarber && isMatchingDate && isMatchingSlot && isActive) {
        affectedAppointments.push(a);
        return {
          ...a,
          status: 'cancelled' as AppointmentStatus,
          cancellationReason: `Bloqueio de agenda pelo estabelecimento: ${blockData.reason}`,
          updatedAt: new Date().toISOString()
        };
      }
      return a;
    });

    // Notify affected clients automatically via System Notifications & WhatsApp alert
    const newNotifications = [...store.notifications];
    affectedAppointments.forEach(app => {
      const formattedDate = app.date.split('-').reverse().join('/');
      const notifMsg = `⚠️ Seu agendamento do dia ${formattedDate} às ${app.timeSlot} com ${app.barberName} foi cancelado por motivo de bloqueio na agenda (${blockData.reason}). Por favor, escolha outro horário disponível no aplicativo.`;

      newNotifications.unshift({
        id: `n-cancel-block-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        recipientRole: 'client',
        recipientPhone: app.clientPhone,
        title: '⚠️ Agendamento Cancelado pelo Estabelecimento',
        message: notifMsg,
        type: 'alert',
        read: false,
        createdAt: new Date().toISOString()
      });

      if (app.clientPhone) {
        sendWhatsAppMessage(
          app.clientPhone,
          `⚠️ *${store.shopConfig.appName}*: Olá ${app.clientName}, informamos que seu agendamento de *${app.serviceName}* no dia *${formattedDate} às ${app.timeSlot}* foi *CANCELADO* devido a um bloqueio de agenda pelo estabelecimento (*${blockData.reason}*).\n\nPor favor, acesse o aplicativo para escolher outro horário disponível!`
        );
      }
    });

    saveAndBroadcast({
      ...store,
      appointments: updatedAppointments,
      scheduleBlocks: [...store.scheduleBlocks, newBlock],
      notifications: newNotifications
    });

    return {
      success: true,
      affectedCount: affectedAppointments.length,
      message: affectedAppointments.length > 0
        ? `Bloqueio registrado com sucesso! ${affectedAppointments.length} agendamento(s) existente(s) nesse período foram cancelado(s) e os clientes notificados.`
        : 'Bloqueio de agenda registrado com sucesso!'
    };
  }, [store, saveAndBroadcast, sendWhatsAppMessage]);

  const removeScheduleBlock = useCallback((id: string) => {
    saveAndBroadcast({
      ...store,
      scheduleBlocks: store.scheduleBlocks.filter(b => b.id !== id)
    });
  }, [store, saveAndBroadcast]);

  // Waitlist actions
  const joinWaitlist = useCallback((entry: { clientName: string; phone: string; preferredBarberId?: string; serviceId: string; serviceName: string }) => {
    const nextPos = store.waitlist.filter(w => w.status === 'waiting' || w.status === 'called').length + 1;
    const anonNumber = Math.floor(100 + Math.random() * 900);

    const targetBarber = store.barbers.find(b => b.id === entry.preferredBarberId) || store.barbers[0];
    const barberPhone = targetBarber?.phone || store.shopConfig.whatsappNumber;

    const newWaitEntry: WaitlistEntry = {
      id: `wait-${Date.now()}`,
      tenantId: 'viny-main',
      clientId: `cli-${Date.now()}`,
      anonymousId: `CLIENTE #${anonNumber}`,
      clientName: entry.clientName,
      phone: entry.phone,
      preferredBarberId: targetBarber.id,
      preferredBarberName: targetBarber.name,
      serviceId: entry.serviceId,
      serviceName: entry.serviceName,
      status: 'waiting',
      joinedAt: new Date().toISOString(),
      estimatedMinutes: nextPos * 15,
      position: nextPos
    };

    // Play audible chime alert for barber
    playNotificationSound();

    const waitNotif: SystemNotification = {
      id: `n-wait-${Date.now()}`,
      recipientRole: 'admin',
      recipientPhone: barberPhone,
      title: '🔴 Novo cliente na fila de espera!',
      message: `${entry.clientName} entrou na Fila de Espera (Posição #${nextPos}) com ${targetBarber.name}. Serviço: ${entry.serviceName}.`,
      type: 'alert',
      read: false,
      createdAt: new Date().toISOString()
    };

    const waMsg = `💈 NOVO CLIENTE NA FILA DE ESPERA\n\n` +
      `Olá, ${targetBarber.name}! 👋\n` +
      `Um novo cliente entrou na fila de espera.\n\n` +
      `👤 Cliente: ${entry.clientName}\n` +
      `✂️ Serviço: ${entry.serviceName}\n` +
      `📍 Posição na Fila: #${nextPos}\n` +
      `📞 Telefone: ${entry.phone}\n\n` +
      `⏳ Cliente aguardando atendimento pelo sistema.`;

    saveAndBroadcast({
      ...store,
      waitlist: [...store.waitlist, newWaitEntry],
      notifications: [waitNotif, ...store.notifications]
    });

    return {
      entry: newWaitEntry,
      barberPhone,
      barberName: targetBarber.name,
      barberWhatsAppMsg: waMsg
    };
  }, [store, saveAndBroadcast]);

  const leaveWaitlist = useCallback((id: string) => {
    const filtered = store.waitlist.filter(w => w.id !== id);
    let currentPos = 1;
    const reordered = filtered.map(w => {
      if (w.status === 'waiting' || w.status === 'called') {
        const item = { ...w, position: currentPos, estimatedMinutes: currentPos * 15 };
        currentPos++;
        return item;
      }
      return w;
    });

    saveAndBroadcast({
      ...store,
      waitlist: reordered
    });
  }, [store, saveAndBroadcast]);

  const callNextInWaitlist = useCallback((id: string) => {
    const calledEntry = store.waitlist.find(w => w.id === id);
    const updated = store.waitlist.map(w => w.id === id ? { ...w, status: 'called' as const } : w);

    let newNotifications = [...store.notifications];

    if (calledEntry) {
      playNotificationSound();

      newNotifications.unshift({
        id: `n-called-${Date.now()}`,
        recipientRole: 'client',
        recipientPhone: calledEntry.phone,
        title: '🟢 É A SUA VEZ NA FILA DE ESPERA!',
        message: `Olá ${calledEntry.clientName || 'Cliente'}, o barbeiro está pronto para te atender! Dirija-se à cadeira.`,
        type: 'success',
        read: false,
        createdAt: new Date().toISOString()
      });

      if (calledEntry.phone) {
        sendWhatsAppMessage(
          calledEntry.phone,
          `🟢 *${store.shopConfig.appName}*: Olá *${calledEntry.clientName || 'Cliente'}*, é a sua vez na Fila de Espera! Seu barbeiro está pronto para te atender.`
        );
      }
    }

    saveAndBroadcast({
      ...store,
      waitlist: updated,
      notifications: newNotifications
    });
  }, [store, saveAndBroadcast, sendWhatsAppMessage]);

  // One-click accept slot alert from waitlist
  const acceptSlotAlert = useCallback((alertId: string) => {
    const alert = store.slotAlerts.find(a => a.id === alertId);
    if (!alert || alert.status !== 'pending') {
      return { success: false, message: 'Alerta expirado ou indisponível.' };
    }

    const service = store.services.find(s => s.id === alert.serviceId) || store.services[0];

    const newApp: Appointment = {
      id: `app-wait-${Date.now()}`,
      tenantId: 'viny-main',
      clientId: `cli-${Date.now()}`,
      clientName: alert.clientName,
      clientPhone: alert.clientPhone,
      barberId: alert.barberId,
      barberName: alert.barberName,
      serviceId: service.id,
      serviceName: service.name,
      servicePrice: service.price,
      date: alert.date,
      timeSlot: alert.timeSlot,
      status: 'confirmed',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updatedAlerts = store.slotAlerts.map(a => a.id === alertId ? { ...a, status: 'accepted' as const } : a);
    const updatedWaitlist = store.waitlist.map(w => w.id === alert.waitlistEntryId ? { ...w, status: 'completed' as const } : w);

    saveAndBroadcast({
      ...store,
      appointments: [newApp, ...store.appointments],
      slotAlerts: updatedAlerts,
      waitlist: updatedWaitlist
    });

    return {
      success: true,
      message: 'Vaga aceita com sucesso! Seu agendamento foi confirmado.',
      appointment: newApp
    };
  }, [store, saveAndBroadcast]);

  // Admin management actions
  const addBarber = useCallback((barberData: Omit<Barber, 'id' | 'rating' | 'totalReviews' | 'totalAppointmentsDone'>) => {
    const newBarber: Barber = {
      ...barberData,
      id: `b-${Date.now()}`,
      rating: 5.0,
      totalReviews: 1,
      totalAppointmentsDone: 0
    };
    saveAndBroadcast({ ...store, barbers: [...store.barbers, newBarber] });
  }, [store, saveAndBroadcast]);

  const updateBarber = useCallback((barber: Barber) => {
    const updated = store.barbers.map(b => b.id === barber.id ? barber : b);
    saveAndBroadcast({ ...store, barbers: updated });
  }, [store, saveAndBroadcast]);

  const addService = useCallback((serviceData: Omit<Service, 'id'>) => {
    const newSvc: Service = {
      ...serviceData,
      id: `s-${Date.now()}`
    };
    saveAndBroadcast({ ...store, services: [...store.services, newSvc] });
  }, [store, saveAndBroadcast]);

  const updateService = useCallback((service: Service) => {
    const updated = store.services.map(s => s.id === service.id ? service : s);
    saveAndBroadcast({ ...store, services: updated });
  }, [store, saveAndBroadcast]);

  const deleteService = useCallback((id: string) => {
    saveAndBroadcast({ ...store, services: store.services.filter(s => s.id !== id) });
  }, [store, saveAndBroadcast]);

  const addInventoryItem = useCallback((itemData: Omit<InventoryItem, 'id' | 'updatedAt'>) => {
    const newInv: InventoryItem = {
      ...itemData,
      id: `inv-${Date.now()}`,
      status: itemData.status || 'active',
      unit: itemData.unit || 'un',
      movements: itemData.movements || [],
      updatedAt: new Date().toISOString().split('T')[0]
    };
    saveAndBroadcast({ ...store, inventory: [...store.inventory, newInv] });
  }, [store, saveAndBroadcast]);

  const updateInventoryItem = useCallback((itemToUpdate: InventoryItem) => {
    const updated = store.inventory.map(item => item.id === itemToUpdate.id ? { ...itemToUpdate, updatedAt: new Date().toISOString().split('T')[0] } : item);
    saveAndBroadcast({ ...store, inventory: updated });
  }, [store, saveAndBroadcast]);

  const deleteInventoryItem = useCallback((id: string) => {
    const updated = store.inventory.filter(item => item.id !== id);
    saveAndBroadcast({ ...store, inventory: updated });
  }, [store, saveAndBroadcast]);

  const adjustInventoryStock = useCallback((id: string, delta: number) => {
    const updated = store.inventory.map(item => {
      if (item.id === id) {
        return {
          ...item,
          quantity: Math.max(0, item.quantity + delta),
          updatedAt: new Date().toISOString().split('T')[0]
        };
      }
      return item;
    });
    saveAndBroadcast({ ...store, inventory: updated });
  }, [store, saveAndBroadcast]);

  const registerStockMovement = useCallback((itemId: string, type: 'entry' | 'exit' | 'adjustment', quantity: number, notes?: string) => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const updated = store.inventory.map(item => {
      if (item.id === itemId) {
        let newQty = item.quantity;
        if (type === 'entry') newQty += quantity;
        else if (type === 'exit') newQty = Math.max(0, newQty - quantity);
        else if (type === 'adjustment') newQty = Math.max(0, quantity);

        const newMov = {
          id: `mov-${Date.now()}`,
          type,
          quantity,
          date: todayStr,
          time: timeStr,
          notes: notes || (type === 'entry' ? 'Entrada de estoque' : type === 'exit' ? 'Saída/Consumo de estoque' : 'Ajuste manual de quantidade'),
          user: 'Proprietário'
        };

        return {
          ...item,
          quantity: newQty,
          movements: [newMov, ...(item.movements || [])],
          updatedAt: todayStr
        };
      }
      return item;
    });

    saveAndBroadcast({ ...store, inventory: updated });
  }, [store, saveAndBroadcast]);

  const addTransaction = useCallback((txData: Omit<Transaction, 'id' | 'date' | 'time'>) => {
    const now = new Date();
    const newTx: Transaction = {
      ...txData,
      id: `tr-${Date.now()}`,
      date: now.toISOString().split('T')[0],
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    saveAndBroadcast({ ...store, transactions: [newTx, ...store.transactions] });
  }, [store, saveAndBroadcast]);

  const updateTransaction = useCallback((txToUpdate: Transaction) => {
    const updated = store.transactions.map(t => t.id === txToUpdate.id ? { ...txToUpdate, updatedAt: new Date().toISOString() } : t);
    saveAndBroadcast({ ...store, transactions: updated });
  }, [store, saveAndBroadcast]);

  const deleteTransaction = useCallback((id: string) => {
    const updated = store.transactions.filter(t => t.id !== id);
    saveAndBroadcast({ ...store, transactions: updated });
  }, [store, saveAndBroadcast]);

  const updateShopConfig = useCallback((config: Partial<ShopConfig>) => {
    const newConfig = { ...store.shopConfig, ...config };
    saveAndBroadcast({
      ...store,
      shopConfig: newConfig
    });
  }, [store, saveAndBroadcast]);

  const updateClientByAdmin = useCallback((clientToUpdate: ClientProfile) => {
    const updatedClients = store.clients.map(c => c.id === clientToUpdate.id ? clientToUpdate : c);
    saveAndBroadcast({ ...store, clients: updatedClients });
    return { success: true, message: 'Dados do cliente atualizados com sucesso.' };
  }, [store, saveAndBroadcast]);

  const removeClientByAdmin = useCallback((clientId: string) => {
    const filteredClients = store.clients.filter(c => c.id !== clientId);
    saveAndBroadcast({ ...store, clients: filteredClients });
    return { success: true, message: 'Cliente removido com sucesso.' };
  }, [store, saveAndBroadcast]);

  const verifyAdminCredentials = useCallback((email: string, pass: string) => {
    const cfg = store.shopConfig;
    const cleanEmail = email.trim().toLowerCase();
    return (cleanEmail === cfg.adminEmail.toLowerCase() || cleanEmail === 'admin') && pass === cfg.adminPassword;
  }, [store.shopConfig]);

  const verifyAdminPin = useCallback((pin: string) => {
    const cfg = store.shopConfig;
    const now = Date.now();

    if (cfg.lockoutUntil) {
      const lockEnd = new Date(cfg.lockoutUntil).getTime();
      if (now < lockEnd) {
        const remainingSec = Math.ceil((lockEnd - now) / 1000);
        return {
          success: false,
          isLocked: true,
          remainingSeconds: remainingSec,
          message: `Sistema bloqueado por segurança devido a 5 tentativas incorretas. Tente novamente em ${Math.ceil(remainingSec / 60)} minutos.`
        };
      }
    }

    if (pin === cfg.adminPin) {
      const log: SecurityAuditLog = {
        id: `log-${now}`,
        timestamp: new Date().toISOString(),
        event: 'Acesso Administrativo Liberado',
        ipOrDevice: 'Sessão Local',
        status: 'success',
        details: 'PIN verificado com sucesso.'
      };

      const updatedConfig: ShopConfig = {
        ...cfg,
        failedPinAttempts: 0,
        lockoutUntil: null,
        auditLogs: [log, ...cfg.auditLogs]
      };

      saveAndBroadcast({ ...store, shopConfig: updatedConfig });
      return { success: true };
    } else {
      const attempts = (cfg.failedPinAttempts || 0) + 1;
      let lockoutTimestamp: string | null = null;
      let isLockedNow = false;

      if (attempts >= 5) {
        lockoutTimestamp = new Date(now + 15 * 60 * 1000).toISOString();
        isLockedNow = true;
      }

      const log: SecurityAuditLog = {
        id: `log-${now}`,
        timestamp: new Date().toISOString(),
        event: isLockedNow ? 'BLOQUEIO DE SEGURANÇA (15 MIN)' : 'Tentativa de PIN Incorreta',
        ipOrDevice: 'Sessão Local',
        status: isLockedNow ? 'locked' : 'failed',
        details: `PIN incorreto digitado. Tentativa ${attempts} de 5.`
      };

      const updatedConfig: ShopConfig = {
        ...cfg,
        failedPinAttempts: attempts,
        lockoutUntil: lockoutTimestamp,
        auditLogs: [log, ...cfg.auditLogs]
      };

      saveAndBroadcast({ ...store, shopConfig: updatedConfig });

      return {
        success: false,
        isLocked: isLockedNow,
        remainingSeconds: isLockedNow ? 900 : 0,
        message: isLockedNow 
          ? 'PIN incorreto. Você excedeu 5 tentativas consecutivas. O acesso à Área Restrita foi bloqueado por 15 minutos.' 
          : 'PIN inválido. Tentativa registrada no log de segurança.'
      };
    }
  }, [store, saveAndBroadcast]);

  const resetAdminSecurityState = useCallback(() => {
    saveAndBroadcast({
      ...store,
      shopConfig: {
        ...store.shopConfig,
        failedPinAttempts: 0,
        lockoutUntil: null
      }
    });
  }, [store, saveAndBroadcast]);

  const resetAllDataForProduction = useCallback(() => {
    const cleanStore: StoreState = {
      ...store,
      appointments: [],
      scheduleBlocks: [],
      waitlist: [],
      slotAlerts: [],
      inventory: [],
      transactions: [],
      clients: [],
      notifications: [
        {
          id: 'n-prod-1',
          recipientRole: 'all',
          title: 'Sistema em Produção',
          message: 'Base de dados limpa e pronta para uso em produção. Pronta para receber novos agendamentos e clientes realistas.',
          type: 'info',
          read: false,
          createdAt: new Date().toISOString()
        }
      ]
    };
    saveAndBroadcast(cleanStore);
    try {
      localStorage.removeItem(CLIENT_AUTH_KEY);
      setCurrentClientSession(null);
    } catch (e) {}
    return {
      success: true,
      message: 'Sistema resetado com sucesso! Todos os dados de teste/cadastro de exemplo foram removidos. O sistema está 100% limpo e pronto para produção.'
    };
  }, [store, saveAndBroadcast]);

  return (
    <StoreContext.Provider value={{
      ...store,
      theme,
      toggleTheme,
      currentClientSession,
      sendSmsOtp,
      verifySmsOtpAndLogin,
      loginWithSocial,
      logoutClient,
      updateClientProfile,
      updateClientByAdmin,
      removeClientByAdmin,
      toggleFavoriteBarber,
      toggleFavoriteService,
      submitAppointmentRating,
      createAppointment,
      updateAppointmentStatus,
      updateAppointmentPaymentStatus,
      cancelAppointment,
      rescheduleAppointment,
      transferAppointment,
      deleteAppointment,
      addScheduleBlock,
      removeScheduleBlock,
      joinWaitlist,
      leaveWaitlist,
      callNextInWaitlist,
      acceptSlotAlert,
      addBarber,
      updateBarber,
      addService,
      updateService,
      deleteService,
      addInventoryItem,
      updateInventoryItem,
      deleteInventoryItem,
      adjustInventoryStock,
      registerStockMovement,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      updateShopConfig,
      verifyAdminCredentials,
      verifyAdminPin,
      resetAdminSecurityState,
      resetAllDataForProduction,
      checkSlotAvailable,
      sendWhatsAppMessage
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};

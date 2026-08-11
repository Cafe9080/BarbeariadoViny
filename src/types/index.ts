export type AppRole = 'client' | 'admin';
export type ThemeMode = 'dark' | 'light';

export interface Barber {
  id: string;
  name: string;
  photoUrl: string;
  phone: string;
  specialty: string;
  bio: string;
  rating: number;
  totalReviews: number;
  totalAppointmentsDone: number;
  status: 'active' | 'busy' | 'off';
  workingHours: {
    start: string; // e.g. "09:00"
    end: string;   // e.g. "19:00"
    lunchStart?: string; // e.g. "12:00"
    lunchEnd?: string;   // e.g. "13:00"
  };
  availableDays: string[]; // e.g. ['Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
  commissionRate: number; // percentage e.g. 50
  colorBadge?: string;
  maxDailyAppointments?: number; // e.g. 12
  recurringDaysOff?: string[]; // e.g. ['Seg', 'Dom']
}

export interface ServiceCategory {
  id: string;
  name: string;
}

export interface Service {
  id: string;
  name: string;
  categoryId: string;
  durationMinutes: number;
  price: number;
  description: string;
  photoUrl?: string;
  colorBadge?: string; // e.g., "#C5A059"
  popular?: boolean;
}

export type AppointmentStatus = 
  | 'pending_confirmation'
  | 'pending'
  | 'confirmed'
  | 'waiting'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'no_show'
  | 'rescheduled';

export type PaymentMethodType = 'cash' | 'pix' | 'debit_card' | 'credit_card' | 'card' | 'pending' | 'pay_at_shop' | 'other';
export type PaymentStatusType = 'pending' | 'paid' | 'partial' | 'cancelled' | 'courtesy';

export interface Appointment {
  id: string;
  tenantId: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  clientPhoto?: string;
  barberId: string;
  barberName: string;
  serviceId: string;
  serviceName: string;
  servicePrice: number;
  totalPrice?: number;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "14:30"
  status: AppointmentStatus;
  cancellationReason?: string;
  notes?: string;
  photos?: string[];
  createdAt: string;
  updatedAt: string;
  cashbackEarned?: number;

  // Integrated Payment Fields
  paymentMethod?: PaymentMethodType;
  paymentStatus?: PaymentStatusType;
  paidAmount?: number;
  
  // Rating & Review (Client)
  rating?: number; // 1 to 5 stars
  reviewComment?: string;
  reviewDate?: string;

  // Recurring appointment
  isRecurring?: boolean;
  recurringFrequency?: 'weekly' | 'biweekly' | 'monthly';

  // Confirmation timestamp
  confirmedAt?: string;
}

export type ScheduleBlockType = 'block' | 'vacation' | 'timeoff' | 'special_hours';

export interface ScheduleBlock {
  id: string;
  barberId: string; // Barber ID or 'ALL' for entire shop
  date: string; // YYYY-MM-DD or startDate
  endDate?: string; // YYYY-MM-DD for multi-day vacations or periods
  timeSlot?: string; // e.g. "14:00" or empty for full day
  type: ScheduleBlockType;
  reason: string;
  createdAt: string;
  specialHoursConfig?: {
    start: string;
    end: string;
    label?: string; // e.g. "Atendimento Noturno", "Horário Estendido", "Feriado Especial"
  };
}

export type WaitlistStatus = 'waiting' | 'notified' | 'called' | 'completed' | 'cancelled';

export interface WaitlistEntry {
  id: string;
  tenantId: string;
  clientId: string;
  anonymousId: string; // e.g., "CLIENTE #048"
  clientName?: string;
  phone: string;
  preferredBarberId?: string;
  preferredBarberName?: string;
  serviceId: string;
  serviceName: string;
  status: WaitlistStatus;
  joinedAt: string;
  estimatedMinutes: number;
  position: number;
}

export interface WaitlistSlotAlert {
  id: string;
  waitlistEntryId: string;
  clientPhone: string;
  clientName: string;
  date: string;
  timeSlot: string;
  serviceId: string;
  serviceName: string;
  barberId: string;
  barberName: string;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  createdAt: string;
}

export interface InventoryMovement {
  id: string;
  type: 'entry' | 'exit' | 'adjustment';
  quantity: number;
  date: string;
  time?: string;
  notes?: string;
  user?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  minQuantity: number;
  unitPrice: number;
  unit?: string; // e.g. 'un', 'ml', 'g', 'cx', 'pct', 'frasco'
  supplier: string;
  status?: 'active' | 'inactive';
  movements?: InventoryMovement[];
  updatedAt: string;
}

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  time: string;
  type: 'income' | 'expense';
  category: string;
  description: string;
  amount: number;
  paymentMethod: 'PIX' | 'Cartão' | 'Dinheiro' | 'Cartão de Débito' | 'Cartão de Crédito' | 'Pagamento no Estabelecimento' | 'Outro';
  notes?: string;
  appointmentId?: string;
  barberId?: string;
  barberName?: string;
  clientName?: string;
  serviceName?: string;
  paymentStatus?: 'paid' | 'pending';
  transactionCode?: string;
  updatedAt?: string;
}

export interface ClientProfile {
  id: string;
  name: string;
  phone: string;
  whatsapp?: string;
  photoUrl?: string;
  birthdate?: string;
  address?: string;
  number?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  additionalInfo?: string;
  preferences?: string;
  observations?: string;
  favoriteShop?: string;
  totalAppointments: number;
  cashbackBalance: number;
  loyaltyStamps: number; // 0 to 10
  favoriteBarberIds: string[];
  favoriteServiceIds: string[];
  createdAt: string;
  isVerified?: boolean;
  authProvider?: 'sms' | 'google' | 'apple';
  status?: 'active' | 'vip' | 'inactive';
}

export interface SecurityAuditLog {
  id: string;
  timestamp: string;
  event: string;
  ipOrDevice: string;
  status: 'success' | 'failed' | 'locked';
  details: string;
}

export interface PromotionalBanner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  buttonText: string;
  linkUrl: string;
}

export interface FeatureHighlight {
  id?: string;
  title: string;
  description: string;
  icon?: string;
}

export interface ShopConfig {
  tenantName: string; // "Barbearia do Viny"
  appName: string; // e.g. "Barbearia Vinen 2.0"
  loginScreenTitle: string; // e.g. "Bem-vindo à Barbearia Vinen"
  clientDisplayName: string; // e.g. "Barbearia Vinen"
  slogan: string;
  description: string;
  logoUrl: string;
  loginLogoUrl?: string; // Logo exclusivo da tela de login
  appIconUrl: string; // Ícone do aplicativo / App Icon
  faviconUrl?: string; // Favicon do navegador
  splashScreenUrl: string; // Tela de abertura / Splash screen
  loginBgUrl: string; // Imagem de fundo da tela de login
  mainBannerUrl: string; // Imagem de capa / Banner principal
  coverImageUrl?: string; // Imagem de capa alternativa
  tenantCity?: string;
  tenantState?: string;
  primaryColor: string; // e.g. "#C5A059"
  accentColor: string; // e.g. "#D4AF37"
  themeMode: ThemeMode;
  fontStyle: string;
  phone: string;
  whatsappNumber: string; // Owner's WhatsApp e.g., "5582999999999"
  address: string;
  
  // Website / Site Integrado
  websiteEnabled: boolean;
  aboutUsText: string;
  galleryPhotos: string[];
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl?: string;
  googleMapsUrl?: string;
  privacyPolicy: string;
  termsOfUse: string;
  promotionalBanners: PromotionalBanner[];
  featureHighlights?: FeatureHighlight[];

  // Customização do Dashboard Administrativo
  dashboardConfig?: {
    enabledCards: string[];
    favoriteKPIs: string[];
    layoutDensity?: 'compact' | 'comfortable' | 'spacious';
    selectedPeriod?: 'today' | '7days' | 'month' | 'year' | 'custom';
    enabledCharts?: string[];
  };

  // Configurações da Fila de Espera & Lotação
  waitlistSettings?: {
    maxCapacity: number;
    avgServiceTimeMinutes: number;
    showWaitlistToClients: boolean;
    showOccupancyToClients: boolean;
    maxShopOccupancy: number;
    allowWalkInWithoutBooking?: boolean;
    isWaitlistActive?: boolean;
  };

  // Configuração Personalizada do Cadastro de Clientes
  clientRegistrationSettings?: {
    registrationMode: 'quick' | 'full' | 'sms' | 'passwordless';
    requireRegistrationBeforeBooking: boolean;
    allowGuestBooking: boolean;
    registerAfterSlotSelection: boolean;
    fields: {
      [fieldKey: string]: {
        enabled: boolean;
        required: boolean;
        label: string;
      };
    };
    enableSmsValidation: boolean;
    preventDuplicatePhone: boolean;
    registrationLogoUrl?: string;
    welcomeText?: string;
    termsText?: string;
  };

  // Configurações e Regras de Confirmação de Agendamentos
  bookingConfirmationSettings?: {
    requireManualConfirmation: boolean;
    maxConfirmationTimeMinutes: number;
    allowedRolesToConfirm: ('admin' | 'receptionist' | 'barber')[];
    statusMessages: {
      pending_confirmation?: string;
      confirmed?: string;
      cancelled?: string;
      rescheduled?: string;
      in_progress?: string;
      completed?: string;
      no_show?: string;
      waiting?: string;
    };
    statusColors?: {
      pending_confirmation?: string;
      confirmed?: string;
      waiting?: string;
      in_progress?: string;
      completed?: string;
      cancelled?: string;
      no_show?: string;
      rescheduled?: string;
    };
  };

  // Feriados e Datas Bloqueadas
  blockedDates?: string[];

  // Regras de Agendamento (Booking Rules)
  defaultServiceIntervalMinutes?: number; // e.g. 30
  maxClientsPerSlot?: number; // e.g. 1
  minAdvanceBookingHours?: number; // e.g. 1 (hora)
  maxOpenBookingsPerClient?: number; // e.g. 3
  allowClientCancellation?: boolean;
  allowClientReschedule?: boolean;
  enableWaitlist?: boolean;
  allowGuestBooking?: boolean; // Permitir agendamento sem login

  // Requisitos de Cadastro do Cliente
  requirePhoneInRegistration?: boolean;
  requireAddressInRegistration?: boolean;
  enableSmsRegistration?: boolean;

  // Mensagens Automáticas (Templates de WhatsApp)
  customSmsTemplate: string;
  customWhatsappTemplate: string;
  whatsappTemplateConfirmation?: string;
  whatsappTemplateReminder?: string;
  whatsappTemplateCancellation?: string;
  whatsappTemplateReschedule?: string;
  whatsappTemplateWaitlist?: string;
  whatsappTemplateThankYou?: string;

  // System Text Customization
  welcomeMessage: string;
  footerText: string;

  // Permissões e Perfis (Access Control)
  rolePermissions?: {
    owner: string[];
    admin: string[];
    barber: string[];
    receptionist: string[];
    client: string[];
  };

  // Financeiro & Meios de Pagamento
  paymentMethods?: {
    pix: boolean;
    cash: boolean;
    creditCard: boolean;
    debitCard: boolean;
  };
  pixKeyType?: 'cpf' | 'cnpj' | 'phone' | 'email' | 'random';
  pixInstructions?: string;
  autoConfirmPixPayment?: boolean;

  // White Label & Branding
  whiteLabelEnabled: boolean;
  customDomain: string;
  
  // Admin Credentials & Security
  adminEmail: string; // e.g. "admin@barbeariadoviny.com"
  adminPassword: string; // e.g. "admin123"
  adminPin: string; // 4 to 8 digits e.g. "1234"
  
  // Security State
  failedPinAttempts: number;
  lockoutUntil: string | null; // ISO timestamp if locked out for 15 minutes
  auditLogs: SecurityAuditLog[];

  pixKey: string;
  cashbackRate: number; // e.g. 5%
  loyaltyThreshold: number; // e.g. 10 cuts = 1 free
  openingDays: string[];
  workingHours: {
    start: string;
    end: string;
  };

  // Integration settings
  integrations: {
    whatsappApiEnabled: boolean;
    whatsappApiToken: string;
    smsGatewayEnabled: boolean;
    smsGatewayApiKey: string;
  };
}

export interface SystemNotification {
  id: string;
  recipientRole: AppRole | 'all';
  recipientPhone?: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'alert';
  read: boolean;
  createdAt: string;
  actionUrl?: string;
  slotAlertData?: {
    alertId: string;
    date: string;
    timeSlot: string;
    serviceId: string;
  };
}

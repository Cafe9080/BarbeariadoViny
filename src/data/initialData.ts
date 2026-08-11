import { Barber, ServiceCategory, Service, Appointment, WaitlistEntry, InventoryItem, Transaction, ClientProfile, ShopConfig, ScheduleBlock } from '../types';

export const initialShopConfig: ShopConfig = {
  tenantName: 'Barbearia Vinen 2.0',
  appName: 'Barbearia Vinen 2.0',
  loginScreenTitle: 'Bem-vindo à Barbearia Vinen',
  clientDisplayName: 'Barbearia Vinen',
  slogan: 'Tradição, estilo e o corte perfeito.',
  description: 'A melhor experiência em cortes, barba e cuidados masculinos com atendimento VIP e agendamento instantâneo.',
  logoUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=150&auto=format&fit=crop&q=80',
  loginLogoUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=150&auto=format&fit=crop&q=80',
  appIconUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=100&auto=format&fit=crop&q=80',
  faviconUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=64&auto=format&fit=crop&q=80',
  splashScreenUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1200&auto=format&fit=crop&q=80',
  loginBgUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1200&auto=format&fit=crop&q=80',
  mainBannerUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1200&auto=format&fit=crop&q=80',
  coverImageUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1200&auto=format&fit=crop&q=80',
  tenantCity: 'Maceió',
  tenantState: 'AL',
  primaryColor: '#C5A059',
  accentColor: '#D4AF37',
  themeMode: 'dark',
  fontStyle: 'Modern Gold Sans',
  phone: '(82) 99999-9999',
  whatsappNumber: '5582999999999',
  address: 'Av. Principal, 1000 - Centro, Maceió - AL',

  // Site Integrado
  websiteEnabled: true,
  aboutUsText: 'Fundada com o propósito de redefinir o conceito de barbearia em Maceió, a Barbearia Vinen une tradição, visagismo moderno e ambiente exclusivo com café, cerveja artesanal e atendimento pontual.',
  galleryPhotos: [
    'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=600&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=600&auto=format&fit=crop&q=80'
  ],
  instagramUrl: 'https://instagram.com/barbeariavinen',
  facebookUrl: 'https://facebook.com/barbeariavinen',
  tiktokUrl: 'https://tiktok.com/@barbeariavinen',
  googleMapsUrl: 'https://maps.google.com/?q=-9.6658,-35.735',
  privacyPolicy: 'Seus dados pessoais (nome e celular) são usados exclusivamente para a gestão de agendamentos e histórico de atendimentos.',
  termsOfUse: 'Cancelamentos sem taxa podem ser efetuados com até 2 horas de antecedência. Oferecemos tolerância de 10 minutos para atrasos.',
  promotionalBanners: [
    {
      id: 'banner-1',
      title: 'Combo VIP Terça & Quarta',
      subtitle: '20% de desconto em Corte + Barboterapia',
      imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&auto=format&fit=crop&q=80',
      buttonText: 'Agendar Combo',
      linkUrl: '#agendar'
    }
  ],
  featureHighlights: [
    {
      id: 'fh-1',
      title: 'Visagismo',
      description: 'Cortes personalizados para o formato do seu rosto.'
    },
    {
      id: 'fh-2',
      title: 'Barboterapia',
      description: 'Toalha quente, óleos essenciais e barbear tradicional.'
    },
    {
      id: 'fh-3',
      title: 'Exclusividade',
      description: 'Ambiente exclusivo climatizado e atendimento com hora marcada.'
    }
  ],

  // Customização do Dashboard Administrativo
  dashboardConfig: {
    enabledCards: [
      'daily_appointments',
      'clients_waiting',
      'clients_in_service',
      'clients_completed',
      'cancellations',
      'daily_revenue',
      'weekly_revenue',
      'monthly_revenue',
      'top_services',
      'top_barber',
      'busy_hours',
      'client_ratings'
    ],
    favoriteKPIs: ['daily_appointments', 'clients_waiting', 'daily_revenue', 'top_services'],
    layoutDensity: 'comfortable'
  },

  // Configurações da Fila de Espera & Lotação
  waitlistSettings: {
    maxCapacity: 20,
    avgServiceTimeMinutes: 30,
    showWaitlistToClients: true,
    showOccupancyToClients: true,
    maxShopOccupancy: 15
  },

  // Configuração Personalizada do Cadastro de Clientes
  clientRegistrationSettings: {
    registrationMode: 'sms',
    requireRegistrationBeforeBooking: true,
    allowGuestBooking: false,
    registerAfterSlotSelection: true,
    fields: {
      photoUrl: { enabled: true, required: false, label: 'Foto do Cliente' },
      name: { enabled: true, required: true, label: 'Nome Completo' },
      nickname: { enabled: true, required: false, label: 'Apelido / Como quer ser chamado' },
      phone: { enabled: true, required: true, label: 'Número de Celular' },
      whatsapp: { enabled: true, required: true, label: 'WhatsApp de Contato' },
      email: { enabled: true, required: false, label: 'Endereço de E-mail' },
      birthdate: { enabled: true, required: false, label: 'Data de Nascimento' },
      address: { enabled: true, required: false, label: 'Endereço e Número' },
      neighborhood: { enabled: true, required: false, label: 'Bairro' },
      city: { enabled: true, required: false, label: 'Cidade' },
      observations: { enabled: true, required: false, label: 'Observações / Restrições' },
      preferences: { enabled: true, required: false, label: 'Preferências de Corte / Estilo' },
      favoriteBarber: { enabled: true, required: false, label: 'Barbeiro Favorito' }
    },
    enableSmsValidation: true,
    preventDuplicatePhone: true,
    registrationLogoUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=200&auto=format&fit=crop&q=80',
    welcomeText: 'Faça seu cadastro rápido para agendar e acumular pontos no clube de fidelidade!',
    termsText: 'Ao cadastrar-se, você concorda com nossos Termos de Uso e Política de Privacidade.'
  },

  // Configurações e Regras de Confirmação de Agendamentos
  bookingConfirmationSettings: {
    requireManualConfirmation: true,
    maxConfirmationTimeMinutes: 60,
    allowedRolesToConfirm: ['admin', 'receptionist', 'barber'],
    statusMessages: {
      pending_confirmation: '🟡 Seu agendamento foi recebido e está aguardando confirmação da equipe.',
      confirmed: '✅ Seu agendamento foi CONFIRMADO com sucesso! Te esperamos no horário marcado.',
      cancelled: '❌ Seu agendamento foi CANCELADO.',
      rescheduled: '🔄 Seu agendamento foi REAGENDADO para um novo horário.',
      in_progress: '✂️ Atendimento iniciado! Seu barbeiro está te atendendo agora.',
      completed: '🎉 Atendimento concluído! Obrigado pela preferência.',
      no_show: '🚫 Agendamento marcado como Não Compareceu.',
      waiting: '⏳ Cliente aguardando na recepção/fila.'
    },
    statusColors: {
      pending_confirmation: '#F59E0B',
      confirmed: '#10B981',
      waiting: '#3B82F6',
      in_progress: '#8B5CF6',
      completed: '#059669',
      cancelled: '#EF4444',
      no_show: '#6B7280',
      rescheduled: '#D97706'
    }
  },

  // Feriados e Datas Bloqueadas

  // Regras de Agendamento
  defaultServiceIntervalMinutes: 30,
  maxClientsPerSlot: 1,
  minAdvanceBookingHours: 1,
  maxOpenBookingsPerClient: 3,
  allowClientCancellation: true,
  allowClientReschedule: true,
  enableWaitlist: true,
  allowGuestBooking: false,

  // Requisitos de Cadastro
  requirePhoneInRegistration: true,
  requireAddressInRegistration: false,
  enableSmsRegistration: true,

  // Mensagens Automáticas (Templates de WhatsApp)
  customSmsTemplate: 'Seu código SMS para {app_name} é {otp_code}. Válido por 10 minutos.',
  customWhatsappTemplate: 'Olá {CLIENTE}! Confirmamos seu agendamento de {SERVICO} com {BARBEIRO} para o dia {DATA} às {HORARIO} na {BARBEARIA}.',
  whatsappTemplateConfirmation: '💈 *{BARBEARIA}*: Olá {CLIENTE}, seu agendamento de *{SERVICO}* com *{BARBEIRO}* foi confirmado para *{DATA} às {HORARIO}*! Te esperamos!',
  whatsappTemplateReminder: '⏰ *Lembrete {BARBEARIA}*: Olá {CLIENTE}, passando para lembrar do seu horário hoje às *{HORARIO}* com *{BARBEIRO}*. Até breve!',
  whatsappTemplateCancellation: '❌ *{BARBEARIA}*: Olá {CLIENTE}, confirmamos o cancelamento do agendamento do dia *{DATA} às {HORARIO}*. Para reagendar, acesse o aplicativo.',
  whatsappTemplateReschedule: '🔄 *{BARBEARIA}*: Olá {CLIENTE}, seu agendamento foi reagendado com sucesso para *{DATA} às {HORARIO}* com *{BARBEIRO}*!',
  whatsappTemplateWaitlist: '⭐ *{BARBEARIA}*: Olá {CLIENTE}, um horário vagou para *{DATA} às {HORARIO}*! Entre no app para confirmar.',
  whatsappTemplateThankYou: '✂️ *{BARBEARIA}*: Obrigado pela preferência, {CLIENTE}! Conte-nos como foi seu atendimento avaliando no aplicativo.',

  // System Text Customization
  welcomeMessage: 'Bem-vindo! Selecione o serviço e barbeiro de sua preferência.',
  footerText: '© 2026 Barbearia Vinen. Todos os direitos reservados.',

  // Controle de Permissões de Acesso por Perfil
  rolePermissions: {
    owner: ['agenda', 'clientes', 'servicos', 'barbeiros', 'financeiro', 'relatorios', 'configuracoes'],
    admin: ['agenda', 'clientes', 'servicos', 'barbeiros', 'financeiro', 'relatorios', 'configuracoes'],
    barber: ['agenda', 'clientes'],
    receptionist: ['agenda', 'clientes', 'servicos', 'financeiro'],
    client: ['agendar', 'meus_agendamentos', 'perfil']
  },

  // Financeiro & Meios de Pagamento
  paymentMethods: {
    pix: true,
    cash: true,
    creditCard: true,
    debitCard: true
  },
  pixKeyType: 'phone',
  pixInstructions: 'Chave PIX Telefone: (82) 99999-9999. Envie o comprovante no WhatsApp da barbearia.',
  autoConfirmPixPayment: false,

  // White Label
  whiteLabelEnabled: true,
  customDomain: 'barbeariavinen.com.br',
  
  // Admin Authentication & Security Defaults
  adminEmail: 'admin@barbeariadoviny.com',
  adminPassword: 'admin',
  adminPin: '1234',
  failedPinAttempts: 0,
  lockoutUntil: null,
  auditLogs: [
    {
      id: 'log-1',
      timestamp: new Date().toISOString(),
      event: 'Sistema Pronto para Uso em Produção',
      ipOrDevice: 'Servidor Cloud',
      status: 'success',
      details: 'Base de dados inicializada limpa para operação real. Pronta para novos agendamentos e cadastros.'
    }
  ],

  pixKey: '82999999999',
  cashbackRate: 5,
  loyaltyThreshold: 10,
  openingDays: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'],
  workingHours: {
    start: '09:00',
    end: '20:00'
  },

  integrations: {
    whatsappApiEnabled: true,
    whatsappApiToken: 'wa_token_live_viny_2026',
    smsGatewayEnabled: true,
    smsGatewayApiKey: 'sms_otp_key_viny_saas'
  }
};

export const initialBarbers: Barber[] = [
  {
    id: 'b1',
    name: 'Vinícius (Viny)',
    photoUrl: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=400&auto=format&fit=crop&q=80',
    phone: '(82) 99999-9999',
    specialty: 'Master Barber & Visagismo Masculino',
    bio: 'Especialista em visagismo e cortes degradê de alta precisão com 10 anos de experiência.',
    rating: 4.9,
    totalReviews: 128,
    totalAppointmentsDone: 1450,
    status: 'active',
    workingHours: {
      start: '09:00',
      end: '19:00',
      lunchStart: '12:00',
      lunchEnd: '13:00'
    },
    availableDays: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
    commissionRate: 100,
    colorBadge: '#C5A059'
  },
  {
    id: 'b2',
    name: 'Lucas Mendes',
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    phone: '(82) 98888-1111',
    specialty: 'Especialista em Barboterapia & Pigmentação',
    bio: 'Pioneiro em tratamentos capilares, toalha quente e alinhamento de barba com navalha tradicional.',
    rating: 4.8,
    totalReviews: 94,
    totalAppointmentsDone: 890,
    status: 'active',
    workingHours: {
      start: '10:00',
      end: '20:00',
      lunchStart: '13:00',
      lunchEnd: '14:00'
    },
    availableDays: ['Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
    commissionRate: 50,
    colorBadge: '#3B82F6'
  }
];

export const initialCategories: ServiceCategory[] = [
  { id: 'cat1', name: 'Cabelo' },
  { id: 'cat2', name: 'Barba' },
  { id: 'cat3', name: 'Combos Exclusivos' },
  { id: 'cat4', name: 'Tratamentos & Estética' }
];

export const initialServices: Service[] = [
  {
    id: 's1',
    name: 'Corte Degradê Fade',
    categoryId: 'cat1',
    durationMinutes: 45,
    price: 65,
    description: 'Corte moderno com técnica de transição suave e acabamento com lâmina de precisão.',
    photoUrl: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=400&auto=format&fit=crop&q=80',
    colorBadge: '#C5A059',
    popular: true
  },
  {
    id: 's2',
    name: 'Tratamento de Barba (Barboterapia)',
    categoryId: 'cat2',
    durationMinutes: 30,
    price: 45,
    description: 'Toalha quente com óleos essenciais, alinhamento com navalha, hidratação profunda e balm.',
    photoUrl: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=400&auto=format&fit=crop&q=80',
    colorBadge: '#10B981',
    popular: true
  },
  {
    id: 's3',
    name: 'Combo Cabelo & Barba Viny VIP',
    categoryId: 'cat3',
    durationMinutes: 75,
    price: 100,
    description: 'Corte completo + Barboterapia com lavagem especial, massagem capilar e bebida inclusa.',
    photoUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&auto=format&fit=crop&q=80',
    colorBadge: '#F59E0B',
    popular: true
  },
  {
    id: 's4',
    name: 'Corte Infantil / Teen',
    categoryId: 'cat1',
    durationMinutes: 40,
    price: 55,
    description: 'Corte personalizado e atencioso para crianças e adolescentes.',
    photoUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&auto=format&fit=crop&q=80',
    colorBadge: '#8B5CF6'
  },
  {
    id: 's5',
    name: 'Pigmentação de Barba ou Cabelo',
    categoryId: 'cat4',
    durationMinutes: 30,
    price: 50,
    description: 'Correção de falhas e realce de linhas com tinta hipoalergênica de alta durabilidade.',
    photoUrl: 'https://images.unsplash.com/photo-1517832606299-7ae9b720a186?w=400&auto=format&fit=crop&q=80',
    colorBadge: '#EC4899'
  },
  {
    id: 's6',
    name: 'Sobrancelha na Navalha',
    categoryId: 'cat4',
    durationMinutes: 15,
    price: 20,
    description: 'Design e alinhamento do olhar com navalha de precisão.',
    photoUrl: 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=400&auto=format&fit=crop&q=80',
    colorBadge: '#06B6D4'
  }
];

const getTodayString = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

export const initialAppointments: Appointment[] = [];

export const initialScheduleBlocks: ScheduleBlock[] = [];

export const initialWaitlist: WaitlistEntry[] = [];

export const initialInventory: InventoryItem[] = [];

export const initialTransactions: Transaction[] = [];

export const initialClients: ClientProfile[] = [];


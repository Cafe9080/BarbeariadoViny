import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Users, Clock, AlertCircle, ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';

interface ShopStatusBannerProps {
  onJoinWaitlistClick?: () => void;
  className?: string;
  compact?: boolean;
}

export const ShopStatusBanner: React.FC<ShopStatusBannerProps> = ({ 
  onJoinWaitlistClick,
  className = '',
  compact = false
}) => {
  const { appointments, waitlist, shopConfig, scheduleBlocks } = useStore();

  const todayStr = new Date().toISOString().split('T')[0];
  const now = new Date();
  const currentHH = now.getHours().toString().padStart(2, '0');
  const currentMM = now.getMinutes().toString().padStart(2, '0');
  const currentHHMM = `${currentHH}:${currentMM}`;

  // Operating Hours (Default 08:00 to 19:00 if not explicitly defined)
  const openingTime = '08:00';
  const closingTime = '19:00';

  // Check if today is blocked by owner schedule blocks
  const fullDayBlock = scheduleBlocks.find(sb =>
    (sb.barberId === 'ALL') &&
    (sb.date === todayStr || sb.date === 'ALL' || (sb.endDate && todayStr >= sb.date && todayStr <= sb.endDate)) &&
    !sb.timeSlot
  );

  const isOutsideHours = currentHHMM < openingTime || currentHHMM >= closingTime;
  const isBlockedDay = !!fullDayBlock || (shopConfig.blockedDates && shopConfig.blockedDates.includes(todayStr));

  const isOpen = !isOutsideHours && !isBlockedDay;

  // Real time people in shop
  const inServiceCount = appointments.filter(a => a.date === todayStr && a.status === 'in_progress').length;
  const waitingWaitlistCount = waitlist.filter(w => w.status === 'waiting' || w.status === 'called' || w.status === 'notified').length;
  const totalPeopleInShop = inServiceCount + waitingWaitlistCount;

  // Max capacity
  const maxCapacity = shopConfig.waitlistSettings?.maxShopOccupancy || shopConfig.waitlistSettings?.maxCapacity || 20;
  const availableSlots = Math.max(0, maxCapacity - totalPeopleInShop);
  const isFull = totalPeopleInShop >= maxCapacity || availableSlots === 0;

  const businessName = shopConfig.clientDisplayName || shopConfig.appName || shopConfig.tenantName;

  if (compact) {
    return (
      <div className={`p-4 rounded-2xl border glass ${isOpen ? 'bg-emerald-950/20 border-emerald-500/30' : 'bg-rose-950/20 border-rose-500/30'} ${className}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-lg">💈</span>
            <span className="serif font-bold text-white text-sm">{businessName}</span>
          </div>

          <div className="flex items-center space-x-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`}></span>
            <span className={`text-xs font-extrabold uppercase tracking-wider ${isOpen ? 'text-emerald-400' : 'text-rose-400'}`}>
              {isOpen ? 'BARBEARIA ABERTA' : 'BARBEARIA FECHADA'}
            </span>
          </div>
        </div>

        {isOpen ? (
          <div className="mt-3 flex items-center justify-between text-xs text-gray-300 font-mono pt-2 border-t border-white/5">
            <span>👥 {totalPeopleInShop}/{maxCapacity} na barbearia</span>
            <span>⏳ {waitingWaitlistCount} na fila</span>
            <span className="text-emerald-400 font-bold">🟢 {availableSlots} vagas</span>
          </div>
        ) : (
          <div className="mt-2 text-xs text-rose-300 font-mono flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>Próxima abertura: {openingTime}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`glass rounded-3xl p-6 sm:p-8 border relative overflow-hidden transition-all shadow-2xl ${
      isOpen 
        ? 'border-emerald-500/40 bg-gradient-to-b from-emerald-950/30 via-[#0E1210] to-[#0A0E0C]' 
        : 'border-rose-500/40 bg-gradient-to-b from-rose-950/30 via-[#150A0E] to-[#0E0709]'
    } ${className}`}>
      {/* Background Subtle Accent Glow */}
      <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl pointer-events-none ${
        isOpen ? 'bg-emerald-500/10' : 'bg-rose-500/10'
      }`}></div>

      <div className="relative z-10 space-y-6">
        {/* Header Title & Status Badge */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center text-xl">
              💈
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#C5A059] block">
                Status em Tempo Real
              </span>
              <h2 className="serif text-xl sm:text-2xl font-bold text-white">
                {businessName}
              </h2>
            </div>
          </div>

          <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full border text-xs font-extrabold uppercase tracking-widest self-start sm:self-auto ${
            isOpen 
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-lg shadow-emerald-500/10' 
              : 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-lg shadow-rose-500/10'
          }`}>
            <span className={`w-3 h-3 rounded-full ${isOpen ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`}></span>
            <span>{isOpen ? '🟢 BARBEARIA ABERTA' : '🔴 BARBEARIA FECHADA'}</span>
          </div>
        </div>

        {isOpen ? (
          /* OPEN STATE CONTENT */
          <div className="space-y-6">
            {/* 3 Real-time Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="glass p-4 rounded-2xl border-white/10 bg-white/5 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
                    Na Barbearia
                  </span>
                  <span className="serif text-lg font-bold text-white">
                    👥 {totalPeopleInShop}/{maxCapacity} pessoas
                  </span>
                </div>
              </div>

              <div className="glass p-4 rounded-2xl border-white/10 bg-white/5 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
                    Fila de Espera
                  </span>
                  <span className="serif text-lg font-bold text-amber-300">
                    ⏳ {waitingWaitlistCount} pessoas
                  </span>
                </div>
              </div>

              <div className="glass p-4 rounded-2xl border-white/10 bg-white/5 flex items-center space-x-3">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                  isFull ? 'bg-rose-500/20 border-rose-500/30 text-rose-400' : 'bg-emerald-500/20 border-emerald-500/30 text-emerald-400'
                }`}>
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">
                    Vagas Disponíveis
                  </span>
                  <span className={`serif text-lg font-bold ${isFull ? 'text-rose-400' : 'text-emerald-400'}`}>
                    🟢 {availableSlots} vagas
                  </span>
                </div>
              </div>
            </div>

            {/* ACTION BUTTON */}
            {onJoinWaitlistClick && (
              <div className="pt-2">
                {isFull ? (
                  <button
                    disabled
                    className="w-full py-4 rounded-2xl bg-rose-950/60 text-rose-300 border border-rose-800/60 font-extrabold text-xs uppercase tracking-widest cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                    <span>🔴 Barbearia Lotada ({totalPeopleInShop}/{maxCapacity} Pessoas) — Aguarde Liberação</span>
                  </button>
                ) : (
                  <button
                    onClick={onJoinWaitlistClick}
                    className="w-full py-4 rounded-2xl accent-bg text-black font-extrabold text-xs uppercase tracking-widest hover:brightness-110 transition-all shadow-xl shadow-[#C5A059]/20 flex items-center justify-center space-x-2 group"
                  >
                    <span>[ ENTRAR NA FILA DE ESPERA ]</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          /* CLOSED STATE CONTENT */
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-200 text-xs space-y-2">
              <div className="flex items-center space-x-2 font-bold text-sm text-rose-300">
                <Clock className="w-5 h-5 text-rose-400 shrink-0" />
                <span>Próxima abertura: {openingTime}</span>
              </div>
              {fullDayBlock && (
                <p className="text-gray-300 text-xs">
                  Motivo: <span className="text-white font-bold">{fullDayBlock.reason}</span>
                </p>
              )}
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-gray-300 text-xs italic">
              <p>
                &gt; A fila de espera está temporariamente indisponível. Você poderá entrar na fila quando a barbearia estiver aberta.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

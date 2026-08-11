import React from 'react';
import { useStore } from '../../context/StoreContext';
import { Users, Clock, Flame, ShieldCheck } from 'lucide-react';

interface OccupancyBadgeProps {
  showDetails?: boolean;
  className?: string;
}

export const OccupancyBadge: React.FC<OccupancyBadgeProps> = ({ showDetails = false, className = '' }) => {
  const { appointments, waitlist, shopConfig } = useStore();

  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter(a => a.date === todayStr);

  const inServiceCount = todayAppointments.filter(a => a.status === 'in_progress').length;
  const waitingWaitlistCount = waitlist.filter(w => w.status === 'waiting').length;
  const totalPeopleInShop = inServiceCount + waitingWaitlistCount;

  const maxCapacity = shopConfig.waitlistSettings?.maxShopOccupancy || 15;
  const occupancyPercentage = Math.min(100, Math.round((totalPeopleInShop / maxCapacity) * 100));

  let statusColor = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
  let badgeLabel = 'Tranquilo';

  if (occupancyPercentage >= 85) {
    statusColor = 'text-rose-400 bg-rose-500/10 border-rose-500/30';
    badgeLabel = 'Lotado';
  } else if (occupancyPercentage >= 50) {
    statusColor = 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    badgeLabel = 'Movimentado';
  }

  return (
    <div className={`flex items-center space-x-3 p-3 rounded-2xl border bg-[#120F18] border-white/10 ${className}`}>
      <div className="w-10 h-10 rounded-xl bg-[#C5A059]/15 border border-[#C5A059]/30 flex items-center justify-center text-[#C5A059]">
        <Users className="w-5 h-5" />
      </div>

      <div className="flex-1">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 flex items-center space-x-1">
            <span>Pessoas na Barbearia Agora</span>
          </span>
          <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${statusColor}`}>
            {badgeLabel}
          </span>
        </div>

        <div className="flex items-baseline space-x-2 mt-0.5">
          <span className="serif text-lg font-bold text-white">{totalPeopleInShop} pessoas</span>
          <span className="text-xs text-gray-500">/ capacidade máx. {maxCapacity}</span>
        </div>

        {showDetails && (
          <div className="flex items-center space-x-4 mt-2 pt-2 border-t border-white/5 text-xs text-gray-400">
            <span className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span><strong>{inServiceCount}</strong> em atendimento</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span><strong>{waitingWaitlistCount}</strong> na fila</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

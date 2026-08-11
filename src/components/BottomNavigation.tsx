import React from 'react';
import { Calendar, Scissors, User } from 'lucide-react';

interface BottomNavigationProps {
  activeTab: 'site' | 'booking' | 'barbers' | 'history' | 'waitlist' | 'profile';
  setActiveTab: (tab: 'site' | 'booking' | 'barbers' | 'history' | 'waitlist' | 'profile') => void;
  myAppointmentsCount: number;
  myWaitlistPos?: number;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({
  activeTab,
  setActiveTab
}) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#09080E]/95 backdrop-blur-xl border-t border-[#C5A059]/30 px-2 py-2 pb-safe flex justify-around items-center text-[10px] uppercase font-bold tracking-wider shadow-2xl">
      <button
        type="button"
        onClick={() => setActiveTab('profile')}
        className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all min-h-[44px] ${
          activeTab === 'profile' ? 'text-[#C5A059] bg-[#C5A059]/10' : 'text-gray-400 hover:text-gray-200'
        }`}
      >
        <User className="w-5 h-5 mb-0.5" />
        <span>Perfil</span>
      </button>

      <button
        type="button"
        onClick={() => setActiveTab('barbers')}
        className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all min-h-[44px] ${
          activeTab === 'barbers' ? 'text-[#C5A059] bg-[#C5A059]/10' : 'text-gray-400 hover:text-gray-200'
        }`}
      >
        <Scissors className="w-5 h-5 mb-0.5" />
        <span>Meu Barbeiro</span>
      </button>

      <button
        type="button"
        onClick={() => setActiveTab('booking')}
        className={`flex flex-col items-center justify-center py-1.5 px-3 rounded-xl transition-all min-h-[44px] ${
          activeTab === 'booking' ? 'text-[#C5A059] bg-[#C5A059]/10' : 'text-gray-400 hover:text-gray-200'
        }`}
      >
        <Calendar className="w-5 h-5 mb-0.5" />
        <span>Agendar</span>
      </button>
    </div>
  );
};

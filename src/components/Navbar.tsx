import React from 'react';
import { AppRole } from '../types';
import { useStore } from '../context/StoreContext';
import { Logo } from './Logo';
import { Shield, User, Lock, Sun, Moon, Bell } from 'lucide-react';

interface NavbarProps {
  currentRole: AppRole;
  onSelectRole: (role: AppRole) => void;
  isAdminUnlocked: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentRole,
  onSelectRole,
  isAdminUnlocked
}) => {
  const { shopConfig, currentClientSession, theme, toggleTheme, notifications } = useStore();
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav className="sticky top-0 z-40 bg-[#09080E]/95 backdrop-blur-md border-b border-[#C5A059]/20 transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo & Brand Identity */}
          <div 
            className="cursor-pointer"
            onClick={() => onSelectRole('client')}
          >
            <Logo size="md" />
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Dark / Light Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-full glass border border-white/10 hover:border-[#C5A059] text-gray-300 dark:text-gray-200 light:text-gray-700 transition-all"
              title={theme === 'dark' ? 'Mudar para Tema Claro' : 'Mudar para Tema Escuro'}
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#C5A059]" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

            {/* Client View Button */}
            {currentRole === 'admin' ? (
              <button
                onClick={() => onSelectRole('client')}
                className="flex items-center space-x-2 px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold tracking-widest uppercase transition-all bg-amber-500/20 text-[#C5A059] border border-[#C5A059]/50 shadow-lg"
              >
                <Lock className="w-3.5 h-3.5 text-[#C5A059]" />
                <span className="hidden sm:inline">Sair do Admin</span>
              </button>
            ) : (
              <button
                onClick={() => onSelectRole('client')}
                className="flex items-center space-x-2 px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold tracking-widest uppercase transition-all accent-bg text-black shadow-lg shadow-[#C5A059]/20"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Agendamento</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

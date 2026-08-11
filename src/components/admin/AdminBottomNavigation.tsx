import React, { useState } from 'react';
import { 
  LayoutDashboard, Calendar, DollarSign, Users, Settings, 
  Scissors, Package, TrendingUp, FileText, Shield, UserCheck, X, Menu
} from 'lucide-react';

interface AdminBottomNavigationProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
  pendingCount?: number;
}

export const AdminBottomNavigation: React.FC<AdminBottomNavigationProps> = ({
  activeTab,
  setActiveTab,
  pendingCount = 0
}) => {
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const mainTabs = [
    { id: 'agenda', label: 'Agenda', icon: Calendar, badge: pendingCount > 0 ? pendingCount : undefined },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'caixa', label: 'Caixa', icon: DollarSign },
    { id: 'clientes', label: 'Clientes', icon: Users },
  ];

  const secondaryTabs = [
    { id: 'barbeiros', label: 'Barbeiros', icon: UserCheck },
    { id: 'servicos', label: 'Serviços', icon: Scissors },
    { id: 'estoque', label: 'Estoque', icon: Package },
    { id: 'financeiro', label: 'DRE Financeiro', icon: TrendingUp },
    { id: 'relatorios', label: 'Relatórios', icon: FileText },
    { id: 'config', label: 'Configurações', icon: Settings },
    { id: 'logs', label: 'Logs & Segurança', icon: Shield },
  ];

  return (
    <>
      {/* Slide-Up Mobile "Mais Opções" Drawer Menu */}
      {showMoreMenu && (
        <div className="md:hidden fixed inset-0 z-50 flex flex-col justify-end bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#0E0C15] border-t border-[#C5A059]/40 rounded-t-3xl p-5 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="serif font-bold text-base text-white flex items-center space-x-2">
                <Settings className="w-5 h-5 text-[#C5A059]" />
                <span>Mais Opções do Sistema</span>
              </span>
              <button
                onClick={() => setShowMoreMenu(false)}
                className="p-2 rounded-full bg-white/10 text-gray-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {secondaryTabs.map(tab => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setShowMoreMenu(false);
                    }}
                    className={`flex items-center space-x-3 p-3.5 rounded-2xl border text-xs font-bold transition-all text-left ${
                      isActive
                        ? 'bg-[#C5A059]/20 text-[#C5A059] border-[#C5A059]'
                        : 'bg-[#14121C] text-gray-300 border-white/10 hover:border-white/30'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-[#C5A059]" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Bar for Admin Mobile */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#09080E]/95 backdrop-blur-xl border-t border-[#C5A059]/30 px-1.5 py-2 pb-safe flex justify-around items-center text-[10px] uppercase font-extrabold tracking-wider shadow-2xl">
        {mainTabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setShowMoreMenu(false);
              }}
              className={`flex flex-col items-center py-1 px-2 rounded-xl relative transition-all min-w-[60px] ${
                isActive ? 'text-[#C5A059] scale-105' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="absolute -top-1 right-1 w-4 h-4 rounded-full bg-amber-500 text-black font-extrabold flex items-center justify-center text-[9px] animate-pulse">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}

        <button
          onClick={() => setShowMoreMenu(true)}
          className={`flex flex-col items-center py-1 px-2 rounded-xl transition-all min-w-[60px] ${
            secondaryTabs.some(t => t.id === activeTab) ? 'text-[#C5A059]' : 'text-gray-400'
          }`}
        >
          <Menu className="w-5 h-5 mb-0.5" />
          <span>Mais</span>
        </button>
      </div>
    </>
  );
};

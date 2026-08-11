import React from 'react';
import { Logo } from './Logo';
import { useStore } from '../context/StoreContext';
import { Lock, Phone, MapPin, Clock, ShieldCheck } from 'lucide-react';

interface FooterProps {
  onOpenRestrictedArea: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenRestrictedArea }) => {
  const { shopConfig } = useStore();

  return (
    <footer className="bg-[#06050A] border-t border-[#C5A059]/20 text-white mt-auto pt-8 sm:pt-12 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-white/10">
          {/* Brand Info */}
          <div className="md:col-span-6 space-y-4">
            <Logo size="md" />
            <p className="text-xs text-gray-400 max-w-sm leading-relaxed">
              Sistema de agendamento online oficial da {shopConfig.tenantName}. Atendimento personalizado com hora marcada e confirmação em tempo real no WhatsApp.
            </p>
          </div>

          {/* Contact Details */}
          <div className="md:col-span-6 space-y-2 text-xs text-gray-300">
            <div className="flex items-center space-x-2">
              <Phone className="w-4 h-4 text-[#C5A059]" />
              <span>WhatsApp / Telefone: <strong className="text-white">{shopConfig.phone}</strong></span>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-[#C5A059]" />
              <span>{shopConfig.address}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-[#C5A059]" />
              <span>Segunda a Sábado: {shopConfig.workingHours.start} às {shopConfig.workingHours.end}</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar with Restricted Area Link */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-500 gap-4">
          <p>© {new Date().getFullYear()} {shopConfig.tenantName}. Todos os direitos reservados.</p>

          <div className="flex items-center space-x-4">
            <button
              onClick={onOpenRestrictedArea}
              className="flex items-center space-x-1.5 text-gray-400 hover:text-[#C5A059] transition-colors py-1 px-3 rounded-full border border-white/10 hover:border-[#C5A059]/40 bg-white/5"
            >
              <Lock className="w-3 h-3 text-[#C5A059]" />
              <span className="font-bold tracking-wider uppercase text-[10px]">Área Restrita</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

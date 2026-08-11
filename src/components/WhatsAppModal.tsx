import React from 'react';
import { X, Send, MessageSquare } from 'lucide-react';

interface WhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  phone: string;
  message: string;
  recipientName?: string;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({
  isOpen,
  onClose,
  phone,
  message,
  recipientName
}) => {
  if (!isOpen) return null;

  const handleSend = () => {
    const cleanPhone = phone.replace(/\D/g, '');
    const targetPhone = (cleanPhone.startsWith('55') && cleanPhone.length >= 12) ? cleanPhone : `55${cleanPhone}`;
    const encoded = encodeURIComponent(message);
    const url = `https://api.whatsapp.com/send?phone=${targetPhone}&text=${encoded}`;
    window.open(url, '_blank');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#0E1511] border border-emerald-500/30 rounded-3xl p-6 text-white shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-white p-2 rounded-full glass"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <h3 className="serif text-2xl text-white font-medium">Notificação WhatsApp</h3>
            <p className="text-xs text-emerald-400/80 sans">
              Para: {recipientName || 'Cliente'} • {phone}
            </p>
          </div>
        </div>

        {/* WhatsApp Bubble Preview */}
        <div className="bg-[#111B15] p-4 rounded-2xl border border-emerald-900/40 my-4 text-xs font-sans whitespace-pre-wrap leading-relaxed text-emerald-100 shadow-inner">
          {message}
        </div>

        <div className="flex justify-end space-x-3 pt-2">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-full border border-white/20 text-xs font-bold uppercase tracking-widest text-gray-300 hover:bg-white/10"
          >
            Cancelar
          </button>
          <button
            onClick={handleSend}
            className="px-6 py-2.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase tracking-widest flex items-center space-x-2 shadow-lg shadow-emerald-500/20"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Enviar no WhatsApp</span>
          </button>
        </div>
      </div>
    </div>
  );
};

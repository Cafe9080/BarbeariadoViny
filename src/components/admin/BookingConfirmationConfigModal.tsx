import React, { useState } from 'react';
import { ShopConfig } from '../../types';
import { 
  X, Check, ShieldCheck, Clock, MessageSquare, Palette, Sparkles, AlertCircle, Users, CheckCircle2, XCircle, RotateCcw
} from 'lucide-react';

interface BookingConfirmationConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  shopConfig: ShopConfig;
  onSaveConfig: (updatedConfig: Partial<ShopConfig>) => void;
}

const DEFAULT_STATUS_COLORS = {
  pending_confirmation: '#F59E0B',
  confirmed: '#10B981',
  waiting: '#3B82F6',
  in_progress: '#8B5CF6',
  completed: '#059669',
  cancelled: '#EF4444',
  no_show: '#6B7280',
  rescheduled: '#D97706'
};

const DEFAULT_MESSAGES = {
  pending_confirmation: '🟡 Seu agendamento foi recebido e está aguardando confirmação da equipe.',
  confirmed: '✅ Seu agendamento foi CONFIRMADO com sucesso! Te esperamos no horário marcado.',
  cancelled: '❌ Seu agendamento foi CANCELADO.',
  rescheduled: '🔄 Seu agendamento foi REAGENDADO para um novo horário.',
  in_progress: '✂️ Atendimento iniciado! Seu barbeiro está te atendendo agora.',
  completed: '🎉 Atendimento concluído! Obrigado pela preferência.',
  no_show: '🚫 Agendamento marcado como Não Compareceu.',
  waiting: '⏳ Cliente aguardando na recepção/fila.'
};

export const BookingConfirmationConfigModal: React.FC<BookingConfirmationConfigModalProps> = ({
  isOpen,
  onClose,
  shopConfig,
  onSaveConfig
}) => {
  const currentSettings = shopConfig.bookingConfirmationSettings || {
    requireManualConfirmation: true,
    maxConfirmationTimeMinutes: 60,
    allowedRolesToConfirm: ['admin', 'receptionist', 'barber'],
    statusMessages: DEFAULT_MESSAGES,
    statusColors: DEFAULT_STATUS_COLORS
  };

  const [requireManualConfirmation, setRequireManualConfirmation] = useState<boolean>(
    currentSettings.requireManualConfirmation !== undefined ? currentSettings.requireManualConfirmation : true
  );

  const [maxConfirmationTimeMinutes, setMaxConfirmationTimeMinutes] = useState<number>(
    currentSettings.maxConfirmationTimeMinutes || 60
  );

  const [allowedRolesToConfirm, setAllowedRolesToConfirm] = useState<('admin' | 'receptionist' | 'barber')[]>(
    currentSettings.allowedRolesToConfirm || ['admin', 'receptionist', 'barber']
  );

  const [statusMessages, setStatusMessages] = useState(
    { ...DEFAULT_MESSAGES, ...(currentSettings.statusMessages || {}) }
  );

  const [statusColors, setStatusColors] = useState(
    { ...DEFAULT_STATUS_COLORS, ...(currentSettings.statusColors || {}) }
  );

  const [toastMsg, setToastMsg] = useState('');

  if (!isOpen) return null;

  const handleToggleRole = (role: 'admin' | 'receptionist' | 'barber') => {
    if (allowedRolesToConfirm.includes(role)) {
      if (allowedRolesToConfirm.length === 1) return; // Must have at least 1 role
      setAllowedRolesToConfirm(allowedRolesToConfirm.filter(r => r !== role));
    } else {
      setAllowedRolesToConfirm([...allowedRolesToConfirm, role]);
    }
  };

  const handleSave = () => {
    onSaveConfig({
      bookingConfirmationSettings: {
        requireManualConfirmation,
        maxConfirmationTimeMinutes,
        allowedRolesToConfirm,
        statusMessages,
        statusColors
      }
    });
    setToastMsg('✨ Configurações de Confirmação salvas com sucesso!');
    setTimeout(() => {
      setToastMsg('');
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-4xl max-h-[92vh] bg-[#0E0C12] border border-[#C5A059]/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-white">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-[#17141E] to-[#0E0C12]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#C5A059]/20 border border-[#C5A059]/40 flex items-center justify-center text-[#C5A059]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="serif text-xl font-medium text-white flex items-center space-x-2">
                <span>Configuração de Confirmação de Agendamentos</span>
                <Sparkles className="w-4 h-4 text-[#C5A059]" />
              </h3>
              <p className="text-xs text-gray-400">
                Defina o fluxo de aprovação de horários, prazos, permissões, mensagens e cores dos status.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">

          {toastMsg && (
            <div className="p-3 bg-[#C5A059]/20 border border-[#C5A059]/50 rounded-xl text-xs font-semibold text-[#C5A059] flex items-center justify-center space-x-2 animate-bounce">
              <Sparkles className="w-4 h-4" />
              <span>{toastMsg}</span>
            </div>
          )}

          {/* 1. Modo de Agendamento (Manual vs Automático) */}
          <div className="bg-[#14111A] p-5 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center space-x-2 text-[#C5A059] font-bold text-xs uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4" />
              <span>1. Fluxo de Validação de Novos Agendamentos</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRequireManualConfirmation(true)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  requireManualConfirmation
                    ? 'border-[#C5A059] bg-[#C5A059]/15 text-white shadow-lg'
                    : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'
                }`}
              >
                <div className="text-sm font-bold flex items-center justify-between text-white">
                  <span>🟡 Confirmação Manual (Aprovação)</span>
                  {requireManualConfirmation && <Check className="w-4 h-4 text-[#C5A059]" />}
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  O agendamento entra como <strong>"Aguardando Confirmação"</strong>. A equipe deve aprovar ou recusar.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRequireManualConfirmation(false)}
                className={`p-4 rounded-xl border text-left transition-all ${
                  !requireManualConfirmation
                    ? 'border-[#C5A059] bg-[#C5A059]/15 text-white shadow-lg'
                    : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'
                }`}
              >
                <div className="text-sm font-bold flex items-center justify-between text-white">
                  <span>🟢 Confirmação Automática Instantânea</span>
                  {!requireManualConfirmation && <Check className="w-4 h-4 text-[#C5A059]" />}
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  O agendamento entra diretamente como <strong>"Confirmado"</strong> assim que o cliente conclui.
                </p>
              </button>
            </div>
          </div>

          {/* 2. Tempo Máximo de Tolerância & Permissões */}
          <div className="bg-[#14111A] p-5 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center space-x-2 text-[#C5A059] font-bold text-xs uppercase tracking-wider">
              <Clock className="w-4 h-4" />
              <span>2. Prazos e Níveis de Permissão</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                  Tempo Máximo para Confirmar Agendamento (Minutos)
                </label>
                <input
                  type="number"
                  value={maxConfirmationTimeMinutes}
                  onChange={e => setMaxConfirmationTimeMinutes(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#C5A059]"
                  placeholder="Ex: 60"
                />
                <p className="text-[10px] text-gray-400 mt-1">
                  Sugerido: 30 a 60 minutos para não deixar o cliente aguardando.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                  Quem Pode Confirmar ou Recusar
                </label>
                <div className="flex items-center space-x-2 mt-1">
                  {[
                    { id: 'admin', label: 'Proprietário / Admin' },
                    { id: 'receptionist', label: 'Recepcionista' },
                    { id: 'barber', label: 'Barbeiros' }
                  ].map(r => {
                    const isChecked = allowedRolesToConfirm.includes(r.id as any);
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleToggleRole(r.id as any)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                          isChecked
                            ? 'bg-[#C5A059]/20 border-[#C5A059] text-[#C5A059]'
                            : 'bg-white/5 border-white/10 text-gray-400'
                        }`}
                      >
                        {r.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Cores e Personalização de Status */}
          <div className="bg-[#14111A] p-5 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center space-x-2 text-[#C5A059] font-bold text-xs uppercase tracking-wider">
              <Palette className="w-4 h-4" />
              <span>3. Personalização de Cores dos Status</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { key: 'pending_confirmation', label: 'Aguardando Confirmação' },
                { key: 'confirmed', label: 'Confirmado' },
                { key: 'waiting', label: 'Cliente Aguardando' },
                { key: 'in_progress', label: 'Em Atendimento' },
                { key: 'completed', label: 'Concluído' },
                { key: 'cancelled', label: 'Cancelado' },
                { key: 'no_show', label: 'Não Compareceu' },
                { key: 'rescheduled', label: 'Reagendado' },
              ].map(st => (
                <div key={st.key} className="p-3 bg-white/5 rounded-xl border border-white/10 flex items-center justify-between">
                  <div className="truncate">
                    <span className="text-xs font-bold text-white block truncate">{st.label}</span>
                  </div>
                  <input
                    type="color"
                    value={(statusColors as any)[st.key] || '#C5A059'}
                    onChange={e => setStatusColors({ ...statusColors, [st.key]: e.target.value })}
                    className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 4. Mensagens Automáticas para o Cliente por Status */}
          <div className="bg-[#14111A] p-5 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center space-x-2 text-[#C5A059] font-bold text-xs uppercase tracking-wider">
              <MessageSquare className="w-4 h-4" />
              <span>4. Mensagens Automáticas por Status</span>
            </div>

            <div className="space-y-3">
              {[
                { key: 'pending_confirmation', label: 'Aguardando Confirmação' },
                { key: 'confirmed', label: 'Agendamento Confirmado' },
                { key: 'cancelled', label: 'Agendamento Recusado / Cancelado' },
                { key: 'rescheduled', label: 'Agendamento Reagendado' },
                { key: 'in_progress', label: 'Atendimento Iniciado' },
                { key: 'completed', label: 'Atendimento Concluído' }
              ].map(st => (
                <div key={st.key} className="p-3.5 bg-white/5 rounded-xl border border-white/10 space-y-1">
                  <label className="text-xs font-bold text-[#C5A059] uppercase tracking-wider block">
                    {st.label}
                  </label>
                  <input
                    type="text"
                    value={(statusMessages as any)[st.key] || ''}
                    onChange={e => setStatusMessages({ ...statusMessages, [st.key]: e.target.value })}
                    className="w-full bg-[#0E0C12] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                  />
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 bg-[#14111A] flex items-center justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-gray-400 bg-white/5 hover:bg-white/10 border border-white/10"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-[#C5A059] hover:bg-[#D4AF37] shadow-lg flex items-center space-x-2"
          >
            <Check className="w-4 h-4" />
            <span>Salvar Configuração de Confirmação</span>
          </button>
        </div>

      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { ShopConfig } from '../../types';
import { 
  X, Check, ShieldCheck, UserCheck, Settings, Smartphone, Image, 
  FileText, Sparkles, AlertTriangle, Key, Layers, HelpCircle
} from 'lucide-react';
import { ImageUploadInput } from '../common/ImageUploadInput';

interface ClientRegistrationConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  shopConfig: ShopConfig;
  onSaveConfig: (updatedConfig: Partial<ShopConfig>) => void;
}

const DEFAULT_FIELDS = [
  { key: 'photoUrl', label: 'Foto do Cliente', defaultReq: false },
  { key: 'name', label: 'Nome Completo', defaultReq: true },
  { key: 'nickname', label: 'Apelido / Como quer ser chamado', defaultReq: false },
  { key: 'phone', label: 'Número de Celular', defaultReq: true },
  { key: 'whatsapp', label: 'WhatsApp de Contato', defaultReq: true },
  { key: 'email', label: 'E-mail', defaultReq: false },
  { key: 'birthdate', label: 'Data de Nascimento', defaultReq: false },
  { key: 'address', label: 'Endereço e Número', defaultReq: false },
  { key: 'neighborhood', label: 'Bairro', defaultReq: false },
  { key: 'city', label: 'Cidade', defaultReq: false },
  { key: 'observations', label: 'Observações / Restrições', defaultReq: false },
  { key: 'preferences', label: 'Preferências de Corte / Estilo', defaultReq: false },
  { key: 'favoriteBarber', label: 'Barbeiro Favorito', defaultReq: false },
];

export const ClientRegistrationConfigModal: React.FC<ClientRegistrationConfigModalProps> = ({
  isOpen,
  onClose,
  shopConfig,
  onSaveConfig
}) => {
  const regConfig = shopConfig.clientRegistrationSettings || {
    registrationMode: 'sms',
    requireRegistrationBeforeBooking: true,
    allowGuestBooking: false,
    registerAfterSlotSelection: true,
    fields: DEFAULT_FIELDS.reduce((acc: any, f) => {
      acc[f.key] = { enabled: true, required: f.defaultReq, label: f.label };
      return acc;
    }, {}),
    enableSmsValidation: true,
    preventDuplicatePhone: true,
    registrationLogoUrl: shopConfig.loginLogoUrl || shopConfig.logoUrl,
    welcomeText: shopConfig.welcomeMessage || 'Seja bem-vindo à nossa barbearia!',
    termsText: shopConfig.termsOfUse || 'Ao se cadastrar, você aceita nossos termos de uso.'
  };

  const [mode, setMode] = useState<'quick' | 'full' | 'sms' | 'passwordless'>(
    regConfig.registrationMode || 'sms'
  );

  const [requireRegistrationBeforeBooking, setRequireRegistrationBeforeBooking] = useState(
    regConfig.requireRegistrationBeforeBooking !== undefined ? regConfig.requireRegistrationBeforeBooking : true
  );
  const [allowGuestBooking, setAllowGuestBooking] = useState(
    regConfig.allowGuestBooking !== undefined ? regConfig.allowGuestBooking : false
  );
  const [registerAfterSlotSelection, setRegisterAfterSlotSelection] = useState(
    regConfig.registerAfterSlotSelection !== undefined ? regConfig.registerAfterSlotSelection : true
  );

  const [fields, setFields] = useState<{ [key: string]: { enabled: boolean; required: boolean; label: string } }>(
    regConfig.fields || DEFAULT_FIELDS.reduce((acc: any, f) => {
      acc[f.key] = { enabled: true, required: f.defaultReq, label: f.label };
      return acc;
    }, {})
  );

  const [enableSmsValidation, setEnableSmsValidation] = useState(
    regConfig.enableSmsValidation !== undefined ? regConfig.enableSmsValidation : true
  );
  const [preventDuplicatePhone, setPreventDuplicatePhone] = useState(
    regConfig.preventDuplicatePhone !== undefined ? regConfig.preventDuplicatePhone : true
  );

  const [registrationLogoUrl, setRegistrationLogoUrl] = useState(
    regConfig.registrationLogoUrl || shopConfig.logoUrl
  );
  const [welcomeText, setWelcomeText] = useState(
    regConfig.welcomeText || 'Seja bem-vindo!'
  );
  const [termsText, setTermsText] = useState(
    regConfig.termsText || shopConfig.termsOfUse || ''
  );

  const [toastMsg, setToastMsg] = useState('');

  if (!isOpen) return null;

  const handleToggleFieldEnabled = (key: string) => {
    const curr = fields[key] || { enabled: true, required: false, label: key };
    setFields({
      ...fields,
      [key]: { ...curr, enabled: !curr.enabled }
    });
  };

  const handleToggleFieldRequired = (key: string) => {
    const curr = fields[key] || { enabled: true, required: false, label: key };
    setFields({
      ...fields,
      [key]: { ...curr, required: !curr.required }
    });
  };

  const handleSave = () => {
    onSaveConfig({
      clientRegistrationSettings: {
        registrationMode: mode,
        requireRegistrationBeforeBooking,
        allowGuestBooking,
        registerAfterSlotSelection,
        fields,
        enableSmsValidation,
        preventDuplicatePhone,
        registrationLogoUrl,
        welcomeText,
        termsText
      }
    });
    setToastMsg('✨ Configurações de Cadastro atualizadas com sucesso!');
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
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="serif text-xl font-medium text-white flex items-center space-x-2">
                <span>Configuração de Cadastro do Cliente</span>
                <Sparkles className="w-4 h-4 text-[#C5A059]" />
              </h3>
              <p className="text-xs text-gray-400">
                Personalize os campos, formas de cadastro, regras de agendamento e segurança da barbearia.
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

          {/* 1. Forma de Cadastro */}
          <div className="bg-[#14111A] p-5 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center space-x-2 text-[#C5A059] font-bold text-xs uppercase tracking-wider">
              <Smartphone className="w-4 h-4" />
              <span>1. Modalidade e Forma de Cadastro</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { id: 'quick', title: '⚡ Cadastro Rápido', desc: 'Apenas Nome e WhatsApp para máxima rapidez.' },
                { id: 'full', title: '📋 Cadastro Completo', desc: 'Coleta dados detalhados (Endereço, Foto, Aniversário).' },
                { id: 'sms', title: '📱 Cadastro por SMS (OTP)', desc: 'Confirmação por código SMS enviado ao celular.' },
                { id: 'passwordless', title: '🔓 Acesso Sem Senha', desc: 'Login imediato informando apenas o número de celular.' }
              ].map(m => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id as any)}
                  className={`p-4 rounded-xl border text-left transition-all ${
                    mode === m.id 
                      ? 'border-[#C5A059] bg-[#C5A059]/15 text-white shadow-lg' 
                      : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'
                  }`}
                >
                  <div className="text-sm font-bold flex items-center justify-between text-white">
                    <span>{m.title}</span>
                    {mode === m.id && <Check className="w-4 h-4 text-[#C5A059]" />}
                  </div>
                  <p className="text-xs text-gray-400 mt-1">{m.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* 2. Regras de Agendamento */}
          <div className="bg-[#14111A] p-5 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center space-x-2 text-[#C5A059] font-bold text-xs uppercase tracking-wider">
              <Settings className="w-4 h-4" />
              <span>2. Regras de Cadastro no Agendamento</span>
            </div>

            <div className="space-y-3">
              <label className="flex items-center justify-between p-3.5 bg-white/5 rounded-xl border border-white/10 cursor-pointer hover:bg-white/10">
                <div>
                  <div className="text-sm font-semibold text-white">Exigir cadastro completo antes de agendar</div>
                  <div className="text-xs text-gray-400">O cliente deve realizar o cadastro antes de navegar nos horários.</div>
                </div>
                <input 
                  type="checkbox"
                  checked={requireRegistrationBeforeBooking}
                  onChange={e => setRequireRegistrationBeforeBooking(e.target.checked)}
                  className="w-5 h-5 accent-[#C5A059] rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 bg-white/5 rounded-xl border border-white/10 cursor-pointer hover:bg-white/10">
                <div>
                  <div className="text-sm font-semibold text-white">Permitir agendamento como Visitante (Guest)</div>
                  <div className="text-xs text-gray-400">Cliente pode agendar sem criar conta, informando apenas nome e telefone.</div>
                </div>
                <input 
                  type="checkbox"
                  checked={allowGuestBooking}
                  onChange={e => setAllowGuestBooking(e.target.checked)}
                  className="w-5 h-5 accent-[#C5A059] rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 bg-white/5 rounded-xl border border-white/10 cursor-pointer hover:bg-white/10">
                <div>
                  <div className="text-sm font-semibold text-white">Solicitar cadastro apenas após escolher o horário</div>
                  <div className="text-xs text-gray-400">Primeiro o cliente escolhe o serviço e horário, e cadastra na etapa final.</div>
                </div>
                <input 
                  type="checkbox"
                  checked={registerAfterSlotSelection}
                  onChange={e => setRegisterAfterSlotSelection(e.target.checked)}
                  className="w-5 h-5 accent-[#C5A059] rounded cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* 3. Campos do Cadastro do Cliente */}
          <div className="bg-[#14111A] p-5 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-[#C5A059] font-bold text-xs uppercase tracking-wider">
                <Layers className="w-4 h-4" />
                <span>3. Campos do Formulário de Cadastro</span>
              </div>
              <span className="text-xs text-gray-400">Ative ou defina como obrigatório cada campo</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {DEFAULT_FIELDS.map(f => {
                const conf = fields[f.key] || { enabled: true, required: f.defaultReq, label: f.label };

                return (
                  <div 
                    key={f.key}
                    className={`p-3.5 rounded-xl border flex items-center justify-between ${
                      conf.enabled ? 'border-white/10 bg-white/5' : 'border-white/5 bg-white/[0.02] opacity-50'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-white">{f.label}</div>
                      <div className="text-[10px] text-gray-400">
                        {conf.enabled ? (conf.required ? '🔴 Obrigatório' : '🟢 Opcional') : '⚪ Desativado'}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleToggleFieldEnabled(f.key)}
                        className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-colors ${
                          conf.enabled 
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' 
                            : 'bg-white/5 text-gray-500 border-white/10'
                        }`}
                      >
                        {conf.enabled ? 'Ativo' : 'Inativo'}
                      </button>

                      {conf.enabled && (
                        <button
                          onClick={() => handleToggleFieldRequired(f.key)}
                          className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-colors ${
                            conf.required 
                              ? 'bg-[#C5A059]/30 text-[#C5A059] border-[#C5A059]/50' 
                              : 'bg-white/5 text-gray-400 border-white/10'
                          }`}
                        >
                          {conf.required ? 'Obrigatório' : 'Opcional'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Personalização Visual da Tela de Cadastro */}
          <div className="bg-[#14111A] p-5 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center space-x-2 text-[#C5A059] font-bold text-xs uppercase tracking-wider">
              <Image className="w-4 h-4" />
              <span>4. Visual e Mensagens de Boas-Vindas</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                  Logo Exibida no Cadastro
                </label>
                <ImageUploadInput
                  value={registrationLogoUrl}
                  onChange={setRegistrationLogoUrl}
                  placeholder="URL da logo do cadastro"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                  Texto de Boas-Vindas
                </label>
                <input
                  type="text"
                  value={welcomeText}
                  onChange={e => setWelcomeText(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#C5A059]"
                  placeholder="Seja bem-vindo!"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-2">
                  Termos de Uso exibidos ao cliente
                </label>
                <textarea
                  rows={2}
                  value={termsText}
                  onChange={e => setTermsText(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#C5A059]"
                  placeholder="Termos e Condições..."
                />
              </div>
            </div>
          </div>

          {/* 5. Segurança e Duplicidade */}
          <div className="bg-[#14111A] p-5 rounded-2xl border border-white/10 space-y-4">
            <div className="flex items-center space-x-2 text-[#C5A059] font-bold text-xs uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              <span>5. Segurança & Validação de Clientes</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="flex items-center justify-between p-3.5 bg-white/5 rounded-xl border border-white/10 cursor-pointer hover:bg-white/10">
                <div>
                  <div className="text-sm font-semibold text-white">Validação SMS / WhatsApp</div>
                  <div className="text-xs text-gray-400">Envia código para validar se o telefone é real.</div>
                </div>
                <input 
                  type="checkbox"
                  checked={enableSmsValidation}
                  onChange={e => setEnableSmsValidation(e.target.checked)}
                  className="w-5 h-5 accent-[#C5A059] rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3.5 bg-white/5 rounded-xl border border-white/10 cursor-pointer hover:bg-white/10">
                <div>
                  <div className="text-sm font-semibold text-white">Bloqueio de Celular Duplicado</div>
                  <div className="text-xs text-gray-400">Impede múltiplos cadastros com o mesmo número.</div>
                </div>
                <input 
                  type="checkbox"
                  checked={preventDuplicatePhone}
                  onChange={e => setPreventDuplicatePhone(e.target.checked)}
                  className="w-5 h-5 accent-[#C5A059] rounded cursor-pointer"
                />
              </label>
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
            <span>Salvar Configuração de Cadastro</span>
          </button>
        </div>

      </div>
    </div>
  );
};

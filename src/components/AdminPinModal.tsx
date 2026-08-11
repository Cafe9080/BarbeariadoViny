import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Lock, ShieldCheck, X, AlertTriangle, User, Key, Timer, ShieldAlert } from 'lucide-react';
import { Logo } from './Logo';

interface AdminPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminPinModal: React.FC<AdminPinModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { shopConfig, verifyAdminCredentials, verifyAdminPin } = useStore();
  
  // Auth Steps: 'login' (Email + Pass) -> 'pin' (4-8 digit PIN)
  const [step, setStep] = useState<'login' | 'pin'>('login');
  
  // Stage 1 fields
  const [email, setEmail] = useState(shopConfig.adminEmail || 'admin@barbeariadoviny.com');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Update email if shopConfig changes
  useEffect(() => {
    if (isOpen && shopConfig.adminEmail) {
      setEmail(shopConfig.adminEmail);
    }
  }, [isOpen, shopConfig.adminEmail]);

  // Stage 2 fields
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [failedCount, setFailedCount] = useState(0);

  // Lockout state
  const [isLocked, setIsLocked] = useState(false);
  const [remainingTime, setRemainingTime] = useState(0);

  // Lockout countdown timer effect
  useEffect(() => {
    let timer: any = null;
    if (isLocked && remainingTime > 0) {
      timer = setInterval(() => {
        setRemainingTime(prev => {
          if (prev <= 1) {
            setIsLocked(false);
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isLocked, remainingTime]);

  if (!isOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyAdminCredentials(email, password)) {
      setLoginError('');
      setStep('pin');
    } else {
      setLoginError('Credenciais administrativas inválidas. Verifique seu e-mail e senha.');
    }
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = verifyAdminPin(pin);

    if (result.success) {
      setPinError('');
      setPin('');
      setStep('login');
      setPassword('');
      onSuccess();
    } else {
      setPin('');
      setFailedCount(prev => prev + 1);
      if (result.isLocked) {
        setIsLocked(true);
        setRemainingTime(result.remainingSeconds || 900);
        setPinError(result.message || 'Acesso bloqueado por 15 minutos.');
      } else {
        setPinError(result.message || 'PIN inválido.');
      }
    }
  };

  const formatCountdown = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md bg-[#0D0B12] border border-[#C5A059]/40 rounded-3xl p-8 shadow-2xl text-white">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-white p-2 rounded-full glass transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header with Logo */}
        <div className="flex flex-col items-center text-center mb-6">
          <Logo size="lg" showText={false} className="mb-3" />
          <span className="text-[10px] font-bold tracking-[0.25em] uppercase accent-text mb-1 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            <span>Área Restrita • Acesso Administrativo</span>
          </span>
          <h3 className="serif text-2xl font-light text-white">
            {step === 'login' ? 'Etapa 1: Credenciais do Proprietário' : 'Etapa 2: PIN Administrativo'}
          </h3>
        </div>

        {/* Lockout Warning Box */}
        {isLocked ? (
          <div className="p-6 rounded-2xl bg-red-950/40 border border-red-500/50 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-red-500/10 border border-red-500/40 flex items-center justify-center text-red-400">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <h4 className="text-base font-bold text-red-400">Sistema Temporariamente Bloqueado</h4>
            <p className="text-xs text-gray-300">
              Foram registradas 5 tentativas incorretas consecutivas. Por motivos de segurança, o acesso à Área Restrita está bloqueado.
            </p>
            <div className="pt-2 flex items-center justify-center space-x-2 text-2xl font-mono font-bold text-amber-400">
              <Timer className="w-5 h-5 text-amber-400 animate-spin" />
              <span>{formatCountdown(remainingTime)}</span>
            </div>
          </div>
        ) : (
          <>
            {/* STEP 1: LOGIN WITH USER & PASSWORD */}
            {step === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">
                    Usuário ou E-mail
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setLoginError('');
                      }}
                      placeholder="admin@barbeariadoviny.com"
                      required
                      className="w-full bg-[#14121C] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">
                    Senha de Acesso
                  </label>
                  <div className="relative">
                    <Key className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setLoginError('');
                      }}
                      placeholder="••••••••"
                      required
                      className="w-full bg-[#14121C] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-xs text-white focus:outline-none focus:border-[#C5A059]"
                    />
                  </div>
                </div>

                {loginError && (
                  <div className="flex items-center space-x-2 text-xs text-red-400 bg-red-950/40 p-3 rounded-xl border border-red-800/40">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{loginError}</span>
                  </div>
                )}

                <div className="text-[11px] text-gray-500 text-center py-1">
                  Demonstração: Usuário <span className="text-[#C5A059] font-mono">admin@barbeariadoviny.com</span> e Senha <span className="text-[#C5A059] font-mono">admin</span>
                </div>

                <div className="flex space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-1/2 py-3 rounded-full border border-white/20 text-xs font-bold uppercase tracking-widest text-gray-300 hover:bg-white/10 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 py-3 rounded-full accent-bg text-black font-bold text-xs uppercase tracking-widest hover:brightness-110 shadow-lg shadow-[#C5A059]/20"
                  >
                    Avançar para PIN
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: ENTER PIN */}
            {step === 'pin' && (
              <form onSubmit={handlePinSubmit} className="space-y-5">
                <div className="text-center">
                  <p className="text-xs text-gray-400 mb-2">
                    Digite o PIN de Segurança (4 a 8 dígitos) do administrador.
                  </p>

                  <div className="relative my-4">
                    <input
                      type="password"
                      maxLength={8}
                      value={pin}
                      onChange={(e) => {
                        setPinError('');
                        setPin(e.target.value.replace(/\D/g, ''));
                      }}
                      placeholder="Digite seu PIN"
                      autoFocus
                      className="w-full bg-[#14121C] border border-[#C5A059]/50 rounded-2xl py-4 text-center text-2xl font-mono tracking-[0.5em] text-[#C5A059] focus:outline-none focus:ring-2 focus:ring-[#C5A059]"
                    />
                  </div>
                </div>

                {pinError && (
                  <div className="flex items-start space-x-2 text-xs text-red-400 bg-red-950/40 p-3 rounded-xl border border-red-800/40">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{pinError}</span>
                  </div>
                )}

                <div className="text-[11px] text-gray-500 text-center">
                  PIN padrão de demonstração: <span className="text-[#C5A059] font-mono font-bold">1234</span>
                </div>

                <div className="flex space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep('login')}
                    className="w-1/2 py-3 rounded-full border border-white/20 text-xs font-bold uppercase tracking-widest text-gray-300 hover:bg-white/10 transition-colors"
                  >
                    Voltar
                  </button>
                  <button
                    type="submit"
                    disabled={pin.length < 4}
                    className={`w-1/2 py-3 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${
                      pin.length >= 4
                        ? 'accent-bg text-black hover:brightness-110 shadow-lg shadow-[#C5A059]/20'
                        : 'bg-white/10 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    Confirmar PIN
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
};

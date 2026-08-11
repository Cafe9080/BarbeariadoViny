import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { 
  Scissors, Clock, MapPin, Phone, MessageSquare, Instagram, Facebook, 
  Calendar, Award, Star, CheckCircle, ShieldCheck, FileText, ChevronRight, Sparkles
} from 'lucide-react';

interface LandingSiteProps {
  onGoToBooking: () => void;
}

export const LandingSite: React.FC<LandingSiteProps> = ({ onGoToBooking }) => {
  const { shopConfig, services, barbers } = useStore();
  const [activeLegalModal, setActiveLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const mainBanner = shopConfig.mainBannerUrl || 'https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1200&auto=format&fit=crop&q=80';

  return (
    <div className="space-y-12 pb-12">
      {/* 1. HERO BANNER PRINCIPAL */}
      <div className="relative rounded-3xl overflow-hidden border border-[#C5A059]/30 shadow-2xl min-h-[420px] flex items-center">
        <img 
          src={mainBanner} 
          alt={shopConfig.appName} 
          className="absolute inset-0 w-full h-full object-cover brightness-40 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/80 to-transparent"></div>
        
        <div className="relative z-10 max-w-2xl p-8 sm:p-12 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#C5A059]/20 border border-[#C5A059]/50 text-[#C5A059] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{shopConfig.slogan}</span>
          </div>

          <h1 className="serif text-3xl sm:text-5xl font-extrabold text-white leading-tight">
            {shopConfig.appName}
          </h1>

          <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
            {shopConfig.description}
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={onGoToBooking}
              className="px-8 py-4 rounded-full accent-bg text-black font-extrabold text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-[#C5A059]/20 flex items-center space-x-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Agendar Horário Agora</span>
            </button>

            {shopConfig.whatsappNumber && (
              <a
                href={`https://wa.me/${shopConfig.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent('Olá! Gostaria de tirar dúvidas sobre a ' + shopConfig.appName)}`}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-4 rounded-full bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 font-bold text-xs uppercase tracking-widest hover:bg-emerald-600/30 transition-all flex items-center space-x-2"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Atendimento WhatsApp</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* 2. BANNERS PROMOCIONAIS */}
      {shopConfig.promotionalBanners && shopConfig.promotionalBanners.length > 0 && (
        <div className="space-y-4">
          <h2 className="serif text-xl sm:text-2xl text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-[#C5A059]" />
            <span>Promoções & Destaques</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(shopConfig.promotionalBanners || []).map((banner) => (
              <div 
                key={banner.id} 
                className="glass rounded-3xl p-6 border-subtle relative overflow-hidden flex flex-col justify-between group hover:border-[#C5A059]/50 transition-all"
              >
                <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-20 group-hover:opacity-30 transition-all pointer-events-none overflow-hidden">
                  <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover" />
                </div>

                <div className="space-y-2 max-w-xs z-10">
                  <span className="text-[10px] font-bold text-[#C5A059] uppercase tracking-widest bg-[#C5A059]/10 px-2.5 py-1 rounded-full border border-[#C5A059]/30">
                    Oferta Especial
                  </span>
                  <h3 className="serif text-xl font-bold text-white">{banner.title}</h3>
                  <p className="text-xs text-gray-300">{banner.subtitle}</p>
                </div>

                <div className="pt-4 z-10">
                  <button
                    onClick={onGoToBooking}
                    className="px-5 py-2.5 rounded-full accent-bg text-black font-bold text-xs uppercase tracking-wider flex items-center gap-2 hover:scale-105 transition-all"
                  >
                    <span>{banner.buttonText || 'Aproveitar Oferta'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. QUEM SOMOS / SOBRE A BARBEARIA */}
      <div className="glass rounded-3xl p-8 sm:p-10 border-subtle space-y-6">
        <div className="flex items-center space-x-3 text-[#C5A059]">
          <Scissors className="w-6 h-6" />
          <h2 className="serif text-2xl text-white">Sobre a {shopConfig.clientDisplayName || shopConfig.appName}</h2>
        </div>
        <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">
          {shopConfig.aboutUsText}
        </p>
      </div>

      {/* 4. NOSSSOS SERVIÇOS */}
      <div className="space-y-6">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="serif text-2xl sm:text-3xl text-white">Serviços & Experiências</h2>
            <p className="text-xs text-gray-400 mt-1">Cortes, barboterapia e cuidados de alto padrão</p>
          </div>
          <button onClick={onGoToBooking} className="text-xs font-bold text-[#C5A059] hover:underline uppercase tracking-wider">
            Ver Todos no Agendamento →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {(services || []).map((service) => (
            <div key={service.id} className="glass rounded-3xl p-5 border-subtle flex flex-col justify-between hover:border-[#C5A059]/40 transition-all group">
              <div className="space-y-3">
                {service.photoUrl && (
                  <div className="h-40 rounded-2xl overflow-hidden relative">
                    <img src={service.photoUrl} alt={service.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <span className="absolute top-3 right-3 bg-black/80 backdrop-blur-md px-3 py-1 rounded-full text-xs font-mono font-bold text-[#C5A059]">
                      R$ {(service.price || 0).toFixed(2)}
                    </span>
                  </div>
                )}
                <div>
                  <div className="flex justify-between items-center">
                    <h3 className="serif text-lg text-white font-bold">{service.name}</h3>
                  </div>
                  <p className="text-xs text-gray-400 mt-1 line-clamp-2">{service.description}</p>
                </div>
              </div>

              <div className="pt-4 flex justify-between items-center border-t border-white/5 mt-4">
                <span className="text-xs text-gray-400 font-mono flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#C5A059]" /> {service.durationMinutes || 30} min
                </span>
                <button
                  onClick={onGoToBooking}
                  className="px-4 py-2 rounded-full accent-bg text-black font-bold text-xs uppercase tracking-wider hover:brightness-110"
                >
                  Agendar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. NOSSA EQUIPE DE BARBEIROS */}
      <div className="space-y-6">
        <div>
          <h2 className="serif text-2xl sm:text-3xl text-white">Equipe de Especialistas</h2>
          <p className="text-xs text-gray-400 mt-1">Profissionais qualificados para o seu estilo</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {(barbers || []).map((barber) => (
            <div key={barber.id} className="glass rounded-3xl p-6 border-subtle flex gap-5 items-center">
              <img 
                src={barber.photoUrl} 
                alt={barber.name} 
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover shrink-0 border-2 border-[#C5A059]/40" 
              />
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <h3 className="serif text-lg font-bold text-white">{barber.name}</h3>
                  <div className="flex items-center text-xs text-amber-400 font-bold bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-400/30">
                    <Star className="w-3 h-3 fill-current mr-1" />
                    <span>{(barber.rating || 5.0).toFixed(1)}</span>
                  </div>
                </div>
                <p className="text-xs text-[#C5A059] font-bold uppercase tracking-wider">{barber.specialty}</p>
                <p className="text-xs text-gray-300 line-clamp-2">{barber.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. GALERIA DE FOTOS */}
      {shopConfig.galleryPhotos && shopConfig.galleryPhotos.length > 0 && (
        <div className="space-y-4">
          <h2 className="serif text-2xl text-white">Galeria de Ambientes & Trabalhos</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {shopConfig.galleryPhotos.map((url, index) => (
              <div key={index} className="h-44 rounded-2xl overflow-hidden border border-white/10 group">
                <img 
                  src={url} 
                  alt={`Galeria ${index + 1}`} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. HORÁRIOS E LOCALIZAÇÃO */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass rounded-3xl p-8 border-subtle space-y-4">
          <div className="flex items-center gap-3 text-[#C5A059]">
            <Clock className="w-6 h-6" />
            <h3 className="serif text-xl text-white">Horários de Funcionamento</h3>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-gray-400">Dias de Atendimento</span>
              <span className="text-white font-bold">{shopConfig.openingDays.join(', ')}</span>
            </div>
            <div className="flex justify-between py-2 border-b border-white/5">
              <span className="text-gray-400">Horário Contínuo</span>
              <span className="text-[#C5A059] font-mono font-bold">{shopConfig.workingHours.start} às {shopConfig.workingHours.end}</span>
            </div>
          </div>
        </div>

        <div className="glass rounded-3xl p-8 border-subtle space-y-4">
          <div className="flex items-center gap-3 text-[#C5A059]">
            <MapPin className="w-6 h-6" />
            <h3 className="serif text-xl text-white">Endereço & Contato</h3>
          </div>
          <div className="space-y-3 text-xs">
            <p className="text-gray-300">{shopConfig.address}</p>
            <div className="flex items-center gap-2 text-gray-400">
              <Phone className="w-4 h-4 text-[#C5A059]" />
              <span>{shopConfig.phone}</span>
            </div>
            {shopConfig.instagramUrl && (
              <a href={shopConfig.instagramUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-pink-400 hover:underline">
                <Instagram className="w-4 h-4" />
                <span>Siga-nos no Instagram</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* 8. RODAPÉ E TERMOS LEGAIS */}
      <footer className="pt-8 border-t border-white/10 text-center space-y-4 text-xs text-gray-400">
        <p>{shopConfig.footerText || `© 2026 ${shopConfig.appName}. Todos os direitos reservados.`}</p>

        <div className="flex justify-center space-x-6 text-gray-300">
          <button 
            onClick={() => setActiveLegalModal('privacy')}
            className="hover:text-[#C5A059] transition-colors underline"
          >
            Política de Privacidade
          </button>
          <span>•</span>
          <button 
            onClick={() => setActiveLegalModal('terms')}
            className="hover:text-[#C5A059] transition-colors underline"
          >
            Termos de Uso
          </button>
        </div>
      </footer>

      {/* LEGAL MODAL */}
      {activeLegalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-[#0E0E0E] border border-white/20 rounded-3xl p-6 w-full max-w-lg text-white space-y-4">
            <h3 className="serif text-xl font-bold flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#C5A059]" />
              <span>{activeLegalModal === 'privacy' ? 'Política de Privacidade' : 'Termos de Uso'}</span>
            </h3>

            <div className="text-xs text-gray-300 space-y-3 max-h-80 overflow-y-auto leading-relaxed pr-2">
              {activeLegalModal === 'privacy' ? (
                <p>{shopConfig.privacyPolicy}</p>
              ) : (
                <p>{shopConfig.termsOfUse}</p>
              )}
            </div>

            <div className="pt-4 text-right">
              <button 
                onClick={() => setActiveLegalModal(null)}
                className="px-6 py-2 rounded-full accent-bg text-black font-bold text-xs uppercase"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { useStore } from '../context/StoreContext';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 'md', showText = true }) => {
  let shopConfig;
  try {
    const store = useStore();
    shopConfig = store.shopConfig;
  } catch (e) {
    // fallback if outside store provider
  }

  const dimensions = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-20 h-20',
    xl: 'w-28 h-28'
  }[size];

  const appName = shopConfig?.appName || shopConfig?.tenantName || 'Barbearia Vinen 2.0';
  const slogan = shopConfig?.slogan || 'Estilo • Tradição • Visagismo';
  const logoUrl = shopConfig?.logoUrl;

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`relative ${dimensions} shrink-0 rounded-full bg-[#0D0B18] border-2 border-[#C5A059] shadow-xl flex items-center justify-center overflow-hidden p-1 group hover:border-[#E5C178] transition-all`}>
        {logoUrl ? (
          <img 
            src={logoUrl} 
            alt={appName} 
            className="w-full h-full object-cover rounded-full" 
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
        ) : (
          <svg viewBox="0 0 200 200" className="w-full h-full text-[#E0E0E0] fill-current drop-shadow-md">
            <path id="curveTop" d="M 30,100 A 70,70 0 0,1 170,100" fill="none" />
            <text className="text-[14px] font-bold tracking-widest fill-[#C5A059] uppercase font-sans">
              <textPath href="#curveTop" startOffset="50%" textAnchor="middle">
                BARBER SHOP
              </textPath>
            </text>
            <g transform="translate(100, 85)" className="stroke-[#C5A059]" strokeWidth="3" fill="none">
              <line x1="-35" y1="-25" x2="35" y2="25" stroke="#E0E0E0" strokeWidth="4" strokeLinecap="round" />
              <circle cx="-38" cy="-28" r="8" stroke="#9A2234" strokeWidth="3" />
              <line x1="35" y1="-25" x2="-35" y2="25" stroke="#E0E0E0" strokeWidth="4" strokeLinecap="round" />
              <circle cx="38" cy="-28" r="8" stroke="#1B2A4A" strokeWidth="3" />
            </g>
            <circle cx="45" cy="115" r="7" fill="#9A2234" />
            <circle cx="155" cy="115" r="7" fill="#1B2A4A" />
            <path d="M 20,135 Q 100,165 180,135 L 175,165 Q 100,195 25,165 Z" fill="#0D0B18" stroke="#C5A059" strokeWidth="2" />
            <text x="100" y="153" textAnchor="middle" className="text-[13px] font-black fill-white tracking-wider uppercase font-serif">
              {appName.split(' ')[0] || 'BARBEARIA'}
            </text>
          </svg>
        )}
      </div>

      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="serif text-lg sm:text-2xl font-bold tracking-tight text-white leading-none truncate max-w-[140px] xs:max-w-[180px] sm:max-w-[280px]">
              {appName}
            </span>
          </div>
          <span className="text-[10px] sans uppercase tracking-[0.2em] text-[#C5A059]/80 font-medium mt-0.5 truncate max-w-[200px]">
            {slogan}
          </span>
        </div>
      )}
    </div>
  );
};

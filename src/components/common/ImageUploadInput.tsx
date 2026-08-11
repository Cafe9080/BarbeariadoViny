import React, { useRef } from 'react';
import { Upload, Link2, X, Image as ImageIcon } from 'lucide-react';

interface ImageUploadInputProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  className?: string;
}

export const ImageUploadInput: React.FC<ImageUploadInputProps> = ({
  label,
  value,
  onChange,
  placeholder = "Cole a URL da imagem ou faça upload...",
  className = ""
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("Por favor, selecione uma imagem menor que 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
          {label}
        </label>
      )}

      <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
        {/* Preview image if available */}
        {value ? (
          <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-[#C5A059] shrink-0 bg-black/40 group">
            <img src={value} alt="Preview" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onChange('')}
              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-red-400"
              title="Remover Imagem"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="w-14 h-14 rounded-xl border border-dashed border-white/20 flex items-center justify-center shrink-0 bg-white/5 text-gray-500">
            <ImageIcon className="w-5 h-5" />
          </div>
        )}

        <div className="flex-1 flex items-center gap-2">
          <div className="relative flex-1">
            <Link2 className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3.5" />
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl py-2.5 pl-9 pr-3 text-xs text-white focus:outline-none focus:border-[#C5A059]"
            />
          </div>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-2.5 bg-white/10 hover:bg-[#C5A059] hover:text-black border border-white/20 rounded-xl text-xs font-bold uppercase tracking-wider text-white transition-all flex items-center gap-1.5 shrink-0"
            title="Upload do seu dispositivo"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Upload</span>
          </button>
        </div>
      </div>
    </div>
  );
};

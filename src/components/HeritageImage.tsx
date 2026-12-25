import React, { useState, useEffect } from 'react';
import { Landmark, ImageOff } from 'lucide-react';

export interface HeritageImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'onError' | 'onLoad'> {
  src?: string;
  alt: string;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  fallbackCategory?: string;
  aspectClassName?: string;
  containerClassName?: string;
  iconSize?: number;
}

/**
 * Reliable heritage image component with:
 * - Subtle parchment/obsidian shimmer placeholder while loading
 * - `referrerPolicy="no-referrer"` to avoid hotlink rejections
 * - Graceful typographic archival fallback card when a source URL is unavailable
 *   (never shows a black rectangle, broken-image icon, or unrelated photo)
 */
export const HeritageImage: React.FC<HeritageImageProps> = ({
  src,
  alt,
  fallbackTitle,
  fallbackSubtitle,
  fallbackCategory = 'Archival Media Unavailable',
  className = 'w-full h-full object-cover',
  containerClassName = '',
  iconSize = 28,
  loading = 'lazy',
  decoding = 'async',
  ...rest
}) => {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(src ? 'loading' : 'error');

  useEffect(() => {
    if (!src || src.trim() === '') {
      setStatus('error');
    } else {
      setStatus('loading');
    }
  }, [src]);

  const title = fallbackTitle || alt || 'Heritage Subject';

  if (status === 'error' || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative overflow-hidden flex flex-col items-center justify-center text-center p-4 bg-gradient-to-br from-[#f3e9e1] via-[#ece0d6] to-[#e2d2c6] dark:from-[#261f1b] dark:via-[#211b17] dark:to-[#1a1512] border border-[#dec0b7]/60 dark:border-[#3d3129] ${containerClassName || className}`}
      >
        <div className="w-11 h-11 rounded-full bg-[#fff8f3]/80 dark:bg-[#2f2621] border border-[#dec0b7]/80 dark:border-[#4a3b32] flex items-center justify-center mb-2.5 text-[#85513e] dark:text-[#ffb4ab] shadow-xs">
          {src ? <Landmark size={iconSize * 0.72} /> : <ImageOff size={iconSize * 0.65} />}
        </div>
        <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#85513e] dark:text-[#e6b8a2] mb-1">
          {fallbackCategory}
        </span>
        <span className="font-serif text-sm font-bold text-[#1d1b18] dark:text-[#f5ede7] leading-snug line-clamp-2 max-w-[90%]">
          {title}
        </span>
        {fallbackSubtitle && (
          <span className="text-[11px] text-[#57423b] dark:text-[#d8c4bc] mt-1 line-clamp-2 max-w-[90%]">
            {fallbackSubtitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#efe6de] dark:bg-[#241d19] ${containerClassName}`}>
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-r from-[#ede3db] via-[#f7f0ea] to-[#ede3db] dark:from-[#241d19] dark:via-[#2f2621] dark:to-[#241d19]"
        />
      )}
      <img
        {...rest}
        src={src}
        alt={alt}
        loading={loading}
        decoding={decoding}
        referrerPolicy="no-referrer"
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
        className={`${className} transition-opacity duration-300 ${
          status === 'loaded' ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};

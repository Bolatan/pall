import type { ReactEventHandler } from 'react';

type HeroBackdropProps = {
  src: string;
  alt?: string;
  onImageError?:ReactEventHandler<HTMLImageElement>;
};

/** One shared scrim keeps light hero copy legible on any photograph. */
export function HeroBackdrop({ src, alt = '', onImageError }: HeroBackdropProps) {
  return (
    <div className="hero-backdrop">
      <img
        key={src}
        src={src}
        alt={alt}
        className="royal-image-wash h-full w-full object-cover"
        loading="eager" onError={onImageError}
      />
      <div className="hero-overlay" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 h-2 bg-aso-oke" aria-hidden="true" />
    </div>
  );
}

type HeroBackdropProps = {
  src: string;
  alt?: string;
};

/** One shared scrim keeps light hero copy legible on any photograph. */
export function HeroBackdrop({ src, alt = '' }: HeroBackdropProps) {
  return (
    <div className="hero-backdrop">
      <img
        src={src}
        alt={alt}
        className="h-full w-full object-cover"
        loading="eager"
      />
      <div className="hero-overlay" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 h-2 bg-aso-oke" aria-hidden="true" />
    </div>
  );
}

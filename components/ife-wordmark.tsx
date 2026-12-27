// An independent community wordmark, not an official palace crest or seal.
export function IfeWordmark({ className = '' }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`ife-wordmark ${className}`}>
      <span className="flex flex-col items-center leading-none"><span className="text-[.5em] tracking-[.12em]">ILÉ</span><span>IFẸ̀</span></span>
    </span>
  );
}

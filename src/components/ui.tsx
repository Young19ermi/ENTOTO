import { Loader2, ChevronDown, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode, type AnchorHTMLAttributes } from 'react';
import { cn } from '../lib/cn';

/* ---- Button (cva classes copied from packages/ui/.../button.tsx) ---- */
const base = 'inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50';
const variants = {
  default: 'bg-primary text-primary-foreground hover:bg-primary/90 dark:hover:bg-stone-100',
  outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
  ghost: 'hover:bg-accent hover:text-accent-foreground',
};
const sizes = { default: 'h-10 px-4 py-2', lg: 'h-11 rounded-md px-8', icon: 'h-10 w-10' };
type BtnProps = { variant?: keyof typeof variants; size?: keyof typeof sizes; loading?: boolean };
export const btn = (v: keyof typeof variants = 'default', s: keyof typeof sizes = 'default', extra?: string) => cn(base, variants[v], sizes[s], extra);
export const Button = ({ variant, size, loading, className, children, ...p }: BtnProps & ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button className={btn(variant, size, className)} {...p}>
    {loading ? <span className="inline-flex items-center gap-2">{children}<Spinner size={16} className="h-4 w-4" /></span> : children}
  </button>
);
export const Spinner = ({ size = 40, className }: { size?: number; className?: string }) => <Loader2 size={size} className={cn('animate-spin text-gray-500', className)} />;
export const Skeleton = ({ className }: { className?: string }) => <div className={cn('animate-pulse rounded-md bg-muted', className)} />;

/** Link that behaves like a button/link and respects hash routing */
export const A = ({ to, className, ...p }: { to: string } & AnchorHTMLAttributes<HTMLAnchorElement>) => <a href={`#${to}`} className={className} {...p} />;

/* ---- Sheet (side panel with enter/exit animation, uses tailwindcss-animate like the real one) ---- */
export function Sheet({ open, onClose, side, className, children }: { open: boolean; onClose: () => void; side: 'left' | 'top'; className?: string; children: ReactNode }) {
  const [mounted, setMounted] = useState(open);
  useEffect(() => { if (open) setMounted(true); else { const t = setTimeout(() => setMounted(false), 300); return () => clearTimeout(t); } }, [open]);
  useEffect(() => { if (!open) return; const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', k); document.body.style.overflow = 'hidden'; return () => { window.removeEventListener('keydown', k); document.body.style.overflow = ''; }; }, [open, onClose]);
  if (!mounted) return null;
  const state = open ? 'animate-in fade-in-0 duration-500' : 'animate-out fade-out-0 duration-300 fill-mode-forwards';
  const pos = side === 'left'
    ? 'inset-y-0 left-0 h-full w-screen border-r sm:w-1/2 sm:max-w-sm ' + (open ? 'slide-in-from-left' : 'slide-out-to-left')
    : 'inset-x-0 top-0 border-b ' + (open ? 'slide-in-from-top' : 'slide-out-to-top');
  return (
    <>
      <div className={cn('fixed inset-0 z-50 bg-black/80', state)} onClick={onClose} />
      <div role="dialog" aria-modal="true" className={cn('fixed z-50 gap-4 bg-background p-6 shadow-lg ease-in-out', open ? 'animate-in duration-500' : 'animate-out duration-300 fill-mode-forwards', pos, className)}>
        {children}
        <button aria-label="Close" onClick={onClose} className={cn('absolute right-4 top-4 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2', side === 'top' && 'right-2 top-2')}><XIcon /></button>
      </div>
    </>
  );
}
const XIcon = () => <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>;

/* ---- Accordion (smooth height via grid-rows trick) ---- */
export function AccordionItem({ title, children, defaultOpen }: { title: string; children: ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div className="border-b">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between py-4 text-left font-medium capitalize transition-all hover:underline">
        {title}<ChevronDown className={cn('h-4 w-4 shrink-0 transition-transform duration-200', open && 'rotate-180')} />
      </button>
      <div className={cn('grid overflow-hidden text-sm transition-all duration-200 ease-out', open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}><div className="min-h-0"><div className="pb-4 pt-0">{children}</div></div></div>
    </div>
  );
}

/* ---- Breadcrumbs ---- */
export const Breadcrumbs = ({ crumbs = [], page }: { crumbs?: { to: string; label: string }[]; page: string }) => (
  <div className="hidden md:block">
    <nav aria-label="breadcrumb"><ol className="flex flex-wrap items-center gap-1.5 break-words text-sm text-muted-foreground sm:gap-2.5">
      {[{ to: '/', label: 'Home' }, ...crumbs].map(c => (<li key={c.to} className="inline-flex items-center gap-1.5 sm:gap-2.5"><a href={`#${c.to}`} className="transition-colors hover:text-foreground">{c.label}</a><ChevronRight className="h-3.5 w-3.5" /></li>))}
      <li className="inline-flex items-center gap-1.5"><span aria-current="page" className="font-normal text-foreground">{page}</span></li>
    </ol></nav>
  </div>
);

/* ---- Swipe carousel (scroll-snap; mirrors the Embla layout: -ml-4 / pl-4 items) ---- */
export function Carousel({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div className={cn('relative', className)} role="region" aria-roledescription="carousel" tabIndex={0}
      onKeyDown={e => { if (e.key === 'ArrowRight') ref.current?.scrollBy({ left: 240, behavior: 'smooth' }); if (e.key === 'ArrowLeft') ref.current?.scrollBy({ left: -240, behavior: 'smooth' }); }}>
      <div ref={ref} className="no-scrollbar snap-x snap-mandatory overflow-x-auto scroll-smooth"><div className="-ml-4 flex">{children}</div></div>
    </div>
  );
}
export const CarouselItem = ({ className, children }: { className?: string; children: ReactNode }) => <div role="group" aria-roledescription="slide" className={cn('min-w-0 shrink-0 grow-0 basis-full snap-start pl-4', className)}>{children}</div>;

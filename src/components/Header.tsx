import { Menu, Moon, Search, ShoppingBag, Sun, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { categories, products, slugOf } from '../data/products';
import { cn } from '../lib/cn';
import { useTheme } from '../lib/theme';
import { btn, Button, Sheet, Spinner } from './ui';
import { Logo } from './Logo';

export const ThemeToggle = () => {
  const { theme, setTheme } = useTheme();
  const dark = theme === 'dark';
  return (
    <Button variant="ghost" size="icon" onClick={() => setTheme(dark ? 'light' : 'dark')} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} className="relative">
      <Sun className={cn('h-[1.2rem] w-[1.2rem] transition-all', dark ? '-rotate-90 scale-0' : 'rotate-0 scale-100')} />
      <Moon className={cn('absolute h-[1.2rem] w-[1.2rem] transition-all', dark ? 'rotate-0 scale-100' : 'rotate-90 scale-0')} />
    </Button>
  );
};

/** Debounced suggestions (min 3 letters, spinner while loading), arrow-key navigation, "Search for …" row. */
export function SearchForm({ onDone }: { onDone?: () => void }) {
  const [q, setQ] = useState(''); const [loading, setLoading] = useState(false); const [show, setShow] = useState(false); const [hi, setHi] = useState(-1);
  const [opts, setOpts] = useState<typeof products>([]); const root = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (q.length < 3) { setOpts([]); setLoading(false); return; }
    setLoading(true);
    const t = setTimeout(() => { setOpts(products.filter(p => p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 5)); setLoading(false); setShow(true); }, 350);
    return () => clearTimeout(t);
  }, [q]);
  useEffect(() => { const h = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setShow(false); document.addEventListener('click', h); return () => document.removeEventListener('click', h); }, []);
  const go = (path: string) => { setShow(false); setQ(''); setHi(-1); onDone?.(); location.hash = path; };
  const submit = () => (hi >= 0 && hi < opts.length ? go(`/products/${opts[hi].slug}`) : go(`/search?q=${encodeURIComponent(q)}`));
  const open = show && !loading && q.length >= 3;
  return (
    <form ref={root} role="search" aria-label="Site-wide search form" onSubmit={e => { e.preventDefault(); submit(); }} className="relative z-50">
      <div className="flex h-10 w-full items-center rounded-md border border-input bg-background pl-3 text-sm transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 ring-offset-background">
        <input value={q} placeholder="Search for products..." className="h-full w-full bg-transparent placeholder:text-muted-foreground focus:outline-none"
          onChange={e => { setQ(e.target.value); setHi(-1); }}
          onKeyDown={e => { if (e.key === 'ArrowDown') { e.preventDefault(); setHi(h => (h < opts.length ? h + 1 : -1)); } if (e.key === 'ArrowUp') { e.preventDefault(); setHi(h => (h <= -1 ? opts.length : h - 1)); } if (e.key === 'Escape') setShow(false); }} />
        <button type="submit" aria-label="Submit" className={btn('outline', 'icon', 'h-8 w-8 mr-1 shrink-0')}>{loading ? <Spinner size={16} /> : <Search aria-hidden height={16} />}</button>
      </div>
      {(open || (loading && q.length >= 3)) && (
        <div className="absolute inset-x-0 top-full mt-1 overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95 duration-150">
          {loading && <p className="px-3 py-3 text-sm text-muted-foreground">Loading...</p>}
          {open && !opts.length && <p className="px-3 py-3 text-sm text-muted-foreground">No results.</p>}
          {open && opts.map((o, i) => (
            <a key={o.id} href={`#/products/${o.slug}`} onClick={() => go(`/products/${o.slug}`)} className={cn('flex gap-1 px-4 py-2 text-sm hover:bg-accent', i === hi && 'bg-accent')}><Search className="self-center" height={16} />{o.name}</a>
          ))}
          {open && <a href={`#/search?q=${encodeURIComponent(q)}`} onClick={() => go(`/search?q=${encodeURIComponent(q)}`)} className={cn('flex px-4 py-2 pl-9 text-sm hover:bg-accent', hi === opts.length && 'bg-accent')}>Search for "{q}"</a>}
        </div>
      )}
    </form>
  );
}

export function Header({ count }: { count: number }) {
  const [menu, setMenu] = useState(false); const [msearch, setMsearch] = useState(false);
  useEffect(() => { const h = () => { setMenu(false); setMsearch(false); }; window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h); }, []);
  const bag = (
    <a href="#/cart" aria-label={`${count} items in cart`} className={btn('ghost', 'icon', 'relative gap-1')}>
      <ShoppingBag className="h-4 w-4" />
      {count > 0 && <p key={count} className={cn('absolute -top-1 flex h-5 items-center justify-center rounded-full bg-red-600 text-xs text-white animate-in zoom-in-50 duration-200', count > 99 ? '-right-4 px-2' : '-right-0 w-5')}>{count}</p>}
    </a>
  );
  return (
    <div className="sticky top-0 isolate z-50 bg-background py-4 transition-colors md:pb-0">
      <header>
        <div className="container">
          <div className="grid w-full grid-flow-col grid-cols-[repeat(3,1fr)] justify-between gap-4">
            <div className="md:hidden"><Button variant="ghost" size="icon" title="menu" aria-label="Open menu" onClick={() => setMenu(true)}><Menu /></Button></div>
            <div className="flex items-center justify-center md:justify-start"><Logo /></div>
            <div className="hidden md:block"><SearchForm /></div>
            <div className="flex justify-end gap-1 align-middle">
              <Button variant="ghost" size="icon" className="gap-1 md:hidden" aria-label="Open search" onClick={() => setMsearch(true)}><Search className="h-4 w-4" /></Button>
              <div className="hidden md:block"><Button variant="ghost">US</Button></div>
              <div className="hidden md:block"><ThemeToggle /></div>
              <a href="#/sign-in" aria-label="Sign in" className={btn('ghost', 'default', 'hidden gap-1.5 md:inline-flex')}><User className="h-4 w-4" /></a>
              {bag}
            </div>
          </div>
        </div>
      </header>
      <nav aria-label="Main navigation" className="mx-auto hidden max-w-screen-xl pb-2 pt-2 md:flex">
        <ul className="flex flex-1 list-none items-center justify-center gap-6">
          {categories.map(c => <li key={c}><a href={`#/categories/${slugOf(c)}`} className="inline-flex h-10 items-center justify-center rounded-md px-4 py-2 text-sm font-medium text-inherit no-underline transition-colors hover:underline">{c}</a></li>)}
        </ul>
      </nav>

      <Sheet open={menu} onClose={() => setMenu(false)} side="left">
        <div className="relative flex h-full flex-col justify-between gap-4 overflow-auto">
          <div className="flex h-full flex-col">
            <div className="flex w-full items-center justify-between gap-4 pb-4 sm:hidden">
              <Logo />
              <div className="flex justify-end gap-1 align-middle"><Button variant="ghost" size="icon" aria-label="Open search" onClick={() => { setMenu(false); setMsearch(true); }}><Search className="h-4 w-4" /></Button><ThemeToggle />{bag}</div>
            </div>
            <ul className="grid py-4">{categories.map(c => <li key={c} className="p-2 text-stone-700 dark:text-muted-foreground"><a href={`#/categories/${slugOf(c)}`}>{c}</a></li>)}</ul>
            <div className="mt-auto flex w-full items-center justify-between bg-background"><Button variant="ghost">US</Button><a href="#/sign-in" className={btn('ghost', 'default', 'inline-flex gap-1.5')}><User className="h-4 w-4" />Sign in</a></div>
          </div>
        </div>
      </Sheet>
      <Sheet open={msearch} onClose={() => setMsearch(false)} side="top"><SearchForm onDone={() => setMsearch(false)} /></Sheet>
    </div>
  );
}

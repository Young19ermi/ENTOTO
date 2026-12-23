import { useCallback, useEffect, useState } from 'react';
import { CookieBanner } from './components/CookieBanner';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { CartPage, CartSkeleton, HomePage, HomeSkeleton, ListingPage, ListingSkeleton, ProductPage, ProductSkeleton, type CartApi, type CartLine } from './components/Pages';
import { Toaster } from './lib/toast';
import type { Product } from './data/products';

const parse = () => {
  const [path, qs = ''] = (location.hash.slice(1) || '/').split('?'); const q = new URLSearchParams(qs).get('q') || '';
  const seg = path.split('/').filter(Boolean);
  return { key: path + '?' + q, seg, q };
};
const LOAD_MS = 450;

export default function App() {
  const [route, setRoute] = useState(parse); const [loading, setLoading] = useState(false);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [consent, setConsent] = useState<string | null>(() => { try { return localStorage.getItem('consent'); } catch { return null; } });
  const [cookieOpen, setCookieOpen] = useState(false);

  // Route change → skeleton (like Next's loading.tsx) → content fades in.
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const h = () => { setRoute(parse()); setLoading(true); window.scrollTo({ top: 0 }); clearTimeout(t); t = setTimeout(() => setLoading(false), LOAD_MS); };
    window.addEventListener('hashchange', h); return () => { window.removeEventListener('hashchange', h); clearTimeout(t); };
  }, []);

  const cart: CartApi = {
    lines,
    add: useCallback((p: Product, size?: string) => setLines(old => { const id = `${p.id}:${size ?? ''}`; return old.some(l => l.id === id) ? old.map(l => (l.id === id ? { ...l, qty: l.qty + 1 } : l)) : [...old, { id, product: p, size, qty: 1 }]; }), []),
    setQty: (id, q) => setLines(old => old.map(l => (l.id === id ? { ...l, qty: q } : l)).filter(l => l.qty > 0)),
    remove: id => setLines(old => old.filter(l => l.id !== id)),
  };

  const [a, b] = route.seg;
  const page = (() => {
    if (!a) return { sk: <HomeSkeleton />, el: <HomePage /> };
    if (a === 'categories') return { sk: <ListingSkeleton />, el: <ListingPage category={b} /> };
    if (a === 'search') return { sk: <ListingSkeleton />, el: <ListingPage q={route.q} /> };
    if (a === 'products' && b) return { sk: <ProductSkeleton />, el: <ProductPage slug={b} cart={cart} /> };
    if (a === 'cart') return { sk: <CartSkeleton />, el: <CartPage cart={cart} /> };
    return { sk: <ListingSkeleton />, el: <ListingPage /> };
  })();
  const choose = (v: 'accepted' | 'rejected') => { try { localStorage.setItem('consent', v); } catch {} setConsent(v); setCookieOpen(false); };

  return (
    <Toaster>
      <Header count={lines.reduce((s, l) => s + l.qty, 0)} />
      <main className="container flex h-screen flex-1 items-stretch">
        {loading ? <div className="w-full" aria-busy="true">{page.sk}</div> : <div key={route.key} className="flex w-full animate-in fade-in duration-300">{page.el}</div>}
      </main>
      <Footer onCookies={() => setCookieOpen(true)} />
      {(!consent || cookieOpen) && <CookieBanner onChoose={choose} />}
    </Toaster>
  );
}

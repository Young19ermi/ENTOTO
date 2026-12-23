import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from './cn';

type T = { id: number; description: string; action?: ReactNode; variant?: 'default' | 'destructive'; center?: boolean; closing?: boolean };
const Ctx = createContext<(t: Omit<T, 'id'>) => void>(() => {});
export const useToast = () => ({ toast: useContext(Ctx) });
let n = 0;

export function Toaster({ children }: { children: ReactNode }) {
  const [list, setList] = useState<T[]>([]);
  const dismiss = useCallback((id: number) => {
    setList(l => l.map(t => (t.id === id ? { ...t, closing: true } : t)));
    setTimeout(() => setList(l => l.filter(t => t.id !== id)), 200);
  }, []);
  const toast = useCallback((t: Omit<T, 'id'>) => { const id = ++n; setList(l => [...l.slice(-2), { ...t, id }]); setTimeout(() => dismiss(id), 5000); }, [dismiss]);
  return (
    <Ctx.Provider value={toast}>
      {children}
      <div className={cn('pointer-events-none fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:top-auto sm:flex-col md:max-w-[420px] sm:right-0')} aria-live="polite">
        {list.map(t => (
          <div key={t.id} className={cn('group pointer-events-auto relative mt-2 flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pl-4 pr-8 shadow-lg transition-all',
            t.closing ? 'animate-out fade-out-80 slide-out-to-right-full duration-200 fill-mode-forwards' : 'animate-in slide-in-from-top-full sm:slide-in-from-bottom-full duration-300',
            t.variant === 'destructive' ? 'border-destructive bg-destructive text-destructive-foreground' : 'bg-background text-foreground')}>
            <p className="text-sm opacity-90">{t.description}</p>
            {t.action}
            <button aria-label="Close" onClick={() => dismiss(t.id)} className="absolute right-2 top-2 rounded-md p-1 opacity-50 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring"><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

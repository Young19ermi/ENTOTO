import { Button } from './ui';

export const CookieBanner = ({ onChoose }: { onChoose: (v: 'accepted' | 'rejected') => void }) => (
  <div role="region" aria-label="Cookie consent" className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center sm:bottom-6 sm:px-6">
    <div className="pointer-events-auto w-full border-t bg-background shadow-lg duration-300 animate-in fade-in slide-in-from-bottom-8 sm:w-auto sm:max-w-2xl sm:rounded-lg sm:border">
      <div className="flex flex-col gap-4 p-4 sm:p-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-base font-semibold leading-6 tracking-tight text-primary">We use cookies</h2>
          <p className="text-sm text-muted-foreground">We use necessary cookies to make our site work. With your consent, we also use analytics cookies to understand how the site is used and improve it. See our <a href="#/" className="underline decoration-gray-400 underline-offset-2">Terms of Use</a> and <a href="#/" className="underline decoration-gray-400 underline-offset-2">Privacy Policy</a>.</p>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Button variant="outline" onClick={() => onChoose('rejected')}>Reject all</Button>
          <Button variant="outline" onClick={() => onChoose('rejected')}>Settings</Button>
          <Button onClick={() => onChoose('accepted')}>Accept all</Button>
        </div>
      </div>
    </div>
  </div>
);

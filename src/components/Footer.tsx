import { categories, slugOf } from '../data/products';
import { Logo } from './Logo';

const help = ['About us', 'FAQ', 'Privacy Policy', 'Contact', 'Terms of Use'];
export const Footer = ({ onCookies }: { onCookies: () => void }) => (
  <footer className="mt-8 bg-muted text-sm text-primary transition-[background-color]">
    <div className="container">
      <div className="flex flex-wrap justify-between gap-8 py-8">
        <div className="grid w-full grid-cols-2 grid-rows-[max-content,max-content] place-items-start justify-start gap-6 md:grid-cols-4">
          <div className="col-span-2 row-span-2 grid grid-cols-subgrid grid-rows-subgrid md:col-span-1">
            <div className="col-span-2 flex justify-center md:col-span-1 md:justify-start"><Logo /></div>
            {/* <p className="col-span-2 flex justify-center md:col-span-1 md:justify-start"><a className="hover:underline" href="https://github.com/mirumee/nimara-ecommerce" target="_blank" rel="noopener noreferrer">This is the demo version of Nimara Store.</a></p> */}
          </div>
          <div className="row-span-2 grid grid-cols-subgrid grid-rows-subgrid md:col-span-1">
            <span className="flex items-center text-primary">Our products</span>
            <div className="flex flex-col gap-4">{categories.map(c => <span key={c}><a className="hover:underline" href={`#/categories/${slugOf(c)}`}>{c}</a></span>)}</div>
          </div>
          <div className="row-span-2 grid grid-cols-subgrid grid-rows-subgrid md:col-span-1">
            <span className="flex items-center text-primary">Marketplace</span>
            <div className="flex flex-col gap-4"><a className="hover:underline" href="#/sign-in">Sign In</a><a className="hover:underline" href="#/sign-up">Sign Up</a></div>
          </div>
          <div className="row-span-2 grid grid-cols-subgrid grid-rows-subgrid md:col-span-1">
            <span className="flex items-center text-primary">Help</span>
            <div className="flex flex-col gap-4">{help.map(h => <span key={h}><a className="inline hover:underline" href="#/">{h}</a></span>)}<span><button className="hover:underline" onClick={onCookies}>Cookie settings</button></span></div>
          </div>
        </div>
      </div>
    </div>
    <div className="container">
      <div className="flex flex-wrap justify-between gap-4 border-t border-muted-foreground/50 py-8 text-muted-foreground">
        <span className="flex-grow basis-full text-center sm:basis-1 sm:text-left">© ENTOTO {new Date().getFullYear()}</span>
        <span className="flex-grow basis-full text-center sm:basis-1">Made with ❤️ by <a className="hover:underline" href="https://mirumee.com" target="_blank" rel="noopener noreferrer">Elevate Tech.</a></span>
        <span className="flex-grow basis-full text-center sm:basis-1 sm:text-right"><a className="hover:underline" href="https://github.com/mirumee/nimara-ecommerce" target="_blank" rel="noopener noreferrer">An open-source storefront for everyone</a></span>
      </div>
    </div>
  </footer>
);

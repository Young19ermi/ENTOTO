
import { Logo } from "./Logo";

export const Footer = ({ onCookies }: { onCookies: () => void }) => {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-3">
        <div className="flex flex-col gap-4">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            Discover thoughtfully selected products for everyday living.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="text-sm font-semibold">Explore</h3>
          <a className="text-sm hover:underline" href="#/">
            Home
          </a>
          <a className="text-sm hover:underline" href="#/search">
            All Products
          </a>
          <a className="text-sm hover:underline" href="#/cart">
            Shopping Bag
          </a>
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="text-sm font-semibold">Information</h3>
          <button
            type="button"
            onClick={onCookies}
            className="w-fit text-left text-sm hover:underline"
          >
            Cookie Preferences
          </button>
        </div>
      </div>

      <div className="border-t border-border px-6 py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} ENTOTO. All rights reserved.
      </div>
    </footer>
  );
};

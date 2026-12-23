import "../assets/Image1.jpg" 
export type Product = {
  id: string; slug: string; name: string; category: 'Music' | 'Clothing' | 'Gear'; price: number;
  images: string[]; description: string; sizes?: string[]; freeShipping?: boolean; freeReturn?: boolean;
};

export const categories = ['Music', 'Clothing', 'Gear'] as const;
export const slugOf = (c: string) => c.toLowerCase();

/** Placeholder artwork (inline SVG) used wherever no real image URL is known, and as an onError fallback. */
export const art = (label: string, hue: number) => {
  const l = label.replace(/[<&>]/g, c => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;' }[c]!));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 14% 82%)"/><stop offset="1" stop-color="hsl(${(hue + 40) % 360} 18% 62%)"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><circle cx="300" cy="300" r="150" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="2"/><text x="300" y="318" font-family="Arial,sans-serif" font-size="36" text-anchor="middle" fill="rgba(0,0,0,.55)">${l.slice(0, 20)}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

// Real media URLs taken from demo.nimara.store (hero + the Abstract Tshirt gallery).
const SALEOR = 'https://nimara-demo.eu.saleor.cloud/media';
const Images = "/Image1.jpg"
export const HERO_IMAGE = Images;
const tee = [`${SALEOR}/thumbnails/products/Rectangle_2_22_78135146_thumbnail_1024.avif`, `${SALEOR}/thumbnails/products/Rectangle_1_5_d990edeb_thumbnail_1024.avif`];
const lorem = 'Part of the Nimara demo catalog. Replace this mock description with data from your own API.';
const SIZES = ['S', 'M', 'L', 'XL'];

export const products: Product[] = [
  { id: 'p1', slug: 'abstract-tshirt-black', name: 'Abstract Tshirt Ultra Black', category: 'Clothing', price: 13.99, images: tee, description: lorem, sizes: SIZES, freeShipping: true, freeReturn: true },
  { id: 'p2', slug: 'ambient-horizon', name: 'Ambient Horizon', category: 'Music', price: 28.99, images: [art('Ambient Horizon', 210)], description: lorem },
  { id: 'p3', slug: 'and', name: '&', category: 'Music', price: 13.99, images: [art('&', 30)], description: lorem },
  { id: 'p4', slug: 'a-nimara-tshirt-black', name: 'A Nimara Tshirt Black', category: 'Clothing', price: 12.99, images: [art('Nimara Tee', 250), art('Nimara Tee 2', 280)], description: lorem, sizes: SIZES, freeShipping: true, freeReturn: true },
  { id: 'p5', slug: 'beats-of-the-street', name: '!!!', category: 'Music', price: 19.99, images: [art('!!!', 340)], description: lorem },
  { id: 'p6', slug: 'black-sand', name: 'Black sand', category: 'Music', price: 20.99, images: [art('Black sand', 60)], description: lorem },
  { id: 'p7', slug: 'blm', name: 'BLM', category: 'Music', price: 25.99, images: [art('BLM', 150)], description: lorem },
  { id: 'p8', slug: 'r-nimara-tshirt-black', name: 'R Nimara Tshirt Black', category: 'Clothing', price: 12.99, images: [art('R Tee', 180)], description: lorem, sizes: SIZES, freeShipping: true },
  // Mock items so the "Gear" category isn't empty (not taken from the live demo).
  { id: 'p9', slug: 'nimara-tote', name: 'Nimara Tote Bag', category: 'Gear', price: 18.99, images: [art('Tote Bag', 20)], description: lorem },
  { id: 'p10', slug: 'nimara-cap', name: 'Nimara Cap', category: 'Gear', price: 15.99, images: [art('Cap', 100)], description: lorem },
];

export const homeProducts = products.slice(0, 7);
export const fmt = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

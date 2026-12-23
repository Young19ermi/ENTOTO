import { useState } from 'react';
import { art, fmt, type Product } from '../data/products';

export const ProductImage = ({ src, alt, className, fallbackLabel }: { src: string; alt: string; className?: string; fallbackLabel: string }) => {
  const [failed, setFailed] = useState(false);
  return <img src={failed ? art(fallbackLabel, 220) : src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={className} />;
};

/** Mirrors SearchProductCard: square thumbnail (object-top), 1-line name, price. */
export const ProductCard = ({ product }: { product: Product }) => (
  <article className="row-span-3">
    <a className="grid gap-2" title={`Go to product ${product.name}`} href={`#/products/${product.slug}`}>
      <div className="relative">
        <div className="relative aspect-square overflow-hidden bg-muted">
          <ProductImage src={product.images[0]} alt={`Image of ${product.name}`} fallbackLabel={product.name} className="absolute inset-0 h-full w-full object-cover object-top" />
        </div>
      </div>
      <div>
        <h2 className="line-clamp-1 overflow-hidden text-ellipsis text-left">{product.name}</h2>
        <span>{fmt(product.price)}</span>
      </div>
    </a>
  </article>
);

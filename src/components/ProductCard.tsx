
import { useState } from "react";
import { fmt, type Product } from "../data/products";

type ProductImageProps = {
  src?: string;
  alt: string;
  className?: string;
};

export const ProductImage = ({
  src,
  alt,
  className,
}: ProductImageProps) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={`${alt} image unavailable`}
        className={`${className ?? ""} bg-muted`}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const ProductCard = ({ product }: { product: Product }) => (
  <article className="row-span-3">
    <a
      className="grid gap-2"
      title={`View ${product.name}`}
      href={`#/products/${product.slug}`}
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        <ProductImage
          src={product.images[0]}
          alt={product.name}
          className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
        />
      </div>

      <div>
        <h2 className="line-clamp-2 overflow-hidden text-left text-sm font-medium">
          {product.name}
        </h2>

        <span className="text-sm">{fmt(product.price)}</span>
      </div>
    </a>
  </article>
);

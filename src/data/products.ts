
export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  sku: string | null;
  images: string[];
  trackInventory: boolean;
  stockQuantity: number | null;
  depositRequired: boolean;
  depositPercentage: number | null;
};

type ApiProduct = {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  sku?: string | null;
  images?: string[] | null;
  trackInventory?: boolean;
  stockQuantity?: number | null;
  depositRequired?: boolean;
  depositPercentage?: number | null;
};

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://elevate-storefront-backend.up.railway.app"
).replace(/\/$/, "");

export const slugOf = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const productSlug = (product: Pick<Product, "name" | "id">) =>
  `${slugOf(product.name)}-${product.id}`;

export const fmt = (amount: number) =>
  `ETB ${new Intl.NumberFormat("en-ET", {
    maximumFractionDigits: 2,
  }).format(amount)}`;

export async function fetchProducts(): Promise<Product[]> {
  const response = await fetch(`${API_URL}/products`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch products. Server returned ${response.status}.`,
    );
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("Invalid products response from the server.");
  }

  return (data as ApiProduct[]).map((item) => {
    const product: Product = {
      id: item.id,
      slug: productSlug({ name: item.name, id: item.id }),
      name: item.name,
      description: item.description ?? "",
      price: Number(item.price),
      sku: item.sku ?? null,
      images: Array.isArray(item.images)
        ? item.images.filter(
            (image): image is string =>
              typeof image === "string" && image.trim().length > 0,
          )
        : [],
      trackInventory: item.trackInventory ?? false,
      stockQuantity: item.stockQuantity ?? null,
      depositRequired: item.depositRequired ?? false,
      depositPercentage: item.depositPercentage ?? null,
    };

    return product;
  });
}

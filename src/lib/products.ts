// What is sold and for how much. Prices are in euro cents and include VAT.
// Display names and descriptions live in the i18n messages (products.*).

export const REPORT_IDS = ["year2027", "map", "portrait", "couple", "move"] as const;
export type ReportId = (typeof REPORT_IDS)[number];

export const PRODUCT_IDS = ["year2027", "map", "portrait", "couple", "move", "bundle"] as const;
export type ProductId = (typeof PRODUCT_IDS)[number];

type Product = { priceCents: number; reports: readonly ReportId[]; needsPartner: boolean };

export const PRODUCTS: Record<ProductId, Product> = {
  year2027: { priceCents: 1400, reports: ["year2027"], needsPartner: false },
  map: { priceCents: 1400, reports: ["map"], needsPartner: false },
  portrait: { priceCents: 900, reports: ["portrait"], needsPartner: false },
  couple: { priceCents: 1900, reports: ["couple"], needsPartner: true },
  move: { priceCents: 1400, reports: ["move"], needsPartner: false },
  bundle: { priceCents: 2900, reports: ["map", "year2027", "portrait"], needsPartner: false },
};

/** Checkout add-on: one more single-person report for a flat price. */
export const ADDON_PRICE_CENTS = 900;
export const ADDON_REPORTS: readonly ReportId[] = ["year2027", "map", "portrait"];

export function isProductId(v: unknown): v is ProductId {
  return typeof v === "string" && (PRODUCT_IDS as readonly string[]).includes(v);
}
export function isReportId(v: unknown): v is ReportId {
  return typeof v === "string" && (REPORT_IDS as readonly string[]).includes(v);
}

/** Add-on reports that can be offered next to a product (those it does not already contain). */
export function addonOptions(product: ProductId): ReportId[] {
  if (product === "bundle") return [];
  return ADDON_REPORTS.filter((r) => !PRODUCTS[product].reports.includes(r));
}

export type OrderItem = {
  /** Product id, or "addon:<report>" for the checkout add-on. */
  sku: string;
  priceCents: number;
  reports: ReportId[];
};

export function buildItems(product: ProductId, addon: ReportId | null): OrderItem[] {
  const items: OrderItem[] = [
    { sku: product, priceCents: PRODUCTS[product].priceCents, reports: [...PRODUCTS[product].reports] },
  ];
  if (addon) {
    if (!addonOptions(product).includes(addon)) throw new Error("Add-on not available for this product");
    items.push({ sku: `addon:${addon}`, priceCents: ADDON_PRICE_CENTS, reports: [addon] });
  }
  return items;
}

export function itemsTotal(items: OrderItem[]): number {
  return items.reduce((sum, i) => sum + i.priceCents, 0);
}

export function itemsReports(items: OrderItem[]): ReportId[] {
  return [...new Set(items.flatMap((i) => i.reports))];
}

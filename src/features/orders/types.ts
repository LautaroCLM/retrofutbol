export const ORDER_STATUSES = [
  "pending_payment",
  "paid",
  "preparing",
  "shipped",
  "ready_for_pickup",
  "delivered",
  "cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_METHODS = ["bank_transfer", "cash_on_pickup"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  bank_transfer: "Transferencia bancaria",
  cash_on_pickup: "Efectivo al retirar",
};

export type ShippingKind = "shipping" | "pickup";

export type OrderItem = {
  variantId: string;
  productId: string;
  productName: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  imagePath: string | null;
};

/** Estados que cuentan como venta: pagado o posterior, nunca pendiente ni cancelado. */
export const SALE_STATUSES: OrderStatus[] = [
  "paid",
  "preparing",
  "shipped",
  "ready_for_pickup",
  "delivered",
];

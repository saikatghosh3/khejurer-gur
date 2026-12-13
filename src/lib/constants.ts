export const FREE_DELIVERY_MIN = 1500;
export const DELIVERY_FEE = 70;

export const bn = (n: number) => n.toLocaleString("bn-BD");

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "অপেক্ষমান",
  confirmed: "নিশ্চিত",
  shipped: "পাঠানো হয়েছে",
  delivered: "সম্পন্ন",
  cancelled: "বাতিল",
};

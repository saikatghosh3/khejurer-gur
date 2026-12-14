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

/** Where the order was placed from — the cart sidebar or the order form. */
export const ORDER_SOURCES = ["form", "cart"] as const;
export type OrderSource = (typeof ORDER_SOURCES)[number];

export const ORDER_SOURCE_LABEL: Record<OrderSource, string> = {
  form: "ফর্ম অর্ডার",
  cart: "কার্ট / সাইডবার",
};

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "অপেক্ষমান",
  confirmed: "নিশ্চিত",
  shipped: "পাঠানো হয়েছে",
  delivered: "সম্পন্ন",
  cancelled: "বাতিল",
};

/** The happy-path steps shown on the public tracking timeline. */
export const TRACKING_STEPS: {
  status: Exclude<OrderStatus, "cancelled">;
  title: string;
  description: string;
}[] = [
  {
    status: "pending",
    title: "অর্ডার গ্রহণ করা হয়েছে",
    description: "আপনার অর্ডারটি আমাদের কাছে পৌঁছেছে।",
  },
  {
    status: "confirmed",
    title: "অর্ডার নিশ্চিত হয়েছে",
    description: "ফোনে নিশ্চিত করে আপনার অর্ডার প্রস্তুত করা হচ্ছে।",
  },
  {
    status: "shipped",
    title: "ডেলিভারিতে পাঠানো হয়েছে",
    description: "আপনার অর্ডারটি ডেলিভারির জন্য বের হয়েছে।",
  },
  {
    status: "delivered",
    title: "ডেলিভারি সম্পন্ন হয়েছে",
    description: "পণ্য আপনার হাতে পৌঁছে দেওয়া হয়েছে। ধন্যবাদ!",
  },
];

/** Position of a status on the happy-path timeline (cancelled is handled separately). */
export const TRACKING_STEP_INDEX: Record<
  Exclude<OrderStatus, "cancelled">,
  number
> = {
  pending: 0,
  confirmed: 1,
  shipped: 2,
  delivered: 3,
};

export const STORE_CONTACT = {
  phone: "09612345678",
  phoneHref: "tel:09612345678",
  whatsapp: "https://wa.me/8801712345678",
};

import {
  ORDER_STATUS_LABEL,
  type OrderStatus,
} from "@/lib/constants";

const STYLES: Record<OrderStatus, string> = {
  pending: "border-[#f0ddb0] bg-[#fdf3dd] text-[#91621a]",
  confirmed: "border-[#c8daf2] bg-[#e8f0fb] text-[#2b5590]",
  shipped: "border-[#ddd2f3] bg-[#efeafb] text-[#5b3fa3]",
  delivered: "border-[#c8e3c2] bg-[#e9f4e6] text-[#2f6b2f]",
  cancelled: "border-[#f0cfc8] bg-[#fbeceb] text-[#a8301f]",
};

const DOTS: Record<OrderStatus, string> = {
  pending: "bg-[#c9901f]",
  confirmed: "bg-[#3d6fb3]",
  shipped: "bg-[#7a5bc4]",
  delivered: "bg-[#3f8a3f]",
  cancelled: "bg-[#b84838]",
};

export default function StatusBadge({
  status,
  className = "",
}: {
  status: OrderStatus;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none ${STYLES[status]} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOTS[status]}`} />
      {ORDER_STATUS_LABEL[status]}
    </span>
  );
}

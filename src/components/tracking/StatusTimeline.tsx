import {
  BadgeCheck,
  ClipboardList,
  PackageCheck,
  Truck,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import {
  TRACKING_STEPS,
  TRACKING_STEP_INDEX,
  type OrderStatus,
} from "@/lib/constants";
import type { OrderStatusEvent } from "@/lib/orders";

const STEP_ICONS: Record<string, LucideIcon> = {
  pending: ClipboardList,
  confirmed: BadgeCheck,
  shipped: Truck,
  delivered: PackageCheck,
};

const formatter = new Intl.DateTimeFormat("bn-BD", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Dhaka",
});

function formatTime(iso?: string): string {
  if (!iso) return "";
  return formatter.format(new Date(iso));
}

function eventsByStatus(history: OrderStatusEvent[]) {
  const map = new Map<OrderStatus, string>();
  for (const event of history) map.set(event.status, event.at);
  return map;
}

export default function StatusTimeline({
  status,
  history,
  compact = false,
  className = "",
}: {
  status: OrderStatus;
  history: OrderStatusEvent[];
  compact?: boolean;
  className?: string;
}) {
  const times = eventsByStatus(history);
  const cancelled = status === "cancelled";
  const currentIndex = cancelled ? -1 : TRACKING_STEP_INDEX[status];
  const cancelledAt = times.get("cancelled");

  return (
    <ol className={`relative ${className}`}>
      {TRACKING_STEPS.map((step, index) => {
        const Icon = STEP_ICONS[step.status] ?? ClipboardList;
        const completed = cancelled
          ? times.has(step.status)
          : index < currentIndex;
        const current = !cancelled && index === currentIndex;
        const active = completed || current;
        const at = step.status === "pending"
          ? times.get("pending") ?? history[0]?.at
          : times.get(step.status);

        return (
          <li key={step.status} className="relative flex gap-3.5 pb-6 last:pb-0">
            {index < TRACKING_STEPS.length - 1 && (
              <span
                aria-hidden
                className={`absolute left-[15px] top-8 h-[calc(100%-16px)] w-[2px] rounded-full ${
                  completed ? "bg-[#3f8a3f]" : "bg-[#e6dcc8]"
                }`}
              />
            )}

            <span
              className={`relative z-10 grid shrink-0 place-items-center rounded-full border-2 transition-colors ${
                compact ? "h-8 w-8" : "h-9 w-9"
              } ${
                current
                  ? "border-green bg-green text-white shadow-[0_0_0_5px_rgba(23,76,39,.14)]"
                  : completed
                    ? "border-[#3f8a3f] bg-[#e9f4e6] text-[#2f6b2f]"
                    : "border-[#e6dcc8] bg-white text-[#bcae95]"
              }`}
            >
              <Icon size={compact ? 15 : 17} />
            </span>

            <div className={`min-w-0 pt-[3px] ${compact ? "pb-1" : ""}`}>
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <h4
                  className={`text-[13.5px] font-bold leading-tight ${
                    active ? "text-[#2b2015]" : "text-[#a99a82]"
                  }`}
                >
                  {step.title}
                </h4>
                {current && (
                  <span className="rounded-full bg-[#e9f4e6] px-2 py-[1px] text-[9.5px] font-bold uppercase tracking-wide text-[#2f6b2f]">
                    {status === "delivered" ? "সম্পন্ন" : "চলমান"}
                  </span>
                )}
              </div>
              {!compact && (
                <p
                  className={`mt-0.5 text-[11.5px] leading-relaxed ${
                    active ? "text-[#8a7a62]" : "text-[#b6a98f]"
                  }`}
                >
                  {step.description}
                </p>
              )}
              {at && active && (
                <p className="mt-1 text-[10.5px] font-medium text-[#9a8b74]">
                  {formatTime(at)}
                </p>
              )}
            </div>
          </li>
        );
      })}

      {cancelled && (
        <li className="relative flex gap-3.5">
          <span
            className={`relative z-10 grid shrink-0 place-items-center rounded-full border-2 border-[#b84838] bg-[#fbeceb] text-[#a8301f] ${
              compact ? "h-8 w-8" : "h-9 w-9"
            }`}
          >
            <XCircle size={compact ? 15 : 17} />
          </span>
          <div className="min-w-0 pt-[3px]">
            <h4 className="text-[13.5px] font-bold leading-tight text-[#a8301f]">
              অর্ডার বাতিল হয়েছে
            </h4>
            {!compact && (
              <p className="mt-0.5 text-[11.5px] leading-relaxed text-[#a37a70]">
                এই অর্ডারটি বাতিল করা হয়েছে। সহায়তার জন্য আমাদের সাথে যোগাযোগ করুন।
              </p>
            )}
            {cancelledAt && (
              <p className="mt-1 text-[10.5px] font-medium text-[#b08b82]">
                {formatTime(cancelledAt)}
              </p>
            )}
          </div>
        </li>
      )}
    </ol>
  );
}

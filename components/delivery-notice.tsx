import { Info } from "lucide-react";
import { DELIVERY_NOTICE } from "@/types";

export function DeliveryNotice({ className }: { className?: string }) {
  return (
    <div
      className={`flex gap-3 rounded-lg border border-rev-orange/30 bg-rev-orange/5 p-4 text-sm text-rev-gray-800 ${className ?? ""}`}
    >
      <Info className="h-5 w-5 shrink-0 text-rev-orange" />
      <p>{DELIVERY_NOTICE}</p>
    </div>
  );
}

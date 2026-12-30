import { cn } from "@/lib/utils";

const COL_SPAN_CLASS: Record<number, string> = {
  1: "col-span-1",
  2: "col-span-2",
  3: "col-span-3",
  4: "col-span-4",
  5: "col-span-5",
  6: "col-span-6",
  7: "col-span-7",
  8: "col-span-8",
  9: "col-span-9",
  10: "col-span-10",
  11: "col-span-11",
  12: "col-span-12"
};

export function colSpanClass(colSpan?: number, forceFullBelowNexus = true): string {
  const span = Math.min(12, Math.max(1, Number(colSpan) || 12));
  return cn(COL_SPAN_CLASS[span] ?? "col-span-12", forceFullBelowNexus && "max-[900px]:col-span-12");
}

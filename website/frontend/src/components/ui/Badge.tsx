import type { MetricSentiment } from "@/lib/types";

interface Props {
  label: string;
  sentiment?: MetricSentiment;
  size?: "sm" | "md";
}

const cls: Record<MetricSentiment, string> = {
  positive: "badge-positive",
  negative: "badge-warning",
  neutral:  "badge-neutral",
};

export default function Badge({ label, sentiment = "neutral", size = "md" }: Props) {
  const sz = size === "sm" ? "text-xs px-2 py-0.5" : "text-sm px-3 py-1";
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${sz} ${cls[sentiment]}`}>
      {label}
    </span>
  );
}

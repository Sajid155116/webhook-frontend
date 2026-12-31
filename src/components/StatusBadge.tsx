type StatusBadgeProps = {
  label: string;
  tone?: "ok" | "warn" | "neutral";
};

const tones = {
  ok: "bg-teal-50 text-teal-800 border-teal-200",
  warn: "bg-amber-50 text-amber-800 border-amber-200",
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
};

export function StatusBadge({ label, tone = "neutral" }: StatusBadgeProps) {
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-medium ${tones[tone]}`}>
      {label}
    </span>
  );
}

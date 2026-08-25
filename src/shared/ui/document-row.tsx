import { FileText } from 'lucide-react';

export function DocumentRow({ label, onPreview }: { label: string; onPreview?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[rgba(30,58,95,0.06)] py-3 last:border-0">
      <span className="flex min-w-0 items-center gap-3 text-sm font-semibold text-navy">
        <FileText className="h-4 w-4 shrink-0" aria-hidden />
        <span className="truncate">{label}</span>
      </span>
      <button
        type="button"
        onClick={onPreview}
        className="shrink-0 rounded-full bg-info-bg px-3 py-1.5 text-xs font-bold text-navy hover:bg-info-bg/70"
      >
        Preview
      </button>
    </div>
  );
}
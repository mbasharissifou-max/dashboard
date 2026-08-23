import { FileText } from 'lucide-react';

export function DocumentRow({ label, onPreview }: { label: string; onPreview?: () => void }) {
  return (
    <div className="flex items-center justify-between border-b border-[rgba(30,58,95,0.06)] py-3 last:border-0">
      <span className="flex items-center gap-3 text-sm font-semibold text-navy">
        <FileText className="h-4 w-4" aria-hidden />
        {label}
      </span>
      <button
        type="button"
        onClick={onPreview}
        className="rounded-full bg-info-bg px-3 py-1.5 text-xs font-bold text-navy hover:bg-info-bg/70"
      >
        Preview
      </button>
    </div>
  );
}

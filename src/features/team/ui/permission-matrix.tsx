import { PERMISSION_GROUPS, type Permission } from '@/entities/team-member/model/types';

export function PermissionMatrix({
  value,
  onChange,
  disabled,
}: {
  value: Permission[];
  onChange: (next: Permission[]) => void;
  disabled?: boolean;
}) {
  function toggle(permission: Permission) {
    if (disabled) return;
    onChange(value.includes(permission) ? value.filter((p) => p !== permission) : [...value, permission]);
  }

  function toggleManage(group: (typeof PERMISSION_GROUPS)[number]) {
    if (disabled) return;
    const hasManage = value.includes(group.manage);
    if (hasManage) {
      onChange(value.filter((p) => p !== group.manage));
    } else {
      // Manage implies view, so granting manage also grants view.
      const withView = value.includes(group.view) ? value : [...value, group.view];
      onChange([...withView.filter((p) => p !== group.manage), group.manage]);
    }
  }

  return (
    <div className="overflow-hidden rounded-control border border-[rgba(30,58,95,0.1)]">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[rgba(30,58,95,0.08)] bg-slate-50">
            <th className="px-4 py-2.5 text-xs font-black uppercase tracking-wide text-text-muted">Section</th>
            <th className="px-4 py-2.5 text-center text-xs font-black uppercase tracking-wide text-text-muted">
              View
            </th>
            <th className="px-4 py-2.5 text-center text-xs font-black uppercase tracking-wide text-text-muted">
              Manage
            </th>
          </tr>
        </thead>
        <tbody>
          {PERMISSION_GROUPS.map((group) => (
            <tr key={group.resource} className="border-b border-[rgba(30,58,95,0.06)] last:border-0">
              <td className="px-4 py-3 font-bold text-navy">{group.label}</td>
              <td className="px-4 py-3 text-center">
                <input
                  type="checkbox"
                  aria-label={`${group.label} — view`}
                  checked={value.includes(group.view)}
                  disabled={disabled || value.includes(group.manage)}
                  onChange={() => toggle(group.view)}
                  className="h-4 w-4 accent-navy disabled:opacity-60"
                />
              </td>
              <td className="px-4 py-3 text-center">
                <input
                  type="checkbox"
                  aria-label={`${group.label} — manage`}
                  checked={value.includes(group.manage)}
                  disabled={disabled}
                  onChange={() => toggleManage(group)}
                  className="h-4 w-4 accent-navy disabled:opacity-60"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

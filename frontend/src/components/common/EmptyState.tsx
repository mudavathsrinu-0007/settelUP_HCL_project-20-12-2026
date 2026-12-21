import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export default function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="rounded-3xl border border-dashed border-[#BAE6FD] bg-[#FFFFFF]/90 p-10 text-center shadow-[0_12px_32px_-12px_rgba(14,116,144,0.12)] backdrop-blur-sm">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#D1FAE5] text-[#059669]">
        <Icon size={22} aria-hidden="true" />
      </span>
      <h3 className="font-display mt-4 text-lg font-bold text-[#0F172A]">{title}</h3>
      <p className="mt-1 text-sm text-[#475569]">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

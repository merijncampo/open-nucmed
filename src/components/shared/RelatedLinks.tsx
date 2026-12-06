import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';

export function RelatedLinks({
  title = 'Verder lezen',
  links,
}: {
  title?: string;
  links: { to: string; label: string; description?: string; icon?: ReactNode }[];
}) {
  return (
    <div className="rounded-3xl border border-ink-100 bg-white p-6 shadow-soft">
      <h2 className="font-mono text-2xs uppercase tracking-[0.16em] text-ink-400">{title}</h2>
      <ul className="mt-4 divide-y divide-ink-100">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="group flex items-center gap-3 py-3">
              {link.icon && (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-global-wash text-ink-500 transition-colors group-hover:bg-jade-50 group-hover:text-jade-700">
                  {link.icon}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-ink-900 transition-colors group-hover:text-jade-800">
                  {link.label}
                </span>
                {link.description && (
                  <span className="mt-0.5 block text-xs leading-relaxed text-ink-400">
                    {link.description}
                  </span>
                )}
              </span>
              <ArrowUpRight
                size={14}
                className="shrink-0 text-ink-250 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:text-ink-600"
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

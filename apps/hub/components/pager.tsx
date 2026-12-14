import Link from 'next/link';
import { buttonClasses } from '@unipal/ui';

/** Previous / next links for a paginated list, keeping the page's other filters. */
export function Pager({ page, lastPage, total, params, path }: { page: number; lastPage: number; total: number; params: Record<string, string | undefined>; path: string }) {
  const href = (p: number) => `${path}?${new URLSearchParams(Object.entries({ ...params, page: String(p) }).filter((e): e is [string, string] => !!e[1]))}`;
  return (
    <div className="mt-4 flex items-center justify-between text-sm text-foreground-muted">
      <span>
        {total.toLocaleString('en-US')} سجل · صفحة {page} من {Math.max(lastPage, 1)}
      </span>
      <div className="flex gap-2">
        {page > 1 && (
          <Link href={href(page - 1)} className={buttonClasses({ variant: 'outline', size: 'sm' })}>
            السابق
          </Link>
        )}
        {page < lastPage && (
          <Link href={href(page + 1)} className={buttonClasses({ variant: 'outline', size: 'sm' })}>
            التالي
          </Link>
        )}
      </div>
    </div>
  );
}

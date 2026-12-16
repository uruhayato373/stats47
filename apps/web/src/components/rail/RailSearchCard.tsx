
import { Button, Input } from '@stats47/components';
import { Search } from 'lucide-react';

import Link from '@/components/atoms/SiteLink';
import { RailCard } from '@/components/surface';

interface RailSearchCardProps {
  title: string;
  action: string;
  placeholder: string;
  ariaLabel: string;
  queryName?: string;
  hiddenFields?: Readonly<Record<string, string>>;
  moreLink?: {
    href: string;
    label: string;
  };
}

/** サイト内の検索導線に使い回せる、独立した右レールカード。 */
export function RailSearchCard({
  title,
  action,
  placeholder,
  ariaLabel,
  queryName = 'q',
  hiddenFields = {},
  moreLink,
}: RailSearchCardProps) {
  return (
    <RailCard
      title={title}
      icon={<Search />}
      aria-label={title}
      // 入力欄は行 (py-1.5) を持たないので、罫線から入力欄まで CardContent と同じ 16px を取る
      bodyClassName="pt-4"
      headerAction={
        moreLink ? (
          <Link
            href={moreLink.href}
            className="inline-flex min-h-11 shrink-0 items-center text-xs font-medium text-primary transition-colors hover:underline sm:min-h-6 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            {moreLink.label}
          </Link>
        ) : undefined
      }
    >
      <form action={action} method="get" role="search" aria-label={title} className="flex gap-2">
        {Object.entries(hiddenFields).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
        <Input
          type="search"
          name={queryName}
          aria-label={ariaLabel}
          placeholder={placeholder}
          className="min-w-0 flex-1"
        />
        <Button
          type="submit"
          variant="outline"
          size="icon"
          aria-label="検索する"
          className="shrink-0"
        >
          <Search aria-hidden="true" className="h-4 w-4" />
        </Button>
      </form>
    </RailCard>
  );
}

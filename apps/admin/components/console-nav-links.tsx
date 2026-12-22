'use client';

import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { usePathname, useSearchParams } from 'next/navigation';

import {
  Input,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@stats47/components';
import { filterNav, isBranch, isNavItemActive, navHrefs, type NavBranch, type NavGroup } from '@/lib/nav-registry';

type IsActive = (href: string) => boolean;

/** 見本 (shadcndashboard.dev) と同じ選択中の形: 主色で塗り、文字は反転・medium。ホバーは主色 5% */
const ITEM = 'hover:bg-primary/5 data-active:bg-primary data-active:font-medium data-active:text-primary-foreground';

/** 「チャネル別」などの第二階層。現在地を含む枝だけ開いた状態で描く (doboku-note admin-app の SectionTree と同じ)。 */
function NavBranchItem({ branch, isActive }: { branch: NavBranch; isActive: IsActive }) {
  const open = branch.children.some((child) => isActive(child.href));
  return (
    <Collapsible defaultOpen={open} render={<SidebarMenuItem />} className="group/branch">
      <CollapsibleTrigger render={<SidebarMenuButton className="hover:bg-primary/5" />}>
        <ChevronRight
          aria-hidden="true"
          className="size-3.5 shrink-0 opacity-60 transition-transform group-data-[open]/branch:rotate-90"
        />
        {branch.label}
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarMenuSub>
          {branch.children.map((child) => {
            const active = isActive(child.href);
            return (
              <SidebarMenuSubItem key={child.href}>
                <SidebarMenuSubButton
                  isActive={active}
                  className={ITEM}
                  render={<a href={child.href} aria-current={active ? 'page' : undefined} />}
                >
                  {child.label}
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            );
          })}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  );
}

/** メニュー本体 (公式 Sidebar の Group / Menu)。現在地の判定は lib/nav-registry の純関数。 */
export function ConsoleNavLinks({ groups }: { groups: readonly NavGroup[] }) {
  const pathname = usePathname() ?? '';
  const searchParams = useSearchParams();
  const hrefs = navHrefs(groups);
  const isActive: IsActive = (href) => isNavItemActive(pathname, searchParams, href, hrefs);

  const [query, setQuery] = useState('');
  const visible = filterNav(groups, query);
  const searching = Boolean(query.trim());
  return (
    <>
      <div className="px-3 pt-3">
        <Input
          type="search"
          aria-label="メニュー検索"
          placeholder="メニューを検索"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      {!visible.length && (
        <p role="status" className="px-3 text-sm text-muted-foreground">
          該当する画面はありません
        </p>
      )}
      {visible.map((group) => {
        const current = pathname === group.href || navHrefs([group]).some(isActive);
        const menu = (
          <SidebarMenu>
            {group.items.map((entry) => {
              if (isBranch(entry))
                return <NavBranchItem key={`${group.title}-${entry.label}`} branch={entry} isActive={isActive} />;
              const active = isActive(entry.href);
              return (
                <SidebarMenuItem key={entry.href}>
                  <SidebarMenuButton
                    isActive={active}
                    className={ITEM}
                    render={<a href={entry.href} aria-current={active ? 'page' : undefined} />}
                  >
                    {entry.label}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        );
        if (!group.title) return <SidebarGroup key="home">{menu}</SidebarGroup>;
        return (
          <Collapsible key={group.title + pathname + searching} defaultOpen={current || searching} className="group/section">
            <SidebarGroup className="py-0">
              <div className="flex items-center">
                <CollapsibleTrigger render={<SidebarMenuButton />} aria-label={group.title + 'のメニュー'}>
                  <ChevronRight
                    aria-hidden="true"
                    className="size-4 transition-transform group-data-[open]/section:rotate-90"
                  />
                  <span className="font-medium">{group.title}</span>
                </CollapsibleTrigger>
                {group.href && (
                  <SidebarGroupLabel
                    render={
                      <a
                        href={group.href}
                        aria-label={group.title + 'の概要'}
                        aria-current={pathname === group.href ? 'page' : undefined}
                      />
                    }
                  >
                    概要
                  </SidebarGroupLabel>
                )}
              </div>
              <CollapsibleContent>{menu}</CollapsibleContent>
            </SidebarGroup>
          </Collapsible>
        );
      })}
    </>
  );
}

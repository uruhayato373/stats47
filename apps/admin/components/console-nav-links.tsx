"use client";

import { ChevronRight } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";

import { Collapsible, CollapsibleContent, CollapsibleTrigger, SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem } from "@stats47/components";
import { isBranch, isNavItemActive, isWorkScreenActive, navHrefs, type NavBranch, type NavGroup, type WorkEntry } from "@/lib/nav-registry";

type IsActive = (href: string) => boolean;

/** 見本 (shadcndashboard.dev) と同じ選択中の形: 主色で塗り、文字は反転・medium。ホバーは主色 5% */
const ITEM = "hover:bg-primary/5 data-active:bg-primary data-active:font-medium data-active:text-primary-foreground";

/** 「チャネル別」などの第二階層。現在地を含む枝だけ開いた状態で描く (doboku-note admin-app の SectionTree と同じ)。 */
function NavBranchItem({ branch, isActive }: { branch: NavBranch; isActive: IsActive }) {
  const open = branch.children.some((child) => isActive(child.href));
  return (
    <Collapsible defaultOpen={open} render={<SidebarMenuItem />} className="group/branch">
      <CollapsibleTrigger render={<SidebarMenuButton className="hover:bg-primary/5" />}>
        <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 opacity-60 transition-transform group-data-[open]/branch:rotate-90" />
        {branch.label}
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarMenuSub>
          {branch.children.map((child) => {
            const active = isActive(child.href);
            return (
              <SidebarMenuSubItem key={child.href}>
                <SidebarMenuSubButton isActive={active} className={ITEM} render={<a href={child.href} aria-current={active ? "page" : undefined} />}>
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

/** 作業の入口。いま開いている画面を含む入口だけ、続けて使う画面を下に並べる */
function WorkEntries({ entries, isActive }: { entries: readonly WorkEntry[]; isActive: IsActive }) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel className="font-semibold">作業の入口</SidebarGroupLabel>
      <SidebarMenu>
        {entries.map((entry) => {
          const open = entry.screens.some((screen) => isActive(screen.href));
          return (
            <SidebarMenuItem key={entry.label}>
              <SidebarMenuButton className={open ? "bg-primary/5 font-medium hover:bg-primary/5" : "hover:bg-primary/5"} render={<a href={entry.href} />}>
                {entry.label}
              </SidebarMenuButton>
              {open ? (
                <SidebarMenuSub>
                  {entry.screens.map((screen) => (
                    <SidebarMenuSubItem key={screen.href}>
                      <SidebarMenuSubButton isActive={isActive(screen.href)} className={ITEM} render={<a href={screen.href} aria-current={isActive(screen.href) ? "page" : undefined} />}>
                        {screen.label}
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  ))}
                </SidebarMenuSub>
              ) : null}
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}

/** メニュー本体 (公式 Sidebar の Group / Menu)。現在地の判定は lib/nav-registry の純関数。 */
export function ConsoleNavLinks({ groups, work }: { groups: readonly NavGroup[]; work: readonly WorkEntry[] }) {
  const pathname = usePathname() ?? "";
  const searchParams = useSearchParams();
  const hrefs = navHrefs(groups);
  const isActive: IsActive = (href) => isNavItemActive(pathname, searchParams, href, hrefs);

  return (
    <>
      <WorkEntries entries={work} isActive={(href) => isWorkScreenActive(pathname, searchParams, href)} />
      {groups.map((group, i) => (
        <SidebarGroup key={group.title ?? `group-${i}`}>
          {group.title ? (
            group.href ? (
              <SidebarGroupLabel
                render={<a href={group.href} aria-current={pathname === group.href ? "page" : undefined} className="font-semibold hover:text-sidebar-foreground" />}
              >
                {group.title}
              </SidebarGroupLabel>
            ) : (
              <SidebarGroupLabel className="font-semibold">{group.title}</SidebarGroupLabel>
            )
          ) : null}
          <SidebarMenu>
            {group.items.map((entry) => {
              if (isBranch(entry)) return <NavBranchItem key={`${group.title}-${entry.label}`} branch={entry} isActive={isActive} />;
              const active = isActive(entry.href);
              return (
                <SidebarMenuItem key={entry.href}>
                  <SidebarMenuButton isActive={active} className={ITEM} render={<a href={entry.href} aria-current={active ? "page" : undefined} />}>
                    {entry.label}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      ))}
    </>
  );
}

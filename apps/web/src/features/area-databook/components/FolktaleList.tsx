import { getSurfaceCardClassName } from "@/components/surface";

import type { AreaEditorial, PrefFolktale } from "@stats47/data-configs";

interface Props {
  editorial: AreaEditorial | null;
}

const GROUPS: { kind: PrefFolktale["kind"]; label: string }[] = [
  { kind: "mukashibanashi", label: "昔話" },
  { kind: "legend", label: "伝説" },
];

/**
 * 昔話と伝説 (題名・伝わる土地・独自のあらすじ・出典)。あらすじは公開資料から書き起こした文で、
 * 『47都道府県・民話百科』は題材の選定にだけ使う (本文・要約は載せない)。そのため本は節の末尾で
 * 参考文献として 1 回だけ示す。規約: `.claude/rules/area-databook-standards.md` §5
 */
export function FolktaleList({ editorial }: Props) {
  const folktales = editorial?.folktales ?? [];
  if (folktales.length === 0) return null;

  return (
    <div className="@container space-y-4">
      {GROUPS.map(({ kind, label }) => {
        const items = folktales.filter((f) => f.kind === kind);
        if (items.length === 0) return null;
        return (
          <div key={kind}>
            <h4 className="mb-2 text-sm font-bold text-foreground">{label}</h4>
            <div className="grid grid-cols-1 gap-3 @md:grid-cols-2">
              {items.map((f) => (
                <article key={f.slug} className={getSurfaceCardClassName({ className: "p-3" })}>
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <h5 className="text-sm font-bold text-foreground">{f.title}</h5>
                    <span className="text-[11px] text-muted-foreground">{f.place}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{f.summary}</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    出典:{" "}
                    {f.sources.map((s, i) => (
                      <span key={s.url}>
                        {i > 0 && "、"}
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline"
                        >
                          {s.label}
                        </a>
                      </span>
                    ))}
                  </p>
                </article>
              ))}
            </div>
          </div>
        );
      })}
      <p className="text-[10px] text-muted-foreground">
        題材の選定に参考: 花部英雄・小堀光夫 編『47都道府県・民話百科』丸善出版、2019年。あらすじは各話の出典をもとに書き起こした。
      </p>
    </div>
  );
}

import { hrefFor } from "@stats47/data-configs/content/href";
import { BookOpenText } from "lucide-react";

import Link from "@/components/atoms/SiteLink";
import { isLinkableSurveyId } from "@/components/molecules/SourceAttribution";

import type { DataSourceEntry } from "@stats47/data-configs/data-source";

/** 図の下に名前を並べる上限。複合指標の図は調査が 10 を超えるので、残りは記事末尾の「データ出典」に任せる。 */
const MAX_FIGURE_SOURCES = 4;

/** `data/<base>.svg` の base。図以外の画像は null。 */
export function figureBaseOf(src: string): string | null {
    return src.match(/^data\/([^?#]+?)\.svg(?:[?#].*)?$/)?.[1] ?? null;
}

function SourceName({ entry }: { entry: DataSourceEntry }) {
    // py-1.5 は行の高さを変えずに、押せる高さだけを 24px にする (inline の余白は行に効かない)
    const linkClass = "py-1.5 underline underline-offset-2 hover:text-foreground";
    if (entry.surveyId && isLinkableSurveyId(entry.surveyId)) {
        return (
            <Link href={hrefFor("survey", { surveyKey: entry.surveyId })} className={linkClass}>
                {entry.label}
            </Link>
        );
    }
    if (entry.url) {
        return (
            <a href={entry.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {entry.label}
            </a>
        );
    }
    return <span>{entry.label}</span>;
}

/**
 * 図の直下の出典。図の source.json から導出した出典 (記事末尾の「データ出典」と同じ行) を名前だけで出す。
 * 本文に手書きした `<data-source>` タグの代わり (CHART-SOURCE-DERIVE-01)。統計表へのリンクは末尾の一覧が持つ。
 */
export function FigureSourceLine({ sources }: { sources: readonly DataSourceEntry[] }) {
    if (sources.length === 0) return null;
    const shown = sources.slice(0, MAX_FIGURE_SOURCES);
    const rest = sources.length - shown.length;
    return (
        <span className="google-anno-skip -mt-1 mb-6 flex justify-end not-prose" data-testid="figure-source">
            <span className="inline-flex items-start gap-1.5 text-xs text-muted-foreground">
                <BookOpenText className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                <span>
                    出典：
                    {shown.map((entry, index) => (
                        <span key={entry.surveyId ?? `${entry.label}::${entry.url ?? ""}`}>
                            {index > 0 && "、"}
                            <SourceName entry={entry} />
                        </span>
                    ))}
                    {rest > 0 && `ほか${rest}件（記事末尾のデータ出典）`}
                </span>
            </span>
        </span>
    );
}

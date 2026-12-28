// テンプレート (shadcndashboard/next-shadcn-dashboard@91deb102) の hooks/use-mobile.ts の写し。
// 公式との差: MOBILE_BREAKPOINT を 1025 から 1024 にした。sidebar.tsx の PC 表示境界 (Tailwind の lg: = min-width 1024px)
// と JS の判定をそろえ、1024px ちょうどで CSS は PC 表示・JS は Sheet という食い違いを起こさないため。
// 最初の判定は startTransition で反映する。急ぎの更新のままだと、まだ部品を読み込んでいる Suspense の中の
// サーバーの表示が捨てられ、スマホだけ図が一度消えて下の内容が動く (テーマの人口移動の章。2026-12-25)。
import * as React from "react"

export const MOBILE_BREAKPOINT = 1024

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    React.startTransition(onChange)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return !!isMobile
}

// テンプレート (shadcndashboard/next-shadcn-dashboard@91deb102・Base UI) の slider.tsx をそのまま使う。変えたのは import 先 (相対パス) だけ。
// 取り直すときは同じコミットの components/ui/ から写す (packages/ui-theme/README.md)。
// lyra の cn-* 規則が別の値で上書きする素のクラス (rounded-xl・text-sm 等) は消してある (packages/ui-theme/README.md の差の一覧)。
// テンプレートとの差 (2026-12-21 GEO-YEAR-INPUT-01): 値が数値 1 つのときはつまみを 1 つだけ描く (テンプレートは配列でない値を
// [min, max] とみなし、名前のない入力が 2 つできていた)。aria-label は Root ではなくつまみの入力に渡す (Root に付けても読み上げに届かない)。
import { Slider as SliderPrimitive } from "@base-ui/react/slider"

import { cn } from "../../lib/cn"

/** 範囲指定 (つまみ 2 つ) のときに名前の後ろに足す語。どちらの端かを読み上げで区別する */
const RANGE_THUMB_SUFFIXES = ["下限", "上限"] as const

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  "aria-label": ariaLabel,
  ...props
}: SliderPrimitive.Root.Props) {
  const _values = Array.isArray(value)
    ? value
    : typeof value === "number"
      ? [value]
      : Array.isArray(defaultValue)
        ? defaultValue
        : typeof defaultValue === "number"
          ? [defaultValue]
          : [min, max]
  const thumbLabel = (index: number) => {
    if (!ariaLabel) return undefined
    if (_values.length !== 2) return ariaLabel
    return `${ariaLabel}（${RANGE_THUMB_SUFFIXES[index]}）`
  }

  return (
    <SliderPrimitive.Root
      className={cn("cn-slider data-horizontal:w-full data-vertical:h-full", className, /* lyra */ "data-vertical:min-h-40")}
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      thumbAlignment="edge"
      {...props}
    >
      <SliderPrimitive.Control className="relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="cn-slider-track relative grow overflow-hidden select-none bg-muted rounded-none data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className="cn-slider-range select-none data-horizontal:h-full data-vertical:w-full bg-primary"
          />
        </SliderPrimitive.Track>
        {Array.from({ length: _values.length }, (_, index) => (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            key={index}
            index={_values.length > 1 ? index : undefined}
            aria-label={thumbLabel(index)}
            className="cn-slider-thumb block shrink-0 select-none disabled:pointer-events-none disabled:opacity-50 border-ring ring-ring/50 relative size-3 rounded-none border bg-white transition-[color,box-shadow] after:absolute after:-inset-2 hover:ring-1 focus-visible:ring-1 focus-visible:outline-hidden active:ring-1"
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }

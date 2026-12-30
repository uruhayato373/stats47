/** 同時に走らせる数を max までに絞る実行器。空きが出たら、待っている順に次を始める。 */
export function createLimiter(max: number) {
  let active = 0;
  const waiting: (() => void)[] = [];
  return async function run<T>(task: () => Promise<T>): Promise<T> {
    // 満杯のときは枠を譲り受けるまで待つ (譲る側は active を減らさないので、上限を超える瞬間が無い)
    if (active >= max) await new Promise<void>((resolve) => waiting.push(resolve));
    else active += 1;
    try {
      return await task();
    } finally {
      const next = waiting.shift();
      if (next) next();
      else active -= 1;
    }
  };
}

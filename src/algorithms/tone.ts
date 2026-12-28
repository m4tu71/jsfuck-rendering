export const neutralTone = { hue: 0, saturation: 100, lightness: 0 }
export type Tone = typeof neutralTone

// 描画前に主色・補助色を調整し、背景と元のアルファ値を保つ。
export function adjustInk({ hue, saturation, lightness }: Tone) {
  if (hue === 0 && saturation === 100 && lightness === 0) return (ink: string[]) => ink

  const cache = new Map<string, string>()
  function adjust(color: string) {
    let result = cache.get(color)
    if (!result) {
      result = `hsl(from ${color} calc(h + ${hue}) calc(s * ${saturation / 100}) calc(l + ${lightness}))`
      cache.set(color, result)
    }
    return result
  }
  return (ink: string[]) => ink.map(adjust)
}

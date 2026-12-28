import type { Effect } from './types'

export const effects: Record<string, Effect> = {
  'なし': { run() {} },
  'グレースケール': {
    params: { amount: { label: '強度 (%)', min: 0, max: 100, step: 1, initial: 100 } },
    run(ctx, { amount }) {
      const { width, height } = ctx.canvas
      // ピクセルの読み出しで表示用 Canvas の描画方式が切り替わるのを避ける。
      const buffer = document.createElement('canvas')
      buffer.width = width
      buffer.height = height
      const copy = buffer.getContext('2d', { willReadFrequently: true })!
      copy.drawImage(ctx.canvas, 0, 0)
      const image = copy.getImageData(0, 0, width, height)
      const pixels = image.data
      for (let i = 0; i < pixels.length; i += 4) {
        const gray = .2126 * pixels[i] + .7152 * pixels[i + 1] + .0722 * pixels[i + 2]
        for (let j = i; j < i + 3; j++) pixels[j] += (gray - pixels[j]) * amount / 100
      }
      ctx.putImageData(image, 0, 0)
    },
  },
}

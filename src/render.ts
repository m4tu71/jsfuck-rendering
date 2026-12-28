import { stages, type Pipeline } from './algorithms'
import { adjustInk } from './algorithms/tone'
import type { Art } from './algorithms/types'

export function render(canvas: HTMLCanvasElement, art: Art, pipeline: Pipeline,
  background: string, spacing: number, leading: number) {
  const ctx = canvas.getContext('2d')!
  const { width, height } = canvas
  const { analysis, layout, color, drawing, effect } = pipeline
  const grid = { ...art, dx: spacing * 100, dy: leading * 100 }
  const analyzed = stages.analysis[analysis.name].run(grid, analysis.params)
  const placed = analyzed.map(g => ({ ...g, ...stages.layout[layout.name].run(g, grid, layout.params) }))
  const adjust = adjustInk(pipeline.tone)
  const palette = stages.color[color.name]
  const marks = placed.map(g => ({ ...g, ink: adjust(palette.run(g, grid, color.params)) }))

  ctx.fillStyle = background
  ctx.fillRect(0, 0, width, height)
  const size = Math.min(width * .94 / (art.columns * spacing + 1),
    height * .92 / (art.rows * leading + 1))
  ctx.save()
  // 大きな固定フォントを座標変換で縮小し、小数サイズの丸めを避ける。
  ctx.translate((width - art.columns * spacing * size) / 2,
    (height - art.rows * leading * size) / 2)
  ctx.scale(size / 100, size / 100)
  ctx.font = 'bold 100px monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  stages.drawing[drawing.name].run(ctx, marks, grid, drawing.params)
  ctx.restore()

  ctx.save()
  stages.effect[effect.name].run(ctx, effect.params)
  ctx.restore()
}

import type { Algorithm, Glyph } from './algorithms'

export function parse(text: string) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const glyphs: Glyph[] = []
  let depth = 0
  let columns = 0
  lines.forEach((line, row) => {
    let column = 0
    for (const char of line) {
      if (')]'.includes(char)) depth = Math.max(0, depth - 1)
      if (!/\s/.test(char)) glyphs.push({ char, row, column, depth })
      if ('(['.includes(char)) depth++
      column += char === '\t' ? 4 - column % 4 : 1
    }
    columns = Math.max(columns, column)
  })
  return { glyphs, columns, rows: lines.length }
}

export function render(canvas: HTMLCanvasElement, art: ReturnType<typeof parse>,
  color: Algorithm, background: string, spacing: number, leading: number) {
  const ctx = canvas.getContext('2d')!
  const { width, height } = canvas
  ctx.fillStyle = background
  ctx.fillRect(0, 0, width, height)
  if (!art.glyphs.length) return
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
  for (const glyph of art.glyphs) {
    ctx.fillStyle = color(glyph)
    ctx.fillText(glyph.char, (glyph.column + .5) * spacing * 100,
      (glyph.row + .5) * leading * 100)
  }
  ctx.restore()
}

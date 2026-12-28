import type { Analysis, Art, Glyph } from './types'

export function parse(text: string): Art {
  const lines = text.replace(/\r\n?/g, '\n').split('\n')
  const glyphs: Glyph[] = []
  let columns = 0
  lines.forEach((line, row) => {
    let column = 0
    for (const char of line) {
      if (!/\s/.test(char)) glyphs.push({ char, row, column })
      column += char === '\t' ? 4 - column % 4 : 1
    }
    columns = Math.max(columns, column)
  })
  return { glyphs, columns, rows: lines.length }
}

// 左右端が次の行につながらないように余白を取る。
function neighbors({ glyphs, columns }: Art) {
  const stride = columns + 2
  const occupied = new Set(glyphs.map(g => g.row * stride + g.column))
  return glyphs.map(g => {
    const center = g.row * stride + g.column
    const edge = !occupied.has(center - 1) || !occupied.has(center + 1)
      || !occupied.has(center - stride) || !occupied.has(center + stride)
    let count = 0
    for (let y = -1; y <= 1; y++)
      for (let x = -1; x <= 1; x++) if (occupied.has(center + y * stride + x)) count++
    return { ...g, count, edge }
  })
}

export const analyses: Record<string, Analysis> = {
  '括弧の深さ': {
    run(grid) {
      let depth = 0
      return neighbors(grid).map(g => {
        if (')]'.includes(g.char)) depth = Math.max(0, depth - 1)
        const value = depth
        if ('(['.includes(g.char)) depth++
        return { ...g, value }
      })
    },
  },
  '文字密度': {
    params: { weight: { label: '密度の倍率', min: 1, max: 5, step: 1, initial: 1 } },
    run: (grid, p) => neighbors(grid).map(g => ({ ...g, value: g.count * p.weight })),
  },
}

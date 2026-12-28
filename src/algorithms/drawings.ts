import type { Drawing, Grid, Mark } from './types'

type Context = CanvasRenderingContext2D

// 通常は従来の絶対座標のまま描き、変形する場合だけ中心を原点にする。
function each(ctx: Context, marks: Mark[], grid: Grid,
  paint: (g: Mark, x: number, y: number) => void, tile = false) {
  const { dx, dy } = grid
  if (tile) ctx.scale(dx, dy)
  for (const g of marks) {
    if (g.rotation === 0 && g.scale === 1) {
      paint(g, tile ? g.x / dx - .5 : g.x, tile ? g.y / dy - .5 : g.y)
      continue
    }
    ctx.save()
    if (tile) ctx.scale(1 / dx, 1 / dy)
    ctx.translate(g.x, g.y)
    ctx.rotate(g.rotation)
    ctx.scale(g.scale, g.scale)
    if (tile) ctx.scale(dx, dy)
    paint(g, tile ? -.5 : 0, tile ? -.5 : 0)
    ctx.restore()
  }
}

const text: Drawing = {
  params: { size: { label: '文字サイズ', min: 40, max: 140, step: 5, initial: 100 } },
  run(ctx, marks, grid, { size }) {
    ctx.font = `bold ${size}px monospace`
    each(ctx, marks, grid, (g, x, y) => {
      ctx.fillStyle = g.ink[0]
      ctx.fillText(g.char, x, y)
    })
  },
}

const outline: Drawing = {
  run(ctx, marks, grid) {
    each(ctx, marks, grid, (g, x, y) => {
      if (g.edge) {
        ctx.lineWidth = 6
        ctx.strokeStyle = g.ink[1] ?? g.ink[0]
        ctx.strokeText(g.char, x, y)
      }
      ctx.fillStyle = g.ink[0]
      ctx.fillText(g.char, x, y)
    })
  },
}

const halftone: Drawing = {
  run(ctx, marks, grid) {
    each(ctx, marks, grid, (g, x, y) => {
      ctx.fillStyle = g.ink[0]
      ctx.beginPath()
      ctx.arc(x, y, (.16 + g.count * .036) * Math.min(grid.dx, grid.dy), 0, Math.PI * 2)
      ctx.fill()
    })
  },
}

const facets: Drawing = {
  run(ctx, marks, grid) {
    const corners = [[0,0], [1,0], [1,1], [0,1], [0,0]]
    each(ctx, marks, grid, ({ char, ink }, x, y) => {
      const angle = ('!+()[]'.indexOf(char) + 1) * Math.PI / 3
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = ink[i] ?? ink[0]
        ctx.globalAlpha = ink[i] ? 1 : [1, .72, .45, .86][i]
        ctx.beginPath()
        ctx.moveTo(x + .5 + .29 * Math.cos(angle), y + .5 + .29 * Math.sin(angle))
        ctx.lineTo(x + corners[i][0], y + corners[i][1])
        ctx.lineTo(x + corners[i + 1][0], y + corners[i + 1][1])
        ctx.fill()
      }
    }, true)
  },
}

// 線の両端はそれぞれの記号の座標系で求める。
function point(g: Mark, x: number, y: number) {
  const cos = Math.cos(g.rotation) * g.scale
  const sin = Math.sin(g.rotation) * g.scale
  return { x: g.x + x * cos - y * sin, y: g.y + x * sin + y * cos }
}

const signal: Drawing = {
  run(ctx, marks, { dx, dy }) {
    const levels = new Map([...'[(!+)]'].map((char, i) => [char, (i + 1) / 7]))
    ctx.lineJoin = ctx.lineCap = 'round'
    function stroke(ink: string[]) {
      ctx.lineWidth = dx * .54
      ctx.strokeStyle = ink[1] ?? ink[0]
      ctx.globalAlpha = ink[1] ? 1 : .33
      ctx.stroke()
      ctx.globalAlpha = 1
      ctx.lineWidth = dx * .21
      ctx.strokeStyle = ink[0]
      ctx.stroke()
    }
    ctx.beginPath()
    marks.forEach((g, i) => {
      const prev = marks[i - 1]
      const next = marks[i + 1]
      const height = ((levels.get(g.char) ?? .5) - .5) * dy
      const center = point(g, 0, height)
      if (prev?.row !== g.row || prev.column !== g.column - 1) {
        const start = point(g, -.38 * dx, height)
        ctx.moveTo(start.x, start.y)
      }
      ctx.lineTo(center.x, center.y)
      if (next?.row !== g.row || next.column !== g.column + 1) {
        const end = point(g, .38 * dx, height)
        ctx.lineTo(end.x, end.y)
      }
      if (!next || next.ink[0] !== g.ink[0] || next.ink[1] !== g.ink[1]) {
        stroke(g.ink)
        ctx.beginPath()
        ctx.moveTo(center.x, center.y)
      }
    })
  },
}

const truchet: Drawing = {
  run(ctx, marks, grid) {
    ctx.lineWidth = .21
    each(ctx, marks, grid, ({ char, ink }, x, y) => {
      ctx.strokeStyle = ink[0]
      ctx.beginPath()
      if ('()[]'.includes(char)) {
        const quarter = Math.PI / 2
        if (')]'.includes(char)) {
          ctx.arc(x + 1, y, .5, quarter, Math.PI)
          ctx.moveTo(x, y + .5)
          ctx.arc(x, y + 1, .5, -quarter, 0)
        } else {
          ctx.arc(x, y, .5, 0, quarter)
          ctx.moveTo(x + .5, y + 1)
          ctx.arc(x + 1, y + 1, .5, Math.PI, 3 * quarter)
        }
      } else {
        ctx.moveTo(x, y + .5)
        ctx.lineTo(x + 1, y + .5)
        ctx.moveTo(x + .5, y)
        ctx.lineTo(x + .5, y + (char === '!' ? .5 : 1))
      }
      ctx.stroke()
    }, true)
  },
}

const relief: Drawing = {
  run(ctx, marks, grid) {
    each(ctx, marks, grid, ({ value, ink }, x, y) => {
      const top = y + .62 - .55 * value / (value + 4)
      ctx.fillStyle = ink[0]
      ctx.globalAlpha = ink[2] ? 1 : .7
      ctx.fillRect(x + .03, top + .15, .75, y + .82 - top)
      ctx.fillStyle = ink[1] ?? ink[0]
      ctx.globalAlpha = ink[1] ? 1 : .4
      ctx.beginPath()
      ctx.moveTo(x + .78, top + .15)
      ctx.lineTo(x + .97, top)
      ctx.lineTo(x + .97, y + .82)
      ctx.lineTo(x + .78, y + .97)
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.fillStyle = ink[2] ?? ink[0]
      ctx.beginPath()
      ctx.moveTo(x + .03, top + .15)
      ctx.lineTo(x + .22, top)
      ctx.lineTo(x + .97, top)
      ctx.lineTo(x + .78, top + .15)
      ctx.fill()
    }, true)
  },
}

const arcs: Drawing = {
  run(ctx, marks, grid) {
    const { dx, dy } = grid
    const stack: Mark[] = []
    ctx.font = 'bold 57px monospace'
    ctx.lineWidth = Math.min(dx, dy) * .085
    for (const g of marks) {
      each(ctx, [g], grid, (_, x, y) => {
        ctx.fillStyle = g.ink[0]
        ctx.fillText(g.char, x, y)
      })
      if ('(['.includes(g.char)) stack.push(g)
      if (!')]'.includes(g.char)) continue
      const start = stack.pop()
      if (!start || start.row !== g.row || !['()', '[]'].includes(start.char + g.char)) continue
      const side = g.char === ')' ? -1 : 1
      const left = point(start, 0, side * dy * .25)
      const right = point(g, 0, side * dy * .25)
      const rise = dy * (.09 + .21 * (1 - 1 / (g.column - start.column)))
      ctx.strokeStyle = g.ink[0]
      ctx.beginPath()
      ctx.moveTo(left.x, left.y)
      ctx.quadraticCurveTo((left.x + right.x) / 2, (left.y + right.y) / 2 + side * rise * 2, right.x, right.y)
      ctx.stroke()
    }
  },
}

export const drawings: Record<string, Drawing> = {
  '文字': text, '輪郭文字': outline, '網点': halftone, '結晶': facets,
  '信号線': signal, '曲線タイル': truchet, '立体地形': relief, '括弧の橋': arcs,
}

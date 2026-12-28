import type { Glyph, Grid, Layout } from './types'

function center(g: Glyph, grid: Grid) {
  return { x: (g.column + .5) * grid.dx, y: (g.row + .5) * grid.dy }
}

export function wave(g: Glyph, grid: Grid) {
  const { x, y } = center(g, grid)
  const width = grid.columns * grid.dx
  const height = grid.rows * grid.dy
  const frequency = 24 / Math.max(1, Math.min(width, height))
  const at = (focus: number) => Math.sin(frequency * Math.hypot(x - width * focus, y - height / 2))
  return (at(.28) + at(.72)) / 2
}

export const layouts: Record<string, Layout> = {
  '等間隔': {
    params: { scale: { label: '倍率', min: .5, max: 1.5, step: .05, initial: 1 } },
    run: (g, grid, p) => ({ ...center(g, grid), rotation: 0, scale: p.scale }),
  },
  '波の干渉': {
    params: { amplitude: { label: '振幅', min: 0, max: 2, step: .1, initial: 1 } },
    run(g, grid, p) {
      const { x, y } = center(g, grid)
      const value = wave(g, grid) * p.amplitude
      return { x, y: y + value * grid.dy * .17, rotation: value * .55, scale: 1 }
    },
  },
}

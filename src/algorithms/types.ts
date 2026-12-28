export type Glyph = { char: string, row: number, column: number }
export type Art = { glyphs: Glyph[], rows: number, columns: number }
export type Grid = Art & { dx: number, dy: number }
export type Analyzed = Glyph & { value: number, count: number, edge: boolean }
export type Pose = { x: number, y: number, rotation: number, scale: number }
export type Placed = Analyzed & Pose
export type Mark = Placed & { ink: string[] }

export type Params = Record<string, number>
export type Algorithm<F> = {
  params?: Record<string, { label: string, min: number, max: number, step: number, initial: number }>
  run: F
}
export type Analysis = Algorithm<(grid: Grid, p: Params) => Analyzed[]>
export type Layout = Algorithm<(g: Analyzed, grid: Grid, p: Params) => Pose>
export type Color = Algorithm<(g: Placed, grid: Grid, p: Params) => string[]>
export type Drawing = Algorithm<(ctx: CanvasRenderingContext2D, marks: Mark[], grid: Grid, p: Params) => void>
export type Effect = Algorithm<(ctx: CanvasRenderingContext2D, p: Params) => void>

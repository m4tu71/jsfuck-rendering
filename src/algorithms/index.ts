export type Glyph = {
  char: string
  row: number
  column: number
  depth: number
}
export type Algorithm = (glyph: Glyph) => string

const brackets = ['#ffcf70', '#88ccff', '#df99ed', '#7de1c1']
const symbols = new Map(Array.from('!+()[]', (char, i) =>
  [char, ['#ff916f','#e8d5ad','#78ebca','#96bcff','#c0a1ff','#ff97cb'][i]] as const))

export const algorithms: Record<string, Algorithm> = {
  '括弧の深さ': ({ char, depth }) =>
    '()[]'.includes(char) ? brackets[depth % brackets.length] : '#b1c1d2',
  '記号別': ({ char }) => symbols.get(char) ?? '#ffffff',
  '深度グラデーション': ({ depth }) => `hsl(${165 + depth * 9} 80% 72%)`,
  '単色': () => '#f4e8ce',
}

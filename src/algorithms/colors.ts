import type { Color } from './types'
import { wave } from './layouts'

const brackets = ['#ffcf70', '#88ccff', '#df99ed', '#7de1c1']
const symbols = new Map(Array.from('!+()[]', (char, i) =>
  [char, ['#ff916f','#e8d5ad','#78ebca','#96bcff','#c0a1ff','#ff97cb'][i]] as const))

export const colors: Record<string, Color> = {
  '括弧の深さ': {
    run: ({ char, value }) => ['()[]'.includes(char) ? brackets[value % brackets.length] : '#b1c1d2'],
  },
  '記号別': { run: ({ char }) => [symbols.get(char) ?? '#ffffff'] },
  '深度グラデーション': {
    params: { step: { label: '色相の差', min: 1, max: 60, step: 1, initial: 9 } },
    run: ({ value }, _, p) => [`hsl(${165 + value * p.step} 80% 72%)`],
  },
  '単色': { run: () => ['#f4e8ce'] },
  '輪郭文字': { run: g => [g.edge ? '#fff2b5' : '#3f919a', '#ff9848'] },
  '波の干渉': {
    run(g, grid) {
      const value = wave(g, grid)
      return [`hsl(${295 + value * 85} 95% ${68 + 14 * value}%)`]
    },
  },
  '網点': { run: g => [['#ff7959', '#ffa759', '#ffe599', '#fff5db'][g.value % 4]] },
  '結晶': {
    run({ char, value }) {
      const hue = 155 + (('!+()[]'.indexOf(char) + 1) * 13 + value * 4) % 110
      return [82, 51, 32, 65].map(light => `hsl(${hue} 74% ${light}%)`)
    },
  },
  '信号線': { run: () => ['#98ffcd', '#00edac55'] },
  '曲線タイル': { run: ({ char }) => ['[]'.includes(char) ? '#ff91ab' : '()'.includes(char) ? '#ffd98c' : '#fff2dc'] },
  '立体地形': {
    run({ char, value }) {
      const hue = '[]'.includes(char) ? 19 : 350
      const top = .62 - .55 * value / (value + 4)
      return [`hsl(${hue} 59% 42%)`, `hsl(${hue} 62% 25%)`, `hsl(${hue} 94% ${84 - top * 37}%)`]
    },
  },
  '括弧の橋': { run: ({ char }) => ['()'.includes(char) ? '#7ce5ff' : '[]'.includes(char) ? '#eaa2ff' : '#fff6df'] },
}

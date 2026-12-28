import { controls } from './controls'
import { parse } from './algorithms/analysis'
import { render } from './render'
import sample from '../samples/jsf_art.js?raw'
import { demo } from './demo'

const input = (id: string) => document.querySelector<HTMLInputElement>('#' + id)!
const source = document.querySelector('textarea')!
const info = document.querySelector('#info')!
const error = document.querySelector('#error')!
source.value = demo
let art = parse(demo)

const views = ['A', 'B'].map((id, i) => {
  const article = document.createElement('article')
  const bar = document.createElement('div')
  const settings = controls(id, i ? '記号別' : '括弧の深さ', draw)
  const canvas = document.createElement('canvas')
  canvas.width = 1500
  canvas.height = 500
  const save = document.createElement('button')
  save.textContent = 'PNG 保存'
  save.onclick = () => {
    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = 'jsfuck-' + (settings.preset.value || id + '-custom') + '.png'
    link.click()
  }
  bar.append(settings.preset, settings.description, save)
  article.append(bar, settings.panel, settings.tone, canvas)
  document.querySelector('#views')!.append(article)
  function draw() {
    render(canvas, art, settings.pipeline, input('bg').value,
      input('spacing').valueAsNumber / 100, input('leading').valueAsNumber / 100)
  }
  return draw
})

function redraw() {
  info.textContent = `${art.columns} 列 × ${art.rows} 行 · ${art.glyphs.length} 記号`
  views.forEach(draw => draw())
}
function update() {
  error.textContent = ''
  art = parse(source.value)
  redraw()
}
source.oninput = update
document.querySelector<HTMLButtonElement>('#sample')!.onclick = () => {
  source.value = sample
  update()
}
input('file').onchange = async () => {
  const file = input('file').files?.[0]
  if (!file) return
  try {
    source.value = await file.text()
    update()
  } catch {
    error.textContent = 'ファイルを読み込めませんでした。'
  }
  input('file').value = ''
}
for (const id of ['bg', 'spacing', 'leading']) input(id).oninput = redraw
redraw()

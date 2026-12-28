import { keys, presets, stages, createPipeline, selectAlgorithm, type Stage } from './algorithms'
import { neutralTone, type Tone } from './algorithms/tone'

const labels: Record<Stage, string> = {
  analysis: '解析', layout: '配置・形状', color: '配色', drawing: '文字描画', effect: 'ポストエフェクト',
}

const descriptions: Record<string, string> = {
  '輪郭文字': '空白に接する文字を金色で縁取り、内側の文字を青緑に沈めます。',
  '波の干渉': '左右の2点から広がる波で文字の傾き・高さ・色を変えます。',
  '網点': '周囲3×3マスの文字密度を点の大きさに変え、括弧の深さで色を変えます。',
  '結晶': '記号ごとに分割点をずらし、明るさの異なる4枚の三角形で結晶を作ります。',
  '信号線': '記号の種類で高さを決め、空白や改行までを折れ線で結びます。',
  '曲線タイル': '括弧の向きに合わせて四分円をつなぎ、＋で交差、！で分岐させます。',
  '立体地形': '括弧が深いほど高い柱を立て、上面と側面に明暗をつけます。',
  '括弧の橋': '同じ行で対応する丸括弧を上側、角括弧を下側の弧で結びます。',
  '': '各段階を個別に設定中です。プリセットを選ぶと5段階の設定が戻ります。',
}

function slider(label: string, min: number, max: number, step: number, value: number,
  unit: string, change: (value: number) => void) {
  const control = document.createElement('label')
  const range = document.createElement('input')
  range.type = 'range'
  range.min = String(min)
  range.max = String(max)
  range.step = String(step)
  range.value = String(value)
  const output = document.createElement('output')
  output.value = range.value + unit
  range.oninput = () => {
    output.value = range.value + unit
    change(range.valueAsNumber)
  }
  control.append(label, range, output)
  return control
}

export function controls(id: string, initial: string, redraw: () => void) {
  const preset = document.createElement('select')
  preset.setAttribute('aria-label', id + ' のプリセット')
  for (const name of Object.keys(presets)) preset.add(new Option(id + ' / ' + name, name))
  const custom = new Option(id + ' / カスタム', '')
  custom.disabled = true
  preset.add(custom)
  preset.value = initial
  let pipeline = createPipeline(initial)
  const panel = document.createElement('section')
  panel.className = 'pipeline'

  const description = document.createElement('small')
  function describe() {
    description.textContent = descriptions[preset.value] ?? '文字の配置を保ち、選択した配色で描きます。'
  }
  describe()

  function changed() {
    preset.value = ''
    describe()
    redraw()
  }

  function field(key: Stage) {
    const group = document.createElement('section')
    const label = document.createElement('label')
    const select = document.createElement('select')
    select.setAttribute('aria-label', id + ' の' + labels[key])
    for (const name of Object.keys(stages[key])) select.add(new Option(name, name))
    select.value = pipeline[key].name
    label.append(labels[key], select)
    group.append(label)
    select.onchange = () => {
      pipeline[key] = selectAlgorithm(key, select.value)
      const replacement = field(key)
      group.replaceWith(replacement)
      replacement.querySelector('select')!.focus({ preventScroll: true })
      changed()
    }
    const { name, params } = pipeline[key]
    for (const [param, spec] of Object.entries(stages[key][name].params ?? {})) {
      group.append(slider(spec.label, spec.min, spec.max, spec.step, params[param], '', value => {
        params[param] = value
        changed()
      }))
    }
    return group
  }

  const tone = document.createElement('section')
  tone.className = 'tone'
  tone.setAttribute('aria-label', id + ' の色調整')
  function toneControls() {
    function setting(key: keyof Tone, label: string, min: number, max: number, unit: string) {
      return slider(label, min, max, 1, pipeline.tone[key], unit, value => {
        pipeline.tone[key] = value
        changed()
      })
    }
    const reset = document.createElement('button')
    reset.textContent = '色調整をリセット'
    reset.onclick = () => {
      pipeline.tone = { ...neutralTone }
      toneControls()
      redraw()
    }
    tone.replaceChildren(
      setting('hue', '色相', -180, 180, '°'),
      setting('saturation', '彩度', 0, 200, '%'),
      setting('lightness', '明るさ', -100, 100, ''),
      reset,
    )
  }

  toneControls()
  panel.append(...keys.map(field))
  preset.onchange = () => {
    pipeline = createPipeline(preset.value)
    panel.replaceChildren(...keys.map(field))
    toneControls()
    describe()
    redraw()
  }
  return { preset, description, panel, tone, get pipeline() { return pipeline } }
}

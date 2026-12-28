export type Size = { width: number, height: number }

export function resolutionControls(onChange: (size: Size | null) => void) {
  const preset = document.querySelector<HTMLSelectElement>('#resolution')!
  const width = document.querySelector<HTMLInputElement>('#width')!
  const height = document.querySelector<HTMLInputElement>('#height')!
  const info = document.querySelector<HTMLOutputElement>('#sizeInfo')!

  function update() {
    const w = width.valueAsNumber
    const h = height.valueAsNumber
    const key = w + 'x' + h
    preset.value = Array.from(preset.options).some(option => option.value === key) ? key : ''
    let message = ''
    if (!width.validity.valid || !height.validity.valid) {
      message = '幅と高さは 1〜16384 の整数で指定してください。'
    } else if (w * h > 33554432) {
      message = '総画素数が 33,554,432 以下になるように指定してください。'
    }
    info.classList.toggle('invalid', !!message)
    info.value = message || `A/B 共通　${w} × ${h} px`
    onChange(message ? null : { width: w, height: h })
  }

  function applyPreset() {
    if (!preset.value) {
      width.select()
      return
    }
    const [w, h] = preset.value.split('x')
    width.value = w
    height.value = h
    update()
  }

  width.oninput = height.oninput = update
  preset.onchange = applyPreset
  applyPreset()
}

// 大きな画像はプレビューのピクセル数を抑え、保存時だけ原寸で描く。
export function resizePreview(canvas: HTMLCanvasElement, { width, height }: Size) {
  const scale = Math.min(1, 2048 / Math.max(width, height))
  const w = Math.max(1, Math.round(width * scale))
  const h = Math.max(1, Math.round(height * scale))
  if (canvas.width !== w) canvas.width = w
  if (canvas.height !== h) canvas.height = h
  canvas.style.setProperty('--preview-width', `${60 * width / height}vh`)
}

export async function savePng(preview: HTMLCanvasElement, size: Size,
  paint: (canvas: HTMLCanvasElement) => void, filename: string) {
  const original = preview.width === size.width && preview.height === size.height
  const canvas = original ? preview : document.createElement('canvas')
  try {
    if (!original) {
      canvas.width = size.width
      canvas.height = size.height
      paint(canvas)
    }
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'))
    if (!blob) throw new Error('PNG encoding failed')
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.href = url
    link.download = filename
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 30000)
  } finally {
    if (!original) canvas.width = canvas.height = 0
  }
}

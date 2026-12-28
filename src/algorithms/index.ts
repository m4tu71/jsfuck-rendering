import { analyses } from './analysis'
import { layouts } from './layouts'
import { colors } from './colors'
import { drawings } from './drawings'
import { effects } from './effects'
import { neutralTone, type Tone } from './tone'
import type { Params } from './types'

export const stages = {
  analysis: analyses, layout: layouts, color: colors, drawing: drawings, effect: effects,
}
export type Stage = keyof typeof stages
export const keys = Object.keys(stages) as Stage[]
type Selections = Record<Stage, { name: string, params: Params }>
export type Pipeline = Selections & { tone: Tone }

export function selectAlgorithm(stage: Stage, name: string) {
  const params: Params = {}
  for (const [key, spec] of Object.entries(stages[stage][name].params ?? {})) {
    params[key] = spec.initial
  }
  return { name, params }
}

const defaults = {
  analysis: '括弧の深さ', layout: '等間隔', color: '括弧の深さ', drawing: '文字', effect: 'なし',
}

export const presets: Record<string, Partial<Record<Stage, string>>> = {
  '括弧の深さ': {},
  '記号別': { color: '記号別' },
  '深度グラデーション': { color: '深度グラデーション' },
  '単色': { color: '単色' },
  '輪郭文字': { color: '輪郭文字', drawing: '輪郭文字' },
  '波の干渉': { color: '波の干渉', layout: '波の干渉' },
  '網点': { color: '網点', drawing: '網点' },
  '結晶': { color: '結晶', drawing: '結晶' },
  '信号線': { color: '信号線', drawing: '信号線' },
  '曲線タイル': { color: '曲線タイル', drawing: '曲線タイル' },
  '立体地形': { color: '立体地形', drawing: '立体地形' },
  '括弧の橋': { color: '括弧の橋', drawing: '括弧の橋' },
}

export function createPipeline(preset: string): Pipeline {
  const names = { ...defaults, ...presets[preset] }
  const selections = Object.fromEntries(keys.map(key => [key, selectAlgorithm(key, names[key])])) as Selections
  return { ...selections, tone: { ...neutralTone } }
}

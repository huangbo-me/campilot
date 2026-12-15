import { create } from 'zustand'
import type { Project, Cam, Kind, Point } from '../model/project'
import { makeCamera, sample } from '../model/sample'

export type View = '自由视角' | '俯视' | '正视' | '等轴测'
export type Tool = '选择' | '平移' | '旋转' | '测距' | '标注' | '标定'
export type Panel = 'scene' | 'library' | 'params' | 'more'
type Dialog = 'drawing' | 'help' | 'floor' | 'rename' | 'analysis' | 'remove' | 'new' | 'restore'
export type Editor = {
  project: Project
  selected: string | null
  view: View
  tool: Tool
  panel: Panel | null
  tab: 'scene' | 'library'
  dialog: Dialog | null
  full: boolean
  collapsed: boolean
  hidden: boolean
  zoom: number
  revision: number
  notice: string
  status: '已自动保存' | '保存中' | '保存失败' | '仅本次会话'
  canUndo: boolean
  canRedo: boolean
}
export const useEditor = create<Editor>(() => ({
  project: sample(),
  selected: 'C01',
  view: '自由视角',
  tool: '选择',
  panel: null,
  tab: 'scene',
  dialog: null,
  full: false,
  collapsed: false,
  hidden: false,
  zoom: 1,
  revision: 0,
  notice: '',
  status: '保存中',
  canUndo: false,
  canRedo: false,
}))
export const get = useEditor.getState
export const ui = useEditor.setState
export const current = (s: Editor) => s.project.cameras.find((c) => c.id === s.selected)
export const mobileQuery =
  '(max-width: 759px), (orientation: portrait) and (max-width: 1080px), (max-height: 540px) and (max-width: 1024px)'
export const mobile = () => matchMedia(mobileQuery).matches
let timer: number
export function message(notice: string) {
  ui({ notice })
  clearTimeout(timer)
  timer = window.setTimeout(() => ui({ notice: '' }), 2600)
}

type Snapshot = Pick<Editor, 'project' | 'selected'>
const past: Snapshot[] = [],
  future: Snapshot[] = []
let start: Snapshot | null = null
const snapshot = (): Snapshot => ({ project: get().project, selected: get().selected })
function committed() {
  ui((s) => ({ revision: s.revision + 1, canUndo: past.length > 0, canRedo: future.length > 0 }))
}
export function begin() {
  start ??= snapshot()
}
export function finish(cancel = false) {
  if (!start) return
  const before = start
  start = null
  if (cancel) {
    ui(before)
    return
  }
  if (before.project === get().project) return
  past.push(before)
  if (past.length > 60) past.shift()
  future.length = 0
  committed()
}
export function edit(change: Partial<Project>, selected = get().selected) {
  const standalone = !start
  begin()
  ui({ project: { ...get().project, ...change }, selected })
  if (standalone) finish()
}
export function patchCamera(change: Partial<Cam>) {
  const { selected, project: p } = get()
  if (selected) edit({ cameras: p.cameras.map((c) => (c.id === selected ? { ...c, ...change } : c)) })
}
export function undo(redo = false) {
  finish()
  const value = (redo ? future : past).pop()
  if (!value) return
  ;(redo ? past : future).push(snapshot())
  ui({ ...value, full: false, dialog: null })
  committed()
}
export function replace(project: Project) {
  finish()
  edit(project.floor ? project : { ...project, floor: undefined }, project.cameras[0]?.id ?? null)
  ui({ dialog: null, tool: '选择', view: '自由视角', full: false, panel: null, tab: 'scene' })
  viewport('fit')
}
export function select(id: string | null, open = false) {
  ui({ selected: id, hidden: false, panel: open && id && mobile() ? 'params' : null, full: false })
}
export function addCamera(kind: Kind, source?: Cam) {
  const p = get().project
  if (p.cameras.length >= 40) {
    message('当前工程最多可放 40 台机位')
    return
  }
  const n = Math.max(0, ...p.cameras.map((c) => Number(c.id.slice(1)))) + 1
  const candidate = makeCamera(n, kind, 0, 9)
  const c = source
    ? { ...source, id: candidate.id, name: source.name.slice(0, 35) + ' 副本', visible: true }
    : candidate
  const free = () => !p.cameras.some((v) => Math.hypot(c.x - v.x, c.z - v.z) < 1.45)
  for (let i = 0; !free(); i++) {
    const column = i % 11
    c.x = (column % 2 === 0 ? -1 : 1) * Math.ceil(column / 2) * 1.8
    c.z = 9 + Math.floor(i / 11) * 1.8
  }
  edit({ cameras: [...p.cameras, c] }, c.id)
  select(c.id)
  ui({ tab: 'scene', tool: '选择' })
  viewport('fit')
  message('已添加 ' + c.id + ' · 拖动机位调整位置')
}
export function remove() {
  const cameras = get().project.cameras.filter((c) => c.id !== get().selected)
  edit({ cameras }, cameras[0]?.id ?? null)
  ui({ full: false, dialog: null, panel: null })
}
export function addNote(point: Point) {
  const text = prompt('输入标注内容')?.trim().slice(0, 80)
  if (text) edit({ notes: [...get().project.notes, { ...point, text }] })
}
export type Action = 'zoomIn' | 'zoomOut' | 'fit' | 'cancel'
export const viewport = (detail: Action) =>
  window.dispatchEvent(new CustomEvent('camplot-viewport', { detail }))
export function setView(view: View) {
  ui({ view, tool: '选择', full: false, panel: null })
  viewport('fit')
}

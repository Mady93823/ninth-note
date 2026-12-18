import { scents, sections } from './data/scents'
const params = new URLSearchParams(location.search)
export const reel = params.get('reel') === '1',
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
export const auto = reel && !reduced
export const start = Math.max(
  0,
  scents.findIndex((s) => s.id === params.get('scent')),
)
export const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n))
export const smooth = (n: number) => {
  const f = clamp(n)
  return f * f * (3 - 2 * f)
}
export const mod = (n: number, l = 8) => ((n % l) + l) % l
export const now = () => performance.now() / 1000
export const seed = Number(params.get('seed') ?? 923) >>> 0
export function rng() {
  let n = seed
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
}
export const state = {
  media: new Map<string, HTMLImageElement>(),
  id: start,
  old: start,
  change: -10,
  shelf: 0,
  filter: 0,
  lift: -1,
  liftAt: -10,
  wrap: -10,
  active: 0,
  photo: true,
  intro: !reel && !reduced && !location.hash,
  ready: false,
  begin: 0,
  flight: -10,
  frame: (_: number) => {},
  hits: [] as number[][],
}
export const views = sections.map(() => ({
  top: 0,
  height: 0,
  progress: 0,
  age: 0,
  visible: false,
  offset: 0,
}))
export function measure() {
  for (const [i, id] of sections.entries()) {
    const el = document.getElementById(id)!
    const rect = el.getBoundingClientRect()
    Object.assign(views[i], { top: rect.top + scrollY, height: rect.height })
  }
}
export function layout(t: number, dt: number) {
  const y = scrollY,
    h = innerHeight
  views.forEach((v, i) => {
    v.offset = v.top - y + clamp(y - v.top, 0, Math.max(v.height - h, 0))
    v.progress = clamp((y - v.top) / Math.max(1, v.height - h))
    v.visible = Math.abs(v.offset) < h
    if (Math.abs(v.offset) < h * 0.5) {
      state.active = i
      if (!reduced) v.age += dt
    }
  })
  state.frame(t)
}
export function arch() {
  const w = innerWidth,
    h = innerHeight,
    m = w <= 760
  const size = m ? Math.min(w * 1.4, h * 0.62) : Math.min(w * 0.62, h * 0.94)
  return { x: w * (m ? 0.5 : 0.71), y: h * (m ? 0.35 : 0.083), size }
}
export function noteSpace(p: number, t: number) {
  const w = innerWidth,
    h = innerHeight,
    m = w <= 760
  const wrap =
    smooth((t - state.wrap) * 3) * smooth((2.7 - t) * 3 + state.wrap * 3)
  const open = smooth(p * 3.4) * smooth((0.88 - p) * 5) * (1 - wrap)
  const split = smooth((p - 0.36) * 7) * smooth((0.76 - p) * 12)
  const len = m ? Math.min(w * 0.73, h * 0.39) : Math.min(w * 0.26, h * 0.54)
  const scale = len / (4 + open * 4.4)
  const y = h * (m ? 0.525 : 0.54) + 2 * scale + open * scale * 0.16
  return { scale, y, open, split, wrap }
}
export const wheelOrder = [0, 5, 4, 3, 6, 1, 7, 2]
export const smallScreen = () => innerWidth <= 760
declare global {
  interface Window {
    __siteReady?: boolean
  }
}

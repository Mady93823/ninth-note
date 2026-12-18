import {
  useLayoutEffect,
  useEffect,
  useState,
  useRef,
  CSSProperties,
  ReactNode,
} from 'react'
import { createRoot } from 'react-dom/client'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import {
  links,
  sections,
  scents,
  sizes,
  parts,
  layers,
  families,
  photos,
  samplePrice,
  money,
  tips,
  studio,
} from './data/scents'
import { Stage } from './Stage'
import {
  state,
  mod,
  reduced,
  auto,
  reel,
  now,
  views,
  measure,
  arch,
  noteSpace,
  smooth,
  clamp,
  rng,
  wheelOrder,
  start,
} from './state'
import './style.css'

const css = (v: Record<string, string | number>) => v as CSSProperties
const num = (i: number) => String(i + 1).padStart(2, '0')
const $ = (q: string) => document.querySelector<HTMLElement>(q)!
const set = (el: HTMLElement, key: string, value: string | number) =>
  el.style.setProperty('--' + key, String(value))
const ready = new Map<string, Promise<string>>()
function load(name: string) {
  const path = '/img/' + name + '.webp'
  if (!ready.has(path)) {
    const im = new Image()
    im.src = path
    ready.set(
      path,
      im.decode().then(() => {
        state.media.set(name, im)
        return path
      }),
    )
  }
  return ready.get(path)!
}
function Pic({
  name,
  alt = '',
  cls = '',
}: {
  name: string
  alt?: string
  cls?: string
}) {
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const el = ref.current!
    let keep = true
    const upgrade = () =>
      load(name).then((path) => {
        if (keep) el.src = path
      })
    if (reel || name === 'niche' || name === scents[state.id].id) {
      upgrade()
      return () => {
        keep = false
      }
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          io.disconnect()
          upgrade()
        }
      },
      { rootMargin: '320px' },
    )
    io.observe(el)
    return () => {
      keep = false
      io.disconnect()
    }
  }, [name])
  return (
    <img
      ref={ref}
      className={cls}
      alt={alt}
      draggable={false}
      loading={reel ? 'eager' : 'lazy'}
      src={'/img/' + name + (reel ? '' : '-sm') + '.webp'}
    />
  )
}
const Logo = () => (
  <a className="logo" href="#top">
    <i />
    Ninth Note
  </a>
)
const Arrow = ({ back = false }: { back?: boolean }) => (
  <svg
    viewBox="0 0 24 24"
    width="21"
    height="21"
    fill="none"
    aria-hidden="true"
    style={{ rotate: back ? '180deg' : '' }}
  >
    <path d="M2 12h19m-8-8 8 8-8 8" stroke="currentColor" strokeWidth="1.6" />
  </svg>
)
function Stamp() {
  return (
    <i className="seal">
      <i />
    </i>
  )
}
function Envelope({ sample = false }) {
  return (
    <div className={sample ? 'envelope vial' : 'envelope'} aria-hidden>
      <Pic name={sample ? 'samples' : 'post'} />
      <i />
      <b />
      <Stamp />
    </div>
  )
}
function Intro({ skip }: { skip: () => void }) {
  useLayoutEffect(() => {
    const c = document.querySelector<HTMLCanvasElement>('#spritz')!,
      ctx = c.getContext('2d')!,
      r = rng()
    c.width = 960
    c.height = 420
    ctx.font = 'italic 900 122px Fraunces'
    ctx.textAlign = 'center'
    ctx.fillText('Ninth Note', 480, 247)
    const data = ctx.getImageData(0, 0, 960, 420).data,
      points = []
    for (let y = 80; y < 290; y += 4)
      for (let x = 40; x < 930; x += 4)
        if (data[(y * 960 + x) * 4 + 3] > 96) points.push([x, y, r(), r()])
    const cloud = points
    let id = 0
    const update = () => {
      ctx.clearRect(0, 0, 960, 420)
      const age = state.ready ? now() - state.begin : 0
      for (const [x, y, a, b] of cloud) {
        const f = smooth((age - a * 0.26) / 1.09)
        ctx.globalAlpha = f
        ctx.fillRect(
          480 + (x - 480) * f + (a - 0.5) * 540 * Math.sin(f * Math.PI),
          165 + (y - 165) * f + b * 205 * Math.sin(f * angle),
          3.9,
          3.9,
        )
      }
      set($('#first'), 'in', smooth((age - 1.11) * 3.5))
      set($('#first'), 'out', smooth((age - 1.56) * 1.6))
      if (age > 2.2) skip()
      else id = requestAnimationFrame(update)
    }
    const angle = Math.PI
    id = requestAnimationFrame(update)
    document.addEventListener('keydown', skip, { once: true })
    return () => {
      cancelAnimationFrame(id)
      document.removeEventListener('keydown', skip)
    }
  }, [])
  return (
    <div id="first" onPointerDown={skip}>
      <canvas id="spritz" />
      <strong>Ninth Note</strong>
      <small>First spray · Tap to skip</small>
    </div>
  )
}
let lenis: Lenis | undefined
function go(id: string, f = 0) {
  const v = views[sections.indexOf(id)]
  const y = Math.round(v.top + f * Math.max(0, v.height - innerHeight))
  if (lenis) lenis.scrollTo(y, { duration: 1.05 })
  else
    window.scrollTo({
      top: y,
      behavior: reel || reduced ? 'instant' : 'smooth',
    })
}
function Panel({
  id,
  children,
  back,
  cls = '',
}: {
  id: string
  children: ReactNode
  back?: ReactNode
  cls?: string
}) {
  return (
    <section id={id} className={cls}>
      <div className="back">{back}</div>
      <div className="front">{children}</div>
    </section>
  )
}
function Dish({ i }: { i: number }) {
  return (
    <div className="niche" style={css({ '--hue': scents[i].hue + 'deg' })}>
      <Pic name="niche" />
      {state.photo && (
        <Pic name={scents[i].id} cls="portrait" alt={scents[i].name} />
      )}
    </div>
  )
}
function price(size: number, id: number) {
  return size === 2 ? samplePrice : scents[id].prices[sizes.indexOf(size)]
}
type Row = { id: number; size: number; qty: number }
const demo = {
  drop: 0,

  hero: 0,
  bag: 0,
  wrapped: false,
  filter: -1,
  origin: -1,
  card: 0,
  subscribe: false,
  typed: '',
  sample: false,
}
const random = rng()
const rain = Array.from({ length: 27 }, () => [random(), random(), random()])
function App() {
  const [loaded, mount] = useState(false),
    [intro, showIntro] = useState(state.intro),
    [index, choose] = useState(start),
    [page, active] = useState(0),
    [size, resize] = useState(50),
    [menu, nav] = useState(false)
  const [cart, items] = useState<Row[]>([]),
    [bag, drawer] = useState(false),
    [checkout, check] = useState(false),
    [wrapped, seal] = useState(false)
  const [shelf, slide] = useState(start),
    [filter, select] = useState(0),
    [pick, lift] = useState(-1),
    [sample, send] = useState(false),
    [origin, open] = useState(-1)
  const [card, shuffle] = useState(0),
    [letter, read] = useState(false),
    [email, type] = useState(''),
    [post, mail] = useState(false)
  const s = scents[index],
    center = scents[shelf],
    count = cart.reduce((n, r) => n + r.qty, 0),
    pointer = useRef(0)
  const chosen = pick < 0 ? -1 : wheelOrder[Math.floor(pick / 6)],
    picked = scents[chosen]
  const [preview, focusScent] = useState(-1)
  const featured =
    preview >= 0
      ? preview
      : filter
        ? scents.findIndex((s) => s.family === families[filter])
        : index
  function closest(x: number, y: number) {
    let best = -1,
      dist = 0.65
    for (const [n, bx, by, h] of state.hits) {
      const d = Math.hypot(x - bx, y - by) / (h + 8)
      if (d < dist) {
        best = n
        dist = d
      }
    }
    return best
  }
  function skip() {
    state.intro = false
    showIntro(false)
  }
  function change(j: number) {
    j = mod(j)
    if (j === state.id) return
    state.old = state.id
    state.id = j
    state.change = now()
    choose(j)
    seal(false)
  }
  function shop(j: number) {
    change(j)
    open(-1)
    go('notes')
  }
  function toggle(b: boolean) {
    check(false)
    drawer(b)
  }
  function modify(id: number, ml: number, qty = 1) {
    items((old) =>
      old.some((x) => x.id === id && x.size === ml)
        ? old
            .map((x) =>
              x.id === id && x.size === ml ? { ...x, qty: x.qty + qty } : x,
            )
            .filter((x) => x.qty > 0)
        : [...old, { id, size: ml, qty }],
    )
  }
  function wrap() {
    if (now() - state.wrap < 2.7 && !reduced) return
    modify(state.id, size)
    state.wrap = now()
    seal(true)
  }
  function fly() {
    modify(mod(Math.round(state.shelf)), 50)
    state.flight = now()
    if (reduced) toggle(true)
  }
  function shift(by: number) {
    const pos = mod(Math.round(state.shelf) + by)
    if (auto) {
      state.shelf = pos
      slide(pos)
    } else go('shelf', pos / 7)
  }
  function chooseBottle(n: number) {
    state.liftAt = now()
    state.lift = n
    lift(n)
    send(false)
  }
  function family(k: number) {
    focusScent(-1)
    state.filter = k
    select(k)
    chooseBottle(-1)
  }
  function tryIt(n: number) {
    send(true)
    modify(n, 2)
  }
  function escape() {
    nav(false)
    toggle(false)
    open(-1)
    chooseBottle(-1)
    read(false)
  }
  const handle = useRef((_: KeyboardEvent) => {})
  handle.current = (e) => {
    if (e.key === 'Escape') {
      escape()
      return
    }
    if (e.target instanceof HTMLInputElement || bag || menu) return
    const by = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
    if (!by) return
    if (page === 0) change(index + by)
    if (page === 2) shift(by)
    if (page === 6) shuffle(mod(card + by, 6))
  }
  state.frame = (t) => {
    const id = state.active,
      v = views[id],
      a = v.age
    if (page !== id) {
      active(id)
      nav(false)
      if (page === 4) chooseBottle(-1)
      if (page === 5) open(-1)
      if (page === 6) read(false)
    }
    const doc = document.documentElement
    if (reel && !reduced && Math.min(7, id) !== demo.drop) {
      const mark = $('header nav .drop')
      mark.animate(
        [
          {
            transform:
              'translateX(' +
              ((demo.drop - Math.min(id, 7)) *
                mark.parentElement!.clientWidth) /
                8 +
              'px)',
          },
          { transform: 'translateX(7px) rotate(18deg)', offset: 0.77 },
          { transform: 'none' },
        ],
        { duration: 560, easing: 'ease-out' },
      )
      demo.drop = Math.min(7, id)
    }
    if (reel)
      for (const anim of document.getAnimations()) {
        if (!anim.id) {
          anim.id = String(t || 0.00001)
          anim.pause()
        }
        anim.currentTime = Math.max(0, (t - Number(anim.id)) * 1000)
      }
    const f = reduced ? 1 : smooth((t - state.change) / 0.94)
    if (id === 0 || views[0].visible) {
      const ar = arch()
      set(doc, 'arch', ar.size + 'px')
      set(doc, 'archY', ar.y + 'px')
      set(doc, 'archX', ar.x + 'px')
      const rising = $('.filling')
      rising.style.clipPath =
        f === 1
          ? 'none'
          : 'polygon(0 100%,0 ' +
            (100 - f * 100) +
            '%,' +
            Array.from(
              { length: 25 },
              (_, k) =>
                (k * 100) / 24 +
                '% ' +
                ((1 - f) * 100 +
                  Math.sin(k * 0.5 + f * 10) * 2 * Math.sin(f * Math.PI)) +
                '%',
            ).join(',') +
            ',100% 100%)'
      if (!state.photo)
        $('#stage').style.opacity = String(
          1 - 0.91 * Math.pow(Math.sin(f * Math.PI), 3),
        )
      set($('#top .back'), 'turn', Math.sin(a * 0.8))
      set($('#top .back'), 'fill', f)
      $('#top .back').classList.toggle('full', f === 1)
      if (!reduced)
        document
          .querySelectorAll<HTMLElement>('.rain i')
          .forEach(
            (el, j) =>
              (el.style.translate =
                '0 ' +
                (mod(rain[j][0] + a * (0.07 + rain[j][2] * 0.092), 1) * 100 -
                  10) +
                'vh'),
          )
      if (auto && id === 0 && Math.floor(a / 2.6) > demo.hero) {
        demo.hero = Math.floor(a / 2.6)
        change(start + demo.hero)
      }
    } else $('#stage').style.opacity = '1'
    if (views[1].visible) {
      const p = views[1].progress,
        { y, open: o, scale, split } = noteSpace(p, t)
      const points = [
        3.62 + 3 * o,
        3.02 + 2.45 * o,
        3.26 + 1.22 * o,
        1.42,
        1.45 - 2.62 * o,
      ]
      document
        .querySelectorAll<HTMLElement>('.leaders span')
        .forEach((el, k) => {
          el.style.top =
            y - scale * (k < 5 ? points[k] : points[4] + (6 - k) * 0.78) + 'px'
          el.style.opacity = String(
            smooth((o - 0.69) * 3.22) *
              (k >= 5 ? +(split >= 0.42) : k === 4 ? +(split < 0.42) : 1),
          )
        })
      set(doc, 'tube', scale + 'px')
      set(doc, 'expand', o)
      if (auto && p >= 0.88 && !demo.wrapped) {
        demo.wrapped = true
        wrap()
      }
      const since = t - state.wrap
      const gift = $('.gift')
      gift.hidden = reduced || since < 0 || since > 2.65
      set(gift, 'box', smooth(since * 3) * smooth((2.65 - since) * 3))
      set(gift, 'lid', smooth((since - 0.81) * 3))
      set(gift, 'tie', smooth((since - 1.12) * 3))
      set(gift, 'wax', smooth((since - 1.5) * 4))
    }
    if (views[2].visible) {
      const n = auto
        ? index + Math.floor(views[2].age / 2.4)
        : views[2].progress * 7
      state.shelf = n
      const next = mod(Math.round(n))
      if (next !== shelf) slide(next)
      if (auto && id === 2 && a > 2.85 && !demo.bag) {
        fly()
        demo.bag = 1
      }
    }
    if (state.flight >= 0 && t - state.flight >= 0.72) {
      if (!bag && !reduced) toggle(true)
      state.flight = -10
      if (auto) demo.bag = t
    }
    if (auto && demo.bag > 0 && state.flight < 0 && t - demo.bag > 2) {
      demo.bag = -1
      toggle(false)
    }
    if (views[4].visible) {
      set(doc, 'grid', smooth((views[4].progress - 0.39) * 3))
      const feature = document.querySelector<HTMLButtonElement>('.featured')
      if (feature) feature.hidden = views[4].progress > 0.49
      if (auto && id === 4) {
        const next = Math.min(3, Math.floor(a / 2.5))
        if (demo.filter !== next) {
          demo.filter = next
          if (next === 3) chooseBottle(18)
          else family(next === 1 ? families.indexOf('Floral') : 0)
        }
        if (a >= 8.6 && !demo.sample) {
          demo.sample = true
          tryIt(3)
        }
      }
    }
    if (auto && id === 5) {
      const n = a < 0.85 ? -1 : a < 3.35 ? 0 : -2
      if (n !== demo.origin) {
        demo.origin = n
        open(Math.max(-1, n))
      }
    }
    if (views[6].visible) {
      set(
        doc,
        'drawer',
        reduced ? 1 : smooth(1 - Math.max(0, views[6].offset) / innerHeight),
      )
      const next = Math.floor(a / 2)
      if (auto && next !== demo.card) {
        demo.card = next
        shuffle(next % 6)
      }
    }
    if (auto && id === 7) {
      const text = 'guest@example.com'.slice(0, Math.floor(a * 9))
      if (demo.typed !== text) {
        demo.typed = text
        type(text)
      }
      if (a > 2.45 && !demo.subscribe) {
        demo.subscribe = true
        mail(true)
      }
    }
  }
  useLayoutEffect(() => {
    let live = true
    if (!reel && !reduced) {
      gsap.registerPlugin(ScrollTrigger)
      lenis = new Lenis({ duration: 1.06, anchors: true, autoRaf: false })
      lenis.on('scroll', ScrollTrigger.update)
      const tick = (time: number) => lenis?.raf(time * 1000)
      gsap.ticker.add(tick)
      sections.forEach((id) =>
        ScrollTrigger.create({
          trigger: '#' + id,
          start: 'top bottom',
          end: 'bottom top',
          onRefresh: measure,
          onToggle: ({ isActive }) =>
            document.getElementById(id)?.classList.toggle('near', isActive),
        }),
      )
    }
    const key = (e: KeyboardEvent) => handle.current(e)
    addEventListener('keydown', key)
    addEventListener('resize', measure)
    const ro = new ResizeObserver(measure)
    ro.observe(document.body)
    const images = reel ? photos : ['niche', ...scents.map((s) => s.id)]
    Promise.all([
      document.fonts.load('italic 900 80px Fraunces'),
      document.fonts.load('600 14px Archivo'),
      document.fonts.load('400 14px Inter'),
      ...images.map(load),
    ]).then(() => {
      if (live) {
        measure()
        mount(true)
      }
    })
    return () => {
      live = false
      ro.disconnect()
      removeEventListener('keydown', key)
      removeEventListener('resize', measure)
    }
  }, [])
  useEffect(() => {
    if (!bag || reel) return
    if (!reel) lenis?.stop()
    $('.cart .close').focus({ preventScroll: true })
    return () => lenis?.start()
  }, [bag])
  const navigation = links.map((title, k) => (
    <a
      key={title}
      aria-current={page === k ? 'location' : undefined}
      href={'#' + sections[k]}
      onClick={(e) => {
        nav(false)
        e.preventDefault()
        go(sections[k])
      }}
    >
      {title}
    </a>
  ))
  const arrows = (fn: (d: number) => void, name: string) => (
    <div className="arrows">
      {[-1, 1].map((d) => (
        <button
          key={d}
          className="round"
          aria-label={(d < 0 ? 'Previous ' : 'Next ') + name}
          onClick={() => fn(d)}
        >
          <Arrow back={d < 0} />
        </button>
      ))}
    </div>
  )
  const cap = (j: number) => (
    <button
      key={j}
      onClick={() => change(j)}
      className={'cap cap' + j}
      style={css({ '--metal': scents[j].cap, '--juice': scents[j].tone })}
      aria-label={scents[j].name}
      title={scents[j].name}
      aria-pressed={j === index}
    >
      <i />
    </button>
  )
  return (
    <div
      className={
        'site ' +
        (reel ? 'reel ' : '') +
        (intro ? 'opening ' : '') +
        (bag ? 'shopping ' : '')
      }
      style={css({ '--tone': s.tone, '--color': s.ink })}
    >
      <header className={page === 0 || page === 8 ? 'night' : ''}>
        <Logo />
        <nav className={menu ? 'show' : ''}>
          {navigation}
          <i
            className="drop"
            style={{ left: (Math.min(7, page) + 0.5) * 12.5 + '%' }}
          />
        </nav>
        <button
          className="burger"
          aria-label="Menu"
          aria-expanded={menu}
          onClick={() => nav(!menu)}
        >
          <i className="drop" />
          {menu ? '×' : '☰'}
        </button>
        <button
          className="bag"
          aria-label={'Open bag, ' + count + ' items'}
          onClick={() => toggle(true)}
        >
          <span>Bag</span>
          <svg
            width="26"
            height="30"
            viewBox="0 0 26 30"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden
          >
            <path d="M4 8H22L24 28H2ZM8 12V6A5 5 0 0 1 18 6V12" />
          </svg>
          <b key={count}>{count}</b>
        </button>
      </header>
      {loaded && <Stage />}
      {intro && <Intro skip={skip} />}
      <main>
        <Panel
          id="top"
          back={
            <>
              <Dish i={state.old} />
              <div className="filling">
                <Dish i={index} />
              </div>
              <div className="rain">
                {rain.map((a, k) => (
                  <i
                    key={k}
                    style={{ left: 48 + a[1] * 47 + '%', scale: a[2] + 0.35 }}
                  />
                ))}
              </div>
            </>
          }
        >
          <div
            className="swipe"
            onPointerDown={(e) => (pointer.current = e.clientX)}
            onPointerUp={(e) => {
              const dx = e.clientX - pointer.current
              if (Math.abs(dx) > 40) change(index - Math.sign(dx))
            }}
          />
          <div className="story" key={s.id}>
            <span className="eyebrow">
              N° {s.number} <em /> Eau de parfum
            </span>
            <h1 style={css({ '--length': s.title.join(' ').length })}>
              {s.title[0]} <br />
              {s.title[1]}
            </h1>
            <div className="caption">
              <b>{s.name}</b>
              <span>50 ml</span>
              <strong>{money(s.price)}</strong>
            </div>
            <button className="cta" onClick={() => shop(index)}>
              Shop {s.name} <Arrow />
            </button>
          </div>
          <div className="switcher">
            {arrows((d) => change(index + d), 'scent')}
            <div>{scents.map((_, j) => cap(j))}</div>
          </div>
          <div className="edition">
            <b>{s.number}</b>
            <i />
            08
          </div>
          <a className="scroll" href="#notes">
            Scroll to explore <span>↓</span>
          </a>
        </Panel>
        <Panel id="notes">
          <div className="note-name">
            <span className="eyebrow">
              N° {s.number} <em /> The composition
            </span>
            <h2>{s.name}</h2>
            <p>{s.line}</p>
          </div>
          <div className="leaders">
            {[...parts, ...s.notes].map((n, k) => (
              <span key={k} className={k > 4 ? 'note-band' : ''}>
                {k > 4 && (
                  <>
                    <i
                      className="ingredient"
                      style={{
                        backgroundPosition:
                          ((index * 3 + k - 5) % 6) * 20 +
                          '% ' +
                          (Math.floor(index / 2) * 100) / 3 +
                          '%',
                      }}
                    />
                    {layers[k - 5]} ·{' '}
                  </>
                )}
                {n}
              </span>
            ))}
          </div>
          <div className="gift" hidden>
            <div className="paper" />
            <div className="lid" />
            <b>Ninth Note</b>
            <i />
            <Stamp />
            <small>Wrapping it up</small>
          </div>
          <div className="buy">
            <h3>{money(price(size, index))}</h3>
            <div className="chips">
              {sizes.map((n) => (
                <button
                  key={n}
                  aria-pressed={size === n}
                  onClick={() => {
                    resize(n)
                    seal(false)
                  }}
                >
                  {n} ml
                </button>
              ))}
            </div>
            <button className="cta" onClick={wrap}>
              {wrapped ? 'Wrapped ✓' : 'Add to bag'} <Arrow />
            </button>
          </div>
          <div className="notes-list">
            {s.notes.map((n, i) => (
              <div key={n}>
                <small>
                  N° {num(i)} · {layers[i]}
                </small>
                {n}
              </div>
            ))}
          </div>
        </Panel>
        <Panel id="shelf" back={<div className="mirror" />}>
          <div className="section-label eyebrow">
            02 <em /> The glass shelf
          </div>
          <h2 className="sr">The glass shelf</h2>
          <div className="shelfbar">
            <div>
              <h3>{center.name}</h3>
              <p>50 ml · {money(center.price)}</p>
            </div>
            {arrows(shift, 'bottle')}
            <button className="cta" onClick={fly}>
              Add to bag <Arrow />
            </button>
          </div>
        </Panel>
        <Panel id="trail">
          <h2 className="sr">Leave a trail</h2>
          <span className="section-label eyebrow">
            03 <em /> The trail
          </span>
          <div className="tagline">
            <p>
              Nobody remembers your outfit.
              <br />
              They remember how you smelled.
            </p>
            <button onClick={() => go('wheel')} className="cta">
              Find my trail <Arrow />
            </button>
          </div>
        </Panel>
        <Panel id="wheel" cls={picked ? 'selected' : ''}>
          <div className="head">
            <span className="eyebrow">
              04 <em /> Discover
            </span>
            <h2>
              <span>The scent wheel</span>
              <span>The whole collection</span>
            </h2>
          </div>
          <div
            className="hit"
            onPointerMove={(e) => {
              if (e.pointerType !== 'mouse' || picked) return
              const n = closest(e.clientX, e.clientY)
              if (n >= 0) focusScent(wheelOrder[Math.floor(n / 6)])
            }}
            onClick={(e) => {
              if (picked) {
                chooseBottle(-1)
                return
              }
              const n = closest(e.clientX, e.clientY)
              if (n >= 0) chooseBottle(n)
            }}
          >
            {scents.map((s, j) => (
              <button
                key={s.id}
                className="sr"
                disabled={filter > 0 && s.family !== families[filter]}
                onClick={(e) => {
                  e.stopPropagation()
                  chooseBottle(wheelOrder.indexOf(j) * 6)
                }}
              >
                {s.name}
              </button>
            ))}
          </div>
          {!picked && (
            <button
              className="featured"
              onClick={() => chooseBottle(wheelOrder.indexOf(featured) * 6)}
              aria-label={'Try ' + scents[featured].name}
            >
              <Pic name={scents[featured].id} />
              <strong>{scents[featured].name}</strong>
              <small>{scents[featured].family} · Try a sample ↗</small>
            </button>
          )}
          <div className="chips filters">
            {families.map((f, k) => (
              <button
                key={f}
                aria-pressed={filter === k}
                onClick={() => family(k)}
              >
                {f}
              </button>
            ))}
          </div>
          {picked && (
            <article className="sample">
              <button
                className="close"
                aria-label="Close sample"
                onClick={() => chooseBottle(-1)}
              >
                ×
              </button>
              <small>
                {picked.family} · N° {picked.number}
              </small>
              <h3>{picked.name}</h3>
              <p>{picked.notes.join(' · ')}</p>
              {sample ? (
                <>
                  <Envelope sample />
                  <b>Sample in the bag ✓</b>
                </>
              ) : (
                <button className="cta" onClick={() => tryIt(chosen)}>
                  Try a 2 ml sample · {money(samplePrice)}
                </button>
              )}
            </article>
          )}
        </Panel>

        <Panel id="origins">
          <div className="head">
            <span className="eyebrow">
              05 <em /> Origins
            </span>
            <h2>Where they were born</h2>
          </div>
          <div className="windows">
            {scents.map((sc, k) => (
              <button key={sc.id} onClick={() => open(k)}>
                <Pic name={sc.photo} alt={sc.notes[1]} />
                <span>{sc.name}</span>
              </button>
            ))}
          </div>
          {origin >= 0 && (
            <article className="landscape">
              <Pic name={scents[origin].photo} />
              <Pic
                name={scents[origin].id}
                cls="scene-bottle"
                alt={scents[origin].name}
              />
              <button className="backlink" onClick={() => open(-1)}>
                ← Back to the windows
              </button>
              <div>
                <span className="eyebrow">
                  N° {num(origin)} <em /> {scents[origin].time}
                </span>
                <h2>{scents[origin].name}</h2>
                <p>{scents[origin].story}</p>
                <button className="cta" onClick={() => shop(origin)}>
                  Shop {scents[origin].name}
                  <Arrow />
                </button>
              </div>
            </article>
          )}
        </Panel>
        <Panel id="vanity">
          <div className="head">
            <span className="eyebrow">
              06 <em /> Vanity
            </span>
            <h2>Notes from the dressing table</h2>
          </div>
          <div className="desk">
            {tips.map(([title, img], k) => {
              const n = mod(k - card + 3, 6) - 3
              return (
                <button
                  className="print"
                  key={img}
                  style={css({
                    '--n': n,
                    '--abs': Math.abs(n),
                    zIndex: 9 - Math.abs(n),
                  })}
                  onClick={() => {
                    shuffle(k)
                    read(true)
                  }}
                  aria-label={title}
                >
                  <Pic name={img} />
                  <span>{title}</span>
                </button>
              )
            })}
            <i />
          </div>
          <div className="paging">
            {arrows((d) => shuffle(mod(card + d, 6)), 'tip')}
            <small>{num(card)} / 06</small>
          </div>
          {letter && (
            <article className="letter">
              <button
                aria-label="Close letter"
                onClick={() => read(false)}
                className="close"
              >
                ×
              </button>
              <span className="eyebrow">Ninth Note · Letter {num(card)}</span>
              <h3>{tips[card][0]}</h3>
              <p>{tips[card][2]}</p>
              <div className="flower">✽</div>
              <strong>With love, Ninth Note</strong>
            </article>
          )}
        </Panel>
        <Panel id="post">
          <svg
            className="cut"
            viewBox="0 0 1000 400"
            preserveAspectRatio="none"
            aria-hidden
          >
            <defs>
              <mask id="cutout">
                <rect width="100%" height="100%" fill="white" />
                <text
                  x="500"
                  y="264"
                  fill="black"
                  textAnchor="middle"
                  textLength="920"
                  lengthAdjust="spacingAndGlyphs"
                >
                  NOTE
                </text>
              </mask>
            </defs>
            <rect
              fill="#f5f2ec"
              width="100%"
              height="100%"
              mask="url(#cutout)"
            />
          </svg>
          <div className="head">
            <span className="eyebrow">
              07 <em /> Atelier post
            </span>
            <h2>New scents, by post</h2>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              mail(true)
            }}
          >
            {post ? (
              <>
                <Envelope />
                <strong>Sealed with a note.</strong>
              </>
            ) : (
              <>
                <input
                  placeholder="Your email address"
                  type="email"
                  required
                  value={email}
                  aria-label="Email address"
                  onChange={(e) => type(e.target.value)}
                />
                <button className="cta">
                  Send me samples <Arrow />
                </button>
              </>
            )}
            <small>Concept only · No email will be sent.</small>
          </form>
        </Panel>
        <Panel id="nowaytech" cls="dark">
          <div className="pitch">
            <span className="eyebrow">Want a site like this?</span>
            <h2>Your brand deserves this website.</h2>
            <p>
              Bottles that come apart into notes, a wheel of scents, checkout in
              one drawer. Built by NowayTech.
            </p>
            <a
              className="cta"
              href={
                'https://wa.me/918248054671?text=' +
                encodeURIComponent(studio.message)
              }
            >
              Chat on WhatsApp <Arrow />
            </a>
            <div className="contacts">
              <a href="https://wa.me/918248054671">{studio.phone}</a>
              <a href="https://www.instagram.com/heynowaytech/">
                ${studio.instagram}
              </a>
              <a href="https://nowaytech.com">nowaytech.com</a>
            </div>
          </div>
          <aside>
            Comment “SCENT”<small>for the repo + build guide</small>
          </aside>
        </Panel>
      </main>
      <footer>
        <Logo />
        <nav>{navigation}</nav>
        <p>
          Keep the bottle capped and store it somewhere cool, away from direct
          sunlight.
        </p>
        <small>
          © 2026 NowayTech.{' '}
          <span>
            Ninth Note is a fictional perfume house: a website concept by
            NowayTech.
          </span>
        </small>
      </footer>
      {bag && (
        <div className="shade" onClick={() => toggle(false)}>
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="In the bag"
            className="cart"
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close"
              aria-label="Close bag"
              onClick={() => toggle(false)}
            >
              ×
            </button>
            <h2>In the bag</h2>
            <div className="rows">
              {!cart.length && <p>Your bag is empty.</p>}
              {cart.map((r) => (
                <article key={r.id + '-' + r.size}>
                  <Pic name={scents[r.id].id} />
                  <div>
                    <h3>{scents[r.id].name}</h3>
                    <p>{r.size} ml</p>
                    <div className="step">
                      <button
                        aria-label={'Remove one ' + scents[r.id].name}
                        onClick={() => modify(r.id, r.size, -1)}
                      >
                        −
                      </button>
                      {r.qty}
                      <button
                        aria-label={'Add one ' + scents[r.id].name}
                        onClick={() => modify(r.id, r.size)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <b>{money(price(r.size, r.id) * r.qty)}</b>
                </article>
              ))}
            </div>
            <div className="total">
              Total{' '}
              <strong>
                {money(
                  cart.reduce((n, r) => n + price(r.size, r.id) * r.qty, 0),
                )}
              </strong>
            </div>
            <button
              disabled={!count}
              className="cta"
              onClick={() => check(true)}
            >
              {checkout ? 'This is a demo store ✨' : 'Checkout'}
            </button>
          </aside>
        </div>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)

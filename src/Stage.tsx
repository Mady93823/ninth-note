import { useLayoutEffect, useRef, useState } from 'react'
import * as T from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { FontLoader, FontData } from 'three/examples/jsm/loaders/FontLoader.js'
import { ExtrudeGeometry } from 'three'
import letters from './data/letters.json'
import { bottle, glow, mesh, studioLight, paint } from './bottles'
import { scents, families } from './data/scents'
import {
  arch,
  clamp,
  layout,
  measure,
  mod,
  noteSpace,
  now,
  reduced,
  reel,
  rng,
  smooth,
  state,
  views,
  wheelOrder,
} from './state'

const font = new FontLoader().parse(letters as unknown as FontData)
const angle = Math.PI * 2
function typography(text: string) {
  const root = new T.Group()
  const mat = new T.MeshPhongMaterial({
    color: '#f6f7fa',
    specular: 0x747474,
    shininess: 36,
  })
  const level = { value: 0 },
    color = { value: new T.Color() },
    trail = { value: 0 }
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { level, ink: color, trail })
    s.vertexShader =
      'varying vec2 letter;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nletter=position.xy;',
      )
    s.fragmentShader =
      'varying vec2 letter;uniform vec3 ink;uniform float level,trail;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
 float edge=level+sin(letter.x*12.+level*14.)*.017;
 float mark=mix(letter.y,letter.x,trail);
 diffuseColor.rgb=mix(ink,vec3(.86,.87,.89),smoothstep(edge-.01,edge,mark));
 diffuseColor.rgb+=vec3(.29)*exp(-abs(mark-edge)*94.);
 `,
      )
  }
  const geo = new ExtrudeGeometry(font.generateShapes(text, 1), {
    depth: 0.09,
    bevelSegments: 2,
    bevelSize: 0.008,
    bevelThickness: 0.012,
    curveSegments: 4,
  })
  geo.center()
  geo.computeBoundingBox()
  const size = geo.boundingBox!.getSize(new T.Vector3())
  mesh(root, geo, mat)
  return { root, level, color, trail, size }
}
function create(gl: T.WebGLRenderer) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 6000)
  const env = studioLight(gl)
  scene.environment = env.texture
  scene.environmentIntensity = 0.87
  const key = new T.DirectionalLight(0xfff7ef, 1.7)
  key.position.set(-6, 8, 6)
  scene.add(key, new T.HemisphereLight(0xfffaff, 0xb0a191, 0.7))
  const stage = new T.Group()
  scene.add(stage)
  camera.position.z = 3100
  gl.setClearColor(0, 0)
  gl.autoClear = false
  gl.toneMapping = T.ACESFilmicToneMapping
  gl.toneMappingExposure = 1.08
  gl.transmissionResolutionScale = 0.23
  const products = scents.map((_, i) => bottle(i))
  const reflections = products.map((b) => {
    const g = b.closed.clone()
    g.children.forEach((m) => {
      if (m instanceof T.Mesh)
        m.material = new T.MeshBasicMaterial({
          map: m.material.map,
          color: m.material.color,
          transparent: true,
          opacity: 0.17,
          depthWrite: false,
        })
    })
    return g
  })
  const names = scents.map((s) => typography(s.name.toUpperCase()))
  const trail = typography('LEAVE A TRAIL')
  trail.trail.value = 1
  const blur = glow(),
    random = rng()
  const shadows = Array.from(
    { length: 12 },
    () =>
      new T.Mesh(
        new T.PlaneGeometry(),
        new T.MeshBasicMaterial({
          map: blur,
          color: 0x191007,
          transparent: true,
          opacity: 0.56,
          depthWrite: false,
        }),
      ),
  )
  const base = new T.Group()
  const marble = paint(512, 128, (c) => {
    c.fillStyle = '#e3e0da'
    c.fillRect(0, 0, 512, 128)
    for (let i = 0; i < 260; i++) {
      let x = random() * 530
      c.beginPath()
      c.moveTo(x, 0)
      for (let y = 0; y < 136; y += 5) {
        x += random() * 18 - 14
        c.lineTo(x, y)
      }
      c.strokeStyle = 'rgba(87,78,57,' + random() * 0.11 + ')'
      c.stroke()
    }
  })
  mesh(
    base,
    new T.CylinderGeometry(1, 1, 0.15, 72),
    new T.MeshStandardMaterial({ map: marble, roughness: 0.39 }),
  )
  mesh(
    base,
    new T.CylinderGeometry(0.97, 0.97, 0.036, 72),
    new T.MeshBasicMaterial({ color: '#fffef5' }),
    0,
    -0.09,
  )
  // Each camera-facing instance uses the matching full-resolution studio cutout.
  const plane = new T.PlaneGeometry(1, 1)
  const batches = scents.map((s) => {
    const map = new T.Texture(state.media.get(s.id))
    map.colorSpace = T.SRGBColorSpace
    map.needsUpdate = true
    const surface = new T.MeshBasicMaterial({
      map,
      transparent: true,
      alphaTest: 0.035,
      toneMapped: false,
    })
    const cards = new T.InstancedMesh(plane, surface, 6)
    const contact = new T.InstancedMesh(
      plane,
      new T.MeshBasicMaterial({
        map: blur,
        color: '#281805',
        transparent: true,
        depthWrite: false,
      }),
      6,
    )
    cards.frustumCulled = contact.frustumCulled = false
    contact.renderOrder = -2
    const detail = new T.Mesh(plane, surface.clone())
    detail.renderOrder = 10
    return { cards, contact, detail }
  })
  const order = Array.from(
    { length: 48 },
    (_, n) => wheelOrder[Math.floor(n / 6)],
  )
  // Sample the ellipse by distance, giving the short ends room for wider flacons.
  const arc = new Float32Array(257)
  let lastRatio = 0
  function thetaAt(u: number, ratio: number) {
    if (lastRatio !== ratio) {
      lastRatio = ratio
      for (let k = 1; k <= 256; k++) {
        const a = (angle * (k - 0.5)) / 256
        arc[k] = arc[k - 1] + Math.hypot(Math.sin(a), ratio * Math.cos(a))
      }
    }
    const d = mod(u, 1) * arc[256]
    let lo = 0,
      hi = 256
    while (hi - lo > 1) {
      const mid = (hi + lo) >> 1
      if (arc[mid] < d) lo = mid
      else hi = mid
    }
    return (angle * (lo + (d - arc[lo]) / (arc[hi] - arc[lo]))) / 256
  }
  const samples = Array.from({ length: 48 }, (_, i) => ({
    u: i / 48,
    alpha: 1,
  }))
  const dummy = new T.Object3D()
  const dots = Array.from({ length: 280 }, () => [
    random(),
    random(),
    random(),
    random(),
  ])
  const cloud = new T.BufferGeometry(),
    pos = new T.BufferAttribute(new Float32Array(dots.length * 3), 3)
  cloud.setAttribute('position', pos)
  const fog = new T.Points(
    cloud,
    new T.PointsMaterial({
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.17,
      map: blur,
      depthWrite: false,
    }),
  )
  fog.frustumCulled = false
  let blank = false,
    shadowIndex = 0,
    prev = now(),
    shelf = 0,
    lastW = 0,
    lastH = 0
  function place(
    obj: T.Object3D,
    x: number,
    y: number,
    scale: number,
    turn = 0,
    z = 0,
    rx = 0.055,
  ) {
    obj.position.set(x, -y, z)
    obj.scale.setScalar(scale)
    obj.rotation.set(rx, turn, 0)
    stage.add(obj)
  }
  function shadow(x: number, y: number, width: number) {
    const sh = shadows[shadowIndex++]
    place(sh, x, y, 1, 0, -250, 0)
    sh.scale.set(width, width * 0.148, 1)
  }
  function display(
    i: number,
    x: number,
    y: number,
    h: number,
    rot: number,
    z = 0,
  ) {
    const b = products[i]
    b.pose()
    shadow(x, y, h * 0.94)
    place(b.root, x, y, h / 4, rot, z)
    return b
  }
  function render(id: number, t: number, dt: number, w: number, h: number) {
    const m = w <= 760,
      v = views[id],
      p = v.progress,
      a = v.age,
      i = state.id,
      s = scents[i]
    stage.clear()
    shadowIndex = 0
    if (id === 0) {
      if (state.intro) {
        const b = products[i]
        b.pose()
        b.cap.visible = false
        place(
          b.root,
          w * 0.5,
          h * 0.58,
          Math.min(w, h) * 0.075 * (1 - smooth((t - state.begin - 0.4) * 1.75)),
          0.2,
        )
      } else if (!state.photo) {
        const r = arch(),
          f = smooth((t - state.change) / 0.93)
        const j = f < 0.5 ? state.old : i
        products[j].cap.visible = true
        const k = display(
          j,
          r.x,
          r.y + r.size * 0.823,
          r.size * 0.55,
          0.23 * Math.sin(a * 0.59) - 0.13,
        )
        k.root.scale.multiplyScalar(1 - 0.14 * Math.sin(f * Math.PI))
      }
    } else if (id === 1) {
      const { scale, y, open, split } = noteSpace(p, t)
      const b = products[i]
      b.cap.visible = true
      b.pose(open, split)
      const progress = t - state.wrap
      const fall =
        smooth((progress - 0.28) * 1.55) * smooth((2.64 - progress) * 3)
      const end = y + 2.62 * open * scale
      place(base, w / 2, end + scale * 0.19, scale * 2.06, 0, -80, 0.13)
      shadow(w / 2, end, scale * 3.6)
      place(
        b.root,
        w / 2,
        y + fall * scale * 1.55,
        scale * (1 - fall),
        0.21 * Math.sin(a * 0.9),
        0,
        0.068,
      )
    } else if (id === 2) {
      const wanted = state.shelf
      shelf =
        reduced || !reel || Math.abs(wanted - shelf) > 4
          ? wanted
          : T.MathUtils.lerp(shelf, wanted, 1 - Math.exp(-9 * dt))
      const active = mod(Math.round(shelf)),
        word = names[active]
      const tw = Math.min(w * 0.955, h * 2),
        th = Math.min(h * 0.345, w * 0.26)
      place(word.root, w * 0.5, h * (m ? 0.38 : 0.38), 1, 0, -430, 0)
      word.root.scale.set(tw / word.size.x, th / word.size.y, th)
      word.level.value =
        word.size.y *
        (0.32 -
          Math.abs(shelf - Math.round(shelf)) * 1.86 +
          0.045 * Math.sin(a * 2))
      word.color.value.set(scents[active].tone).multiplyScalar(0.7)
      const flight = t - state.flight
      for (let k = m ? -1 : -2; k <= (m ? 1 : 2); k++) {
        const j = mod(Math.round(shelf) + k),
          d = k + Math.round(shelf) - shelf
        let x = w / 2 + d * w * (m ? 0.52 : 0.246),
          y = h * (m ? 0.684 : 0.736) - Math.min(1, Math.abs(d)) * h * 0.046
        let height =
          Math.min(w * (m ? 0.6 : 0.24), h * (m ? 0.38 : 0.421)) *
          (1 - 0.26 * clamp(Math.abs(d)))
        const turn = Math.sin(a * 0.66) * 0.16 - d * 0.16
        const mirror = reflections[j]
        place(mirror, x, y, height / 4, turn, -190)
        mirror.scale.y *= -0.32
        if (j === active && flight >= 0 && flight < 0.77) {
          const f = smooth(flight / 0.77)
          x += f * (w * 0.96 - x)
          y += f * (45 - y)
          height *= 1 - 0.95 * f
        }
        shadow(x, y, height * 0.95)
        place(products[j].closed, x, y, height / 4, turn, -Math.abs(d) * 60)
      }
    } else if (id === 3) {
      const tw = w * 0.92,
        th = Math.min(w * 0.215, h * 0.33)
      place(trail.root, w * 0.5, h * 0.46, 1, 0, -200, 0.03)
      trail.root.scale.set(tw / trail.size.x, th / trail.size.y, th)
      trail.level.value = trail.size.x * (clamp(p * 1.23) - 0.51)
      trail.color.value.set(s.tone).multiplyScalar(0.25)
      const x = w * (m ? 0.18 : 0.125),
        y = h * (m ? 0.695 : 0.772),
        size = Math.min(w * 0.31, h * 0.385)
      const b = display(i, x, y, size, -0.31)
      b.cap.visible = false
      b.root.rotation.z = -0.18
      for (const [n, [u, b, c, d]] of dots.entries()) {
        const f = clamp(p * 1.24),
          r = mod(u + a * 0.29, 1)
        pos.setXYZ(
          n,
          x + size * 0.15 + w * 0.85 * f * r,
          -(y - size * 0.8) * (1 - r) -
            h * 0.46 * r +
            (b - 0.5) * th * (0.24 + r) * 1.52 +
            12 * Math.sin(c * 9 + a + d),
          100,
        )
      }
      pos.needsUpdate = true
      fog.material.color.set(s.tone)
      fog.material.opacity = 0.12 * smooth(p * 12)
      fog.material.size = Math.min(104, w * 0.093) * gl.getPixelRatio()
      stage.add(fog)
    } else if (id === 4) {
      state.hits = []
      const all = order
      const radius = m ? w * 0.414 : Math.min(w * 0.423, h * 0.68)
      const ry = h * (m ? 0.187 : 0.207)
      const match = all
        .map((j, k) =>
          !state.filter || scents[j].family === families[state.filter] ? k : -1,
        )
        .filter((n) => n >= 0)
      const f = smooth((p - 0.38) * 1.9),
        cols = m ? 6 : 12
      const spring = reduced ? 1 : 1 - Math.exp(-6 * dt)
      all.forEach((j, n) => {
        const place = match.indexOf(n),
          unit = samples[n],
          visible = place >= 0
        unit.alpha = T.MathUtils.lerp(unit.alpha, +visible, spring)
        if (visible)
          unit.u = T.MathUtils.lerp(unit.u, place / match.length, spring)
        const theta = thetaAt(unit.u + a * 0.024, ry / radius)
        const u =
            match.length === 48
              ? (n % 6) * 8 + Math.floor(n / 6)
              : Math.max(0, place),
          col = u % cols,
          row = Math.floor(u / cols)
        const gridW = Math.min(w * 0.91, h * 1.51),
          gridH = Math.min(h * 0.545, w * 1.08)
        const gx =
          w * 0.5 +
          ((col + 0.5 - Math.min(cols, match.length) / 2) * gridW) / cols
        const gy =
          h * 0.555 +
          ((row + 0.5 - Math.ceil(match.length / cols) / 2) * gridH) /
            (48 / cols)

        const x = T.MathUtils.lerp(w * 0.5 + radius * Math.cos(theta), gx, f)
        const y =
          T.MathUtils.lerp(h * 0.565 + ry * Math.sin(theta), gy, f) +
          h * 0.17 * (1 - unit.alpha)
        const front = 0.5 + 0.5 * Math.sin(theta)
        const ringH =
          Math.min(w * (m ? 0.11 : 0.061), h * 0.117) *
          (0.73 + 0.27 * front) *
          (match.length < 48 ? 1.27 : 1)
        const size =
          T.MathUtils.lerp(
            ringH,
            Math.min((gridH / (48 / cols)) * 0.89, (gridW / cols) * 1.09),
            f,
          ) * unit.alpha
        const { cards, contact } = batches[j]
        const scale = n === state.lift ? 0 : size
        dummy.position.set(x, -y, (front * 100 + 1) * (1 - f))
        dummy.scale.setScalar(scale)
        dummy.updateMatrix()
        cards.setMatrixAt(n % 6, dummy.matrix)
        dummy.position.set(x, -y - scale * 0.464, -8)
        dummy.scale.set(scale * 0.83, scale * 0.147, 1)
        dummy.updateMatrix()
        contact.setMatrixAt(n % 6, dummy.matrix)
        if (n % 6 === 5) {
          cards.instanceMatrix.needsUpdate =
            contact.instanceMatrix.needsUpdate = true
          cards.material.opacity = unit.alpha * (state.lift >= 0 ? 0.12 : 1)
          contact.material.opacity = cards.material.opacity * 0.53
          if (unit.alpha > 0.008) stage.add(contact, cards)
        }
        if (visible) state.hits.push([n, x, y, size])
      })
      if (state.lift >= 0) {
        const from = state.hits.find((row) => row[0] === state.lift)
        const f = reduced ? 1 : smooth((t - state.liftAt) * 1.9)
        const tween = (a: number, b: number) => T.MathUtils.lerp(a, b, f)
        const size = tween(from?.[3] ?? 0, Math.min(h * 0.47, w * 0.56))
        const x = tween(from?.[1] ?? w / 2, w * (m ? 0.5 : 0.36)),
          y = tween(from?.[2] ?? h / 2, h * (m ? 0.511 : 0.725) - size * 0.5)
        shadow(x, y + size * 0.466, size)
        place(batches[all[state.lift]].detail, x, y, size, 0, 340, 0)
      }
    } else if (id === 7) {
      for (let k = 0; k < 8; k++) {
        const y = h * (0.48 + Math.sin(a * 0.61 + k * 2.33) * 0.111)
        const b = products[k].closed
        place(
          b,
          w * (0.115 + (k % 4) * 0.255),
          y,
          Math.min(w * 0.31, h * 0.37) / 4,
          a * 0.75 + k,
        )
        b.rotation.z = a * 0.49 + k * 2.3
      }
    } else if (id === 8) {
      place(
        products[i].closed,
        w * (m ? 0.74 : 0.755),
        h * (m ? 0.879 : 0.775),
        Math.min(w * 0.29, h * 0.536) / 4,
        Math.sin(a * 0.68) * 0.55,
      )
    }
    if (!stage.children.length) return
    gl.clearDepth()
    gl.render(scene, camera)
  }
  function draw(warm = false) {
    const time = now(),
      dt = Math.max(0, time - prev),
      w = innerWidth,
      h = innerHeight
    prev = time
    if (lastW !== w || lastH !== h) {
      lastW = w
      lastH = h
      camera.left = 0
      camera.right = w
      camera.top = 0
      camera.bottom = -h
      camera.updateProjectionMatrix()
      measure()
    }
    if (!warm) layout(time, dt)
    const empty =
      !warm &&
      !state.intro &&
      !views.some((v, i) => v.visible && [1, 2, 3, 4, 7, 8].includes(i))
    if (blank && empty) return
    blank = empty
    gl.setScissorTest(false)
    gl.clear()
    if (empty) return
    for (const id of [0, 1, 2, 3, 4, 7, 8]) {
      const v = views[id]
      if (!warm && !v.visible) continue
      const off = warm ? 0 : Math.round(v.offset)
      stage.position.y = -off
      gl.setScissor(0, Math.max(0, -off), w, h - Math.abs(off))
      gl.setScissorTest(true)
      render(id, time, dt, w, h)
    }
    gl.setScissorTest(false)
  }
  if (reel) {
    draw(true)
    // Warm the specific multi-part variations as well as the active views.
    stage.clear()
    products.forEach(({ root }, j) =>
      place(
        root,
        ((j + 0.5) * lastW) / 8,
        lastH * 0.7,
        Math.min(lastW / 40, lastH / 9),
      ),
    )
    gl.render(scene, camera)
    gl.getContext().finish()
  }
  state.begin = now()
  prev = state.begin
  state.ready = true
  draw()
  window.__siteReady = true
  return { draw, dispose: () => env.dispose() }
}
function Scene() {
  const gl = useThree((s) => s.gl),
    controller = useRef<ReturnType<typeof create> | null>(null)
  useLayoutEffect(() => {
    controller.current = create(gl)
    return () => controller.current?.dispose()
  }, [gl])
  useFrame(() => controller.current?.draw(), 1)
  return null
}
export function Stage() {
  const [dpr, setDpr] = useState(Math.min(2, devicePixelRatio))
  return (
    <div id="stage" aria-hidden="true">
      <Canvas
        resize={{ debounce: 0, scroll: false }}
        dpr={dpr}
        gl={{
          alpha: true,
          antialias: reel,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: reel,
        }}
      >
        <Scene />
        {!reel && (
          <PerformanceMonitor
            iterations={3}
            ms={350}
            onDecline={() => setDpr((d) => Math.max(0.8, d * 0.8))}
          />
        )}
      </Canvas>
    </div>
  )
}

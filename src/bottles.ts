import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { state } from './state'
import { scents } from './data/scents'

export function studioLight(gl: T.WebGLRenderer) {
  const studio = new T.Scene()
  studio.background = new T.Color(0.24, 0.25, 0.28)
  for (const [x, y, z, w, h, v] of [
    [-4, 2, 3, 1.5, 9, 7],
    [3.8, 0, 4, 0.45, 9, 9],
    [-1, 5, -1, 6, 3, 6],
    [0, 1, -5, 7, 7, 3],
    [-3, 1, -2, 0.8, 8, 12],
    [3, -3, 0, 3, 1, 4],
    [1, 0, 4, 0.6, 8, 0.01],
  ]) {
    const light = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ color: new T.Color(v, v, v) }),
    )
    light.position.set(x, y, z)
    light.lookAt(0, 0, 0)
    studio.add(light)
  }
  const pmrem = new T.PMREMGenerator(gl),
    map = pmrem.fromScene(studio, 0.025, 0.1, 20, { size: 128 })
  pmrem.dispose()
  studio.children.forEach((o) => {
    if (o instanceof T.Mesh) {
      o.geometry.dispose()
      o.material.dispose()
    }
  })
  return map
}
export function paint(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  draw(a.getContext('2d')!)
  const tex = new T.CanvasTexture(a)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
export function glow() {
  return paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'white')
    g.addColorStop(0.45, '#ffffff99')
    g.addColorStop(1, '#ffffff00')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}
function label(i: number) {
  return paint(640, 360, (c) => {
    c.fillStyle = '#fffae9'
    c.fillRect(0, 0, 640, 360)
    c.strokeStyle = '#b69155'
    c.lineWidth = 9
    c.strokeRect(7, 7, 626, 346)
    c.lineWidth = 2
    c.strokeRect(21, 21, 598, 318)
    c.fillStyle = '#1e1510'
    c.textAlign = 'center'
    c.font = '600 42px Archivo'
    c.fillText('N I N T H   N O T E', 320, 117)
    c.font = 'italic 900 82px Fraunces'
    c.fillText(scents[i].name, 320, 245, 550)
  })
}
export function mesh<G extends T.BufferGeometry, M extends T.Material>(
  parent: T.Object3D,
  geo: G,
  mat: M,
  x = 0,
  y = 0,
  z = 0,
) {
  const m = new T.Mesh(geo, mat)
  m.position.set(x, y, z)
  parent.add(m)
  return m
}
const cyl = (r: number, h: number, n = 48) => new T.CylinderGeometry(r, r, h, n)
const round = (w: number, h: number, d: number, r: number) =>
  new RoundedBoxGeometry(w, h, d, 3, r)
const metal = (color: string, roughness = 0.19, metalness = 0.9) =>
  new T.MeshStandardMaterial({ color, roughness, metalness })
const lathe = (pairs: number[][], n = 48) =>
  new T.LatheGeometry(
    pairs.map(([x, y]) => new T.Vector2(x, y)),
    n,
  )
// A four-unit bottle, measured from the underside of the glass to the stopper.
function shape(i: number, low = false) {
  const n = low ? 12 : 48
  switch (i) {
    case 0:
      return low
        ? new T.BoxGeometry(2.22, 2.9, 1.34)
        : round(2.22, 2.9, 1.34, 0.35)
    case 1:
      return lathe(
        [
          [0, -1.45],
          [1.13, -1.45],
          [1.18, -1.39],
          [1.18, 0.34],
          [1.14, 0.68],
          [1, 1],
          [0.75, 1.25],
          [0.44, 1.4],
          [0.28, 1.45],
          [0, 1.45],
        ],
        n,
      )
    case 2:
      return low
        ? new T.BoxGeometry(3.1, 2.9, 1.56)
        : new RoundedBoxGeometry(3.1, 2.9, 1.56, 1, 0.28)
    case 3:
    case 6: {
      const g = new T.SphereGeometry(1, n, low ? 8 : 32)
      const pos = g.attributes.position
      for (let j = 0; j < pos.count; j++)
        pos.setY(j, Math.max(-0.82, pos.getY(j)))
      g.scale(i === 3 ? 1.77 : 1.42, 1.59, 1.16)
      g.translate(0, -0.14, 0)
      g.computeVertexNormals()
      return g
    }
    case 4:
      return lathe(
        [
          [0, -1.45],
          [1.14, -1.45],
          [1.2, -1.37],
          [1.2, 1.32],
          [1.15, 1.41],
          [0.6, 1.45],
          [0, 1.45],
        ],
        n,
      )
    case 5:
      return lathe(
        [
          [0, -1.45],
          [0.91, -1.45],
          [1.03, -1.3],
          [1.03, 1.15],
          [0.78, 1.41],
          [0.3, 1.45],
          [0, 1.45],
        ],
        8,
      )
        .rotateY(Math.PI / 8)
        .toNonIndexed()
    default: {
      const g = low
          ? new T.BoxGeometry(2.4, 2.9, 1.4)
          : round(2.4, 2.9, 1.4, 0.15),
        p = g.attributes.position
      for (let j = 0; j < p.count; j++)
        p.setX(j, p.getX(j) * (1 - 0.2 * p.getY(j)))
      g.computeVertexNormals()
      return g
    }
  }
}
function capShape(i: number, low = false) {
  const n = low ? 10 : 48
  if (i === 1 || i === 6)
    return new T.SphereGeometry(0.62, n, low ? 6 : 26).scale(1, 0.8, 1)
  if (i === 2 || i === 7)
    return low
      ? new T.BoxGeometry(1.52, 0.76, 1.2)
      : round(1.52, 0.76, 1.2, 0.065)
  return cyl([0.59, 0, 0, 1.06, 0.77, 0.72][i], i === 3 ? 0.46 : 0.76, n)
}
export function bottle(i: number) {
  const s = scents[i],
    root = new T.Group()
  const [cap, collar, pump, glass, juice] = Array.from(
    { length: 5 },
    () => new T.Group(),
  )
  root.add(cap, collar, pump, glass, juice)
  const gold = metal([1, 2, 3, 4].includes(i) ? '#ebbd7a' : '#cbd6de'),
    black = metal('#171715', 0.28, 0.25)
  const capMat = metal(
    s.cap,
    i === 0 || i === 2 || i === 3 ? 0.21 : 0.4,
    [1, 4, 5, 6, 7].includes(i) ? 0.24 : 0.92,
  )
  mesh(cap, capShape(i), capMat)
  if (i === 0 || i === 5 || i === 4)
    for (const y of [-0.35, -0.28, 0.32])
      mesh(cap, cyl([0.596, 0, 0, 0, 0.78, 0.73][i], 0.022), gold, 0, y)
  if (i === 1) {
    for (let a = 0; a < 20; a++) {
      const ridge = mesh(cap, new T.TorusGeometry(0.61, 0.012, 5, 32), black)
      ridge.scale.y = 0.8
      ridge.rotation.y = (Math.PI * a) / 20
    }
  }
  mesh(collar, cyl(0.38, 0.23), gold)
  mesh(collar, cyl(0.4, 0.032), gold, 0, -0.1)
  mesh(collar, cyl(0.3, 0.045), black, 0, 0.125)
  mesh(pump, cyl(0.245, 0.4), gold)
  mesh(pump, cyl(0.105, 0.21), gold, 0, -0.29)
  mesh(pump, new T.SphereGeometry(0.062, 12, 8), black, 0, 0.035, 0.238)
  mesh(
    pump,
    cyl(0.027, 2.64, 10),
    new T.MeshBasicMaterial({
      color: '#e8e7d2',
      transparent: true,
      opacity: 0.69,
    }),
    0,
    -1.68,
    0.08,
  ).rotation.z = 0.048
  const body = shape(i)
  if (i === 5) body.computeVertexNormals()
  const crystal = new T.MeshPhysicalMaterial({
    color: '#fafcff',
    transmission: 0.84,
    roughness: 0.075,
    thickness: 0.38,
    ior: 1.51,
    clearcoat: 1,
    clearcoatRoughness: 0.07,
    envMapIntensity: 1.28,
    transparent: true,
    depthWrite: false,
    opacity: 0.34,
  })
  mesh(glass, body, crystal)
  const liquid = new T.MeshPhysicalMaterial({
    color: i === 2 ? '#552912' : s.tone,
    roughness: 0.16,
    metalness: 0.26,
    clearcoat: 0.38,
    envMapIntensity: 0.73,
  })
  // Refract the portrait's glass detail through the model. Keep the printed area clear for the canvas label.
  const photograph = new T.Texture(state.media.get(s.id))
  photograph.colorSpace = T.SRGBColorSpace
  photograph.needsUpdate = true
  const extent = [1.11, 1.18, 1.55, 1.77, 1.2, 1, 1.42, 1.3][i]
  const bounds = [
    [0.522, 0.42, 0.267, 0.316],
    [0.473, 0.4, 0.279, 0.314],
    [0.503, 0.37, 0.388, 0.305],
    [0.48, 0.384, 0.402, 0.31],
    [0.519, 0.394, 0.255, 0.3],
    [0.49, 0.391, 0.221, 0.32],
    [0.49, 0.337, 0.312, 0.31],
    [0.517, 0.373, 0.312, 0.302],
  ][i]
  liquid.onBeforeCompile = (shader) => {
    shader.uniforms.detail = { value: photograph }
    shader.uniforms.radius = { value: extent }
    shader.uniforms.crop = { value: new T.Vector4(...bounds) }

    shader.vertexShader =
      'varying vec3 bottlePos;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nbottlePos=position;',
      )
    shader.fragmentShader =
      'uniform sampler2D detail; uniform float radius;uniform vec4 crop; varying vec3 bottlePos;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 float side=abs(bottlePos.x);
 float beam=smoothstep(.3,1.4,-bottlePos.y);
 outgoingLight*=0.32+0.76*beam+0.35*cos(bottlePos.x*4.0+0.3);
 outgoingLight+=vec3(.68,.82,1.)*pow(max(0.,cos(side*6.3+.85)),80.)*.54;
 outgoingLight+=vec3(.6,.63,.6)*pow(abs(bottlePos.y)/1.46,22.)*.7;
 vec2 local=bottlePos.xy/vec2(radius,1.45);
 vec2 coord=crop.xy+local*crop.zw;
 if(abs(local.x)<.63 && abs(local.y)<.46)coord.y=crop.y+(local.y<0.?-.52:.52)*crop.w;
 vec4 spec=texture2D(detail,coord);
 outgoingLight=mix(outgoingLight,spec.rgb*.89+outgoingLight*.35,spec.a*.78);
 #include <opaque_fragment>`,
      )
  }
  const core = mesh(juice, body, liquid)
  core.scale.set(0.9, 0.835, 0.86)
  const bottom = new T.MeshPhysicalMaterial({
    color: '#dde7ee',
    metalness: 0.75,
    roughness: 0.09,
    transparent: true,
    opacity: 0.62,
  })
  if (![3, 6].includes(i)) {
    const base = mesh(glass, body, bottom, 0, -1.324)
    base.scale.set(0.97, 0.066, 0.97)
  }
  if (i === 0 || i === 4)
    for (let k = 0; k < (i === 0 ? 6 : 36); k++) {
      const r = i === 0 ? 0.04 : 0.024,
        x =
          i === 0
            ? (k < 3 ? -1 : 1) * (0.77 + (k % 3) * 0.094)
            : 1.2 * Math.cos((k * Math.PI) / 18)
      const z =
        i === 0
          ? 0.676 - Math.pow(k % 3, 2) * 0.009
          : 1.2 * Math.sin((k * Math.PI) / 18)
      mesh(glass, cyl(r, 2.36, 8), bottom, x, 0, z)
    }
  const badge = mesh(
    glass,
    new T.PlaneGeometry(1.38, 0.78),
    new T.MeshBasicMaterial({
      map: label(i),
      toneMapped: false,
      transparent: true,
      depthTest: false,
    }),
    0,
    0,
    [0.675, 1.19, 0.79, 1.17, 1.21, 0.97, 1.17, 0.71][i],
  )
  badge.renderOrder = 5
  const bands = [0, 1, 2].map((k) => {
    const color = new T.Color(s.tone).lerp(
      new T.Color(k === 0 ? 'white' : '#160d11'),
      [0.58, 0, 0.62][k],
    )
    const m = mesh(
      juice,
      cyl(0.96, 0.54),
      new T.MeshStandardMaterial({ color, metalness: 0.45, roughness: 0.21 }),
      0,
      0.7 - k * 0.7,
    )
    return m
  })
  function pose(open = 0, split = 0) {
    cap.position.y = (i === 3 ? 3.54 : 3.62) + open * 3
    collar.position.y = 3.02 + open * 2.45
    pump.position.y = 3.26 + open * 1.22
    glass.position.y = 1.45 + open * 0.03
    juice.position.y = 1.45 - open * 2.62
    core.visible = split < 0.42
    bands.forEach((m, k) => {
      m.visible = !core.visible
      m.position.y = (1 - k) * (0.55 + split * 0.23)
      m.scale.x = m.scale.z = 1 + split * 0.18
    })
  }
  pose()
  // The closed model shares its silhouette with the glass, but needs no nested surfaces.
  const closed = new T.Group()
  const shell = new T.MeshBasicMaterial({
    map: photograph,
    color: '#ffffff',
    toneMapped: false,
  })
  const mapped = body.clone(),
    pos = mapped.attributes.position
  for (let j = 0; j < pos.count; j++) {
    mapped.attributes.uv.setXY(
      j,
      bounds[0] + (bounds[2] * pos.getX(j)) / extent,
      bounds[1] + (bounds[3] * pos.getY(j)) / 1.45,
    )
  }
  shell.onBeforeCompile = (sh) => {
    sh.uniforms.tint = { value: new T.Color(s.tone) }
    sh.vertexShader =
      'varying vec3 normalV;\n' +
      sh.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nnormalV=normalize(normalMatrix*normal);',
      )
    sh.fragmentShader =
      'uniform vec3 tint; varying vec3 normalV;\n' +
      sh.fragmentShader.replace(
        '#include <map_fragment>',
        `
 vec4 photo=texture2D(map,vMapUv);
 float edge=abs(normalV.x);
 float strip=pow(clamp(dot(normalize(normalV),normalize(vec3(.74,.1,.64))),0.,1.),18.);
 vec3 side=mix(tint*.32,vec3(.8),.21+.18*cos(34.*vMapUv.y));
 diffuseColor.rgb=mix(mix(tint*.42,photo.rgb,photo.a),side,smoothstep(.55,.96,edge))*(.98-.44*edge)+.42*strip+.11*pow(edge,8.);
 `,
      )
  }
  mesh(closed, mapped, shell, 0, 1.45)
  mesh(
    closed,
    cap.children[0] instanceof T.Mesh ? cap.children[0].geometry : capShape(i),
    capMat,
    0,
    cap.position.y,
  )
  mesh(closed, cyl(0.38, 0.3, 24), gold, 0, 3.03)
  return { root, pose, cap, collar, pump, glass, juice, closed }
}

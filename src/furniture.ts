import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { grain, journal, oak, screen, texture } from './illustrations'

// Bakes the furniture into one mesh per material to keep draw calls low.
function mergeFurniture(room: THREE.Group) {
  const batches = new Map<string, THREE.Mesh[]>()
  room.updateMatrixWorld()
  room.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || !object.castShadow) return
    // Indexed and non-indexed geometries cannot share a mesh.
    const key = object.material.id + '-' + Boolean(object.geometry.index)
    const batch = batches.get(key)
    if (batch) batch.push(object)
    else batches.set(key, [object])
  })
  for (const batch of batches.values()) {
    const merged = new THREE.Mesh(
      mergeGeometries(
        batch.map((part) => part.geometry.applyMatrix4(part.matrixWorld)),
      ),
      batch[0].material,
    )
    merged.castShadow = merged.receiveShadow = true
    for (const part of batch) part.removeFromParent()
    room.add(merged)
  }
  room.remove(...room.children.filter((child) => child instanceof THREE.Group))
}

export function buildStudio() {
  const room = new THREE.Group()
  const wood = texture(1024, 512, oak)
  const paper = texture(800, 520, journal)
  const wall = texture(512, 512, (ctx) => {
    ctx.fillStyle = '#e7d9c6'
    ctx.fillRect(0, 0, 512, 512)
    grain(ctx, 12)
  })
  wall.wrapS = wall.wrapT = THREE.RepeatWrapping
  wall.repeat.set(5, 4)
  const ceramic = texture(256, 256, (ctx) => {
    ctx.fillStyle = '#e5d2b4'
    ctx.fillRect(0, 0, 256, 256)
    grain(ctx, 34)
  })
  const shade = texture(128, 128, (ctx) => {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, '#382412cc')
    gradient.addColorStop(0.45, '#38241266')
    gradient.addColorStop(1, '#38241200')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
  })
  const materials = new Map<
    string | THREE.Texture,
    THREE.MeshStandardMaterial
  >()
  function material(color: string | THREE.Texture) {
    if (!materials.has(color))
      materials.set(
        color,
        new THREE.MeshStandardMaterial(
          typeof color === 'string'
            ? { color, roughness: 0.78 }
            : { map: color, roughness: 0.89 },
        ),
      )
    return materials.get(color)!
  }
  function mesh(
    geometry: THREE.BufferGeometry,
    color: string | THREE.Texture,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = room,
  ) {
    const object = new THREE.Mesh(geometry, material(color))
    object.position.set(x, y, z)
    object.castShadow = object.receiveShadow = true
    parent.add(object)
    return object
  }
  function box(
    w: number,
    h: number,
    d: number,
    r: number,
    color: string | THREE.Texture,
    x: number,
    y: number,
    z: number,
    parent?: THREE.Object3D,
  ) {
    return mesh(new RoundedBoxGeometry(w, h, d, 2, r), color, x, y, z, parent)
  }
  function cylinder(
    top: number,
    bottom: number,
    height: number,
    color: string | THREE.Texture,
    x: number,
    y: number,
    z: number,
    parent?: THREE.Object3D,
  ) {
    return mesh(
      new THREE.CylinderGeometry(top, bottom, height, 48),
      color,
      x,
      y,
      z,
      parent,
    )
  }
  function group(x: number, y: number, z: number) {
    const object = new THREE.Group()
    object.position.set(x, y, z)
    room.add(object)
    return object
  }
  function shadow(x: number, z: number, w: number, d: number, opacity = 0.85) {
    const object = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({
        map: shade,
        transparent: true,
        depthWrite: false,
        opacity,
      }),
    )
    object.rotation.x = -Math.PI / 2
    object.position.set(x, 0.002, z)
    room.add(object)
  }
  const black = '#292826'
  const floorY = -3.15
  const backdrop = mesh(
    mergeGeometries([
      new THREE.PlaneGeometry(22, 16).translate(0, 2, -1.6),
      new THREE.PlaneGeometry(22, 12).rotateX(-Math.PI / 2).translate(0, floorY, 4.4),
    ]),
    wall,
    0,
    0,
    0,
  )
  backdrop.castShadow = false
  box(7.6, 0.25, 2.65, 0.045, wood, 1.34, -0.125, 0.13)
  for (const x of [-2.1, 4.6])
    for (const z of [-0.83, 1.05]) cylinder(0.103, 0.082, 3, wood, x, floorY + 1.5, z)

  // Display and stand
  shadow(1.18, -0.55, 2.7, 1.35)
  box(1.4, 0.067, 0.64, 0.035, black, 1.18, 0.042, -0.55)
  box(0.32, 0.6, 0.19, 0.025, black, 1.18, 0.34, -0.62)
  box(3.21, 1.89, 0.105, 0.037, black, 1.18, 1.47, -0.58)
  const display = texture(1536, 864, (ctx) => ctx.scale(1.5, 1.5))
  const panel = new THREE.Mesh(
    new THREE.PlaneGeometry(3.103, 1.745),
    new THREE.MeshBasicMaterial({ map: display }),
  )
  panel.position.set(1.18, 1.49, -0.525)
  room.add(panel)

  // Keyboard
  const keyboard = group(0.57, 0, 0.55)
  keyboard.rotation.y = -0.08
  shadow(0.57, 0.55, 2.55, 0.95)
  box(1.78, 0.065, 0.58, 0.035, black, 0, 0.045, 0, keyboard)
  const keys: THREE.BufferGeometry[] = []
  for (let row = 0; row < 5; row++) {
    let x = -0.85
    for (let col = 0; col < 15; col++) {
      const units =
        row === 4 && col === 4 ? 6 : row === 4 && col > 4 && col < 10 ? 0 : 1
      if (!units) continue
      const width = units * 0.113
      keys.push(
        new RoundedBoxGeometry(width - 0.012, 0.046, 0.096, 1, 0.012).translate(
          x + width / 2,
          0.096,
          row * 0.106 - 0.212,
        ),
      )
      x += width
    }
  }
  mesh(mergeGeometries(keys), '#504e49', 0, 0, 0, keyboard)

  // Open notebook
  const book = group(-1.18, 0, 0.81)
  book.rotation.y = 0.22
  shadow(-1.18, 0.81, 2.15, 1.32)
  box(1.52, 0.037, 0.955, 0.018, '#384339', 0, 0.026, 0, book)
  for (let i = 0; i < 4; i++)
    box(
      1.47,
      0.015,
      0.91,
      0.007,
      i % 2 ? '#d6b996' : '#edd7b4',
      0,
      0.051 + i * 0.014,
      0,
      book,
    )
  const pages = new THREE.PlaneGeometry(1.47, 0.91, 64, 1)
  const vertices = pages.attributes.position
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i)
    vertices.setZ(
      i,
      0.047 * Math.sin(Math.abs(x) * 4.25) +
        0.017 * Math.exp(-Math.abs(x) * 16),
    )
  }
  pages.computeVertexNormals()
  mesh(pages, paper, 0, 0.105, 0, book).rotation.x = -Math.PI / 2
  box(0.048, 0.009, 0.39, 0.004, '#34473b', 0, 0.048, 0.61, book).rotation.x =
    0.22

  // A brass-tipped pencil rests beside the open pages.
  const pencil = group(-2.05, 0.035, 0.8)
  pencil.rotation.y = -0.23
  cylinder(0.018, 0.018, 0.61, '#2c514d', 0, 0, 0, pencil).rotation.x =
    Math.PI / 2
  cylinder(0.018, 0, 0.055, '#c19965', 0, 0, -0.33, pencil).rotation.x =
    Math.PI / 2
  cylinder(0.019, 0.019, 0.05, '#c4a469', 0, 0, 0.29, pencil).rotation.x =
    Math.PI / 2

  // Coffee and coaster
  const mug = group(-0.69, 0, -0.08)
  shadow(-0.69, -0.08, 1.2, 0.89)
  cylinder(0.31, 0.315, 0.044, '#bd8954', 0, 0.022, 0, mug)
  const profile = [
    [0, 0],
    [0.185, 0],
    [0.21, 0.035],
    [0.238, 0.4],
    [0.234, 0.42],
    [0.215, 0.42],
    [0.208, 0.39],
    [0.18, 0.04],
    [0, 0.04],
  ]
  mesh(
    new THREE.LatheGeometry(
      profile.map(([x, y]) => new THREE.Vector2(x, y)),
      48,
    ),
    ceramic,
    0,
    0.044,
    0,
    mug,
  )
  const coffee = texture(384, 384, (ctx) => {
    const foam = ctx.createRadialGradient(192, 192, 50, 192, 192, 192)
    foam.addColorStop(0, '#9c6031')
    foam.addColorStop(0.83, '#a06632')
    foam.addColorStop(0.98, '#63331c')
    foam.addColorStop(1, '#b67b46')
    ctx.fillStyle = foam
    ctx.fillRect(0, 0, 384, 384)
    ctx.translate(192, 192)
    ctx.rotate(-0.25)
    ctx.fillStyle = '#fde0b2'
    for (let i = 0; i < 6; i++) {
      const w = 97 - 10 * i
      const y = 61 - 25 * i
      ctx.beginPath()
      ctx.moveTo(0, y + 23)
      ctx.bezierCurveTo(-w, y + 12, -w, y - 37, 0, y - 12)
      ctx.bezierCurveTo(w, y - 37, w, y + 12, 0, y + 23)
      ctx.fill()
      ctx.strokeStyle = '#b57743'
      ctx.lineWidth = 4
      ctx.stroke()
    }
    ctx.strokeStyle = '#ffedcf'
    ctx.beginPath()
    ctx.moveTo(-2, -105)
    ctx.quadraticCurveTo(5, -5, 0, 124)
    ctx.stroke()
    grain(ctx, 19)
  })
  cylinder(0.211, 0.211, 0.01, coffee, 0, 0.419, 0, mug)
  mesh(
    new THREE.TorusGeometry(0.125, 0.028, 12, 32),
    ceramic,
    0.235,
    0.265,
    0,
    mug,
  )

  // Trailing plant
  const plant = group(-1.26, 0, -0.79)
  shadow(-1.26, -0.79, 1.23, 0.96)
  cylinder(0.285, 0.235, 0.54, ceramic, 0, 0.27, 0, plant)
  cylinder(0.26, 0.26, 0.02, '#493621', 0, 0.54, 0, plant)
  const leaf = new THREE.SphereGeometry(1, 12, 8)
  const leaves: THREE.BufferGeometry[][] = [[], [], []]
  for (let i = 0; i < 23; i++) {
    const angle = i * 2.4
    const radius = 0.21 + 0.17 * Math.sin(i * 3.75)
    const height = 0.72 + 0.22 * (1 + Math.sin(i * 1.7))
    const end = new THREE.Vector3(
      Math.cos(angle) * radius,
      height,
      Math.sin(angle) * radius,
    )
    const path = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.53, 0),
      new THREE.Vector3(end.x * 0.32, height * 0.84, end.z * 0.32),
      end,
    )
    mesh(
      new THREE.TubeGeometry(path, 5, 0.009, 5, false),
      '#5b6231',
      0,
      0,
      0,
      plant,
    )
    const blade = leaf.clone()
    const positions = blade.attributes.position
    for (let j = 0; j < positions.count; j++) {
      const x = positions.getX(j)
      positions.setZ(j, positions.getZ(j) * (1 - 0.55 * x))
      positions.setY(j, positions.getY(j) + 0.75 * (1 - x * x))
    }
    blade.computeVertexNormals()
    blade
      .scale(0.18, 0.041, 0.105)
      .rotateX(0.68 * Math.cos(i))
      .rotateZ(-0.5 + 0.6 * Math.sin(i))
      .rotateY(-angle)
    leaves[i % 3].push(
      blade.translate(
        end.x + 0.12 * Math.cos(angle),
        height - 0.045,
        end.z + 0.12 * Math.sin(angle),
      ),
    )
  }
  const vine = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.55, 0),
    new THREE.Vector3(-0.33, 0.82, 0.12),
    new THREE.Vector3(-0.53, 0.52, 0.45),
    new THREE.Vector3(-0.65, 0.14, 0.68),
    new THREE.Vector3(-0.52, 0.045, 1.05),
  ])
  mesh(
    new THREE.TubeGeometry(vine, 32, 0.009, 6, false),
    '#596132',
    0,
    0,
    0,
    plant,
  )
  for (let i = 1; i < 10; i++) {
    const point = vine.getPoint(i / 10)
    leaves[i % 3].push(
      leaf
        .clone()
        .scale(0.16, 0.026, 0.09)
        .rotateZ(i % 2 ? 0.72 : -0.61)
        .rotateY(i * 0.67)
        .translate(point.x + (i % 2 ? 0.09 : -0.08), point.y, point.z),
    )
  }
  leaves.forEach((list, i) =>
    mesh(
      mergeGeometries(list),
      ['#5a652e', '#727b38', '#465325'][i],
      0,
      0,
      0,
      plant,
    ),
  )

  const chair = group(0.53, 0, 2.08)
  chair.rotation.y = 0.13
  box(2.32, 0.27, 0.18, 0.086, wood, 0, 0.29, 0.27, chair)
  const seatY = -1.35
  box(2.24, 0.18, 1.65, 0.085, wood, 0, seatY, -0.42, chair)
  // The rear legs continue through the seat to support the backrest.
  for (const x of [-1.02, 1.02]) {
    for (const z of [-1.1, 0.27]) {
      const top = z > 0 ? 0.29 : seatY
      const leg = new THREE.CylinderGeometry(0.085, 0.064, top - floorY, 16)
      mesh(leg, wood, x, (top + floorY) / 2, z, chair)
    }
  }
  const holder = group(3.03, 0, -0.64)
  cylinder(0.17, 0.16, 0.47, ceramic, 0, 0.235, 0, holder)
  for (let i = 0; i < 3; i++)
    cylinder(
      0.024,
      0.024,
      0.55,
      i === 1 ? '#b78e63' : black,
      0,
      0.61,
      i * 0.035,
      holder,
    ).rotation.z = 0.19 - i * 0.17
  for (let i = 0; i < 3; i++)
    box(
      0.85,
      0.13,
      0.7,
      0.012,
      i === 1 ? '#d6c1a7' : '#ead8be',
      3.7,
      0.065 + i * 0.13,
      -0.47,
    )

  // Window mullions cast a pattern across the wall and desk.
  const sun = new THREE.DirectionalLight('#ffe6c5', 3.2)
  sun.position.set(-5, 4.1, 4)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, {
    left: -7,
    right: 7,
    bottom: -7,
    top: 7,
    near: 0.1,
    far: 18,
  })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias = 0.018
  sun.shadow.bias = -0.0004
  sun.shadow.radius = 4
  room.add(sun, new THREE.HemisphereLight('#fff7ef', '#d2b69a', 1.8))
  const windowFrame = group(0, 0, 0)
  windowFrame.rotation.z = -0.12
  const mullions = material('#151515')
  mullions.colorWrite = mullions.depthWrite = false
  for (const x of [-5.3, -3.8, -2.3, -0.8])
    box(0.14, 10, 0.13, 0.02, '#151515', x, 3.5, 1.5, windowFrame)
  for (const y of [2.5, 4.3, 6.1])
    box(10, 0.13, 0.12, 0.02, '#151515', -3, y, 1.5, windowFrame)
  mergeFurniture(room)

  // Several views share a drawing, so repaint only when it changes.
  let page = 'sketch'
  function setPage(view: number, preview: number, compact: boolean) {
    let next = 'sketch'
    if (view === 2) next = compact ? 'sheet' : 'spread'
    else if (view === 4 && preview >= 0) next = 'preview-' + preview
    if (next === page) return
    page = next
    journal(paper.image.getContext('2d')!, view, preview, compact)
    paper.needsUpdate = true
  }
  let shown = -1
  function setScreen(view: number) {
    const next = view <= 3 ? view : 0
    if (next === shown) return
    shown = next
    screen(display.image.getContext('2d')!, next)
    display.needsUpdate = true
  }
  return { room, setPage, setScreen }
}

export function disposeStudio(room: THREE.Group) {
  room.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose()
      object.material.map?.dispose()
      object.material.dispose()
    }
    if (object instanceof THREE.DirectionalLight) object.shadow.dispose()
  })
}

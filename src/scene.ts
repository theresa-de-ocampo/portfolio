import {
  Color,
  MathUtils,
  PerspectiveCamera,
  Scene,
  Vector3,
  WebGLRenderer,
} from 'three'
import { buildStudio, disposeStudio } from './furniture'

// Focus point, camera offset, screen position and roll for each composition.
const shots = [
  [1.18, 1.47, -0.58, -2.35, 1.74, 8.95, 0.765, 0.409, 0],
  [-0.69, 0.25, -0.08, 0.45, 0.96, 2.22, 0.235, 0.62, -0.04],
  [-1.18, 0.14, 0.81, 0, 1.98, 0.001, 0.5, 0.535, 0.14],
  [1.18, 1.49, -0.525, 0, 0, 2.85, 0.5, 0.5, 0],
  [-1.18, 0.14, 0.81, -0.42, 1.95, 3.28, 0.26, 0.72, -0.08],
  [1.18, 1.47, -0.58, -1.7, 1.55, 8.4, 0.75, 0.45, 0],
  [0.57, 0.8, -0.58, -1.8, 1.85, 13.5, 0.5, 0.79, 0],
]

// On mobile, the About portrait covers the closing view.
const compactShots = [
  [0.48, 1.02, -0.4, -2.4, 1.5, 7.4, 0.5, 0.31, 0],
  [-0.69, 0.25, -0.08, 0.25, 0.83, 1.14, 0.43, 0.32, -0.09],
  [-1.18, 0.14, 0.81, 0, 1.54, 0.001, 0.5, 0.55, 1.71],
  [1.18, 1.49, -0.525, 0, 0, 2.53, 0.5, 0.42, 0],
  [-1.18, 0.14, 0.81, -0.95, 1.64, 2.45, 0.53, 0.36, -0.1],
  shots[0],
]

// The mobile approach passes over the notebook before the Wakuli close-up.
const deskPass = [-0.45, 0.1, 0.65, 0.55, 2.15, 2.25, 0.52, 0.5, 0.23]

const focus = new Vector3()

function frameShot(
  camera: PerspectiveCamera,
  pose: number[],
  target: number[],
  width: number,
  height: number,
  compact: boolean,
) {
  const [x, y, z, dx, dy, dz, u, v, roll] = pose
  const aspect = width / height
  focus.set(x, y, z)
  camera.position.set(dx, dy, dz).add(focus)
  camera.lookAt(focus)
  camera.rotateZ(roll)
  const compactScale =
    target === shots[0] ? 0.32 / aspect : Math.max(0.32 / aspect, 0.39)
  const scale = compact ? compactScale : 0.285 * Math.max(1, 1.66 / aspect)
  camera.fov = MathUtils.radToDeg(2 * Math.atan(scale))
  // Also applies the aspect ratio and updates the projection matrix.
  camera.setViewOffset(
    width,
    height,
    width * (0.5 - u),
    height * (0.5 - v),
    width,
    height,
  )
}

/** Renders the studio into a container, drawing only when something changes. */
export function createScene(container: HTMLElement, onLost: () => void) {
  const renderer = new WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  })
  const canvas = renderer.domElement
  const studio = buildStudio()
  const scene = new Scene()
  const camera = new PerspectiveCamera(75, 1, 0.1, 40)
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let width = 0
  let height = 0
  let compact = false
  let view = 0
  let preview = -1
  let pose: number[] | undefined
  let request = 0
  let lastFrame = performance.now()

  scene.background = new Color('#e8dbc9')
  scene.add(studio.room)
  // Nothing in the room moves, so its shadows are rendered once.
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true

  function step(delta: number) {
    const targets = compact ? compactShots : shots
    const target = targets[Math.min(view, targets.length - 1)]
    const reduced = motion.matches
    const approach =
      compact && view === 0 && !reduced
        ? MathUtils.smoothstep(window.scrollY / height, 0.06, 0.68)
        : 0
    let moving = false
    pose ??= target.slice()
    for (let i = 0; i < pose.length; i++) {
      const destination = MathUtils.lerp(target[i], deskPass[i], approach)
      const next = reduced
        ? destination
        : MathUtils.damp(pose[i], destination, compact ? 7 : 6, delta)
      if (Math.abs(next - destination) > 0.001) moving = true
      pose[i] = next
    }
    frameShot(camera, pose, target, width, height, compact)
    return moving
  }

  function render() {
    request = 0
    if (!width || !height) return
    const now = performance.now()
    const delta = Math.min((now - lastFrame) / 1000, 0.05)
    lastFrame = now
    const moving = step(delta)
    renderer.render(scene, camera)
    if (moving) invalidate()
  }

  function invalidate() {
    request ||= requestAnimationFrame(render)
  }

  function resize() {
    const bounds = container.getBoundingClientRect()
    const ratio = MathUtils.clamp(window.devicePixelRatio, 1, 1.5)
    if (
      bounds.width === width &&
      bounds.height === height &&
      ratio === renderer.getPixelRatio()
    )
      return
    width = bounds.width
    height = bounds.height
    compact = width / height <= 1.2 || width <= 760
    renderer.setPixelRatio(ratio)
    renderer.setSize(width, height)
    studio.setPage(view, preview, compact)
    if (pose) {
      // Resizing clears the canvas, so redraw before the browser paints.
      cancelAnimationFrame(request)
      render()
    } else invalidate()
  }

  function followScroll() {
    if (compact && view === 0 && !motion.matches) invalidate()
  }

  // The pixel ratio can change without a resize, such as on another display.
  let resolution: MediaQueryList | undefined
  function followResolution() {
    resolution?.removeEventListener('change', followResolution)
    resolution = window.matchMedia(
      `(resolution: ${window.devicePixelRatio}dppx)`,
    )
    resolution.addEventListener('change', followResolution)
    resize()
  }

  const observer = new ResizeObserver(resize)
  canvas.style.display = 'block'
  container.append(canvas)
  followResolution()
  observer.observe(container)
  canvas.addEventListener('webglcontextlost', onLost)
  motion.addEventListener('change', invalidate)
  window.addEventListener('scroll', followScroll, { passive: true })

  return {
    show(nextView: number, nextPreview: number) {
      view = nextView
      preview = nextPreview
      studio.setScreen(view)
      studio.setPage(view, preview, compact)
      invalidate()
    },
    dispose() {
      cancelAnimationFrame(request)
      observer.disconnect()
      resolution?.removeEventListener('change', followResolution)
      canvas.removeEventListener('webglcontextlost', onLost)
      motion.removeEventListener('change', invalidate)
      window.removeEventListener('scroll', followScroll)
      disposeStudio(studio.room)
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useState } from 'react'
import {
  MathUtils,
  Vector3,
  PerspectiveCamera,
  type CanvasTexture,
  type WebGLRenderer,
} from 'three'
import { buildStudio, disposeStudio } from './furniture'
import { screen } from './illustrations'

type Props = { view: number; preview: number }

// Focus point, camera offset and screen position for each composition.
const shots = [
  [1.18, 1.47, -0.58, -2.35, 1.74, 8.95, 0.765, 0.409, 0],
  [-0.69, 0.25, -0.08, 0.45, 0.96, 2.22, 0.235, 0.62, -0.04],
  [-1.18, 0.14, 0.81, 0, 1.98, 0.001, 0.5, 0.535, 0.14],
  [1.18, 1.49, -0.525, 0, 0, 2.85, 0.5, 0.5, 0],
  [-1.18, 0.14, 0.81, -0.42, 1.95, 3.28, 0.26, 0.72, -0.08],
  [1.18, 1.47, -0.58, -1.7, 1.55, 8.4, 0.75, 0.45, 0],
  [0.57, 0.8, -0.58, -1.8, 1.85, 13.5, 0.5, 0.79, 0],
]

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

function setStaticShadows(gl: WebGLRenderer) {
  gl.shadowMap.autoUpdate = false
  gl.shadowMap.needsUpdate = true
}

function paintDisplay(display: CanvasTexture, view: number) {
  screen(display.image.getContext('2d')!, view)
  display.needsUpdate = true
}

function moveCamera(
  camera: import('three').Camera,
  pose: number[],
  view: number,
  width: number,
  height: number,
  reduced: boolean,
  delta: number,
) {
  const mobile = width / height <= 1.2 || width <= 760
  const target = (mobile ? compactShots : shots)[view]
  const aspect = width / height
  const approach =
    mobile && view === 0 && !reduced
      ? MathUtils.smoothstep(window.scrollY / height, 0.06, 0.68)
      : 0
  let moving = false
  for (let i = 0; i < pose.length; i++) {
    const destination = MathUtils.lerp(target[i], deskPass[i], approach)
    const next = reduced
      ? destination
      : MathUtils.damp(
          pose[i],
          destination,
          mobile ? 7 : 6,
          Math.min(delta, 0.05),
        )
    if (Math.abs(next - destination) > 0.001) moving = true
    pose[i] = next
  }
  const [x, y, z, dx, dy, dz, u, v, roll] = pose
  const focus = new Vector3(x, y, z)
  camera.position.set(dx, dy, dz).add(focus)
  camera.lookAt(focus)
  camera.rotateZ(roll)
  if (camera instanceof PerspectiveCamera) {
    const compactScale =
      target === shots[0] ? 0.32 / aspect : Math.max(0.32 / aspect, 0.39)
    camera.fov = mobile
      ? MathUtils.radToDeg(2 * Math.atan(compactScale))
      : MathUtils.radToDeg(2 * Math.atan(0.285 * Math.max(1, 1.66 / aspect)))
    camera.setViewOffset(
      width,
      height,
      width * (0.5 - u),
      height * (0.5 - v),
      width,
      height,
    )
  }
  return moving
}

function Room({ view, preview }: Props) {
  const { camera, size, invalidate, gl } = useThree()
  const [studio] = useState(buildStudio)
  const [motion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)'),
  )
  const compact = size.width / size.height <= 1.2 || size.width <= 760
  // On mobile, the About portrait covers the closing view.
  const shot = compact ? Math.min(view, compactShots.length - 1) : view
  const [pose] = useState(() => (compact ? compactShots : shots)[shot].slice())
  useEffect(() => {
    setStaticShadows(gl)
    motion.addEventListener('change', invalidateFrame)
    function invalidateFrame() {
      invalidate()
    }
    return () => {
      motion.removeEventListener('change', invalidateFrame)
      disposeStudio(studio.room)
    }
  }, [gl, studio, motion, invalidate])

  useEffect(() => {
    if (!compact || view !== 0) return
    const followScroll = () => {
      if (!motion.matches) invalidate()
    }
    window.addEventListener('scroll', followScroll, { passive: true })
    return () => window.removeEventListener('scroll', followScroll)
  }, [compact, view, motion, invalidate])

  useLayoutEffect(() => {
    paintDisplay(studio.display, view)
    invalidate()
  }, [studio, view, invalidate])

  useLayoutEffect(() => {
    studio.setPage(view, preview, compact)
    invalidate()
  }, [studio, view, preview, compact, invalidate])

  useFrame((_, delta) => {
    const moving = moveCamera(
      camera,
      pose,
      shot,
      size.width,
      size.height,
      motion.matches,
      delta,
    )
    if (moving) invalidate()
  })
  return <primitive object={studio.room} />
}

export default function Studio(props: Props) {
  const [lost, setLost] = useState(false)
  if (lost) return null
  return (
    <Canvas
      gl={{ antialias: true, powerPreference: 'low-power' }}
      flat
      dpr={[1, 1.5]}
      shadows="percentage"
      frameloop="demand"
      camera={{ near: 0.1, far: 40 }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          'webglcontextlost',
          () => setLost(true),
          { once: true },
        )
      }}
    >
      <color attach="background" args={['#e8dbc9']} />
      <Room {...props} />
    </Canvas>
  )
}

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
  [1.18, 1.47, -0.58, -2.35, 1.74, 8.95, 0.765, 0.409],
  [1.18, 1.47, -0.58, -1.25, 0.76, 6.95, 0.757, 0.43],
  [0.78, 1.12, -0.58, -2.2, 1.55, 7.65, 0.759, 0.4],
  [1.18, 1.47, -0.58, 0.65, 0.38, 6.95, 0.757, 0.45],
  [-1.08, 0.15, 0.64, -1.12, 2.15, 3.95, 0.731, 0.645],
  [1.18, 1.47, -0.58, -1.7, 1.55, 8.4, 0.75, 0.45],
  [0.2, 1, -0.58, -2, 1.5, 7.9, 0.76, 0.45],
]

function setStaticShadows(gl: WebGLRenderer) {
  gl.shadowMap.autoUpdate = false
  gl.shadowMap.needsUpdate = true
}

function paintDisplay(display: CanvasTexture, view: number, preview: number) {
  screen(display.image.getContext('2d')!, view, preview)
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
  const target = shots[view]
  let moving = false
  for (let i = 0; i < pose.length; i++) {
    const next =
      reduced || mobile
        ? target[i]
        : MathUtils.damp(pose[i], target[i], 6, Math.min(delta, 0.05))
    if (Math.abs(next - target[i]) > 0.001) moving = true
    pose[i] = next
  }
  const [x, y, z, dx, dy, dz, u, v] = pose
  const focus = new Vector3(x, y, z)
  camera.position.set(dx, dy, dz).add(focus)
  camera.lookAt(focus)
  if (camera instanceof PerspectiveCamera) {
    const aspect = width / height
    camera.fov = mobile
      ? MathUtils.radToDeg(2 * Math.atan(0.32 / aspect))
      : MathUtils.radToDeg(2 * Math.atan(0.285 * Math.max(1, 1.66 / aspect)))
    camera.setViewOffset(
      width,
      height,
      width * (0.5 - (mobile ? 0.51 : u)),
      height * (0.5 - (mobile ? (view === 4 ? 0.8 : 0.73) : v)),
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
  const [pose] = useState(() => shots[view].slice())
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

  useLayoutEffect(() => {
    paintDisplay(studio.display, view, preview)
    invalidate()
  }, [studio, view, preview, invalidate])

  useFrame((_, delta) => {
    const moving = moveCamera(
      camera,
      pose,
      view,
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

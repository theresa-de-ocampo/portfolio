import { useLayoutEffect, useRef, useState } from 'react'
import { createScene } from './scene'

type Props = { view: number; preview: number }

export default function Studio({ view, preview }: Props) {
  const container = useRef<HTMLDivElement>(null)
  const scene = useRef<ReturnType<typeof createScene>>(null)
  const [lost, setLost] = useState(false)

  useLayoutEffect(() => {
    if (lost) return
    const current = createScene(container.current!, () => setLost(true))
    scene.current = current
    return () => {
      scene.current = null
      current.dispose()
    }
  }, [lost])

  useLayoutEffect(() => {
    scene.current?.show(view, preview)
  }, [view, preview])

  return lost ? null : <div ref={container} />
}

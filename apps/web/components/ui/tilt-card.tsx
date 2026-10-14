'use client'

import { useRef } from 'react'
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform
} from 'motion/react'
import { cn } from '@/shared/utils'

type TiltCardProps = {
  children: React.ReactNode
  className?: string
  maxTilt?: number
  scale?: number
  glare?: boolean
}

export function TiltCard({
  children,
  className,
  maxTilt = 9,
  scale = 1.015,
  glare = true
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduceMotion = useReducedMotion()

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)

  const rotateX = useTransform(pointerY, [-0.5, 0.5], [maxTilt, -maxTilt])
  const rotateY = useTransform(pointerX, [-0.5, 0.5], [-maxTilt, maxTilt])

  const springConfig = { stiffness: 220, damping: 18, mass: 0.6 }
  const springRotateX = useSpring(rotateX, springConfig)
  const springRotateY = useSpring(rotateY, springConfig)

  const glareX = useTransform(pointerX, [-0.5, 0.5], ['15%', '85%'])
  const glareY = useTransform(pointerY, [-0.5, 0.5], ['15%', '85%'])
  const glareBackground =
    useMotionTemplate`radial-gradient(340px circle at ${glareX} ${glareY}, rgba(255,255,255,0.09), transparent 72%)`

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5)
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5)
  }

  function handlePointerLeave() {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <div className={cn('[perspective:1100px] h-full', className)}>
      <motion.div
        ref={ref}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        whileHover={reduceMotion ? undefined : { scale }}
        style={{
          rotateX: reduceMotion ? 0 : springRotateX,
          rotateY: reduceMotion ? 0 : springRotateY,
          transformStyle: 'preserve-3d'
        }}
        className="relative h-full"
      >
        {children}
        {glare && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-2xl"
            style={{ background: glareBackground }}
          />
        )}
      </motion.div>
    </div>
  )
}
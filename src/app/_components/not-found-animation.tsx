'use client'

import { type LottieHandle, LottieLight } from 'lottie-react'
import { useRef } from 'react'

import animationData from '../../../public/animation/not-found.json'

export function NotFoundAnimation() {
  const lottieRef = useRef<LottieHandle>(null)

  function handleReady() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    lottieRef.current?.play()
  }

  return (
    <LottieLight
      lottieRef={lottieRef}
      src={animationData}
      loop
      autoplay={false}
      subscriptions={{ ready: handleReady }}
      className="size-full"
    />
  )
}

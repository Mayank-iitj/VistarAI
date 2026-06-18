import { useCallback, useEffect, useMemo, useRef, useState, memo, type ReactNode, type Key } from 'react'
import './LogoLoop.css'

const ANIMATION_CONFIG = { SMOOTH_TAU: 0.25, MIN_COPIES: 2, COPY_HEADROOM: 2 }

const toCssLength = (value: number | string | undefined) =>
  typeof value === 'number' ? `${value}px` : (value ?? undefined)

interface NodeLogoItem {
  node: ReactNode
  title?: string
  ariaLabel?: string
  href?: string
}
interface ImageLogoItem {
  src: string
  srcSet?: string
  sizes?: string
  width?: number
  height?: number
  alt?: string
  title?: string
  href?: string
}
export type LogoItem = NodeLogoItem | ImageLogoItem

interface LogoLoopProps {
  logos: LogoItem[]
  speed?: number
  direction?: 'left' | 'right' | 'up' | 'down'
  width?: number | string
  logoHeight?: number
  gap?: number
  pauseOnHover?: boolean
  hoverSpeed?: number
  fadeOut?: boolean
  fadeOutColor?: string
  scaleOnHover?: boolean
  renderItem?: (item: LogoItem, key: Key) => ReactNode
  ariaLabel?: string
  className?: string
  style?: React.CSSProperties
}

const useResizeObserver = (
  callback: () => void,
  elements: React.RefObject<Element | null>[],
  _deps: unknown[]
) => {
  useEffect(() => {
    if (!window.ResizeObserver) {
      const h = () => callback()
      window.addEventListener('resize', h)
      callback()
      return () => window.removeEventListener('resize', h)
    }
    const observers = elements.map(ref => {
      if (!ref.current) return null
      const o = new ResizeObserver(callback)
      o.observe(ref.current)
      return o
    })
    callback()
    return () => observers.forEach(o => o?.disconnect())
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [callback])
}

const useImageLoader = (
  seqRef: React.RefObject<HTMLElement | null>,
  onLoad: () => void,
  _deps: unknown[]
) => {
  useEffect(() => {
    const images = seqRef.current?.querySelectorAll('img') ?? []
    if (!images.length) { onLoad(); return }
    let remaining = images.length
    const done = () => { remaining -= 1; if (remaining === 0) onLoad() }
    images.forEach(img => {
      if ((img as HTMLImageElement).complete) done()
      else {
        img.addEventListener('load', done, { once: true })
        img.addEventListener('error', done, { once: true })
      }
    })
    return () => images.forEach(img => {
      img.removeEventListener('load', done)
      img.removeEventListener('error', done)
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onLoad])
}

const useAnimationLoop = (
  trackRef: React.RefObject<HTMLElement | null>,
  targetVelocity: number,
  seqWidth: number,
  seqHeight: number,
  isHovered: boolean,
  hoverSpeed: number | undefined,
  isVertical: boolean
) => {
  const rafRef = useRef<number | null>(null)
  const lastTimestampRef = useRef<number | null>(null)
  const offsetRef = useRef(0)
  const velocityRef = useRef(0)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const seqSize = isVertical ? seqHeight : seqWidth
    if (seqSize > 0) {
      offsetRef.current = ((offsetRef.current % seqSize) + seqSize) % seqSize
      track.style.transform = isVertical
        ? `translate3d(0,${-offsetRef.current}px,0)`
        : `translate3d(${-offsetRef.current}px,0,0)`
    }
    const animate = (ts: number) => {
      if (lastTimestampRef.current === null) lastTimestampRef.current = ts
      const dt = Math.max(0, ts - lastTimestampRef.current) / 1000
      lastTimestampRef.current = ts
      const target = isHovered && hoverSpeed !== undefined ? hoverSpeed : targetVelocity
      const ease = 1 - Math.exp(-dt / ANIMATION_CONFIG.SMOOTH_TAU)
      velocityRef.current += (target - velocityRef.current) * ease
      if (seqSize > 0) {
        let next = offsetRef.current + velocityRef.current * dt
        next = ((next % seqSize) + seqSize) % seqSize
        offsetRef.current = next
        track.style.transform = isVertical
          ? `translate3d(0,${-offsetRef.current}px,0)`
          : `translate3d(${-offsetRef.current}px,0,0)`
      }
      rafRef.current = requestAnimationFrame(animate)
    }
    rafRef.current = requestAnimationFrame(animate)
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
      rafRef.current = null
      lastTimestampRef.current = null
    }
  }, [trackRef, targetVelocity, seqWidth, seqHeight, isHovered, hoverSpeed, isVertical])
}

export const LogoLoop = memo(({
  logos,
  speed = 120,
  direction = 'left',
  width = '100%',
  logoHeight = 28,
  gap = 32,
  pauseOnHover,
  hoverSpeed,
  fadeOut = false,
  fadeOutColor,
  scaleOnHover = false,
  renderItem,
  ariaLabel = 'Partner logos',
  className,
  style,
}: LogoLoopProps) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const seqRef = useRef<HTMLUListElement>(null)

  const [seqWidth, setSeqWidth] = useState(0)
  const [seqHeight, setSeqHeight] = useState(0)
  const [copyCount, setCopyCount] = useState(ANIMATION_CONFIG.MIN_COPIES)
  const [isHovered, setIsHovered] = useState(false)

  const effectiveHoverSpeed = useMemo(() => {
    if (hoverSpeed !== undefined) return hoverSpeed
    if (pauseOnHover === true) return 0
    if (pauseOnHover === false) return undefined
    return 0
  }, [hoverSpeed, pauseOnHover])

  const isVertical = direction === 'up' || direction === 'down'

  const targetVelocity = useMemo(() => {
    const mag = Math.abs(speed)
    const dir = isVertical ? (direction === 'up' ? 1 : -1) : (direction === 'left' ? 1 : -1)
    return mag * dir * (speed < 0 ? -1 : 1)
  }, [speed, direction, isVertical])

  const updateDimensions = useCallback(() => {
    const containerW = containerRef.current?.clientWidth ?? 0
    const rect = seqRef.current?.getBoundingClientRect()
    const sw = rect?.width ?? 0
    const sh = rect?.height ?? 0
    if (isVertical) {
      const ph = containerRef.current?.parentElement?.clientHeight ?? 0
      if (containerRef.current && ph > 0) {
        const h = Math.ceil(ph)
        if (containerRef.current.style.height !== `${h}px`) containerRef.current.style.height = `${h}px`
      }
      if (sh > 0) {
        setSeqHeight(Math.ceil(sh))
        const vp = containerRef.current?.clientHeight ?? ph ?? sh
        setCopyCount(Math.max(ANIMATION_CONFIG.MIN_COPIES, Math.ceil(vp / sh) + ANIMATION_CONFIG.COPY_HEADROOM))
      }
    } else if (sw > 0) {
      setSeqWidth(Math.ceil(sw))
      setCopyCount(Math.max(ANIMATION_CONFIG.MIN_COPIES, Math.ceil(containerW / sw) + ANIMATION_CONFIG.COPY_HEADROOM))
    }
  }, [isVertical])

  useResizeObserver(updateDimensions, [containerRef, seqRef], [logos, gap, logoHeight, isVertical])
  useImageLoader(seqRef as React.RefObject<HTMLElement | null>, updateDimensions, [logos, gap, logoHeight, isVertical])
  useAnimationLoop(trackRef as React.RefObject<HTMLElement | null>, targetVelocity, seqWidth, seqHeight, isHovered, effectiveHoverSpeed, isVertical)

  const cssVariables = useMemo(() => ({
    '--logoloop-gap': `${gap}px`,
    '--logoloop-logoHeight': `${logoHeight}px`,
    ...(fadeOutColor ? { '--logoloop-fadeColor': fadeOutColor } : {}),
  }), [gap, logoHeight, fadeOutColor])

  const rootClassName = useMemo(() => [
    'logoloop',
    isVertical ? 'logoloop--vertical' : 'logoloop--horizontal',
    fadeOut && 'logoloop--fade',
    scaleOnHover && 'logoloop--scale-hover',
    className,
  ].filter(Boolean).join(' '), [isVertical, fadeOut, scaleOnHover, className])

  const onEnter = useCallback(() => { if (effectiveHoverSpeed !== undefined) setIsHovered(true) }, [effectiveHoverSpeed])
  const onLeave = useCallback(() => { if (effectiveHoverSpeed !== undefined) setIsHovered(false) }, [effectiveHoverSpeed])

  const renderLogoItem = useCallback((item: LogoItem, key: Key) => {
    if (renderItem) return <li className="logoloop__item" key={key} role="listitem">{renderItem(item, key)}</li>
    const isNode = 'node' in item
    const content = isNode
      ? <span className="logoloop__node">{(item as NodeLogoItem).node}</span>
      : <img src={(item as ImageLogoItem).src} alt={(item as ImageLogoItem).alt ?? ''} loading="lazy" decoding="async" draggable={false} />
    const label = isNode ? ((item as NodeLogoItem).ariaLabel ?? (item as NodeLogoItem).title) : ((item as ImageLogoItem).alt ?? (item as ImageLogoItem).title)
    const wrapped = item.href
      ? <a className="logoloop__link" href={item.href} aria-label={label || 'logo'} target="_blank" rel="noreferrer noopener">{content}</a>
      : content
    return <li className="logoloop__item" key={key} role="listitem">{wrapped}</li>
  }, [renderItem])

  const logoLists = useMemo(() => Array.from({ length: copyCount }, (_, ci) => (
    <ul className="logoloop__list" key={`copy-${ci}`} role="list" aria-hidden={ci > 0}
      ref={ci === 0 ? seqRef : undefined}>
      {logos.map((item, ii) => renderLogoItem(item, `${ci}-${ii}`))}
    </ul>
  )), [copyCount, logos, renderLogoItem])

  const containerStyle = useMemo(() => ({
    width: isVertical ? (toCssLength(width) === '100%' ? undefined : toCssLength(width)) : (toCssLength(width) ?? '100%'),
    ...cssVariables,
    ...style,
  }), [width, cssVariables, style, isVertical])

  return (
    <div ref={containerRef} className={rootClassName} style={containerStyle as React.CSSProperties} role="region" aria-label={ariaLabel}>
      <div className="logoloop__track" ref={trackRef} onMouseEnter={onEnter} onMouseLeave={onLeave}>
        {logoLists}
      </div>
    </div>
  )
})

LogoLoop.displayName = 'LogoLoop'
export default LogoLoop

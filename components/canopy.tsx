import { useEffect, useRef } from 'react'

export function Letters({ text }: { text: string }) {
  return (
    <>
      {text.split(' ').map((word, i) => (
        <span key={i}>
          {i > 0 ? ' ' : ''}
          <span className="word">
            {Array.from(word, (letter, j) => (
              <span key={j}>{letter}</span>
            ))}
          </span>
        </span>
      ))}
    </>
  )
}
const clamp = (n: number) => Math.max(0, Math.min(1, n))
const { sin, cos, PI } = Math

// Paint the fine roots once. The two banks move independently of the foreground.
function bank(seed: number, ink: string, red: string, ratio: number) {
  const image = document.createElement('canvas')
  image.width = 720 * ratio
  image.height = 610 * ratio
  const c = image.getContext('2d')!
  c.scale(ratio, ratio)
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  function bud(x: number, y: number, r: number) {
    c.fillStyle = red
    c.beginPath()
    c.arc(x, y, r, 0, PI * 2)
    c.fill()
  }
  function branch(
    x: number,
    y: number,
    angle: number,
    length: number,
    width: number,
    depth: number,
  ) {
    let curl = (random() - 0.5) * 0.22
    const n = Math.ceil(length / 4)
    for (let j = 0; j < n; j++) {
      curl = curl * 0.89 + (random() - 0.5) * 0.07
      angle += curl + (random() - 0.5) * 0.2
      const weight = width * (1 - j / n)
      c.lineWidth = Math.max(0.32, weight)
      c.beginPath()
      c.moveTo(x, y)
      x += cos(angle) * 4
      y += sin(angle) * 4
      c.lineTo(x, y)
      c.stroke()
      if (depth > 0 && random() < 0.095)
        branch(
          x,
          y,
          angle + (random() < 0.5 ? 1 : -1) * (0.35 + random()),
          length * (0.18 + random() * 0.29),
          weight * 0.52,
          depth - 1,
        )
    }
    if (random() < 0.13) bud(x, y, 0.8 + random() ** 3 * 4)
  }
  c.strokeStyle = ink
  c.lineCap = 'round'
  for (let i = 0; i < 22; i++) {
    const phase = random() * PI * 2
    const spread = 12 + random() ** 2 * 85
    const end = 0.5 + random() * 0.5
    const width = 0.45 + random() ** 4 * 4
    c.globalAlpha = 0.25 + random() * 0.75
    let prevX = 0,
      prevY = 0
    for (let j = 0; j < 180 * end; j++) {
      const t = j / 180
      const a = phase + t * 14 + 1.3 * sin(10 * t + phase)
      const x = -25 + 570 * t + spread * sin(a) * 0.54 + 3 * sin(t * 51 + phase)
      const y =
        510 -
        308 * t -
        95 * sin(5.7 * t) +
        spread * cos(a) +
        4 * sin(t * 45 + phase)
      c.lineWidth = Math.max(0.38, width * (1 - t))
      if (j) {
        c.beginPath()
        c.moveTo(prevX, prevY)
        c.lineTo(x, y)
        c.stroke()
        if (random() < 0.042)
          branch(
            x,
            y,
            Math.atan2(y - prevY, x - prevX) + (random() - 0.5) * 2.4,
            32 + random() ** 2 * 138,
            c.lineWidth * 0.64,
            2,
          )
      }
      prevX = x
      prevY = y
    }
    if (i % 4 === 0) bud(prevX, prevY, 2 + random() * 4)
  }
  return image
}

export default function Canopy() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const groups = Array.from(
      canvas.parentElement!.querySelectorAll<HTMLElement>('.drift'),
      (node) => ({
        node,
        title: node.querySelector<HTMLElement>('h1,h2')!,
        letters: Array.from(node.querySelectorAll<HTMLElement>('.word span')),
        last: 0,
      }),
    )
    let left: HTMLCanvasElement,
      right: HTMLCanvasElement,
      ink: string,
      red: string
    let frame = 0,
      aim = 0,
      lean = 0
    function request() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function resize() {
      const ratio = Math.min(2, devicePixelRatio)
      canvas.width = innerWidth * ratio
      canvas.height = innerHeight * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      request()
    }
    function reset() {
      const ratio = Math.min(2, devicePixelRatio)
      const style = getComputedStyle(canvas)
      ink = style.getPropertyValue('--ink')
      red = style.getPropertyValue('--signal')
      left = bank(19, ink, red, ratio)
      right = bank(103, ink, red, ratio)
      request()
    }
    function draw() {
      frame = 0
      const w = innerWidth,
        h = innerHeight,
        small = w < 701
      const still = motion.matches
      const scroll = still ? 0 : scrollY / h
      lean = still ? 0 : lean + (aim - lean) * 0.115
      const width = Math.min(w * (small ? 0.82 : 0.55), h * 0.99)
      const height = (width * 610) / 720
      ctx.clearRect(0, 0, w, h)
      ctx.save()
      ctx.translate(
        width *
          ((small ? -0.26 : -0.21) +
            0.052 * sin(scroll * 4) +
            Math.min(0, lean) * 0.27),
        h * (small ? 0.405 : 0.5) - height * 0.14 + 42 * sin(scroll * 3),
      )
      ctx.globalAlpha = small ? 0.68 : 0.87
      ctx.rotate(lean * 0.08)
      ctx.drawImage(left, 0, 0, width, height)
      ctx.restore()
      ctx.save()
      ctx.translate(
        w + width * (0.21 - 0.05 * cos(scroll * 4) + Math.max(0, lean) * 0.27),
        height * 0.83 + h * (small ? 0.06 : 0.02) + 35 * sin(scroll * 3.8),
      )
      ctx.rotate(PI + lean * 0.08)
      ctx.drawImage(right, 0, 0, width, height)
      ctx.restore()

      const boxes = groups.map((g) => ({
        box: g.title.getBoundingClientRect(),
        focused: g.node.matches(':focus-within'),
      }))
      groups.forEach(({ node, letters, last }, i) => {
        const b = boxes[i].box,
          y = b.top + b.height / 2
        const p =
          still || boxes[i].focused || scrollY <= 0
            ? 0
            : clamp(Math.min(h * 0.29 - y, scrollY) / (h * 0.25))
        if (p !== last) {
          groups[i].last = p
          node.style.opacity = String(1 - p ** 2)
          letters.forEach((letter, j) => {
            const t = clamp((p - 0.22 * (0.5 + 0.5 * sin(j * 28))) * 1.3)
            const side = j < letters.length / 2 ? -1 : 1
            letter.style.transform = t
              ? `translate(${side * t * t * w * (0.18 + 0.17 * cos(j * 11))}px,${-t * (18 + sin(j * 7) * 32)}px) rotate(${t * t * 65 * sin(j)}deg)`
              : ''
            letter.style.opacity = t ? String(1 - t * t) : ''
          })
          node.style.filter = p > 0 && p < 1 ? `blur(${p ** 3 * 8}px)` : ''
        }
        if (!p || p === 1) return
        const reach = sin(p * PI) ** 0.7
        const scale = small ? 0.57 : 1
        for (const side of [-1, 1]) {
          ctx.save()
          ctx.translate(side < 0 ? 0 : w, y)
          ctx.scale(-side, 1)
          ctx.globalAlpha = reach * 0.6
          const span = reach * w * 0.81
          ctx.drawImage(
            side < 0 ? left : right,
            0,
            -height * 0.59,
            span,
            height,
          )

          for (let k = 0; k < 14; k++) {
            const phase = k * 2.4 + i + side + p * 4
            const extent = w * reach * (0.48 + 0.16 * cos(phase * 0.32))
            ctx.strokeStyle = k % 9 ? ink : red
            ctx.globalAlpha = reach * (0.3 + (0.55 * (k % 4)) / 4)
            ctx.lineWidth = scale * (0.6 + 2 * (k % 6 === 0 ? 1 : 0))
            ctx.beginPath()
            for (let j = 0; j <= 64; j++) {
              const t = j / 64
              const a = phase + t * 12
              const x = extent * t + scale * 32 * sin(a) * sin(PI * t)
              const dy =
                scale *
                ((1 - t) * 90 * cos(phase) +
                  sin(a) * 32 +
                  sin(6 * t + p * 9) * 28 +
                  sin(t * 45 + k) * 3)
              ctx.lineTo(x, dy)
              if (j % 8 === 0) {
                ctx.fillStyle = k % 4 ? ink : red
                const dust = (p * p * 95 + 8) * scale
                ctx.fillRect(
                  x - dust * sin(k * 13 + j),
                  dy - dust * (1 + cos(k + j)),
                  1 + (k % 3),
                  1 + (k % 3),
                )
              }
            }
            ctx.stroke()
          }
          ctx.restore()
        }
      })
      if (!still && Math.abs(aim - lean) > 0.002) request()
    }
    function move(e: PointerEvent) {
      if (!motion.matches) {
        aim = (e.clientX / innerWidth) * 2 - 1
        request()
      }
    }
    function release() {
      aim = 0
      request()
    }
    const observer = new MutationObserver(reset)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })
    resize()
    reset()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointercancel', release)
    window.addEventListener('pointerup', release)
    document.addEventListener('pointerleave', release)
    window.addEventListener('focusin', request)
    window.addEventListener('focusout', request)
    motion.addEventListener('change', request)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointercancel', release)
      window.removeEventListener('pointerup', release)
      document.removeEventListener('pointerleave', release)
      window.removeEventListener('focusin', request)
      window.removeEventListener('focusout', request)
      motion.removeEventListener('change', request)
    }
  }, [])
  return <canvas ref={ref} aria-hidden="true" />
}

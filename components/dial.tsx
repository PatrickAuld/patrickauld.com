import { useState, type ReactNode } from 'react'

const patterns = [
  [76, 36, 52],
  [64, 59, 69],
  [82, 22, 53],
  [53, 74, 61],
]
export default function Dial({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0)
  const [offset, rx, ry] = patterns[index]
  return (
    <button
      className="dial"
      type="button"
      aria-label="Change orbital pattern"
      title="Change orbital pattern"
      onClick={() => setIndex((i) => (i + 1) % patterns.length)}
    >
      <svg viewBox="-150 -150 300 300" fill="none" aria-hidden="true">
        <circle
          r="146"
          stroke="currentColor"
          strokeDasharray="0.9 6.745"
          strokeWidth="4"
        />
        {Array.from({ length: 72 }, (_, i) => (
          <ellipse
            key={i}
            transform={`rotate(${i * 5})`}
            cx={offset}
            cy="0"
            rx={rx}
            ry={ry}
            stroke={i % 2 ? '#fdabff' : '#aa96ff'}
            strokeWidth=".55"
          />
        ))}
        <circle r="139" stroke="currentColor" strokeWidth=".4" />
        <circle cx="139" r="5" fill="currentColor" />
      </svg>
      {children}
    </button>
  )
}

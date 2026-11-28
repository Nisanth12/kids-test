import { useEffect, useRef, useState } from 'react'

const fmt = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

export default function Timer({ minutes, onEnd }) {
  const [left, setLeft] = useState(minutes * 60)
  const endRef = useRef(onEnd)
  endRef.current = onEnd

  useEffect(() => {
    const endAt = Date.now() + minutes * 60000
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((endAt - Date.now()) / 1000))
      setLeft(s)
      if (s === 0) {
        clearInterval(id)
        endRef.current() // auto-submit
      }
    }, 500)
    return () => clearInterval(id)
  }, [minutes])

  return (
    <div className={`timer ${left <= 60 ? 'timer-low' : ''}`} role="timer">
      Time left {fmt(left)}
    </div>
  )
}

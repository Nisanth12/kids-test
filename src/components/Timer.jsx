import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'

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
        endRef.current()
      }
    }, 500)
    return () => clearInterval(id)
  }, [minutes])

  return (
    <div className={`timer-banner ${left <= 60 ? 'timer-low' : ''}`} role="timer">
      <Icon name="clock" size={18} />
      <span>Time left {fmt(left)}</span>
    </div>
  )
}
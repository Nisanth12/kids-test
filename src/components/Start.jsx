import { useState } from 'react'

export default function Start({ test, onStart }) {
  const [name, setName] = useState('')
  return (
    <div className="page">
      <h1>{test.title}</h1>
      <p className="lead">
        {test.questions.length} questions ·{' '}
        {test.timerMinutes ? `${test.timerMinutes} minutes` : 'No timer'}
      </p>
      <label className="field">
        Your name
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Type your name" />
      </label>
      <button className="btn" disabled={!name.trim()} onClick={() => onStart(name.trim())}>
        Start
      </button>
    </div>
  )
}

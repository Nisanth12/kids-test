import { useRef, useState } from 'react'
import Timer from './Timer'

const OPTIONS = ['A', 'B', 'C', 'D']

export default function Take({ test, onSubmit }) {
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState({})
  const ref = useRef(answers)
  ref.current = answers
  const q = test.questions[idx]
  const last = test.questions.length - 1

  const submit = () => {
    const left = test.questions.length - Object.keys(ref.current).length
    if (left > 0 && !window.confirm(`${left} question(s) not answered. Submit anyway?`)) return
    onSubmit(ref.current)
  }

  return (
    <div className="page">
      {test.timerMinutes && (
        <Timer minutes={test.timerMinutes} onEnd={() => onSubmit(ref.current)} />
      )}
      <p className="lead">
        Question {idx + 1} of {test.questions.length} · {q.marks} mark{q.marks > 1 ? 's' : ''}
      </p>
      <div className="card">
        <img className="qimg" src={q.image} alt={`Question ${idx + 1}`} />
      </div>
      <div className="options">
        {OPTIONS.map((o) => (
          <button
            key={o}
            className={`opt ${answers[idx] === o ? 'opt-on' : ''}`}
            aria-pressed={answers[idx] === o}
            onClick={() => setAnswers({ ...answers, [idx]: o })}
          >
            {o}
          </button>
        ))}
      </div>
      <div className="row">
        <button className="btn btn-w" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>Previous</button>
        <button className="btn" disabled={idx === last} onClick={() => setIdx(idx + 1)}>Next</button>
      </div>
      <button className="btn btn-go" onClick={submit}>Submit test</button>
    </div>
  )
}

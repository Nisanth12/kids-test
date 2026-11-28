import { Link } from 'react-router-dom'
import { score } from '../lib/score'

export default function Result({ test, name, answers }) {
  const { got, total } = score(test, answers)
  return (
    <div className="page">
      <h1>Well done, {name}!</h1>
      <div className="big">{got} / {total}</div>
      {test.questions.map((q, i) => {
        const mine = answers[i]
        const status = !mine ? 'skip' : mine === q.correct ? 'ok' : 'bad'
        const label = { ok: 'Correct', bad: 'Wrong', skip: 'Not answered' }[status]
        return (
          <div key={i} className={`card res res-${status}`}>
            <b>Q{i + 1} · {label}</b>
            <img className="qimg" src={q.image} alt={`Question ${i + 1}`} />
            <p>Your answer: <b>{mine || '—'}</b> · Correct answer: <b>{q.correct}</b></p>
            <p>Marks: {status === 'ok' ? q.marks : 0} / {q.marks}</p>
          </div>
        )
      })}
      <div className="row no-print">
        <button className="btn btn-w" onClick={() => window.print()}>Save PDF</button>
        <Link className="btn" to="/">Home</Link>
      </div>
    </div>
  )
}

import { useRef, useState } from 'react'
import Timer from './Timer'
import { isAnswered, qType } from '../lib/testModel'

const L = (i) => String.fromCharCode(65 + i)

const TYPE_BADGE = {
  single: 'Single Choice (Radio)',
  multiple: 'Multiple Choice (Checkbox Group)',
  text: 'Text Area',
  image: 'Image Question',
}

function Answer({ q, value, onChange }) {
  const t = qType(q)

  if (t === 'single') {
    return (
      <div className="choice-grid">
        {q.options.map((o, j) => {
          const selected = value === j
          return (
            <label key={j} className={`choice-card ${selected ? 'selected' : ''}`}>
              <input
                type="radio"
                name="ans_single"
                checked={selected}
                onChange={() => onChange(j)}
              />
              <span>
                {L(j)}. {o}
              </span>
            </label>
          )
        })}
      </div>
    )
  }

  if (t === 'multiple') {
    const cur = Array.isArray(value) ? value : []
    return (
      <div className="choice-grid">
        {q.options.map((o, j) => {
          const selected = cur.includes(j)
          return (
            <label key={j} className={`choice-card ${selected ? 'selected' : ''}`}>
              <input
                type="checkbox"
                checked={selected}
                onChange={() =>
                  onChange(selected ? cur.filter((c) => c !== j) : [...cur, j])
                }
              />
              <span>
                {L(j)}. {o}
              </span>
            </label>
          )
        })}
      </div>
    )
  }

  if (t === 'text') {
    return (
      <textarea
        rows="4"
        className="textarea-input"
        style={{ fontSize: '15px' }}
        placeholder="Type your answer here..."
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
      />
    )
  }

  return (
    <div className="choice-grid">
      {['A', 'B', 'C', 'D'].map((o) => {
        const selected = value === o
        return (
          <label key={o} className={`choice-card ${selected ? 'selected' : ''}`}>
            <input
              type="radio"
              name="ans_img"
              checked={selected}
              onChange={() => onChange(o)}
            />
            <span>Option {o}</span>
          </label>
        )
      })}
    </div>
  )
}

export default function Take({ test, onSubmit }) {
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState({})
  const ref = useRef(answers)
  ref.current = answers

  const q = test.questions[idx]
  const last = test.questions.length - 1
  const t = qType(q)

  const submit = () => {
    const left = test.questions.filter((x, i) => !isAnswered(x, ref.current[i])).length
    if (left > 0 && !window.confirm(`${left} question(s) not answered. Submit anyway?`)) {
      return
    }
    onSubmit(ref.current)
  }

  return (
    <div className="screen-body" style={{ justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {test.timerMinutes && (
          <Timer minutes={test.timerMinutes} onEnd={() => onSubmit(ref.current)} />
        )}

        {/* Progress & Question Type Pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
            fontSize: '12.5px',
            fontWeight: 700,
            color: '#475569',
          }}
        >
          <span>
            Question {idx + 1} of {test.questions.length} • {q.marks} mark
            {q.marks > 1 ? 's' : ''}
          </span>
          <span className="badge-pill badge-blue">{TYPE_BADGE[t] || 'Question'}</span>
        </div>

        {/* Question Card */}
        <div className="panel-card" style={{ padding: '22px', gap: '18px' }}>
          <div>
            {q.text && (
              <h2 style={{ fontSize: '19px', fontWeight: 700, color: '#0f172a', lineHeight: 1.4 }}>
                {q.text}
              </h2>
            )}
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
              {t === 'multiple'
                ? 'Check every box that applies.'
                : t === 'text'
                ? 'Write your answer clearly in the box below.'
                : 'Select the best answer.'}
            </p>
          </div>

          {q.image && <img className="qimg" src={q.image} alt={`Question ${idx + 1}`} />}

          <Answer
            key={idx}
            q={q}
            value={answers[idx]}
            onChange={(v) => setAnswers({ ...answers, [idx]: v })}
          />
        </div>
      </div>

      {/* Bottom Navigation & Submit */}
      <div style={{ paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <button
            type="button"
            className="btn btn-outline btn-lg"
            disabled={idx === 0}
            onClick={() => setIdx(idx - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn btn-primary btn-lg"
            disabled={idx === last}
            onClick={() => setIdx(idx + 1)}
          >
            Next
          </button>
        </div>

        <button
          type="button"
          className="btn btn-emerald"
          style={{ width: '100%' }}
          onClick={submit}
        >
          Submit Test
        </button>
      </div>
    </div>
  )
}
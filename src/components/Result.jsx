import { Link } from 'react-router-dom'
import { score } from '../lib/score'
import { answerLabel, correctLabel, isAnswered, isCorrect, qType } from '../lib/testModel'

const TYPE_SHORT = {
  single: 'Single Choice',
  multiple: 'Multiple Choice',
  text: 'Text Area',
  image: 'Image',
}

export default function Result({ test, name, answers, back }) {
  const { got, total } = score(test, answers)

  return (
    <div className="screen-body" style={{ justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        {/* Score Header */}
        <div style={{ textAlign: 'center', padding: '10px 0' }}>
          <span className="badge-pill badge-emerald" style={{ marginBottom: '8px' }}>
            Test Completed
          </span>
          <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#1e293b' }}>
            Well done, {name}!
          </h1>
          <div className="result-score">
            {got} / {total}
          </div>
        </div>

        {/* Question Breakdown Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {test.questions.map((q, i) => {
            const mine = answers[i]
            const status = !isAnswered(q, mine) ? 'skip' : isCorrect(q, mine) ? 'ok' : 'bad'
            const isOk = status === 'ok'
            const label = { ok: 'Correct', bad: 'Wrong', skip: 'Not Answered' }[status]

            return (
              <div key={i} className={isOk ? 'res-card-ok' : 'res-card-bad'}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '12.5px',
                      fontWeight: 700,
                      color: isOk ? '#064e3b' : '#881337',
                    }}
                  >
                    Q{i + 1} • {label} ({TYPE_SHORT[qType(q)] || 'Question'})
                  </span>
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      color: isOk ? '#047857' : '#be123c',
                    }}
                  >
                    {isOk ? `+${q.marks}` : '0'} / {q.marks} mark{q.marks > 1 ? 's' : ''}
                  </span>
                </div>

                {q.text && (
                  <p
                    style={{
                      fontSize: '12.5px',
                      fontWeight: 600,
                      color: '#334155',
                      marginTop: '4px',
                    }}
                  >
                    {q.text}
                  </p>
                )}

                {q.image && (
                  <img
                    className="qimg"
                    src={q.image}
                    alt={`Question ${i + 1}`}
                    style={{ marginTop: '8px', maxHeight: '160px' }}
                  />
                )}

                <p
                  style={{
                    fontSize: '12px',
                    color: isOk ? '#065f46' : '#9f1239',
                    marginTop: '4px',
                  }}
                >
                  Your answer: <strong>{answerLabel(q, mine) || '—'}</strong> • Correct:{' '}
                  <strong>{correctLabel(q)}</strong>
                </p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Footer Actions */}
      <div
        className="no-print"
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px',
          paddingTop: '20px',
        }}
      >
        <button
          type="button"
          className="btn btn-outline btn-lg"
          onClick={() => window.print()}
        >
          Save PDF
        </button>
        <Link className="btn btn-primary btn-lg" to={back || '/'}>
          {back && back !== '/' ? 'Back to Editing' : 'Done'}
        </Link>
      </div>
    </div>
  )
}
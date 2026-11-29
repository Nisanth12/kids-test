import { Link } from 'react-router-dom'
import useRecord from '../hooks/useRecord'
import TimerField from '../components/TimerField'
import ActionBar from '../components/ActionBar'
import Icon from '../components/Icon'

const TYPES = [
  ['single', 'Single Choice (Radio)'],
  ['multiple', 'Multiple Choice'],
  ['text', 'Text Area'],
]

const FLAGS = {
  check: 'Verify Answer',
  checked: 'Reviewed',
  ok: 'Looks Good',
}

const blankQuestion = () => ({
  type: 'single',
  text: '',
  options: ['', '', ''],
  correct: null,
  answersText: '',
  marks: '',
})

export default function Builder({ record, mode, onToast }) {
  const r = useRecord(record, mode, onToast)
  const { test, update } = r
  const isAi = mode === 'ai'

  // Start with 1 blank question automatically in Manual mode if creating fresh
  const questions =
    test.questions.length > 0
      ? test.questions
      : !isAi && !record
      ? [blankQuestion()]
      : []

  const syncQuestions = (nextList) => update({ questions: nextList })

  const setQ = (i, patch) => {
    const next = questions.map((q, n) => {
      if (n !== i) return q
      const p = typeof patch === 'function' ? patch(q) : patch
      return { ...q, ...p, flag: q.flag === 'check' ? 'checked' : q.flag }
    })
    syncQuestions(next)
  }

  const addQ = (i) => {
    const next = [...questions.slice(0, i + 1), blankQuestion(), ...questions.slice(i + 1)]
    syncQuestions(next)
    if (onToast) onToast('Added new question below')
  }

  const delQ = (i) => {
    const next = questions.filter((_, n) => n !== i)
    syncQuestions(next)
    if (onToast) onToast('Question removed')
  }

  const changeType = (i, type) =>
    setQ(i, (q) => {
      const options = q.options && q.options.length >= 2 ? q.options : ['', '', '']
      if (type === 'single') {
        return {
          type,
          options,
          correct: Array.isArray(q.correct) ? (q.correct[0] ?? null) : q.correct,
        }
      }
      if (type === 'multiple') {
        return {
          type,
          options,
          correct: Array.isArray(q.correct) ? q.correct : q.correct == null ? [] : [q.correct],
        }
      }
      return { type }
    })

  const setOpt = (i, j, v) =>
    setQ(i, (q) => ({ options: q.options.map((x, n) => (n === j ? v : x)) }))

  const addOpt = (i) => {
    setQ(i, (q) => ({ options: [...q.options, ''] }))
    if (onToast) onToast(`Added Option ${String.fromCharCode(65 + (questions[i]?.options?.length || 0))}`)
  }

  const delOpt = (i, j) =>
    setQ(i, (q) => {
      if (q.options.length <= 2) {
        if (onToast) onToast('At least 2 options are required')
        return {}
      }
      const fix = (c) => (c > j ? c - 1 : c)
      return {
        options: q.options.filter((_, n) => n !== j),
        correct: Array.isArray(q.correct)
          ? q.correct.filter((c) => c !== j).map(fix)
          : q.correct == null || q.correct === j
          ? null
          : fix(q.correct),
      }
    })

  const pick = (i, j) =>
    setQ(i, (q) =>
      q.type === 'single'
        ? { correct: j }
        : {
            correct: (q.correct || []).includes(j)
              ? q.correct.filter((c) => c !== j)
              : [...(q.correct || []), j],
          }
    )

  const getCurrentTest = () => {
    if (test.questions.length === 0 && questions.length > 0) {
      const next = { ...test, questions }
      update({ questions })
      return next
    }
    return test
  }

  return (
    <>
      <div className="screen-body">
        {/* Top Breadcrumb & Mode Badge */}
        <div className="top-bar">
          <Link to="/" className="back-link">
            <Icon name="arrow-left" size={16} />
            <span>Back to Home</span>
          </Link>
          <span className={`badge-pill ${isAi ? 'badge-indigo' : 'badge-blue'}`}>
            {isAi ? 'AI Smart Scan & Review' : 'Manual Builder'}
          </span>
        </div>

        {/* AI Review Banner */}
        {isAi && (
          <div
            style={{
              background: 'rgba(238, 242, 255, 0.85)',
              border: '1px solid #c7d2fe',
              borderRadius: '18px',
              padding: '16px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ color: '#4f46e5', display: 'inline-flex' }}>
                  <Icon name="sparkles" size={16} />
                </span>
                <strong style={{ fontSize: '14px', color: '#1e1b4b' }}>
                  {test.title || 'Scanned Worksheet'} • {questions.length} Question
                  {questions.length === 1 ? '' : 's'} Extracted
                </strong>
              </div>
              <p style={{ fontSize: '12px', color: '#3730a3', marginTop: '4px' }}>
                AI Vision read the questions, options, and predicted answers. Review and adjust before saving.
              </p>
            </div>
            <Link to="/create/ai" className="btn btn-indigo">
              + Scan Another
            </Link>
          </div>
        )}

        {/* Test Title, Timer & Default Marks Card */}
        <div className="panel-card">
          <div>
            <label className="field-label">Test Title</label>
            <input
              type="text"
              className="text-input"
              style={{ fontWeight: 600 }}
              value={test.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder="Grade 1 – Spelling & Vocabulary"
            />
          </div>
          <TimerField test={test} update={update} />
        </div>

        {/* Question Cards */}
        {questions.map((q, i) => {
          const isWarn = q.flag === 'check'
          const isOk = q.flag === 'ok' || q.flag === 'checked'

          return (
            <div
              key={i}
              className={`panel-card ${isWarn ? 'panel-card-warn' : isOk && isAi ? 'panel-card-ok' : ''}`}
            >
              {/* Card Header with Right-Side Add & Delete Buttons */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: '1px solid #f1f5f9',
                  paddingBottom: '12px',
                  gap: '8px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span className="q-num-badge">{i + 1}</span>
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: '#64748b',
                    }}
                  >
                    Question {i + 1}
                  </span>
                  {q.flag && (
                    <span className={`badge-pill ${isWarn ? 'badge-amber' : 'badge-emerald'}`}>
                      {FLAGS[q.flag]}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    className="btn-icon-sm btn-add-q"
                    title="Add Question"
                    onClick={() => addQ(i)}
                  >
                    <Icon name="plus" size={14} /> Add
                  </button>
                  <button
                    type="button"
                    className="btn-icon-sm btn-del-q"
                    title="Delete Question"
                    onClick={() => delQ(i)}
                  >
                    <Icon name="trash" size={14} /> Delete
                  </button>
                </div>
              </div>

              {/* Question Prompt Input */}
              <input
                type="text"
                className="text-input"
                value={q.text}
                placeholder="Type your question here..."
                onChange={(e) => setQ(i, { text: e.target.value })}
              />

              {q.image && <img className="qimg" src={q.image} alt={`Worksheet reference Q${i + 1}`} />}

              {/* 3-Tab Question Type Switcher */}
              <div className="type-tabs">
                {TYPES.map(([t, label]) => (
                  <button
                    key={t}
                    type="button"
                    className={`type-tab-btn ${q.type === t ? 'active' : ''}`}
                    onClick={() => changeType(i, t)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Body by Question Type */}
              {q.type === 'text' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label className="field-label" style={{ marginBottom: 0 }}>
                    Expected Answer / Reference Keywords (comma-separated for auto-check):
                  </label>
                  <textarea
                    rows="3"
                    className="textarea-input"
                    value={q.answersText || ''}
                    placeholder="Enter expected answer or keywords..."
                    onChange={(e) => setQ(i, { answersText: e.target.value })}
                  />
                  <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>Marks:</span>
                    <input
                      type="number"
                      min="1"
                      placeholder={test.defaultMarks || '1'}
                      value={q.marks ?? ''}
                      onChange={(e) =>
                        setQ(i, { marks: e.target.value === '' ? '' : Number(e.target.value) })
                      }
                      className="num-mini"
                      style={{ width: '58px' }}
                    />
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {q.type === 'multiple' && (
                    <p
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 500,
                        color: '#1d4ed8',
                        background: '#eff6ff',
                        padding: '7px 12px',
                        borderRadius: '8px',
                      }}
                    >
                      Check all correct options below (Checkbox group will appear for students):
                    </p>
                  )}

                  {q.options.map((o, j) => {
                    const isChecked =
                      q.type === 'single' ? q.correct === j : (q.correct || []).includes(j)
                    return (
                      <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <input
                          type={q.type === 'single' ? 'radio' : 'checkbox'}
                          name={`q_${i}_correct`}
                          checked={isChecked}
                          onChange={() => pick(i, j)}
                          style={{
                            width: '17px',
                            height: '17px',
                            accentColor: isAi ? '#4f46e5' : '#2563eb',
                            cursor: 'pointer',
                            flexShrink: 0,
                          }}
                        />
                        <input
                          type="text"
                          value={o}
                          placeholder={`Option ${String.fromCharCode(65 + j)}`}
                          onChange={(e) => setOpt(i, j, e.target.value)}
                          className={`text-input ${isChecked ? 'text-input-correct' : ''}`}
                          style={{ padding: '8px 12px' }}
                        />
                        {isChecked && isAi && (
                          <span
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              color: '#4f46e5',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            AI Pick
                          </span>
                        )}
                        <button
                          type="button"
                          className="btn-ghost-icon"
                          title="Remove option"
                          onClick={() => delOpt(i, j)}
                        >
                          <Icon name="x" size={16} />
                        </button>
                      </div>
                    )
                  })}

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: '4px',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => addOpt(i)}
                      style={{
                        background: 'none',
                        border: 0,
                        padding: 0,
                        color: '#2563eb',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      <Icon name="plus-circle" size={15} /> Add Option
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>Marks:</span>
                      <input
                        type="number"
                        min="1"
                        placeholder={test.defaultMarks || '1'}
                        value={q.marks ?? ''}
                        onChange={(e) =>
                          setQ(i, { marks: e.target.value === '' ? '' : Number(e.target.value) })
                        }
                        className="num-mini"
                        style={{ width: '58px' }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}

        {questions.length === 0 && (
          <button type="button" className="btn btn-outline" onClick={() => addQ(-1)}>
            <Icon name="plus" size={16} /> Add First Question
          </button>
        )}
      </div>

      {/* Unified Sticky 3-Action Footer */}
      <ActionBar
        onSave={() => r.saveDraft(getCurrentTest())}
        onPreview={() => r.preview(getCurrentTest())}
        onExport={() => r.exportFile(getCurrentTest())}
      />

      {/* Confirmation Dialog Modal */}
      {r.dialog && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
        >
          <div className="modal-card">
            <h3
              id="confirm-dialog-title"
              style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}
            >
              {r.dialog.type === 'file' ? 'Save Test File' : 'Save as Draft'}
            </h3>
            <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: 1.5 }}>
              {r.dialog.message}
            </p>
            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={r.cancelDialog}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" onClick={r.confirmDialog}>
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
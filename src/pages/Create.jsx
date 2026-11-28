import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { compressImage } from '../lib/compressImage'
import { exportTest, slug } from '../lib/testFile'
import { setTest } from '../lib/store'

const DRAFT_KEY = 'kids-test-draft'
const OPTIONS = ['A', 'B', 'C', 'D']

const loadDraft = () => {
  try { return JSON.parse(localStorage.getItem(DRAFT_KEY)) || {} } catch { return {} }
}

export default function Create() {
  const draft = loadDraft()
  const [title, setTitle] = useState(draft.title || '')
  const [timerOn, setTimerOn] = useState(draft.timerOn || false)
  const [minutes, setMinutes] = useState(draft.minutes || 10)
  const [items, setItems] = useState(draft.items || [])
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  const addFiles = async (e) => {
    setBusy(true)
    const files = [...e.target.files]
    const added = []
    for (const f of files) added.push({ image: await compressImage(f), correct: 'A', marks: 1 })
    setItems((p) => [...p, ...added])
    e.target.value = ''
    setBusy(false)
  }
  const update = (i, k, v) => setItems((p) => p.map((x, n) => (n === i ? { ...x, [k]: v } : x)))
  const remove = (i) => setItems((p) => p.filter((_, n) => n !== i))

  const build = () => {
    if (!title.trim()) { alert('Enter a test title'); return null }
    if (!items.length) { alert('Add at least one question image'); return null }
    return {
      id: slug(title),
      title: title.trim(),
      timerMinutes: timerOn ? Math.max(1, Number(minutes) || 1) : null,
      questions: items.map((q) => ({ ...q, marks: Math.max(1, Number(q.marks) || 1) })),
    }
  }

  const saveDraft = () => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ title, timerOn, minutes, items }))
      alert('Draft saved on this device')
    } catch {
      alert('Draft is too big to save. Export the file instead.')
    }
  }
  const doExport = () => { const t = build(); if (t) exportTest(t) }
  const preview = () => { const t = build(); if (t) { setTest(t); navigate('/play') } }

  return (
    <div className="page">
      <Link to="/" className="back">← Home</Link>
      <h1>Create Test</h1>
      <label className="field">
        Test title
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Grade 1 – Numbers" />
      </label>

      <div className="card timer-row">
        <label className="check">
          <input type="checkbox" checked={timerOn} onChange={(e) => setTimerOn(e.target.checked)} />
          Timer on
        </label>
        {timerOn && (
          <label className="check">
            <input className="small" type="number" min="1" value={minutes} onChange={(e) => setMinutes(e.target.value)} />
            min
          </label>
        )}
      </div>

      <label className="btn btn-w">
        {busy ? 'Adding…' : 'Add question images'}
        <input type="file" accept="image/*" multiple hidden onChange={addFiles} disabled={busy} />
      </label>

      {items.map((it, i) => (
        <div className="card" key={i}>
          <b>Question {i + 1}</b>
          <img className="qimg" src={it.image} alt={`Question ${i + 1}`} />
          <div className="row">
            <b>Correct</b>
            {OPTIONS.map((o) => (
              <button
                key={o}
                className={`opt opt-sm ${it.correct === o ? 'opt-on' : ''}`}
                aria-pressed={it.correct === o}
                onClick={() => update(i, 'correct', o)}
              >{o}</button>
            ))}
          </div>
          <div className="row">
            <label className="check">
              Marks
              <input className="small" type="number" min="1" value={it.marks} onChange={(e) => update(i, 'marks', e.target.value)} />
            </label>
            <button className="link" onClick={() => remove(i)}>Remove</button>
          </div>
        </div>
      ))}

      <div className="row">
        <button className="btn btn-w" onClick={saveDraft}>Save draft</button>
        <button className="btn btn-w" onClick={preview}>Preview</button>
      </div>
      <button className="btn" onClick={doExport}>Export test file</button>
    </div>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { compressImage } from '../lib/compressImage'
import useRecord from '../hooks/useRecord'
import TimerField from '../components/TimerField'
import ActionBar from '../components/ActionBar'

const OPTIONS = ['A', 'B', 'C', 'D']

// Mode 1: upload question images and pick the answers yourself.
export default function ImageEditor({ record }) {
  const r = useRecord(record, 'image')
  const { test, update } = r
  const [busy, setBusy] = useState(false)

  const addFiles = async (e) => {
    setBusy(true)
    const added = []
    for (const f of [...e.target.files]) {
      added.push({ type: 'image', image: await compressImage(f), correct: 'A', marks: 1 })
    }
    update((t) => ({ questions: [...t.questions, ...added] }))
    e.target.value = ''
    setBusy(false)
  }
  const setQ = (i, k, v) =>
    update((t) => ({ questions: t.questions.map((q, n) => (n === i ? { ...q, [k]: v } : q)) }))
  const remove = (i) => update((t) => ({ questions: t.questions.filter((_, n) => n !== i) }))

  return (
    <div className="page">
      <Link to="/" className="back">← Home</Link>
      <h1>Create from image</h1>
      <label className="field">
        Test title
        <input value={test.title} onChange={(e) => update({ title: e.target.value })} placeholder="Grade 1 – Numbers" />
      </label>
      <TimerField test={test} update={update} />
      <label className="btn btn-w">
        {busy ? 'Adding…' : 'Add question images'}
        <input type="file" accept="image/*" multiple hidden onChange={addFiles} disabled={busy} />
      </label>

      {test.questions.map((q, i) => (
        <div className="card" key={i}>
          <b>Question {i + 1}</b>
          <img className="qimg" src={q.image} alt={`Question ${i + 1}`} />
          <div className="row">
            <b>Correct</b>
            {OPTIONS.map((o) => (
              <button key={o} className={`opt opt-sm ${q.correct === o ? 'opt-on' : ''}`}
                aria-pressed={q.correct === o} onClick={() => setQ(i, 'correct', o)}>{o}</button>
            ))}
          </div>
          <div className="row">
            <label className="check">
              Marks
              <input className="small" type="number" min="1" value={q.marks}
                onChange={(e) => setQ(i, 'marks', e.target.value)} />
            </label>
            <button className="link" onClick={() => remove(i)}>Remove</button>
          </div>
        </div>
      ))}
      <ActionBar onSave={r.saveDraft} onPreview={r.preview} onExport={r.exportFile} note={r.note} />
    </div>
  )
}

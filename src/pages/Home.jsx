import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { exportTest, importTest } from '../lib/testFile'
import { setTest } from '../lib/store'
import { deleteRecord, listLibrary, saveRecord } from '../lib/library'
import {
  effectiveTimerMinutes,
  finalize,
  totalTestMarks,
  validateTest,
} from '../lib/testModel'
import Icon from '../components/Icon'

const ago = (ts) => {
  if (!ts) return 'recently'
  const d = Math.floor((Date.now() - ts) / 86400000)
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`
}

export default function Home({ onToast }) {
  const [published, setPublished] = useState([])
  const [mine, setMine] = useState([])
  const [tab, setTab] = useState('all')
  const [error, setError] = useState('')
  const fileRef = useRef()
  const navigate = useNavigate()

  const refresh = () => listLibrary().then(setMine).catch(() => setMine([]))

  useEffect(() => {
    refresh()
    fetch(`${import.meta.env.BASE_URL}tests/index.json`)
      .then((r) => r.json())
      .then(setPublished)
      .catch(() => setPublished([]))
  }, [])

  const openFile = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      const parsed = await importTest(file)
      setTest(parsed, '/')
      navigate('/play')
    } catch (err) {
      setError(err.message)
    }
    e.target.value = ''
  }

  const preview = (rec) => {
    const err = validateTest(rec.test)
    if (err) {
      return setError(`${rec.test.title || 'Untitled test'}: ${err} Click Edit to fix it.`)
    }
    setError('')
    setTest(finalize(rec.test), '/')
    navigate('/play')
  }

  const generate = async (rec) => {
    const err = validateTest(rec.test)
    if (err) {
      return setError(`${rec.test.title || 'Untitled test'}: ${err} Click Edit to fix it.`)
    }
    setError('')
    const finalized = finalize(rec.test)
    exportTest(finalized)
    await saveRecord({ ...rec, status: 'ready' })
    refresh()
    if (onToast) onToast(`Exported ${finalized.id}.kidstest.json!`)
  }

  const remove = async (rec) => {
    if (window.confirm(`Delete "${rec.test.title || 'Untitled test'}"?`)) {
      await deleteRecord(rec.id)
      refresh()
      if (onToast) onToast('Test removed from history')
    }
  }

  const shown = mine.filter((r) => tab === 'all' || r.status === tab)

  return (
    <div className="screen-body">
      {/* Header */}
      <div className="top-bar">
        <div>
          <h1 className="app-title">Kids Practice &amp; Test Portal</h1>
          <p className="app-subtitle">Create, Scan &amp; Take Interactive Worksheets Anytime</p>
        </div>
        <span className="status-pill">
          <span className="status-dot" />
          Offline Ready
        </span>
      </div>

      {/* Create New Test Section */}
      <div>
        <div className="section-label">Create New Test</div>
        <div className="create-grid">
          <Link to="/create/ai" className="create-card create-card-ai">
            <div>
              <div className="icon-box icon-box-indigo">
                <Icon name="sparkles" size={20} />
              </div>
              <div className="card-title-row">
                <h3>Create Test with Image</h3>
                <span className="badge-pill badge-indigo">AI Smart Scan</span>
              </div>
              <p>
                Upload a worksheet photo; AI reads questions, options &amp; correct answers for review.
              </p>
            </div>
            <span className="create-cta" style={{ color: '#4338ca' }}>
              Upload &amp; scan image <Icon name="arrow-right" size={14} />
            </span>
          </Link>

          <Link to="/create/manual" className="create-card">
            <div>
              <div className="icon-box icon-box-blue">
                <Icon name="pen-square" size={20} />
              </div>
              <div className="card-title-row">
                <h3>Create Manually</h3>
              </div>
              <p>
                Type questions using single choice (radio), multiple choice (checkbox), or text area.
              </p>
            </div>
            <span className="create-cta" style={{ color: '#1d4ed8' }}>
              Build manually <Icon name="arrow-right" size={14} />
            </span>
          </Link>
        </div>
      </div>

      {/* Start Test with Uploaded Test File */}
      <div>
        <div
          className="file-drop-box"
          role="button"
          tabIndex={0}
          onClick={() => fileRef.current.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') fileRef.current.click()
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="icon-box icon-box-slate" style={{ marginBottom: 0 }}>
              <Icon name="folder-open" size={20} />
            </div>
            <div>
              <strong style={{ fontSize: '14px', display: 'block', color: '#0f172a' }}>
                Start Test with Test File
              </strong>
              <span style={{ fontSize: '12px', color: '#64748b' }}>
                Load a saved <span className="code-chip">.kidstest.json</span> or{' '}
                <span className="code-chip">.json</span> file from your device
              </span>
            </div>
          </div>
          <span className="btn btn-dark">Browse File</span>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={openFile}
        />
      </div>

      {error && (
        <div className="error-box" role="alert">
          {error}
        </div>
      )}

      {/* My Tests & Draft History */}
      <div>
        <div className="top-bar" style={{ marginBottom: '12px' }}>
          <h2 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
            My Tests &amp; Draft History
          </h2>
          <div className="filter-group">
            <button
              type="button"
              className={`filter-tab ${tab === 'all' ? 'active' : ''}`}
              onClick={() => setTab('all')}
            >
              All ({mine.length})
            </button>
            <button
              type="button"
              className={`filter-tab ${tab === 'draft' ? 'active' : ''}`}
              onClick={() => setTab('draft')}
            >
              Drafts
            </button>
            <button
              type="button"
              className={`filter-tab ${tab === 'ready' ? 'active' : ''}`}
              onClick={() => setTab('ready')}
            >
              Saved Tests
            </button>
          </div>
        </div>

        {shown.length === 0 ? (
          <div className="panel-card" style={{ textAlign: 'center', padding: '28px 18px' }}>
            <p style={{ fontSize: '13px', color: '#64748b' }}>
              {tab === 'draft'
                ? 'No drafts saved yet. Create a test with AI Image Scan or Manual Builder above.'
                : 'No tests in this category yet.'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {shown.map((rec) => {
              const qCount = rec.test.questions?.length || 0
              const mins = effectiveTimerMinutes(rec.test)
              const marks = totalTestMarks(rec.test)
              const isAi = rec.mode === 'ai'
              return (
                <div className="history-card" key={rec.id}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
                        {rec.test.title || 'Untitled Test'}
                      </h3>
                      <span
                        className={`badge-pill ${
                          rec.status === 'ready' ? 'badge-emerald' : 'badge-amber'
                        }`}
                      >
                        {rec.status === 'ready' ? 'Saved File' : 'Draft'}
                      </span>
                      <span className={`badge-pill ${isAi ? 'badge-indigo' : 'badge-blue'}`}>
                        {isAi ? 'AI Image Scan' : 'Manual'}
                      </span>
                    </div>
                    <p className="history-meta">
                      {qCount} question{qCount === 1 ? '' : 's'} •{' '}
                      {mins ? `Timer: ${mins} min` : 'No timer'} • {marks} mark
                      {marks === 1 ? '' : 's'} • Edited {ago(rec.updatedAt)}
                    </p>
                  </div>

                  <div className="history-actions">
                    <Link to={`/edit/${rec.id}`} className="btn btn-outline">
                      Edit
                    </Link>
                    <button type="button" className="btn btn-outline" onClick={() => preview(rec)}>
                      Preview
                    </button>
                    <button type="button" className="btn btn-primary" onClick={() => generate(rec)}>
                      Generate Test
                    </button>
                    <button
                      type="button"
                      className="btn-ghost-icon"
                      title="Delete test"
                      onClick={() => remove(rec)}
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Published Static Git Tests (public/tests/index.json) */}
      {published.length > 0 && (
        <div>
          <div className="section-label">Published Portal Tests</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {published.map((t) => (
              <div className="history-card" key={t.id}>
                <div>
                  <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>{t.title}</h3>
                  <p className="history-meta">Ready-to-take static test</p>
                </div>
                <Link className="btn btn-primary" to={`/t/${t.id}`}>
                  Start Test
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
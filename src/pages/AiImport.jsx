import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { compressImage } from '../lib/compressImage'
import { extractQuestions, getStoredApiKey, setStoredApiKey } from '../lib/ai'
import { normalizeAi } from '../lib/aiNormalize'
import { newId, saveRecord } from '../lib/library'
import Icon from '../components/Icon'

export default function AiImport({ onToast }) {
  const [apiKey, setApiKey] = useState(() => getStoredApiKey())
  const [showKey, setShowKey] = useState(false)
  const [files, setFiles] = useState([])
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const fileRef = useRef()
  const navigate = useNavigate()

  const handleKeyChange = (val) => {
    setApiKey(val)
    setStoredApiKey(val)
    if (error) setError('')
  }

  const handleFiles = (e) => {
    const picked = [...(e.target.files || [])]
    if (picked.length) {
      setFiles(picked)
      setError('')
    }
  }

  const runScan = async () => {
    setError('')
    if (!apiKey.trim()) {
      return setError('Please paste your Gemini API key above before scanning.')
    }
    if (!files.length) {
      return setError('Choose at least one worksheet photo to scan.')
    }
    setBusy(true)
    try {
      let all = []
      for (let n = 0; n < files.length; n++) {
        setProgress(`Scanning worksheet ${n + 1} of ${files.length} with Gemini Vision…`)
        const forAi = await compressImage(files[n], 1024, 0.75)
        const keep = await compressImage(files[n], 800, 0.7)
        const raw = await extractQuestions({ dataUrl: forAi })
        all = all.concat(normalizeAi(raw, keep))
      }

      if (!all.length) {
        throw new Error('No questions were detected. Try a clearer, well-lit photo.')
      }

      const id = newId()
      const cleanTitle = files[0].name
        .replace(/\.[^.]+$/, '')
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase())

      await saveRecord({
        id,
        mode: 'ai',
        status: 'draft',
        test: {
          title: cleanTitle || 'AI Scanned Worksheet',
          timerEnabled: true,
          timerMinutes: '',
          defaultMarks: '',
          questions: all,
        },
      })

      if (onToast) onToast(`Extracted ${all.length} question(s) for review!`)
      navigate(`/edit/${id}`)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
      setProgress('')
    }
  }

  return (
    <div className="screen-body">
      {/* Top Breadcrumb & Badge */}
      <div className="top-bar">
        <Link to="/" className="back-link">
          <Icon name="arrow-left" size={16} />
          <span>Back to Home</span>
        </Link>
        <span className="badge-pill badge-indigo">AI Smart Scan &amp; Review</span>
      </div>

      {/* Info Banner */}
      <div
        style={{
          background: 'rgba(238, 242, 255, 0.85)',
          border: '1px solid #c7d2fe',
          borderRadius: '18px',
          padding: '18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ color: '#4f46e5', display: 'inline-flex' }}>
            <Icon name="sparkles" size={18} />
          </span>
          <h1 style={{ fontSize: '18px', fontWeight: 800, color: '#1e1b4b' }}>
            Create Test with Image (AI Smart Scan)
          </h1>
        </div>
        <p style={{ fontSize: '13px', color: '#3730a3', lineHeight: 1.5 }}>
          Upload one or more worksheet photos. Gemini Vision automatically reads the questions, options,
          and predicted answers so you can review and export them.
        </p>
      </div>

      {/* Device-Only Gemini API Key Card */}
      <div className="panel-card" style={{ padding: '14px 16px', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <label className="field-label" style={{ marginBottom: 0 }}>
            Gemini API Key (Saved on this device only)
          </label>
          <span
            className={`badge-pill ${apiKey.trim() ? 'badge-emerald' : 'badge-amber'}`}
            style={{ fontSize: '11px' }}
          >
            {apiKey.trim() ? 'Key Saved' : 'Required Once'}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            type={showKey ? 'text' : 'password'}
            className="text-input"
            value={apiKey}
            disabled={busy}
            placeholder="Paste your AQ... Gemini API key once"
            onChange={(e) => handleKeyChange(e.target.value)}
            style={{ padding: '8px 12px' }}
          />
          <button
            type="button"
            className="btn btn-outline"
            style={{ padding: '8px 12px', fontSize: '12.5px', flexShrink: 0 }}
            onClick={() => setShowKey((s) => !s)}
          >
            {showKey ? 'Hide' : 'Show'}
          </button>
        </div>
      </div>

      {/* Upload Dropzone */}
      <div
        className="file-drop-box"
        style={{
          borderColor: files.length ? '#6366f1' : '#cbd5e1',
          background: files.length ? 'rgba(238, 242, 255, 0.35)' : '#ffffff',
          padding: '28px 20px',
          flexDirection: 'column',
          textAlign: 'center',
        }}
        role="button"
        tabIndex={0}
        onClick={() => !busy && fileRef.current.click()}
        onKeyDown={(e) => {
          if (!busy && (e.key === 'Enter' || e.key === ' ')) fileRef.current.click()
        }}
      >
        <div className="icon-box icon-box-indigo" style={{ marginBottom: '4px' }}>
          <Icon name="sparkles" size={22} />
        </div>
        <strong style={{ fontSize: '15px', color: '#0f172a' }}>
          {files.length
            ? `${files.length} worksheet image${files.length === 1 ? '' : 's'} selected`
            : 'Upload Worksheet Photo(s)'}
        </strong>
        <span style={{ fontSize: '12px', color: '#64748b' }}>
          {files.length
            ? files.map((f) => f.name).join(', ')
            : 'Supports JPG, PNG, or WebP photos of printed or handwritten tests'}
        </span>
        <span className="btn btn-outline" style={{ marginTop: '8px' }}>
          {files.length ? 'Change Images' : 'Choose Image Files'}
        </span>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          disabled={busy}
          onChange={handleFiles}
        />
      </div>

      {error && (
        <div className="error-box" role="alert">
          {error}
        </div>
      )}

      {/* Primary Action */}
      <button
        type="button"
        className="btn btn-indigo btn-lg"
        style={{ width: '100%' }}
        onClick={runScan}
        disabled={busy || !files.length || !apiKey.trim()}
      >
        <Icon name="sparkles" size={18} />
        <span>{busy ? progress || 'Scanning worksheet…' : 'Scan & Extract Questions'}</span>
      </button>
    </div>
  )
}
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getRecord } from '../lib/library'
import ImageEditor from './ImageEditor'
import Builder from './Builder'

export default function Editor({ mode, onToast }) {
  const { id } = useParams()
  const [rec, setRec] = useState(id ? undefined : null)

  useEffect(() => {
    if (id) {
      getRecord(id)
        .then((r) => setRec(r || null))
        .catch(() => setRec(null))
    }
  }, [id])

  if (rec === undefined) {
    return (
      <div className="screen-body">
        <p style={{ fontSize: '14px', color: '#64748b' }}>Loading test…</p>
      </div>
    )
  }

  if (id && !rec) {
    return (
      <div className="screen-body">
        <p style={{ fontSize: '14px', color: '#0f172a', fontWeight: 600 }}>
          This draft was not found on this device.
        </p>
        <div>
          <Link className="btn btn-primary" to="/">
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  const m = rec?.mode || mode
  return m === 'image' ? (
    <ImageEditor record={rec} onToast={onToast} />
  ) : (
    <Builder record={rec} mode={m} onToast={onToast} />
  )
}
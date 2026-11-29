import { useState } from 'react'
import { Link } from 'react-router-dom'
import { totalTestMarks } from '../lib/testModel'
import Icon from './Icon'

export default function Start({ test, onStart, back }) {
  const [name, setName] = useState('')
  const totalMarks = totalTestMarks(test)

  return (
    <div className="screen-body" style={{ justifyContent: 'space-between' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="top-bar">
          <Link to={back || '/'} className="back-link">
            <Icon name="arrow-left" size={16} />
            <span>{back && back !== '/' ? 'Back to Editing' : 'Back to Home'}</span>
          </Link>
          <span className="badge-pill badge-blue">Ready to Start</span>
        </div>

        <div className="panel-card" style={{ padding: '24px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a' }}>{test.title}</h1>
          <p style={{ fontSize: '13.5px', color: '#64748b' }}>
            {test.questions.length} question{test.questions.length === 1 ? '' : 's'} •{' '}
            {totalMarks} mark{totalMarks === 1 ? '' : 's'} •{' '}
            {test.timerMinutes ? `Timer: ${test.timerMinutes} min` : 'No timer'}
          </p>

          <div style={{ marginTop: '8px' }}>
            <label className="field-label">Student Name</label>
            <input
              type="text"
              className="text-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && name.trim()) onStart(name.trim())
              }}
              placeholder="Enter student name (e.g., Aarav)"
              autoFocus
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        className="btn btn-primary btn-lg"
        style={{ width: '100%' }}
        disabled={!name.trim()}
        onClick={() => onStart(name.trim())}
      >
        Start Test
      </button>
    </div>
  )
}
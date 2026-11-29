import Icon from './Icon'

export default function TimerField({ test, update }) {
  const timerOn = test.timerEnabled !== undefined ? test.timerEnabled : test.timerMinutes != null

  const toggleTimer = (checked) => {
    update({
      timerEnabled: checked,
      timerMinutes: checked ? (test.timerMinutes || '') : null,
    })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div className="meta-grid">
        <div className="meta-pill-box">
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={timerOn}
              onChange={(e) => toggleTimer(e.target.checked)}
              style={{ width: '16px', height: '16px', accentColor: '#2563eb' }}
            />
            <span>Timer (min)</span>
          </label>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <input
              type="number"
              min="1"
              placeholder="Auto"
              disabled={!timerOn}
              value={timerOn ? (test.timerMinutes ?? '') : ''}
              onChange={(e) =>
                update({ timerMinutes: e.target.value === '' ? '' : Number(e.target.value) })
              }
              className="num-mini"
            />
            <span style={{ fontSize: '11px', color: '#94a3b8' }}>min</span>
          </div>
        </div>

        <div className="meta-pill-box">
          <span>Default Marks / Q</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <input
              type="number"
              min="1"
              placeholder="Auto (1)"
              value={test.defaultMarks ?? ''}
              onChange={(e) =>
                update({ defaultMarks: e.target.value === '' ? '' : Number(e.target.value) })
              }
              className="num-mini"
            />
            <span style={{ fontSize: '11px', color: '#94a3b8' }}>pts</span>
          </div>
        </div>
      </div>

      <p
        style={{
          fontSize: '11.5px',
          color: '#64748b',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}
      >
        <span style={{ color: '#2563eb', display: 'inline-flex' }}>
          <Icon name="info" size={14} />
        </span>
        Leave timer or marks blank to auto-calculate (1 min &amp; 1 mark per question).
      </p>
    </div>
  )
}
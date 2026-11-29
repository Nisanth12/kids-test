import Icon from './Icon'

export default function ActionBar({ onSave, onPreview, onExport }) {
  return (
    <div className="sticky-footer no-print">
      <button type="button" className="btn btn-outline" onClick={onSave}>
        Save as Draft
      </button>
      <div className="footer-right">
        <button type="button" className="btn btn-soft-blue" onClick={onPreview}>
          Preview Test
        </button>
        <button type="button" className="btn btn-primary" onClick={onExport}>
          <Icon name="download" size={15} />
          <span>Save with Test File</span>
        </button>
      </div>
    </div>
  )
}
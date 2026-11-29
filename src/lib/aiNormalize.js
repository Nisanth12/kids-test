// Turns the AI's JSON into editor questions, flagging anything uncertain for the teacher.
export function normalizeAi(raw, keepImage) {
  const list = Array.isArray(raw?.questions) ? raw.questions : []
  return list
    .map((q) => {
      const text = String(q.text || '').trim()
      let type = ['single', 'multiple', 'text'].includes(q.type) ? q.type : 'single'
      const options = (q.options || []).map((o) => String(o).trim()).filter(Boolean)
      const idx = [...new Set((q.correct || []).filter((n) => Number.isInteger(n) && n >= 0 && n < options.length))]
      const answers = (q.answers || []).map((a) => String(a).trim()).filter(Boolean)
      if (type !== 'text' && options.length < 2) type = 'text'
      if (type === 'single' && idx.length > 1) type = 'multiple'
      const out = {
        type, text, marks: 1,
        options: options.length >= 2 ? options : ['', '', '', ''],
        answersText: answers.join(', '),
      }
      let ok = q.confident !== false && text !== ''
      if (type === 'single') { out.correct = idx.length === 1 ? idx[0] : null; ok = ok && idx.length === 1 }
      else if (type === 'multiple') { out.correct = idx; ok = ok && idx.length > 0 }
      else { out.correct = null; ok = ok && answers.length > 0 }
      if (q.needsPicture && keepImage) out.image = keepImage
      out.flag = ok ? 'ok' : 'check'
      return out
    })
    .filter((q) => q.text)
}

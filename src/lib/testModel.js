import { slug } from './testFile'

// Backward compatibility: older JSON test files without "type" are image questions.
export const qType = (q) => q.type || 'image'

const norm = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()

const L = (i) => String.fromCharCode(65 + i)

export const acceptedAnswers = (q) =>
  (q.answersText !== undefined ? q.answersText.split(',') : q.answers || [])
    .map((a) => a.trim())
    .filter(Boolean)

export const effectiveTimerMinutes = (test) => {
  if (!test.timerEnabled && test.timerMinutes == null) return null
  if (test.timerEnabled === false) return null
  const val = Number(test.timerMinutes)
  if (val > 0) return Math.round(val)
  return Math.max(1, (test.questions || []).length)
}

export const effectiveMarks = (q, defaultMarks = 1) => {
  const m = Number(q.marks)
  if (m > 0) return m
  const def = Number(defaultMarks)
  return def > 0 ? def : 1
}

export const totalTestMarks = (test) =>
  (test.questions || []).reduce((sum, q) => sum + effectiveMarks(q, test.defaultMarks), 0)

export function isAnswered(q, a) {
  switch (qType(q)) {
    case 'single':
      return typeof a === 'number'
    case 'multiple':
      return Array.isArray(a) && a.length > 0
    case 'text':
      return typeof a === 'string' && a.trim() !== ''
    default:
      return !!a
  }
}

export function isCorrect(q, a) {
  switch (qType(q)) {
    case 'single':
      return a === q.correct
    case 'multiple': {
      if (!Array.isArray(a)) return false
      const s = (x) => [...x].sort((m, n) => m - n).join(',')
      return s(a) === s(q.correct || [])
    }
    case 'text': {
      if (typeof a !== 'string' || !a.trim()) return false
      const accepted = acceptedAnswers(q)
      if (!accepted.length) return true
      const userNorm = norm(a)
      return accepted.some((x) => {
        const expNorm = norm(x)
        return expNorm === userNorm || (expNorm.length >= 3 && userNorm.includes(expNorm))
      })
    }
    default:
      return a === q.correct
  }
}

const opt = (q, i) => (q.options && q.options[i] !== undefined ? `${L(i)}. ${q.options[i]}` : L(i))

export function answerLabel(q, a) {
  switch (qType(q)) {
    case 'single':
      return typeof a === 'number' ? opt(q, a) : ''
    case 'multiple':
      return Array.isArray(a) && a.length
        ? [...a]
            .sort((m, n) => m - n)
            .map((i) => opt(q, i))
            .join(', ')
        : ''
    default:
      return a || ''
  }
}

export function correctLabel(q) {
  switch (qType(q)) {
    case 'single':
      return opt(q, q.correct)
    case 'multiple':
      return [...(q.correct || [])]
        .sort((m, n) => m - n)
        .map((i) => opt(q, i))
        .join(', ')
    case 'text':
      return acceptedAnswers(q).join(' / ')
    default:
      return q.correct
  }
}

export function validateTest(test) {
  if (!test.title || !test.title.trim()) return 'Enter a test title.'
  if (!test.questions || !test.questions.length) return 'Add at least one question.'
  for (let i = 0; i < test.questions.length; i++) {
    const q = test.questions[i]
    const n = i + 1
    const t = qType(q)
    if (t === 'image') {
      if (!q.image) return `Question ${n}: add an image.`
      continue
    }
    if (!q.text || !q.text.trim()) return `Question ${n}: type the question.`
    if (t === 'text') {
      if (!acceptedAnswers(q).length) return `Question ${n}: add at least one expected answer.`
      continue
    }
    if (!q.options || q.options.length < 2 || q.options.some((o) => !o.trim())) {
      return `Question ${n}: fill in every option or remove empty ones.`
    }
    if (t === 'single' && q.correct == null) return `Question ${n}: select the correct option.`
    if (t === 'multiple' && !(q.correct || []).length) {
      return `Question ${n}: check at least one correct option.`
    }
  }
  return ''
}

// Converts editor state into a clean standalone test JSON file for static sharing.
export function finalize(test) {
  const timerMinutes = effectiveTimerMinutes(test)
  const defaultMarks = Number(test.defaultMarks) > 0 ? Number(test.defaultMarks) : 1

  return {
    id: slug(test.title),
    title: test.title.trim(),
    timerMinutes,
    questions: test.questions.map((q) => {
      const marks = effectiveMarks(q, defaultMarks)
      const t = qType(q)
      if (t === 'image') return { type: 'image', image: q.image, correct: q.correct, marks }
      const base = { type: t, text: q.text.trim(), marks }
      if (q.image) base.image = q.image
      if (t === 'text') return { ...base, answers: acceptedAnswers(q) }
      const options = q.options.map((o) => o.trim())
      if (t === 'single') return { ...base, options, correct: q.correct }
      return { ...base, options, correct: [...q.correct].sort((m, n) => m - n) }
    }),
  }
}
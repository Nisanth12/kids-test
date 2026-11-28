export const slug = (s) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'test'

export function exportTest(test) {
  const blob = new Blob([JSON.stringify(test)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${test.id}.json`
  a.click()
  URL.revokeObjectURL(a.href)
}

export async function importTest(file) {
  const test = JSON.parse(await file.text())
  if (!test.title || !Array.isArray(test.questions) || !test.questions.length) {
    throw new Error('This is not a valid test file')
  }
  return test
}

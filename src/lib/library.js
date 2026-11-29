// "My tests" (drafts + ready tests) stored in the browser's IndexedDB.
const DB = 'kids-test'
const STORE = 'library'

const open = () =>
  new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1)
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' })
    r.onsuccess = () => resolve(r.result)
    r.onerror = () => reject(r.error)
  })

async function run(mode, fn) {
  const db = await open()
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode)
    const req = fn(t.objectStore(STORE))
    t.oncomplete = () => resolve(req.result)
    t.onerror = () => reject(t.error)
    t.onabort = () => reject(t.error)
  })
}

export const newId = () =>
  (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2))
export const listLibrary = async () =>
  (await run('readonly', (s) => s.getAll())).sort((a, b) => b.updatedAt - a.updatedAt)
export const getRecord = (id) => run('readonly', (s) => s.get(id))
export const saveRecord = (rec) => run('readwrite', (s) => s.put({ ...rec, updatedAt: Date.now() }))
export const deleteRecord = (id) => run('readwrite', (s) => s.delete(id))

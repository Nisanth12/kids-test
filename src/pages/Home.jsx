import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { importTest } from '../lib/testFile'
import { setTest } from '../lib/store'

export default function Home() {
  const [tests, setTests] = useState([])
  const [error, setError] = useState('')
  const fileRef = useRef()
  const navigate = useNavigate()

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}tests/index.json`)
      .then((r) => r.json())
      .then(setTests)
      .catch(() => setTests([]))
  }, [])

  const openFile = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      setTest(await importTest(file))
      navigate('/play')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="page">
      <h1 className="title">Kids Test</h1>
      <p className="lead">Make a test, share it, let kids play.</p>
      <Link className="btn btn-big" to="/create">Create Test</Link>
      <button className="btn btn-w btn-big" onClick={() => fileRef.current.click()}>Open Test File</button>
      <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={openFile} />
      {error && <p className="err">{error}</p>}

      <h2>Published tests</h2>
      {tests.length === 0 && <p>No published tests yet.</p>}
      {tests.map((t) => (
        <div className="card" key={t.id}>
          <h3>{t.title}</h3>
          <Link className="btn" to={`/t/${t.id}`}>Start</Link>
        </div>
      ))}
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getBack, getTest } from '../lib/store'
import Start from '../components/Start'
import Take from '../components/Take'
import Result from '../components/Result'

export default function Play() {
  const { id } = useParams()
  const [test, setTest] = useState(id ? null : getTest())
  const [error, setError] = useState('')
  const [phase, setPhase] = useState('start')
  const [name, setName] = useState('')
  const [answers, setAnswers] = useState({})
  const back = id ? null : getBack() // set when previewing from an editor or draft

  useEffect(() => {
    if (!id) return
    fetch(`${import.meta.env.BASE_URL}tests/${id}.json`)
      .then((r) => { if (!r.ok) throw new Error(); return r.json() })
      .then(setTest)
      .catch(() => setError('Test not found. Check the link.'))
  }, [id])

  if (error || (!id && !test)) {
    return (
      <div className="page">
        <p>{error || 'No test is open. Go home and open a test file.'}</p>
        <Link className="btn" to="/">Home</Link>
      </div>
    )
  }
  if (!test) return <div className="page"><p>Loading…</p></div>

  if (phase === 'start') {
    return <Start test={test} back={back} onStart={(n) => { setName(n); setPhase('take') }} />
  }
  if (phase === 'take') {
    return <Take test={test} onSubmit={(a) => { setAnswers(a); setPhase('result') }} />
  }
  return <Result test={test} name={name} answers={answers} back={back} />
}

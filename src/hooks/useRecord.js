import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { newId, saveRecord } from '../lib/library'
import { exportTest } from '../lib/testFile'
import { setTest } from '../lib/store'
import { finalize, validateTest } from '../lib/testModel'

// Shared by every editor: holds the test being edited, confirmation dialog state, and footer actions.
export default function useRecord(record, mode, onToast) {
  const navigate = useNavigate()
  const [id] = useState(record?.id || newId())
  const [status, setStatus] = useState(record?.status || 'draft')
  const [dialog, setDialog] = useState(null) // { type: 'draft' | 'file', message: string, data?: object }
  const [test, setT] = useState(
    record?.test || {
      title: '',
      timerEnabled: true,
      timerMinutes: '',
      defaultMarks: '',
      questions: [],
    }
  )

  const notify = (msg) => {
    if (onToast) onToast(msg)
  }

  const update = (patch) =>
    setT((t) => ({ ...t, ...(typeof patch === 'function' ? patch(t) : patch) }))

  const persist = (st, latestTest = test) =>
    saveRecord({ id, mode, status: st, test: latestTest })

  // Step 1: Request confirmation before saving as draft
  const saveDraft = (overrideTest) => {
    const current = overrideTest || test
    setDialog({
      type: 'draft',
      message: 'Do you want to save this test as draft?',
      data: current,
    })
  }

  // Step 1: Validate first, then request confirmation before exporting test file
  const exportFile = (overrideTest) => {
    const current = overrideTest || test
    const err = validateTest(current)
    if (err) return notify(err)
    setDialog({
      type: 'file',
      message: 'Do you want to save the test with file?',
      data: current,
    })
  }

  // Step 2: Execute when user clicks OK in the dialog
  const confirmDialog = async () => {
    if (!dialog) return
    const { type, data } = dialog
    setDialog(null)

    if (type === 'draft') {
      try {
        await persist('draft', data)
        setStatus('draft')
        notify('Test drafted')
        navigate('/')
      } catch {
        notify('Could not save draft. Browser storage may be full.')
      }
      return
    }

    if (type === 'file') {
      const finalized = finalize(data)
      exportTest(finalized)
      try {
        await persist('ready', data)
        setStatus('ready')
      } catch {
        /* file is downloaded anyway */
      }
      notify(`Exported ${finalized.id}.kidstest.json!`)
      navigate('/')
    }
  }

  // Step 2b: Close dialog and stay on the editor when user clicks Cancel
  const cancelDialog = () => setDialog(null)

  const preview = async (overrideTest) => {
    const current = overrideTest || test
    const err = validateTest(current)
    if (err) return notify(err)
    let back = '/'
    try {
      await persist(status, current)
      back = `/edit/${id}`
    } catch {
      /* preview still works */
    }
    setTest(finalize(current), back)
    navigate('/play')
  }

  return {
    test,
    update,
    saveDraft,
    preview,
    exportFile,
    dialog,
    confirmDialog,
    cancelDialog,
  }
}
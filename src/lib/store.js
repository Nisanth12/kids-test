// Holds a test opened from a file or previewed from an editor (in memory only).
let current = null
let back = null
export const setTest = (t, backPath = null) => { current = t; back = backPath }
export const getTest = () => current
export const getBack = () => back

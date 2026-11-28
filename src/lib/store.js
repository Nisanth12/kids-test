// Holds a test opened from a file or previewed from the creator (in memory only).
let current = null
export const setTest = (t) => { current = t }
export const getTest = () => current

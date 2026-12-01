import { useEffect, useState } from 'react'

// useState that survives reloads via localStorage. `isValid` rejects stale or tampered saved values.
// Storage can be blocked (private windows), so every access is wrapped.
export default function usePersistedState(key, fallback, isValid = () => true) {
  const [value, setValue] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key))
      return saved !== null && isValid(saved) ? saved : fallback
    } catch { return fallback }
  })

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* storage unavailable */ }
  }, [key, value])

  return [value, setValue]
}

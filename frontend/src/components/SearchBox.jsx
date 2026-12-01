import { useEffect, useId, useRef, useState } from 'react'
import { SearchIcon } from './Icons.jsx'
import { suggestPlaces } from '../lib/geo.js'

const MIN_CHARS = 3 // don't hammer the free public API on every first keystroke
const DEBOUNCE_MS = 300

/** Search pill with live suggestions. Keyboard: / to focus, arrows to move, Enter to choose, Esc to close. */
export default function SearchBox({ onSelect }) {
  const listId = useId()
  const inputRef = useRef()
  const justPicked = useRef(false) // skip the lookup triggered by filling the input after a pick
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [status, setStatus] = useState('idle') // idle | loading | ok | empty | error
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  // Press / anywhere to jump to search
  useEffect(() => {
    const onKey = e => {
      if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) {
        e.preventDefault(); inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Debounced lookup; cancels the previous request when you keep typing
  useEffect(() => {
    if (justPicked.current) { justPicked.current = false; return }
    const q = query.trim()
    if (q.length < MIN_CHARS) { setResults([]); setStatus('idle'); return }
    setStatus('loading')
    const ctrl = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const found = await suggestPlaces(q, ctrl.signal)
        setResults(found); setActive(-1); setStatus(found.length ? 'ok' : 'empty')
      } catch (e) {
        if (e.name !== 'AbortError') { setResults([]); setStatus('error') }
      }
    }, DEBOUNCE_MS)
    return () => { clearTimeout(timer); ctrl.abort() }
  }, [query])

  const choose = place => {
    justPicked.current = true
    setQuery(place.title)
    setOpen(false); setActive(-1)
    inputRef.current?.blur()
    onSelect(place)
  }

  const onKeyDown = e => {
    if (e.key === 'ArrowDown' && results.length) {
      e.preventDefault(); setOpen(true); setActive(i => (i + 1) % results.length)
    } else if (e.key === 'ArrowUp' && results.length) {
      e.preventDefault(); setOpen(true); setActive(i => (i <= 0 ? results.length - 1 : i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const place = results[active >= 0 ? active : 0]
      if (place) choose(place)
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const optionId = i => `${listId}-opt-${i}`
  const showList = open && query.trim().length >= MIN_CHARS && status !== 'idle'
  const message = { loading: 'Searching…', empty: 'No places found', error: "Couldn't reach search. Check your connection." }[status]

  return (
    <div className="search" role="search">
      <div className="searchbar">
        <SearchIcon />
        <input ref={inputRef} role="combobox" aria-label="Search for a place"
          aria-expanded={showList} aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? optionId(active) : undefined}
          placeholder="Search a city, landmark, or country" autoComplete="off" spellCheck={false}
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true) }}
          onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onKeyDown={onKeyDown} />
        <kbd aria-hidden="true">/</kbd>
      </div>

      {showList && (
        <div className="suggestions">
          <ul id={listId} role="listbox" aria-label="Suggestions">
            {results.map((r, i) => (
              <li key={`${r.id}-${i}`} id={optionId(i)} role="option" aria-selected={i === active}
                className="suggestion"
                onMouseDown={e => e.preventDefault()} /* keep input focused so the click registers */
                onClick={() => choose(r)} onMouseEnter={() => setActive(i)}>
                <span className="s-name">{r.title}</span>
                {r.subtitle && <span className="s-sub">{r.subtitle}</span>}
              </li>
            ))}
          </ul>
          {message && !(status === 'loading' && results.length) && (
            <p className="s-status" role="status">{message}</p>
          )}
        </div>
      )}
    </div>
  )
}

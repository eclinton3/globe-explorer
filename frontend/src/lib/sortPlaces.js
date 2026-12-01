export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'az', label: 'A to Z' },
  { value: 'za', label: 'Z to A' },
]

const nameAsc = (a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true })
const nameDesc = (a, b) => nameAsc(b, a)

// Dates are ISO strings (yyyy-mm-dd), so string comparison is chronological.
// Places with no date always sort after dated ones, whichever direction.
const byDate = dir => (a, b) => {
  if (!a.visitedOn && !b.visitedOn) return 0
  if (!a.visitedOn) return 1
  if (!b.visitedOn) return -1
  return dir * a.visitedOn.localeCompare(b.visitedOn)
}
const dateAsc = byDate(1)
const dateDesc = byDate(-1)
const addedFirst = (a, b) => a.id - b.id // last resort: whichever was saved earlier

// Each sort is a chain: compare by the first rule, and only fall to the next rule on a tie.
// Tiebreak order, as requested: alphabetical, then oldest.
const CHAINS = {
  newest: [dateDesc, nameAsc, addedFirst],
  oldest: [dateAsc, nameAsc, addedFirst],
  az: [nameAsc, dateAsc, addedFirst],
  za: [nameDesc, dateAsc, addedFirst],
}

export function sortPlaces(places, sort) {
  const chain = CHAINS[sort] ?? CHAINS.newest
  return [...places].sort((a, b) => {
    for (const compare of chain) {
      const result = compare(a, b)
      if (result) return result
    }
    return 0
  })
}

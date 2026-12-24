import manifest from './illustrations.json'

export const illustrations = manifest.map((record) => ({
  ...record,
  assetPath: `${import.meta.env.BASE_URL}${record.path}`,
}))

function shuffle(entries) {
  for (let index = entries.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1))
    const item = entries[index]
    entries[index] = entries[swap]
    entries[swap] = item
  }
  return entries
}

export function createDeck() {
  let remaining = []
  let previous
  return (entries, group) => {
    if (!remaining.length) remaining = shuffle([...entries])
    const eligible = ({ id }) => id !== previous && !group.has(id)
    const index = remaining.findLastIndex(eligible)
    const next = index >= 0 ? remaining.splice(index, 1)[0] : shuffle(entries.filter(eligible)).pop()
    if (next) previous = next.id
    return next
  }
}

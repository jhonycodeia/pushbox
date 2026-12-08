export function readBoard(rows) {
  const tiles = []
  const boxes = []
  let player
  rows.forEach((row, y) => {
    Array.from(row).forEach((symbol, x) => {
      const cell = { x, y }
      tiles.push({ ...cell, wall: symbol === '#', goal: '.+*'.includes(symbol) })
      if (symbol === '$' || symbol === '*') boxes.push({ ...cell, onGoal: symbol === '*' })
      if (symbol === '@' || symbol === '+') player = cell
    })
  })
  return {
    width: Math.max(1, ...rows.map((row) => row.length)),
    height: Math.max(1, rows.length),
    tiles, boxes, player,
  }
}

const sameCell = (a, b) => a.x === b.x && a.y === b.y

// A Sokoban move changes at most one box. Keep its mesh so it can glide to the next cell.
export function matchBoxes(previous, next) {
  const remaining = next.slice()
  const matched = previous.map((box) => {
    const same = remaining.findIndex((cell) => sameCell(box, cell))
    return same < 0 ? null : remaining.splice(same, 1)[0]
  })
  return matched.map((cell) => cell ?? remaining.shift())
}

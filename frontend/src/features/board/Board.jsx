import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { matchBoxes, readBoard } from './boardModel'
import './board.css'

export default function Board({ rows, animate = false, title }) {
  const layout = rows.join('\n')
  const board = useMemo(() => readBoard(layout.split('\n')), [layout])
  const terrain = rows.map((row) => row.replace(/[@$]/g, ' ').replace(/[+*]/g, '.')).join('\n')
  return <BoardView key={`${board.boxes.length}:\n${terrain}`} board={board} animate={animate} title={title} />
}

function BoardView({ board, animate, title }) {
  const host = useRef(null)
  const scene = useRef(null)
  const current = useRef(board)
  const [flatBoxes, setFlatBoxes] = useState(board.boxes)
  const [threeReady, setThreeReady] = useState(false)

  useLayoutEffect(() => {
    if (current.current === board) return
    current.current = board
    setFlatBoxes((previous) => matchBoxes(previous, board.boxes))
    scene.current?.update(board, animate)
  }, [board, animate])

  useEffect(() => {
    let active = true
    import('./scene').then(({ createScene }) => {
      if (!active) return
      scene.current = createScene(host.current, current.current, () => setThreeReady(false))
      setThreeReady(true)
    }).catch(() => {
      if (active) setThreeReady(false)
    })
    return () => {
      active = false
      scene.current?.dispose()
      scene.current = null
    }
  }, [])

  const description = `${title}. Jugador en fila ${board.player.y + 1}, columna ${board.player.x + 1}. ${board.boxes.filter((box) => box.onGoal).length} de ${board.boxes.length} cajas en meta.`
  const dimensions = { '--cols': board.width, '--rows': board.height }
  const position = ({ x, y }) => ({ '--x': x, '--y': y })
  return (
    <div className="board-viewport" role="img" aria-label={description}>
      <div className="three-host" data-ready={threeReady} ref={host} aria-hidden="true" />
      {!threeReady && (
        <div className="flat-board" style={dimensions} data-animate={animate} aria-hidden="true">
          {board.tiles.map((tile) => (
            <div className={`flat-tile${tile.wall ? ' flat-wall' : ''}${tile.goal ? ' flat-goal' : ''}`}
              style={position(tile)} key={`${tile.x}:${tile.y}`} />
          ))}
          {flatBoxes.map((box, index) => (
            <div className={`flat-piece flat-box${box.onGoal ? ' on-goal' : ''}`} style={position(box)} key={index} />
          ))}
          <div className="flat-piece flat-player" style={position(board.player)} />
        </div>
      )}
    </div>
  )
}

export function MiniBoard({ rows }) {
  const width = Math.max(1, ...rows.map((row) => row.length))
  return (
    <div className="mini-board" aria-hidden="true" style={{ '--cols': width, '--rows': Math.max(rows.length, 1) }}>
      {rows.map((row, y) => Array.from(row, (symbol, x) => (
        <span key={`${x}:${y}`} data-tile={symbol} style={{ gridArea: `${y + 1} / ${x + 1}` }} />
      )))}
    </div>
  )
}

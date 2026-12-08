import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check } from 'lucide-react'
import { Loading, Notice } from '../../components/Feedback'
import { iconProps } from '../../components/icons'
import { api } from '../../services/levelsApi'
import { formatId } from '../../services/levelRoutes'
import Stage from '../board/Stage'
import Legend from '../board/Legend'
import { byKey } from './directions'
import GameControls from './GameControls'
import './game.css'

export default function Game({ id }) {
  const [level, setLevel] = useState(null)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const [animate, setAnimate] = useState(false)
  const live = useRef(false)
  const busy = useRef(false)

  useEffect(() => {
    live.current = true
    const controller = new AbortController()
    api.level(id, controller.signal).then(setLevel).catch((failure) => {
      if (failure.name !== 'AbortError') setError(failure.message)
    })
    return () => { live.current = false; controller.abort() }
  }, [id, reload])

  const perform = useCallback(async (command) => {
    if (!level || busy.current || (level.solved && 'UDLR'.includes(command))) return
    busy.current = true
    try {
      const next = await api.command(id, command)
      if (!live.current) return
      setError('')
      setAnimate(command !== 'X' && next.changed)
      if (command === 'X') setStatus('Nivel reiniciado.')
      else if (command === 'Z') setStatus(next.changed ? 'Movimiento deshecho.' : 'Todavía no hay movimientos para deshacer.')
      else setStatus(next.changed ? '' : 'No puedes mover en esa dirección.')
      setLevel(next)
    } catch (failure) {
      if (live.current) setError(failure.message)
    } finally {
      busy.current = false
    }
  }, [id, level])

  useEffect(() => {
    function handleKey(event) {
      if (event.ctrlKey || event.metaKey || event.altKey || (event.shiftKey && byKey[event.key]) ||
          event.target.closest?.('input, textarea, select, [contenteditable], dialog') ||
          document.querySelector('dialog[open]')) return
      const key = event.key.toUpperCase()
      if (key === 'Q' && !event.repeat) {
        location.hash = '#niveles'
        return
      }
      const command = byKey[event.key] || (/^[UDLRZX]$/.test(key) ? key : '')
      if (command && level) {
        event.preventDefault()
        if (!event.repeat || 'UDLR'.includes(command)) perform(command)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [level, perform])

  return (
    <>
      <a className="back-link" href="#niveles"><ArrowLeft {...iconProps} size={17} /> Volver a los niveles</a>
      <div className="intro game-intro">
        <div><h1>{level?.title ?? `Nivel ${formatId(id)}`}</h1>
          <p>Lleva todas las cajas a las metas.</p></div>
        {level?.completed && <span className="completed"><Check {...iconProps} size={17} /> Superado</span>}
      </div>
      {!level ? (error ? <Notice message={error} retry={() => { setError(''); setReload(reload + 1) }} /> : <Loading message="Cargando partida…" />)
        : (
          <div className="game-layout">
            <section className="board-card">
              <Stage level={level} animate={animate} won={level.solved} />
              <div className="play-caption" role="status">
                <span>{error || status || 'El progreso se guarda automáticamente.'}</span>
              </div>
            </section>
            <GameControls level={level} perform={perform} />
          </div>
        )}
      <Legend />
    </>
  )
}

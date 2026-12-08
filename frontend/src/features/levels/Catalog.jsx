import { useEffect, useState } from 'react'
import { ArrowRight, Check, ChevronRight, PackagePlus, Play, Trophy } from 'lucide-react'
import { Loading, Notice } from '../../components/Feedback'
import { iconProps } from '../../components/icons'
import { api } from '../../services/levelsApi'
import { formatId, levelPath } from '../../services/levelRoutes'
import { MiniBoard } from '../board/Board'
import Stage from '../board/Stage'
import Legend from '../board/Legend'
import './catalog.css'

export default function Catalog({ selectedId, select }) {
  const [levels, setLevels] = useState(null)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    api.list(controller.signal).then(setLevels).catch((failure) => {
      if (failure.name !== 'AbortError') setError(failure.message)
    })
    return () => controller.abort()
  }, [reload])

  const chosen = levels?.find((level) => level.id === selectedId)
    ?? levels?.find((level) => level.moves > 0 && !level.completed) ?? levels?.[0]
  const completed = levels?.filter((level) => level.completed).length ?? 0
  const percentage = levels?.length ? completed / levels.length * 100 : 0

  return (
    <>
      <div className="intro">
        <div>
          <h1>Elige un nivel</h1>
          <p>Empuja cada caja hasta su meta para resolver el puzle.</p>
        </div>
        {Boolean(levels?.length) && (
          <div className="progress-summary">
            <span className="progress-icon"><Trophy {...iconProps} /></span>
            <div className="progress-content">
              <strong>{completed} de {levels.length} superados</strong>
              <progress aria-label="Niveles superados" max="100" value={percentage} />
            </div>
          </div>
        )}
      </div>
      {error ? <Notice message={error} retry={() => { setError(''); setReload(reload + 1) }} />
        : !levels ? <Loading message="Cargando niveles…" />
          : !chosen ? <Notice message="Todavía no hay niveles." action={<a className="button primary" href="#crear">Crear nivel</a>} />
            : (
              <div className="game-layout">
                <section className="board-card" aria-label="Vista previa del nivel">
                  <Stage level={chosen} preview />
                  <div className="board-footer">
                    <div className="level-heading">
                      <span className="level-number" aria-label={`Nivel ${formatId(chosen.id)}`}>{formatId(chosen.id)}</span>
                      <h2>{chosen.title}</h2>
                    </div>
                    <a href={levelPath(chosen.id)} className="button primary" onClick={() => select(chosen.id)}>
                      <Play {...iconProps} size={17} fill="currentColor" /> {chosen.moves > 0 ? 'Continuar nivel' : 'Jugar nivel'}
                    </a>
                  </div>
                </section>
                <aside className="side-panel">
                  <div className="panel-heading">
                    <h2>Niveles</h2><span>{levels.length} {levels.length === 1 ? 'disponible' : 'disponibles'}</span>
                  </div>
                  <div className="level-list" aria-label="Seleccionar nivel">
                    {levels.map((level) => (
                      <button type="button" className="level-choice" key={level.id} aria-pressed={level.id === chosen.id}
                        onClick={() => select(level.id)}>
                        <span className="thumb"><MiniBoard rows={level.board} /></span>
                        <span className="choice-description">
                          <span className="choice-number">Nivel {formatId(level.id)}</span>
                          <strong>{level.title}</strong>
                          {level.completed && <span className="choice-status"><Check {...iconProps} size={13} /> Superado</span>}
                          {!level.completed && level.moves > 0 && <span className="choice-status">En curso</span>}
                        </span>
                        <ChevronRight {...iconProps} className="choice-arrow" size={17} />
                      </button>
                    ))}
                  </div>
                  <a className="create-link" href="#crear"><PackagePlus {...iconProps} /> Crear un nivel <ArrowRight {...iconProps} size={17} /></a>
                </aside>
              </div>
            )}
      <Legend />
    </>
  )
}

import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, LoaderCircle, Play } from 'lucide-react'
import { iconProps } from '../../components/icons'
import { api } from '../../services/levelsApi'
import { levelPath } from '../../services/levelRoutes'
import { MiniBoard } from '../board/Board'
import './editor.css'

const example = '  #####\n###   #\n#     ##\n# @$ . #\n#      #\n###  ###\n  ####'
const symbols = [
  ['#', 'Pared'], ['␣', 'Espacio (suelo)'], ['@', 'Jugador'], ['$', 'Caja'],
  ['.', 'Meta'], ['*', 'Caja en meta'], ['+', 'Jugador en meta'],
]

export default function Editor({ onCreate }) {
  const [layout, setLayout] = useState(example)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const input = useRef(null)
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  const rows = layout.replace(/\r\n?/g, '\n').split('\n').slice(0, 24).map((row) => row.slice(0, 24))

  async function save(event) {
    event.preventDefault()
    if (saving) return
    setError('')
    setSaving(true)
    try {
      const level = await api.create(layout)
      if (!mounted.current) return
      onCreate(level.id)
      location.hash = levelPath(level.id)
    } catch (failure) {
      if (mounted.current) { setError(failure.message); input.current.focus() }
    } finally {
      if (mounted.current) setSaving(false)
    }
  }

  return (
    <>
      <a className="back-link" href="#niveles"><ArrowLeft {...iconProps} size={17} /> Volver a los niveles</a>
      <div className="intro game-intro"><div><h1>Crear nivel</h1><p>Dibuja el tablero con texto y juega tu propio puzle.</p></div></div>
      <div className="game-layout">
        <form className="editor-card" onSubmit={save}>
          <div className="editor-heading">
            <label htmlFor="layout">Tablero del nivel</label>
            <button type="button" className="text-button" onClick={() => { setLayout(example); setError(''); input.current.focus() }}>
              Usar ejemplo
            </button>
          </div>
          <p className="field-hint" id="layout-hint">Usa una fila de texto por cada fila del tablero. Máximo 24 × 24.</p>
          <textarea id="layout" ref={input} value={layout} onChange={(event) => { setLayout(event.target.value); setError('') }}
            rows={11} maxLength={624} spellCheck="false" autoCapitalize="off" autoComplete="off" wrap="off"
            aria-invalid={Boolean(error)} aria-describedby={error ? 'layout-hint editor-error' : 'layout-hint'} />
          {error && <p className="form-error" id="editor-error" role="alert">{error}</p>}
          <div className="editor-footer">
            <a className="button soft" href="#niveles">Cancelar</a>
            <button className="button primary" type="submit" disabled={saving || !layout.trim()}>
              {saving ? <LoaderCircle className="spin" {...iconProps} /> : <Play {...iconProps} size={16} fill="currentColor" />}
              {saving ? 'Guardando…' : 'Guardar y jugar'}
            </button>
          </div>
        </form>
        <aside className="side-panel editor-legend">
          <div className="panel-heading"><h2>Símbolos</h2></div>
          <div className="editor-preview" aria-hidden="true"><MiniBoard rows={rows} /></div>
          <dl className="symbol-list">
            {symbols.map(([symbol, description]) => <div key={symbol}><dt><kbd>{symbol}</kbd></dt><dd>{description}</dd></div>)}
          </dl>
        </aside>
      </div>
    </>
  )
}

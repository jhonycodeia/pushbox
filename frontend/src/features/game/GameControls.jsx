import { Keyboard, RotateCcw, Undo2 } from 'lucide-react'
import { iconProps } from '../../components/icons'
import { directions } from './directions'

export default function GameControls({ level, perform }) {
  return (
    <aside className="side-panel controls-panel">
      <div className="panel-heading"><h2>Tu partida</h2></div>
      <dl className="stats" aria-live="polite">
        <div><dt>Movimientos</dt><dd>{level.moves}</dd></div>
        <div><dt>Cajas en meta</dt><dd>{level.boxesOnGoals}<span> / {level.boxes}</span></dd></div>
      </dl>
      <div className="controls-group">
        <h3><Keyboard {...iconProps} /> Controles</h3>
        <div className="direction-pad" aria-label="Mover al jugador">
          {directions.map(({ command, name, icon: Icon }) => (
            <button type="button" className="key-button" data-key={command} aria-label={name} key={command}
              onClick={() => perform(command)} disabled={level.solved}>
              <Icon {...iconProps} size={21} /><span>{command}</span>
            </button>
          ))}
        </div>
        <div className="control-actions">
          <button className="button soft" type="button" onClick={() => perform('Z')} disabled={level.moves === 0}>
            <Undo2 {...iconProps} /> Deshacer <kbd>Z</kbd>
          </button>
          <button className="button soft" type="button" onClick={() => perform('X')}>
            <RotateCcw {...iconProps} /> Reiniciar <kbd>X</kbd>
          </button>
        </div>
      </div>
    </aside>
  )
}

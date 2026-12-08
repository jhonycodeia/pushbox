import { Eye, Gamepad2, Trophy } from 'lucide-react'
import { iconProps } from '../../components/icons'
import { formatId } from '../../services/levelRoutes'
import Board from './Board'

export default function Stage({ level, preview, animate, won }) {
  return (
    <div className="stage">
      <div className="stage-tag">{preview ? <Eye {...iconProps} size={15} /> : <Gamepad2 {...iconProps} size={16} />}
        {preview ? 'Vista previa' : 'Partida'}</div>
      {!preview && <span className="stage-index">NIVEL {formatId(level.id)}</span>}
      <Board key={level.id} rows={level.board} title={level.title} animate={animate} />
      {won && <div className="win-banner" role="status"><Trophy {...iconProps} size={23} />
        <div><strong>¡Ganaste!</strong><span>Nivel guardado como superado.</span></div></div>}
    </div>
  )
}

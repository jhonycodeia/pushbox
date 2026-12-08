import { Crosshair, Layers3 } from 'lucide-react'
import { iconProps } from '../../components/icons'

export default function Legend() {
  return (
    <div className="legend" aria-label="Leyenda del tablero">
      <span><span className="legend-player" aria-hidden="true" /> Jugador</span>
      <span><span className="legend-box" aria-hidden="true" /> Caja</span>
      <span><Crosshair {...iconProps} size={17} className="legend-goal" /> Meta</span>
      <span><Layers3 {...iconProps} size={17} className="legend-wall" /> Pared</span>
    </div>
  )
}

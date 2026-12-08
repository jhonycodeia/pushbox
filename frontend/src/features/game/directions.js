import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'

export const directions = [
  { command: 'U', key: 'ArrowUp', icon: ArrowUp, name: 'Arriba' },
  { command: 'L', key: 'ArrowLeft', icon: ArrowLeft, name: 'Izquierda' },
  { command: 'D', key: 'ArrowDown', icon: ArrowDown, name: 'Abajo' },
  { command: 'R', key: 'ArrowRight', icon: ArrowRight, name: 'Derecha' },
]
export const byKey = Object.fromEntries(directions.map(({ key, command }) => [key, command]))

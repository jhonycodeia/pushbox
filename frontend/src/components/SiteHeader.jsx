import { useRef } from 'react'
import { Box, CircleHelp, LayoutGrid, PackagePlus, X } from 'lucide-react'
import { iconProps } from './icons'

export default function SiteHeader({ creating }) {
  const help = useRef(null)
  return (
    <>
      <header className="site-header">
        <div className="header-wrap">
          <a className="brand" href="#niveles" aria-label="PushBox, niveles">
            <span className="brand-icon"><Box {...iconProps} size={22} /></span>
            <span>PushBox<span className="brand-dot">.</span></span>
          </a>
          <nav className="navigation" aria-label="Principal">
            <a className={!creating ? 'active' : ''} href="#niveles" aria-current={!creating ? 'page' : undefined}>
              <LayoutGrid {...iconProps} size={17} /> Niveles
            </a>
            <a className={creating ? 'active' : ''} href="#crear" aria-current={creating ? 'page' : undefined}>
              <PackagePlus {...iconProps} size={18} /> Crear nivel
            </a>
          </nav>
          <button className="help-button" type="button" onClick={() => help.current.showModal()} aria-label="Cómo jugar" title="Cómo jugar">
            <CircleHelp {...iconProps} size={23} />
          </button>
        </div>
      </header>
      <dialog ref={help} className="help-dialog" aria-labelledby="help-title">
        <div className="help-heading">
          <h2 id="help-title">Cómo jugar</h2>
          <form method="dialog"><button className="icon-button" aria-label="Cerrar ayuda" autoFocus><X {...iconProps} /></button></form>
        </div>
        <p>Empuja todas las cajas hasta las metas. Puedes empujar una caja a la vez si hay espacio delante.</p>
        <dl className="help-keys">
          <div><dt>Mover</dt><dd><kbd>↑</kbd><kbd>←</kbd><kbd>↓</kbd><kbd>→</kbd> o <kbd>U</kbd><kbd>L</kbd><kbd>D</kbd><kbd>R</kbd></dd></div>
          <div><dt>Deshacer</dt><dd><kbd>Z</kbd></dd></div>
          <div><dt>Reiniciar</dt><dd><kbd>X</kbd></dd></div>
          <div><dt>Volver a los niveles</dt><dd><kbd>Q</kbd></dd></div>
        </dl>
      </dialog>
    </>
  )
}

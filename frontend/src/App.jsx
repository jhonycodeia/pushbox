import { useEffect, useRef, useState } from 'react'
import SiteHeader from './components/SiteHeader'
import Catalog from './features/levels/Catalog'
import Game from './features/game/Game'
import Editor from './features/editor/Editor'
import useHash from './hooks/useHash'

export default function App() {
  const hash = useHash()
  const gameId = Number(/^#nivel\/([1-9][0-9]{0,8})$/.exec(hash)?.[1])
  const creating = hash === '#crear'
  const [selectedId, setSelectedId] = useState(null)
  const initial = useRef(true)
  const main = useRef(null)

  useEffect(() => {
    if (initial.current) {
      initial.current = false
      return
    }
    window.scrollTo(0, 0)
    main.current.focus({ preventScroll: true })
  }, [hash])

  return (
    <>
      <a className="skip-link" href="#contenido" onClick={(event) => {
        event.preventDefault()
        main.current.focus()
      }}>Ir al contenido</a>
      <SiteHeader creating={creating} />
      <main className="page" id="contenido" tabIndex={-1} ref={main}>
        {creating ? <Editor onCreate={setSelectedId} />
          : gameId ? <Game key={gameId} id={gameId} />
            : <Catalog selectedId={selectedId} select={setSelectedId} />}
      </main>
    </>
  )
}

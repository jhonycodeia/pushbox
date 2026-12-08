import { LoaderCircle } from 'lucide-react'
import { iconProps } from './icons'

export function Loading({ message }) {
  return <div className="notice" role="status"><LoaderCircle className="spin" {...iconProps} /> {message}</div>
}

export function Notice({ message, retry, action }) {
  return <div className="notice" role={retry ? 'alert' : 'status'}><p>{message}</p>
    {retry && <button className="button soft" type="button" onClick={retry}>Reintentar</button>}{action}</div>
}

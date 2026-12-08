async function request(path, { body, signal } = {}) {
  let response
  try {
    response = await fetch(`/api/levels${path}`, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('No pudimos conectar con el servidor de PushBox.')
  }
  const value = await response.json().catch(() => null)
  if (!response.ok || value === null) {
    throw new Error(response.status < 500 && value?.detail
      ? value.detail
      : 'El servidor no pudo cargar la partida. Inténtalo de nuevo.')
  }
  return value
}

export const api = {
  list: (signal) => request('', { signal }),
  level: (id, signal) => request(`/${id}`, { signal }),
  command: (id, command) => request(`/${id}/commands`, { body: { command } }),
  create: (layout) => request('', { body: { layout } }),
}

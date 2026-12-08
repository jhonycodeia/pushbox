# PushBox

PushBox es un juego de puzles tipo Sokoban. Empuja las cajas hasta las metas y crea tableros nuevos a partir de texto.

## Ejecutar en local

Necesitas Java 21, Maven 3.6.3 o superior y Node.js 20.19+ o 22.12+.

Desde la raíz del repositorio, abre una terminal para Spring Boot.

```powershell
cd pushbox/backend
mvn spring-boot:run
```

En IntelliJ IDEA también puedes abrir `pushbox/backend/pom.xml` como proyecto Maven y ejecutar `PushBoxApplication` con `pushbox/backend` como directorio de trabajo.

Desde la raíz del repositorio, abre otra terminal para React y Vite.

```powershell
cd pushbox/frontend
npm ci
npm run dev
```

Abre [PushBox en el navegador](http://localhost:5173). Vite redirige las peticiones de `/api` a Spring Boot en el puerto 8080.

## Controles

| Acción | Teclado |
| --- | --- |
| Mover arriba, abajo, izquierda o derecha | Flechas o `U`, `D`, `L`, `R` |
| Deshacer | `Z` |
| Reiniciar | `X` |
| Volver a los niveles | `Q` |

También puedes usar los botones de la partida. El tablero actual y la pila de estados anteriores de cada nivel se guardan en `backend/data/progress.json`. Puedes salir del nivel y retomar la partida con su historial. Deshacer recupera el último estado de la pila y reiniciar vuelve al tablero original conservando la marca de superado. El progreso es compartido por los navegadores conectados a la misma instancia del servidor.

## Niveles

Los niveles están en `backend/levels`. Los niveles 5 a 9 son de dificultad media y los niveles 10 a 14 son de dificultad alta. El editor asigna el número siguiente, guarda el TXT y abre la partida. Usa UTF-8, una fila por línea y hasta 24 filas y 24 columnas. Conserva los espacios. Se admite un jugador, al menos una caja y al menos una meta por caja.

| Símbolo | Elemento |
| --- | --- |
| `#` | Pared |
| espacio | Suelo |
| `@` | Jugador |
| `$` | Caja |
| `.` | Meta |
| `*` | Caja en meta |
| `+` | Jugador en meta |

## API y estructura

| Método y ruta | Operación | Cuerpo JSON |
| --- | --- | --- |
| `GET /api/levels` | Lista los niveles y su progreso | |
| `GET /api/levels/{id}` | Carga la partida guardada o inicial | |
| `POST /api/levels` | Valida y crea un nivel | `{"layout":"#####\n#@$.#\n#####"}` |
| `POST /api/levels/{id}/commands` | Aplica un comando | `{"command":"R"}` |

La API local funciona sin autenticación. El backend compila las copias adaptadas de `Tablero` y `Partida` desde su propio paquete `backend/src/main/java/com/pushbox/dominio`. `Tablero` usa la matriz para aplicar los movimientos y `Partida` gestiona los comandos y el historial. En `application`, `LevelService` gestiona los niveles y `GameService` conecta la partida con el guardado. `web` publica la API y `persistence` lee y escribe los TXT y el JSON. Las rutas de almacenamiento se pueden cambiar con las propiedades `pushbox.levels-dir` y `pushbox.data-dir`.

Si ya tienes un JSON con el formato anterior de comandos, se carga al abrir el nivel y se convierte al guardar la partida otra vez.

En el frontend, `features/` organiza el catálogo, la partida, el tablero Three.js y el editor. `components/` contiene la interfaz compartida y `services/` el cliente REST y las rutas de niveles. Cuando WebGL está desactivado se puede jugar con el tablero 2D.

Ejecuta `mvn test` en el backend y `npm run build` en el frontend para verificar ambos proyectos.

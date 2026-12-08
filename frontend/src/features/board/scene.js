import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { matchBoxes } from './boardModel'

export function createScene(host, board, useFallback) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.outputColorSpace = THREE.SRGBColorSpace
  host.append(renderer.domElement)
  renderer.domElement.addEventListener('webglcontextlost', useFallback)

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera()
  camera.position.set(5, 12, 10)
  camera.lookAt(0, 0, 0)
  scene.add(new THREE.HemisphereLight('#fff4d6', '#91b4a3', 2.0))
  const sun = new THREE.DirectionalLight('#fff0d6', 2.4)
  sun.position.set(-6, 12, -4)
  sun.castShadow = true
  const shadowSize = Math.max(board.width, board.height) * 0.9 + 2
  Object.assign(sun.shadow.camera, { left: -shadowSize, right: shadowSize, top: shadowSize, bottom: -shadowSize, near: 0.5, far: 45 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.035
  scene.add(sun)

  const resources = []
  const material = (color, extras) => {
    const value = new THREE.MeshStandardMaterial({ color, roughness: 0.82, ...extras })
    resources.push(value)
    return value
  }
  const geometry = (value) => {
    resources.push(value)
    return value
  }
  const shape = (w, h, d, radius = 0.035) => geometry(new RoundedBoxGeometry(w, h, d, 2, radius))
  const sphere = geometry(new THREE.SphereGeometry(1, 20, 12))
  const unit = geometry(new THREE.BoxGeometry(1, 1, 1))
  const wood = material('#d98538')
  const onGoal = material('#93b758')
  const frame = material('#f7b361')
  const groove = material('#a8592f')
  const nail = material('#6e4737')
  const uniform = material('#276f60')
  const boot = material('#193c34')
  const gloves = material('#e9cb9e')
  const helmet = material('#f9b942')
  const helmetRidge = material('#ffd375')
  const face = material('#eec794')
  const crateShape = shape(0.76, 0.71, 0.76, 0.055)

  const xAt = (x) => x - (board.width - 1) / 2
  const zAt = (y) => y - (board.height - 1) / 2

  function piece(group, geom, mat, position, scale, turn = 0) {
    const mesh = new THREE.Mesh(geom, mat)
    mesh.position.set(...position)
    if (scale) mesh.scale.set(...scale)
    mesh.rotation.y = turn
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }

  function tiles(cells, geom, height, colors, shadows) {
    if (!cells.length) return
    const group = new THREE.InstancedMesh(geom, material('#ffffff'), cells.length)
    const matrix = new THREE.Matrix4()
    cells.forEach(({ x, y }, index) => {
      matrix.makeTranslation(xAt(x), height, zAt(y))
      group.setMatrixAt(index, matrix)
      group.setColorAt(index, new THREE.Color(colors[(x + 2 * y) % colors.length]))
    })
    group.castShadow = shadows
    group.receiveShadow = true
    resources.push(group)
    scene.add(group)
  }

  const walls = board.tiles.filter((cell) => cell.wall)
  tiles(board.tiles, shape(0.985, 0.25, 0.985), -0.125, ['#9ba888', '#a9b696', '#a0af90'], false)
  tiles(walls, shape(0.94, 0.52, 0.94, 0.055), 0.25, ['#577965', '#67886f', '#63846e'], true)
  tiles(walls, shape(0.93, 0.065, 0.93, 0.025), 0.515, ['#82a38b', '#8fae92', '#7d9c83'], false)
  const goals = board.tiles.filter((cell) => cell.goal)
  tiles(goals, geometry(new THREE.CylinderGeometry(0.35, 0.35, 0.018, 36)), 0.012, ['#436b4b'], false)
  const goalRing = geometry(new THREE.RingGeometry(0.22, 0.28, 36).rotateX(-Math.PI / 2))
  tiles(goals, goalRing, 0.025, ['#dbec87'], false)
  tiles(goals, geometry(new THREE.CylinderGeometry(0.085, 0.085, 0.012, 4)), 0.023, ['#dbec87'], false)

  function crate() {
    const group = new THREE.Group()
    const body = piece(group, crateShape, wood, [0, 0.375, 0])
    for (const side of [-1, 1]) {
      for (const edge of [-0.29, 0.29]) {
        piece(group, unit, frame, [edge, 0.738, 0], [0.095, 0.035, 0.73])
        piece(group, unit, frame, [side * 0.382, 0.375, edge], [0.04, 0.69, 0.09])
        piece(group, unit, frame, [edge, 0.375, side * 0.382], [0.09, 0.69, 0.04])
      }
      piece(group, unit, frame, [0, 0.738, side * 0.298], [0.57, 0.035, 0.085])
      piece(group, unit, frame, [0, 0.645, side * 0.381], [0.57, 0.09, 0.04])
      piece(group, unit, frame, [0, 0.102, side * 0.381], [0.57, 0.084, 0.04])
      piece(group, unit, groove, [0, 0.32, side * 0.382], [0.50, 0.022, 0.015])
      piece(group, unit, frame, [side * 0.381, 0.645, 0], [0.04, 0.09, 0.57])
      piece(group, unit, frame, [side * 0.381, 0.102, 0], [0.04, 0.084, 0.57])
    }
    piece(group, unit, frame, [0, 0.739, 0], [0.12, 0.044, 0.67], Math.PI / 4)
    for (const x of [-0.29, 0.29]) {
      for (const z of [-0.3, 0.3]) {
        piece(group, sphere, nail, [x, 0.762, z], [0.027, 0.012, 0.027])
      }
    }
    scene.add(group)
    return { group, body }
  }

  function worker() {
    const group = new THREE.Group()
    const body = shape(0.39, 0.37, 0.29, 0.085)
    piece(group, body, uniform, [0, 0.455, 0])
    for (const side of [-1, 1]) {
      piece(group, sphere, boot, [side * 0.12, 0.12, 0.045], [0.105, 0.11, 0.15])
      piece(group, sphere, uniform, [side * 0.103, 0.235, 0], [0.105, 0.12, 0.115])
      piece(group, sphere, uniform, [side * 0.213, 0.435, 0.02], [0.073, 0.141, 0.073])
      piece(group, sphere, gloves, [side * 0.232, 0.329, 0.067], [0.075, 0.074, 0.078])
      piece(group, unit, helmetRidge, [side * 0.098, 0.518, 0.149], [0.042, 0.126, 0.018])
    }
    piece(group, sphere, face, [0, 0.709, 0.03], [0.177, 0.17, 0.16])
    for (const x of [-0.054, 0.054]) {
      piece(group, sphere, boot, [x, 0.716, 0.181], [0.019, 0.022, 0.014])
    }
    piece(group, sphere, helmet, [0, 0.836, 0.014], [0.236, 0.148, 0.205])
    piece(group, sphere, helmetRidge, [0, 0.839, 0.022], [0.058, 0.158, 0.219])
    piece(group, sphere, helmet, [0, 0.789, 0.046], [0.249, 0.037, 0.241])
    scene.add(group)
    return group
  }

  const actor = worker()
  const crates = board.boxes.map(crate)
  const controls = window.matchMedia('(prefers-reduced-motion: reduce)')
  let previousBoxes = board.boxes
  let previousPlayer = board.player
  let moves = []
  let frameId = 0
  let started = 0
  const duration = 180

  function queue(group, cell, animate, rotation = group.rotation.y) {
    const target = new THREE.Vector3(xAt(cell.x), 0, zAt(cell.y))
    if (animate && (group.position.distanceToSquared(target) > 0.000001 || group.rotation.y !== rotation)) {
      moves.push({ group, target, rotation, from: group.position.clone(), angle: group.rotation.y })
    } else {
      group.position.copy(target)
      group.rotation.y = rotation
    }
  }

  function render(time) {
    frameId = 0
    const ratio = controls.matches ? 1 : Math.min(1, (time - started) / duration)
    const eased = ratio * (2 - ratio)
    for (const { group, target, rotation, from, angle } of moves) {
      group.position.lerpVectors(from, target, eased)
      group.rotation.y = THREE.MathUtils.lerp(angle, rotation, eased)
    }
    renderer.render(scene, camera)
    if (ratio < 1 && moves.length) {
      frameId = requestAnimationFrame(render)
    } else {
      moves = []
    }
  }

  function update(next, animate) {
    const nextBoxes = matchBoxes(previousBoxes, next.boxes)
    moves = []
    nextBoxes.forEach((cell, index) => {
      const crate = crates[index]
      crate.body.material = cell.onGoal ? onGoal : wood
      queue(crate.group, cell, animate && !controls.matches)
    })
    const dx = next.player.x - previousPlayer.x
    const dz = next.player.y - previousPlayer.y
    let rotation = actor.rotation.y
    if (dx || dz) {
      const target = Math.atan2(dx, dz)
      rotation += Math.atan2(Math.sin(target - rotation), Math.cos(target - rotation))
    }
    queue(actor, next.player, animate && !controls.matches, rotation)
    previousBoxes = nextBoxes
    previousPlayer = next.player
    started = performance.now()
    if (frameId) cancelAnimationFrame(frameId)
    frameId = requestAnimationFrame(render)
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = host
    if (!width || !height) return
    const aspect = width / height
    camera.updateMatrixWorld()
    const points = [
      [-board.width / 2, -0.3, -board.height / 2], [board.width / 2, -0.3, -board.height / 2],
      [-board.width / 2, -0.3, board.height / 2], [board.width / 2, -0.3, board.height / 2],
      [-board.width / 2, 1, -board.height / 2], [board.width / 2, 1, -board.height / 2],
      [-board.width / 2, 1, board.height / 2], [board.width / 2, 1, board.height / 2],
    ].map((corner) => new THREE.Vector3(...corner).applyMatrix4(camera.matrixWorldInverse))
    const xs = points.map((point) => point.x)
    const ys = points.map((point) => point.y)
    const halfHeight = Math.max((Math.max(...ys) - Math.min(...ys)) / 2,
      (Math.max(...xs) - Math.min(...xs)) / (2 * aspect)) * 1.11
    const centerY = (Math.max(...ys) + Math.min(...ys)) / 2
    const centerX = (Math.max(...xs) + Math.min(...xs)) / 2
    Object.assign(camera, {
      left: centerX - halfHeight * aspect, right: centerX + halfHeight * aspect,
      top: centerY + halfHeight, bottom: centerY - halfHeight, far: 90,
    })
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    renderer.render(scene, camera)
  }

  update(board, false)
  resize()
  const observer = new ResizeObserver(resize)
  observer.observe(host)
  return {
    update,
    dispose() {
      cancelAnimationFrame(frameId)
      observer.disconnect()
      renderer.domElement.removeEventListener('webglcontextlost', useFallback)
      renderer.domElement.remove()
      sun.shadow.dispose()
      resources.forEach((resource) => resource.dispose())
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}

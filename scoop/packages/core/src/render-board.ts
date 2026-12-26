import * as THREE from 'three'
import { buildCover } from './cover-scene'
import { buildLessonScene } from './lesson-scene'
import type { Diagram } from './diagram'
import { trace, traceAt } from './trace.mjs'

export function renderBoard(
  mount: HTMLDivElement,
  labels: HTMLDivElement,
  onPhase: (phase: number) => void,
  diagram?: Diagram,
) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  mount.append(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera()
  camera.position.set(12, 12.2, 12)
  camera.lookAt(0, 0.2, 0)
  scene.add(new THREE.HemisphereLight(0xffe5cc, 0x604839, 2.2))
  const light = new THREE.DirectionalLight(0xffe9d4, 3)
  light.position.set(-4, 9, 5)
  scene.add(light)

  const model = diagram ? buildLessonScene(scene, diagram) : buildCover(scene)

  const phases = diagram?.phases ?? trace
  const duration = diagram?.kind === 'trace' ? phases.length * 3400 : 13500
  let elapsed = 0
  let frame = 0
  let previous: number | undefined
  let previousPhase = -1
  let visible = true
  let playing = false

  function draw() {
    const state = traceAt(elapsed, phases, duration)
    const t = state.position * state.position * (3 - 2 * state.position)
    model.update(state.phase, t)
    if (state.phase !== previousPhase) {
      previousPhase = state.phase
      onPhase(state.phase)
    }
    renderer.render(scene, camera)
  }

  function tick(timestamp: number) {
    if (previous !== undefined) elapsed += timestamp - previous
    previous = timestamp
    draw()
    frame = requestAnimationFrame(tick)
  }

  function syncLoop() {
    cancelAnimationFrame(frame)
    previous = undefined
    if (playing && visible && !document.hidden) frame = requestAnimationFrame(tick)
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = mount
    if (!width || !height) return
    const aspect = width / height
    const horizontal = Math.max(model.scale, aspect * (diagram ? 2.85 : 3.55))
    camera.left = -horizontal
    camera.right = horizontal
    camera.top = horizontal / aspect
    camera.bottom = -camera.top
    camera.near = 0.1
    camera.far = 100
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    model.anchors.forEach((point, index) => {
      const anchor = point.clone().project(camera)
      const label = labels.children[index] as HTMLElement
      label.style.left = `${(anchor.x + 1) * 50}%`
      label.style.top = `${(1 - anchor.y) * 50}%`
    })
    draw()
  }

  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(mount)
  const viewportObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    syncLoop()
  })
  viewportObserver.observe(mount)
  document.addEventListener('visibilitychange', syncLoop)
  resize()

  return {
    inspect(index: number) {
      playing = false
      syncLoop()
      const start = phases[index - 1]?.end ?? 0
      elapsed = duration * (start + phases[index].end) / 2
      draw()
    },
    setPlaying(next: boolean) {
      playing = next
      syncLoop()
    },
    dispose() {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      viewportObserver.disconnect()
      document.removeEventListener('visibilitychange', syncLoop)
      const materials = new Set<THREE.Material>()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.GridHelper) {
          object.geometry.dispose()
          materials.add(object.material)
        }
      })
      materials.forEach((material) => material.dispose())
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}

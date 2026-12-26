import * as THREE from 'three'
import type { Diagram } from './diagram'

export function buildLessonScene(scene: THREE.Scene, diagram: Diagram) {
  function material(color: number) {
    return new THREE.MeshStandardMaterial({ color, roughness: 0.78 })
  }

  const frame = material(0x6f5145)
  const panel = material(0x443832)
  const slot = material(0x211c19)
  const data = material(0x92cab4)
  const amber = material(0xe5aa63)
  const privilege = material(0xcf7654)
  const idle = material(0x685044)
  const rails = material(0x967765)

  function mesh<M extends THREE.Material>(geometry: THREE.BufferGeometry, surface: M, x: number, y: number, z: number) {
    const object = new THREE.Mesh(geometry, surface)
    object.position.set(x, y, z)
    scene.add(object)
    return object
  }

  function box(w: number, h: number, d: number, x: number, y: number, z: number, surface: THREE.Material) {
    return mesh(new THREE.BoxGeometry(w, h, d), surface, x, y, z)
  }

  function disc(radius: number, height: number, y: number, surface: THREE.Material) {
    return mesh(new THREE.CylinderGeometry(radius, radius, height, 80), surface, 0, y, 0)
  }

  function rim(radius: number, width: number, y: number, surface: THREE.Material) {
    const ring = mesh(new THREE.TorusGeometry(radius, width, 8, 100), surface, 0, y, 0)
    ring.rotation.x = Math.PI / 2
    return ring
  }

  function strip(x: number, z: number, y: number, count = 4) {
    const pitch = 0.42
    return Array.from({ length: count }, (_, index) => {
      const cellX = x + (index - (count - 1) / 2) * pitch
      box(0.37, 0.045, 0.57, cellX, y, z, slot)
      return box(0.30, 0.10, 0.43, cellX, y + 0.051, z, data)
    })
  }

  function fill(cells: ReturnType<typeof strip>, count: number, surface = data) {
    cells.forEach((cell, index) => {
      cell.visible = index < count
      cell.material = surface
    })
  }

  const isometricGrid = new THREE.GridHelper(16, 24, 0x806252, 0x806252)
  isometricGrid.position.y = -0.14
  isometricGrid.material.transparent = true
  isometricGrid.material.opacity = 0.22
  isometricGrid.material.depthWrite = false
  scene.add(isometricGrid)

  if (diagram.kind === 'trace') {
    const spacing = diagram.nodes.length === 4 ? 2.65 : 3.42
    const positions = diagram.nodes.map((_, index) => {
      const offset = (index - (diagram.nodes.length - 1) / 2) * spacing
      return new THREE.Vector3(offset, 0, -offset * 0.62)
    })
    const tiles = positions.map(({ x, z }, index) => {
      const { component } = diagram.nodes[index]
      box(2.15, 0.16, 1.52, x, 0, z, frame)
      box(2.04, 0.13, 1.41, x, 0.145, z, panel)
      if (component === 'signal') return box(1.65, 0.05, 0.15, x, 0.27, z, rails)
      if (component === 'processor') {
        for (let pin = -3; pin <= 3; pin++) {
          box(0.09, 0.10, 0.23, x + pin * 0.19, 0.28, z - 0.51, rails)
          box(0.09, 0.10, 0.23, x + pin * 0.19, 0.28, z + 0.51, rails)
        }
        box(1.42, 0.24, 0.98, x, 0.39, z, slot)
        return box(1.22, 0.08, 0.80, x, 0.54, z, rails)
      }
      if (component === 'endpoint') {
        box(1.70, 0.63, 0.92, x, 0.52, z - 0.07, frame)
        box(1.52, 0.36, 0.045, x, 0.51, z + 0.41, slot)
        return box(0.76, 0.12, 0.14, x + 0.22, 0.51, z + 0.47, rails)
      }
      if (component === 'page') {
        box(1.66, 0.12, 1.16, x, 0.33, z, slot)
        box(1.56, 0.09, 1.11, x + 0.08, 0.45, z, frame)
        return box(1.62, 0.085, 1.05, x - 0.06, 0.54, z, rails)
      }
      if (component === 'queue') {
        box(1.74, 0.14, 0.10, x, 0.278, z + 0.39, rails)
        box(1.74, 0.14, 0.10, x, 0.278, z - 0.39, rails)
        for (const offset of [-0.52, 0, 0.52]) box(0.46, 0.06, 0.60, x + offset, 0.24, z, slot)
        return box(1.53, 0.09, 0.045, x, 0.37, z + 0.45, rails)
      }
      box(1.83, 0.045, 1.16, x, 0.24, z, slot)
      return box(1.68, 0.12, 1.00, x, 0.31, z, rails)
    })
    const signal = diagram.nodes.findIndex(({ component }) => component === 'signal')
    const segments = signal > 0 && signal < positions.length - 1
      ? [link(positions[signal - 1], positions[signal]), link(positions[signal], positions[signal + 1])]
      : []
    const pulse = new THREE.MeshStandardMaterial({ color: 0xd87850, emissive: 0x9f3818 })
    const markers = positions.map(({ x, z }) => box(1.78, 0.055, 0.09, x, 0.23, z + 0.64, rails))
    return {
      anchors: positions.map((point) => point.clone().setY(1.48)),
      scale: diagram.nodes.length > 2 ? 5.85 : 4.35,
      update(phase: number, t: number) {
        const before = diagram.phases[phase - 1]
        const after = diagram.phases[phase]
        if (segments.length) {
          const packet = after.readings[signal]
          const direction = packet.startsWith('→') ? 1 : packet.startsWith('←') ? -1 : 0
          segments.forEach((activate) => activate(direction, data))
        }
        pulse.emissiveIntensity = 0.28 + 0.5 * Math.sin(Math.PI * t)
        tiles.forEach((tile, index) => {
          const changed = before && before.readings[index] !== after.readings[index]
          tile.material = changed ? pulse : data
          markers[index].material = changed ? pulse : rails
        })
      },
    }
  }

  if (diagram.kind === 'rings') {
    disc(3.48, 0.25, 0, frame)
    disc(3.37, 0.17, 0.19, panel)
    const userBand = rim(3.04, 0.18, 0.31, data)
    rim(2.43, 0.025, 0.3, rails)
    rim(1.82, 0.025, 0.31, rails)
    disc(1.24, 0.27, 0.37, frame)
    const kernelBand = rim(1.12, 0.095, 0.56, privilege)
    disc(1.035, 0.065, 0.535, slot)

    // Both instruction strips describe the same core, at two privilege levels.
    const appInstructions = strip(-2.07, 1.86, 0.38, 3)
    const cpuRegisters = strip(0, 0, 0.59, 4)
    const modeLamp = box(0.35, 0.14, 0.19, 0, 0.65, 0.68, idle)
    return {
      anchors: [new THREE.Vector3(-2.15, 1.08, 1.86), new THREE.Vector3(0.29, 1.75, -0.30)],
      scale: 4.65,
      update(phase: number, t: number) {
        const { state, active } = diagram.phases[phase]
        const user = active === 0
        userBand.material = user ? data : idle
        kernelBand.material = user ? idle : privilege
        modeLamp.material = user ? data : privilege
        appInstructions.forEach((cell, index) => {
          cell.material = user && index === Math.min(2, Math.floor(t * 3)) ? data : frame
        })
        fill(cpuRegisters, state === 'kernel-entry' ? 1 : state === 'kernel-result' || state === 'user-return' ? 4 : 0, privilege)
      },
    }
  }

  const stops = [-1, 0, 1].map((i) => new THREE.Vector3(i * 3.42, 0, -i * 1.45))
  const anchors = stops.map((position) => position.clone().setY(1.84))

  // A shared base gives every assembly and connection a visible contact plane.
  for (const { x, z } of stops) {
    box(2.55, 0.22, 2.2, x, 0, z, frame)
    box(2.44, 0.13, 2.09, x, 0.17, z, panel)
  }

  function link(a: THREE.Vector3, b: THREE.Vector3) {
    const start = a.clone().lerp(b, 0.29).setY(0.06)
    const end = a.clone().lerp(b, 0.71).setY(0.06)
    const center = start.clone().lerp(end, 0.5)
    const length = start.distanceTo(end)
    const axis = end.clone().sub(start).normalize()
    const bed = box(length, 0.17, 0.39, center.x, center.y, center.z, frame)
    bed.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), axis)
    const signal = box(length - 0.10, 0.045, 0.12, center.x, 0.164, center.z, rails)
    signal.quaternion.copy(bed.quaternion)
    const arrow = mesh(new THREE.ConeGeometry(0.13, 0.29, 4), rails, center.x, 0.195, center.z)
    return (direction: -1 | 0 | 1, surface = amber) => {
      signal.material = direction === 0 ? rails : surface
      arrow.visible = direction !== 0
      arrow.material = surface
      arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.clone().multiplyScalar(direction || 1))
    }
  }

  const leftLink = link(stops[0], stops[1])
  const rightLink = link(stops[1], stops[2])
  const [left, middle, right] = stops

  function storage({ x, z }: THREE.Vector3) {
    box(1.82, 0.43, 1.51, x, 0.45, z, frame)
    box(1.71, 0.12, 1.33, x, 0.72, z, panel)
    for (const offset of [-0.41, 0.41]) {
      box(0.68, 0.07, 0.57, x + offset, 0.81, z - 0.10, slot)
    }
    box(1.31, 0.07, 0.15, x, 0.82, z + 0.46, rails)
    return box(0.26, 0.12, 0.14, x + 0.50, 0.69, z + 0.75, idle)
  }

  if (diagram.kind === 'layers') {
    // A screen with a separate app-buffer tray, exposed so its empty/full state is visible.
    box(1.8, 1.13, 0.16, left.x, 0.95, left.z - 0.38, frame)
    box(1.56, 0.89, 0.03, left.x, 0.96, left.z - 0.28, slot)
    const cursor = box(0.99, 0.10, 0.04, left.x, 1.15, left.z - 0.25, idle)
    const app = strip(left.x, left.z + 0.45, 0.36)
    box(2.04, 0.28, 1.58, middle.x, 0.39, middle.z, frame)
    box(1.98, 0.13, 1.43, middle.x, 0.59, middle.z, panel)
    const cache = strip(middle.x, middle.z + 0.16, 0.68)
    const drive = storage(right)
    return {
      anchors, scale: 5.69,
      update(phase: number, t: number) {
        const { state } = diagram.phases[phase]
        const copying = state === 'warm-copy' || state === 'cold-copy'
        const cached = copying || state === 'warm-request' || state === 'cache-filled'
        fill(cache, cached ? 4 : 0)
        fill(app, copying ? Math.min(4, 1 + Math.floor(t * 7)) : 0)
        cursor.material = copying ? data : state === 'device-read' ? amber : idle
        drive.material = state === 'device-read' ? amber : state === 'cache-filled' ? data : idle
        leftLink(copying ? -1 : phase === 0 ? 1 : 0, copying ? data : amber)
        rightLink(state === 'device-read' ? 1 : state === 'cache-filled' ? -1 : 0, cached ? data : amber)
      },
    }
  }

  const drive = storage(left)
  // The controller's latch occupies a visible slot only while the IRQ needs service.
  box(1.85, 0.40, 1.50, middle.x, 0.45, middle.z, frame)
  box(1.64, 0.13, 1.24, middle.x, 0.70, middle.z, panel)
  const irqLatch = strip(middle.x, middle.z, 0.805, 1)
  // CPU instruction cells show work continuing on either side of the interrupt.
  for (let i = -4; i <= 4; i++) {
    box(0.077, 0.13, 0.37, right.x + i * 0.20, 0.40, right.z + 0.77, rails)
    box(0.077, 0.13, 0.37, right.x + i * 0.20, 0.40, right.z - 0.77, rails)
  }
  box(2.05, 0.32, 1.49, right.x, 0.54, right.z, frame)
  box(1.94, 0.13, 1.35, right.x, 0.77, right.z, panel)
  const instructions = strip(right.x, right.z, 0.866)
  return {
    anchors, scale: 5.69,
    update(phase: number, t: number) {
      const { state } = diagram.phases[phase]
      const pending = state === 'irq-pending'
      const servicing = state === 'irq-handler'
      fill(irqLatch, pending || servicing ? 1 : 0, pending ? amber : privilege)
      drive.material = pending ? amber : state === 'io-running' ? idle : data
      leftLink(pending ? 1 : 0)
      rightLink(servicing ? 1 : 0, privilege)
      const executing = Math.min(3, Math.floor(t * (pending ? 2 : 4)))
      instructions.forEach((cell, index) => {
        cell.material = index === executing ? servicing ? privilege : data : idle
      })
    },
  }
}

import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { trace } from './trace.mjs'

const stops = [
  new THREE.Vector3(-3.65, 0.86, 0.52),
  new THREE.Vector3(0, 0.86, 0),
  new THREE.Vector3(3.67, 0.86, -0.55),
]

export function buildCover(scene: THREE.Scene) {
  const pcb = new THREE.MeshStandardMaterial({ color: 0x2d2724, roughness: 0.79 })
  const recessed = new THREE.MeshStandardMaterial({ color: 0x191716, roughness: 0.76 })
  const metal = new THREE.MeshStandardMaterial({ color: 0xbc835e, metalness: 0.48, roughness: 0.45 })
  const ceramic = new THREE.MeshStandardMaterial({ color: 0x4d4037, roughness: 0.66 })
  const orange = new THREE.MeshStandardMaterial({ color: 0xb55932, roughness: 0.66 })
  const green = new THREE.MeshStandardMaterial({ color: 0x47695d, roughness: 0.68 })
  const ink = new THREE.MeshBasicMaterial({ color: 0xf7c192 })
  const copper = new THREE.MeshBasicMaterial({ color: 0x9d674b })
  const quietTrace = new THREE.MeshBasicMaterial({ color: 0x5b463a })
  const pulse = new THREE.MeshBasicMaterial({ color: 0xffd194 })

  function block(width: number, height: number, depth: number, x: number, y: number, z: number, material: THREE.Material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material)
    mesh.position.set(x, y, z)
    scene.add(mesh)
    return mesh
  }

  function line(points: THREE.Vector3[], material: THREE.Material, radius = 0.019) {
    for (let i = 1; i < points.length; i++) {
      const start = points[i - 1]
      const end = points[i]
      const part = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, start.distanceTo(end), 5), material)
      part.position.copy(start).lerp(end, 0.5)
      part.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize())
      scene.add(part)
    }
  }

  block(11.15, 0.24, 5.75, 0, -0.43, 0, recessed)
  block(11.25, 0.055, 5.85, 0, -0.28, 0, metal)
  block(11.05, 0.23, 5.65, 0, -0.14, 0, pcb)
  const boardY = 0
  function track(points: [number, number][], material = quietTrace) {
    line(points.map(([x, z]) => new THREE.Vector3(x, boardY, z)), material)
  }

  for (const side of [-1, 1]) {
    track([[-5.36, side * 2.34], [-5.02, side * 2.67], [5.02, side * 2.67], [5.36, side * 2.34]], copper)
    for (let i = 0; i < 8; i++) {
      const x = -4.8 + i * 0.47
      track([[x, side * 2.42], [x + 0.5, side * 1.92], [x + 0.5, side * (0.95 + (i % 3) * 0.15)]])
      track([[-x, side * 2.42], [-x - 0.5, side * 1.92], [-x - 0.5, side * (0.83 + (i % 3) * 0.16)]])
      block(0.13, 0.025, 0.13, x, 0.012, side * 2.42, copper)
      block(0.13, 0.025, 0.13, -x, 0.012, side * 2.42, copper)
    }
  }

  for (const zOffset of [-0.15, 0, 0.15]) {
    track(stops.flatMap(({ x, z }, i) => i === 0 ? [[x, z + zOffset]] : [[x - 1.55, z + 0.57 + zOffset], [x - 0.98, z + zOffset], [x, z + zOffset]]) as [number, number][], copper)
  }

  for (const x of [-5.14, 5.14]) {
    for (const z of [-2.35, 2.35]) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 16), metal)
      screw.position.set(x, 0.02, z)
      scene.add(screw)
      block(0.142, 0.013, 0.027, x, 0.05, z, recessed)
    }
  }

  stops.forEach(({ x, z }, index) => {
    const size = index === 1 ? 2.05 : 1.69
    block(size + 0.23, 0.2, size + 0.23, x, 0.1, z, recessed)
    const pins = index === 1 ? 9 : 7
    for (let pin = 0; pin < pins; pin++) {
      const offset = (pin - (pins - 1) / 2) * 0.21
      for (const side of [-1, 1]) {
        block(0.1, 0.095, 0.41, x + offset, 0.16, z + side * size * 0.51, metal)
        block(0.41, 0.095, 0.1, x + side * size * 0.51, 0.16, z + offset, metal)
      }
    }
    block(size, index === 1 ? 0.37 : 0.27, size, x, 0.32, z, ceramic)
    block(size - 0.19, 0.12, size - 0.19, x, 0.55, z, [ceramic, orange, green][index])
    if (index === 0) {
      // An application window etched into the top of the chip.
      block(1.03, 0.018, 0.78, x, 0.62, z, copper)
      block(0.94, 0.022, 0.65, x, 0.635, z + 0.038, recessed)
      block(0.23, 0.024, 0.045, x - 0.14, 0.652, z - 0.07, ink)
      block(0.46, 0.024, 0.045, x - 0.02, 0.652, z + 0.1, metal)
    } else if (index === 1) {
      block(1.17, 0.11, 1.17, x, 0.645, z, metal)
      block(0.97, 0.07, 0.97, x, 0.72, z, recessed)
      for (const dx of [-0.21, 0.21]) {
        for (const dz of [-0.21, 0.21]) block(0.33, 0.04, 0.33, x + dx, 0.77, z + dz, orange)
      }
    } else {
      for (const dz of [-0.35, 0, 0.35]) {
        block(1.03, 0.035, 0.18, x, 0.63, z + dz, recessed)
        block(0.13, 0.04, 0.055, x + 0.34, 0.654, z + dz, ink)
      }
    }
  })

  for (const [x, z] of [[-2.2, 1.5], [-1.8, 1.5], [1.7, -1.7], [2.1, -1.7], [2.5, -1.7], [4.45, 1.65], [-4.45, -1.7]]) {
    block(0.28, 0.18, 0.5, x, 0.11, z, metal)
    block(0.23, 0.19, 0.32, x, 0.12, z, recessed)
  }

  // Batch the static components by material so playback only moves the signal.
  const staticParts = new Map<THREE.Material, THREE.Mesh<THREE.BufferGeometry, THREE.Material>[]>()
  for (const object of scene.children) {
    if (!(object instanceof THREE.Mesh)) continue
    const parts = staticParts.get(object.material) ?? []
    parts.push(object)
    staticParts.set(object.material, parts)
  }
  for (const [material, parts] of staticParts) {
    for (const part of parts) {
      part.updateMatrix()
      part.geometry.applyMatrix4(part.matrix)
    }
    const geometry = mergeGeometries(parts.map((part) => part.geometry))
    if (!geometry) continue
    scene.add(new THREE.Mesh(geometry, material))
    for (const part of parts) {
      scene.remove(part)
      part.geometry.dispose()
    }
  }

  const signal = block(0.22, 0.17, 0.22, 0, 0.88, 0, pulse)
  signal.rotation.y = Math.PI / 4
  const signalLight = new THREE.PointLight(0xffa756, 3.5, 1.8)
  scene.add(signalLight)

  return {
    anchors: stops.map(({ x, z }) => new THREE.Vector3(x, 1.9, z)),
    scale: 6.45,
    update(phase: number, t: number) {
      const { from, to } = trace[phase]
      signal.position.lerpVectors(stops[from], stops[to], t)
      signal.position.y += 0.2 + Math.sin(Math.PI * t) * 0.25
      signalLight.position.copy(signal.position)
    },
  }
}

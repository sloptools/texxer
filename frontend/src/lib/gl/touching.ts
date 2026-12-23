import * as THREE from 'three'

// Which islands meet at an edge or corner, by the vertices their faces share.
export function touching(meshes: THREE.Mesh[], nrm: Float32Array, size: number, diag: number): Map<number, Set<number>> {
  const eps = diag * 1e-5
  const at = new Map<string, Set<number>>()
  const p = new THREE.Vector3()

  const islandAt = (u: number, v: number) => {
    const x = Math.min(size - 1, Math.max(0, Math.floor(u * size)))
    const y = Math.min(size - 1, Math.max(0, Math.floor(v * size)))
    const i = (y * size + x) * 4
    return nrm[i] || nrm[i + 1] || nrm[i + 2] ? nrm[i + 3] : -1
  }

  for (const mesh of meshes) {
    const { position, uv } = mesh.geometry.attributes
    const index = mesh.geometry.index
    if (!uv) continue
    const count = index?.count ?? position.count
    for (let f = 0; f + 2 < count; f += 3) {
      const corners = [f, f + 1, f + 2].map((i) => index?.getX(i) ?? i)
      const mean = (axis: 'getX' | 'getY') => corners.reduce((sum, c) => sum + uv[axis](c), 0) / 3
      const island = islandAt(mean('getX'), mean('getY'))
      if (island < 0) continue
      for (const c of corners) {
        p.fromBufferAttribute(position, c).applyMatrix4(mesh.matrixWorld).divideScalar(eps).round()
        const key = `${p.x},${p.y},${p.z}`
        const here = at.get(key)
        if (here) here.add(island)
        else at.set(key, new Set([island]))
      }
    }
  }

  const out = new Map<number, Set<number>>()
  for (const here of at.values()) {
    if (here.size < 2) continue
    for (const a of here) {
      const list = out.get(a) ?? new Set()
      out.set(a, list)
      for (const b of here) if (a !== b) list.add(b)
    }
  }
  return out
}

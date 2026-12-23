import * as THREE from 'three'
import { store } from './store.svelte'
import { tools } from './tools.svelte'

// Texels a row of the lookup texture; islands past it continue in the next row.
export const selectionWidth = 4096

// The picked surfaces the brush keeps to. Only for the moment: it isn't saved, isn't
// undone and goes with the model.
class Selection {
  // Islands; a part is all of its islands.
  picked = $state.raw<ReadonlySet<number>>(new Set())
  // Which part each island belongs to.
  private partOf = new Map<number, number>()
  private neighbours: Map<number, Set<number>> | undefined
  private model: unknown

  // Set by the viewport: which islands meet at an edge or corner.
  touching: () => Map<number, Set<number>> = () => new Map()

  readonly texture = $derived.by(() => {
    if (!this.picked.size) return null
    const rows = Math.floor(Math.max(...this.picked) / selectionWidth) + 1
    const data = new Uint8Array(selectionWidth * rows)
    for (const i of this.picked) data[i] = 255
    const t = new THREE.DataTexture(data, selectionWidth, rows, THREE.RedFormat)
    t.needsUpdate = true
    return t
  })

  // Takes over a bake's surfaces; another model starts without a selection.
  setBake(model: unknown, pos: Float32Array, nrm: Float32Array) {
    if (model !== this.model) this.clear()
    this.model = model
    this.neighbours = undefined
    this.partOf.clear()
    for (let i = 0; i < nrm.length; i += 4) {
      if (nrm[i] || nrm[i + 1] || nrm[i + 2]) this.partOf.set(nrm[i + 3], pos[i + 3])
    }
  }

  // The islands a click on this one takes: its whole part, or itself.
  unit(island: number, single: boolean): number[] {
    if (single || store.onePart) return [island]
    const part = this.partOf.get(island)
    return [...this.partOf].filter(([, p]) => p === part).map(([i]) => i)
  }

  set(islands: number[], on: boolean) {
    if (islands.every((i) => this.picked.has(i) === on)) return
    const next = new Set(this.picked)
    for (const i of islands) on ? next.add(i) : next.delete(i)
    this.picked = next
  }

  clear() {
    if (this.picked.size) this.picked = new Set()
  }

  private get rest() {
    return [...this.partOf.keys()].filter((i) => !this.picked.has(i))
  }

  invert() {
    this.picked = new Set(this.rest)
  }

  grow() {
    this.set(this.around(this.picked), true)
  }

  shrink() {
    this.set(this.around(this.rest), false)
  }

  private around(islands: Iterable<number>): number[] {
    this.neighbours ??= this.touching()
    return [...islands].flatMap((i) => [...(this.neighbours!.get(i) ?? [])])
  }

  // Into the selected layer's surfaces mask, in place of what it held.
  toMask() {
    if (!this.picked.size) return
    const at = store.ensureMask('surfaces')
    if (at < 0) return

    const open = new Set(this.rest.map((i) => this.partOf.get(i)!))
    const parts = new Set<number>()
    const islands: number[] = []
    for (const i of this.picked) {
      const part = this.partOf.get(i)
      if (part === undefined) continue
      if (store.onePart || open.has(part)) islands.push(i)
      else parts.add(part)
    }
    const mask = store.layer!.masks[at]
    mask.parts = [...parts]
    mask.islands = islands
    store.say(`${store.layer!.name} shows on the selection`)
  }

  // Paints all of it into the selected layer, or empties it.
  fill(erase = false) {
    const paint = store.paint
    if (!paint || !this.picked.size) return
    const at = store.ensureMask('paint')
    if (at < 0) return
    const l = store.layer!
    const id = l.masks[at].paint
    if (!paint.ready(id)) {
      store.say('the painted mask is still loading, try again')
      return
    }
    if (!erase) tools.keepColor()
    const before = paint.read(id)
    paint.fill(id, -1, l.paintColors ? new THREE.Color(tools.brush.color).convertLinearToSRGB() : undefined, erase)
    store.pushPaint(id, before, paint.read(id))
    paint.changed(id)
  }
}

export const selection = new Selection()

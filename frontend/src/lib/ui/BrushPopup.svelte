<script lang="ts">
  import { store } from '../store.svelte'
  import { tools } from '../tools.svelte'
  import BrushSettings from './BrushSettings.svelte'

  let { x, y }: { x: number; y: number } = $props()

  // Kept inside the window, also when the grunge maps fold out.
  let width = $state(0)
  let height = $state(0)
  const left = $derived(Math.max(4, Math.min(x + 12, innerWidth - width - 4)))
  const top = $derived(Math.max(4, Math.min(y - 24, innerHeight - height - 4)))

  const close = () => (tools.popup = null)

  // Taking a color needs the model.
  $effect(() => {
    if (store.sampling) close()
  })
</script>

<div class="backdrop" role="presentation" onpointerdown={close} oncontextmenu={(e) => e.preventDefault()}></div>
<div class="pop" role="dialog" aria-label="Brush" bind:offsetWidth={width} bind:offsetHeight={height} style:left="{left}px" style:top="{top}px">
  <div class="caps">brush · {store.layer?.name ?? 'no layer'}</div>
  <BrushSettings />
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 30;
  }
  .pop {
    position: fixed;
    z-index: 31;
    display: flex;
    flex-direction: column;
    gap: 6px;
    width: 286px;
    padding: 12px 14px 14px;
    border: 1px solid var(--line);
    border-radius: 8px;
    background: var(--panel);
    box-shadow: 0 10px 30px rgb(0 0 0 / 0.35);
  }
</style>

<script lang="ts">
  import Icon from '../Icon.svelte'
  import { store } from '../store.svelte'
  import { brushPresets, tools } from '../tools.svelte'
  import ColorField from './ColorField.svelte'
  import GrungePicker from './GrungePicker.svelte'
  import Seg from './Seg.svelte'
  import Slider from './Slider.svelte'
  import Toggle from './Toggle.svelte'

  const presets = Object.keys(brushPresets).map((name): [string, string] => [name, name])
  const kinds: [boolean, string][] = [
    [false, 'soft'],
    [true, 'pixel'],
  ]
  const targets: [boolean, string][] = [
    [false, 'mask'],
    [true, 'colors'],
  ]

  const colors = $derived(!!store.layer?.paintColors)
</script>

<!-- The brush's settings, in the panel and in the popup at the cursor. -->
<Seg value={tools.preset} options={presets} onchange={(name) => tools.usePreset(name)} />
<div class="toggles">
  <Toggle on={tools.brush.erase} icon="erase" label="erase" key="E" title="Erase (E, or hold ⌥)" onclick={() => (tools.brush.erase = !tools.brush.erase)} />
  <Toggle on={tools.mirror} icon="mirror" label="mirror x" key="X" title="Mirror across x (X)" onclick={() => tools.toggleMirror()} />
</div>
{#if store.layer}
  <div class="target" title="mask: where the layer shows; colors: many in one layer">
    <span>paints</span>
    <Seg value={colors} options={targets} onchange={(on) => on !== colors && store.setColorSource(on ? 'paint' : 'layer')} />
  </div>
{/if}
{#if colors && store.layer}
  <div class="brushcolor">
    <div class="field"><ColorField bind:value={tools.brush.color} /></div>
    <button class="pipette" class:on={store.sampling} title="Take the brush color from the model (K)" onclick={() => (store.sampling = !store.sampling)}><Icon name="pipette" size={11} /></button>
  </div>
  {#if store.layer.brushColors?.length}
    <div class="swatches">
      {#each store.layer.brushColors as c}
        <button class="swatch" class:on={c === tools.brush.color.toLowerCase()} style:background={c} title={c} onclick={() => (tools.brush.color = c)} aria-label={c}></button>
      {/each}
      <button class="clear" title="Forget the painted colors; the palette stops keeping them" onclick={() => store.layer && (store.layer.brushColors = [])}>clear</button>
    </div>
  {/if}
{/if}
<Seg value={tools.brush.pixel} options={kinds} onchange={(v) => (tools.brush.pixel = v)} />
{#if tools.brush.pixel}
  <Slider label="pixels" bind:value={tools.brush.pixels} min={1} max={16} step={1} digits={0} def={1} />
{:else}
  <Slider label="size" bind:value={tools.brush.size} min={0.002} max={0.3} step={0.001} digits={3} def={0.03} />
  <Slider label="hardness" bind:value={tools.brush.hard} def={0.7} />
{/if}
<Slider label="strength" bind:value={tools.brush.strength} def={1} />
<div class="caps sub">grunge · revealed by strength</div>
<GrungePicker value={tools.brush.map} onpick={(name) => (tools.brush.map = name)} none />
{#if tools.brush.map}
  <Slider label="scale" bind:value={tools.brush.mapScale} min={1} max={12} step={0.5} digits={1} def={3} />
{/if}

<style>
  .toggles {
    display: flex;
    gap: 4px;
  }
  .target {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font: 12px var(--mono);
    color: var(--dim);
  }
  .brushcolor {
    display: flex;
    gap: 6px;
    align-items: center;
  }
  .field {
    flex: 1;
    min-width: 0;
  }
  .pipette {
    display: grid;
    place-items: center;
    flex: none;
    width: 28px;
    height: 28px;
    padding: 0;
    border: 1px solid var(--line);
    border-radius: 6px;
    background: var(--bg);
    color: var(--dim);
  }
  .pipette.on {
    border-color: var(--accent);
    color: var(--accent);
  }
  .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    align-items: center;
  }
  .swatch {
    width: 18px;
    height: 18px;
    padding: 0;
    border: 1px solid var(--line);
    border-radius: 4px;
  }
  .swatch.on {
    border-color: var(--strong);
  }
  .clear {
    margin-left: 4px;
    padding: 0;
    border: 0;
    background: none;
    font: 10px var(--mono);
    color: var(--faint);
  }
  .clear:hover {
    color: var(--strong);
  }
  .sub {
    margin-top: 4px;
    font-size: 10px;
    color: var(--faint);
  }
</style>

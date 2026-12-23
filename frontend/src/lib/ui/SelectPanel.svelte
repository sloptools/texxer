<script lang="ts">
  import { store } from '../store.svelte'
  import { selection } from '../selection.svelte'
  import HelpLink from './HelpLink.svelte'

  const count = $derived(selection.picked.size)
  const none = $derived(!count)
</script>

<div class="section">
  <div class="caps">selection · {none ? 'nothing' : count + (count === 1 ? ' surface' : ' surfaces')} <HelpLink page="brush-stamps" /></div>
  <div class="note">
    {#if store.onePart}click or drag over surfaces{:else}click or drag over parts, ⇧ single surfaces{/if}. The brush then only paints there.
  </div>
  <div class="row">
    <button disabled={none} title="Everything else instead (⌘I)" onclick={() => selection.invert()}>invert <kbd>⌘I</kbd></button>
    <button disabled={none} title="Select nothing (⌘D)" onclick={() => selection.clear()}>clear <kbd>⌘D</kbd></button>
  </div>
  <div class="row">
    <button disabled={none} title="Let go of the surfaces at the border ([)" onclick={() => selection.shrink()}>shrink <kbd>[</kbd></button>
    <button disabled={none} title="Add the surfaces that touch it (])" onclick={() => selection.grow()}>grow <kbd>]</kbd></button>
  </div>
  <div class="caps sub">{store.layer?.name ?? 'no layer'}</div>
  <div class="row">
    <button disabled={none || !store.layer} title="Paint all of it into the layer (G)" onclick={() => selection.fill()}>fill <kbd>G</kbd></button>
    <button disabled={none || !store.layer} title="Empty the layer's paint there (E)" onclick={() => selection.fill(true)}>empty <kbd>E</kbd></button>
  </div>
  <div class="row">
    <button disabled={none || !store.layer} title="The layer's surfaces mask becomes the selection" onclick={() => selection.toMask()}>as mask</button>
  </div>
</div>

<style>
  .section {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 12px 14px 14px;
    border-bottom: 1px solid var(--line);
  }
  .note {
    font-size: 11px;
    color: var(--faint);
  }
  .sub {
    margin-top: 4px;
    font-size: 10px;
    color: var(--faint);
  }
  .row {
    display: flex;
    gap: 6px;
  }
  button {
    display: flex;
    flex: 1;
    justify-content: space-between;
    align-items: center;
    height: 26px;
    padding: 0 9px;
    border: 1px solid var(--line);
    border-radius: 6px;
    background: var(--raised);
    font: 12px var(--mono);
    color: var(--dim);
  }
  button:hover:not(:disabled) {
    color: var(--strong);
  }
  button:disabled,
  kbd {
    color: var(--faint);
  }
</style>

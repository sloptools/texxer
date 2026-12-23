<script lang="ts">
  import Icon, { type IconName } from '../Icon.svelte'

  let { on, icon, label, key, title, onclick }: { on: boolean; icon: IconName; label: string; key: string; title: string; onclick: () => void } = $props()
</script>

<button class:on {title} {onclick}><Icon name={icon} size={11} />{label}<kbd>{key}</kbd></button>

<style>
  button {
    display: flex;
    gap: 6px;
    align-items: center;
    height: 24px;
    padding: 0 8px;
    border: 1px solid var(--line);
    border-radius: 6px;
    background: var(--bg);
    font: 12px var(--mono);
    color: var(--dim);
  }
  button:hover {
    color: var(--strong);
  }
  button.on {
    border-color: var(--accent);
    color: var(--accent);
  }
  kbd {
    color: var(--faint);
  }
</style>

<script lang="ts">
  import type { PageProps } from './$types';

  let { data, form }: PageProps = $props();
</script>

<svelte:head>
  <title>本機驗證 · TRKI-2 練習</title>
</svelte:head>

<main>
  <header>
    <p class="product"><span aria-hidden="true"></span>TRKI-2 練習</p>
    <h1>本機驗證</h1>
    <p>檢查測試記錄可唔可以保留，同埋測試音訊可唔可以播放同跳播。</p>
  </header>

  <section aria-labelledby="history">
    <div class="section-top">
      <div>
        <h2 id="history">儲存記錄</h2>
        <p>每次儲存都會新增一筆測試記錄。</p>
      </div>
      <form method="POST" action="?/append">
        <input type="hidden" name="operationId" value={data.operationId} />
        <button type="submit">新增測試記錄</button>
      </form>
    </div>
    {#if form?.message}<p role="alert">{form.message}</p>{/if}
    {#if data.entries.length}
      <ol aria-label="測試記錄清單">
        {#each data.entries as entry (entry.id)}
          <li>
            <time datetime={entry.createdAt}>{entry.createdAt.replace('T', ' ').slice(0, 19)} UTC</time>
            <code>{entry.id}</code>
          </li>
        {/each}
      </ol>
    {:else}
      <p class="empty">暫時未有測試記錄。</p>
    {/if}
  </section>

  <section aria-labelledby="audio">
    <h2 id="audio">音訊播放</h2>
    <p id="audio-description">呢段合成雜聲可以用嚟試播、暫停同跳去其他位置。</p>
    <audio controls preload="none" src="/media/proof.mp3"
      aria-labelledby="audio" aria-describedby="audio-description"></audio>
  </section>
</main>

<style>
  :global(html) {
    color-scheme: light dark;
    background: light-dark(#edf4f1, #101c1b);
    color: light-dark(#142b28, #e1efeb);
    font: 1rem/1.6 system-ui, sans-serif;
  }

  :global(body) { margin: 0; }

  main {
    --muted: light-dark(#435f59, #a9c4bd);
    --line: light-dark(#cadbd5, #3a5550);
    --accent: light-dark(#07594e, #a5e5d6);
    margin-inline: auto;
    max-width: 46rem;
    padding: clamp(2rem, 8vi, 5rem) 1rem 3rem;
  }

  header { margin-bottom: 2rem; }
  p, h1, h2 { margin: 0; }
  header > p:last-child, section p { color: var(--muted); }

  .product {
    display: flex;
    align-items: center;
    gap: .55rem;
    color: var(--accent);
    font-weight: 700;
  }

  .product span { width: .65rem; height: .65rem; border-radius: 50%; background: currentColor; }
  h1 { font-size: clamp(2.35rem, 7vi, 4rem); line-height: 1.15; margin-block: .6rem; }
  h2 { font-size: 1.3rem; }

  section {
    background: light-dark(#fff, #1a2a27);
    padding: clamp(1rem, 4vi, 1.6rem);
    border: 1px solid var(--line);
    border-radius: 1rem;
    margin-top: 1rem;
  }

  .section-top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: .8rem 1rem; }

  button {
    padding: .6rem 1rem;
    min-height: 2.75rem;
    color: light-dark(#fff, #102621);
    background: var(--accent);
    border: 1px solid transparent;
    border-radius: .55rem;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }

  button:hover { text-decoration: underline; }
  button:focus-visible, audio:focus-visible { outline: 3px solid var(--accent); outline-offset: 4px; }
  ol { margin: 1rem 0 0; padding-inline-start: 1.65rem; }
  li { border-top: 1px solid var(--line); padding-block: .55rem; }
  time, code { display: block; overflow-wrap: anywhere; }
  time { font-weight: 600; }
  code { color: var(--muted); }
  .empty { border-top: 1px solid var(--line); padding-top: .8rem; margin-top: 1rem; }
  audio { display: block; width: 100%; margin-top: 1rem; }
</style>

<script lang="ts">
  import { allTrials, getTrials, type Trial } from '../lib/trials/trials';
  import Matcher from '../components/Matcher.svelte';
  import { getContext, onMount, tick } from 'svelte';
  import { page } from '$app/stores';
  import type { Writable } from 'svelte/store';
  import type { Options } from '$lib/options';

  export let data;

  const options = getContext<Writable<Options>>('options');

  $: matchOnce = $options.matchOnce;

  // binding trial components below invalidates data, so go through a string to avoid creating new trials in a loop
  $: joinedTrialNames = data.trialNames.join(',');
  $: trials = getCurrentTrials(joinedTrialNames);
  function getCurrentTrials(joinedNames: string): Trial[] {
    return joinedNames ? getTrials(joinedNames.split(',')) : allTrials;
  }

  let trialsLoaded = false;

  onMount(async () => {
    await tick();
    trialsLoaded = true;
  });
</script>

<div class="all-trials-container">
  {#each trials as trial}
    <a href="/{trial.name}{$page.url.search}">
      <svelte:component this={trial.trialType} bind:this={trial.trialComponent} {trial} />
    </a>
  {/each}
</div>

<div class="matcher-container">
  {#if trialsLoaded}
    {#each trials as trial}
      <a href="/{trial.name}{$page.url.search}">
        <Matcher element={trial.trialComponent?.getTrialElement()} {trial} {matchOnce} />
      </a>
      {#if $options.showBasis}
        <Matcher
          element={trial.trialComponent?.getTrialElement()}
          trial={undefined}
          isBasis={true}
          {matchOnce}
        />
        {#each trial.trialComponent?.getContainers() ?? [] as container}
          <Matcher
            element={container}
            trial={undefined}
            {matchOnce}
            isBasis={true}
            isContainer={true}
          />
        {/each}
      {/if}
    {/each}
  {/if}
</div>

<style lang="scss">
  a {
    width: fit-content;
    height: fit-content;
    text-decoration: none;
  }

  .all-trials-container {
    position: absolute;
    top: 14em;
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 2em;
  }

  .matcher-container {
    position: fixed;
    transform: translateZ(1px);
  }
</style>

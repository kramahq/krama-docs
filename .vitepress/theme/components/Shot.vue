<script setup lang="ts">
import { withBase } from 'vitepress';
// A screenshot in a guide: the light capture in light mode, the dark capture in dark mode.
defineProps<{ name: string; alt: string; caption: string; w: number; h: number }>();
</script>

<template>
  <figure class="k-shot" :class="{ 'k-shot-tall': Number(h) > Number(w) }">
    <a :href="withBase(`/screens/${name}-light.webp`)" class="k-shot-light" target="_blank" rel="noopener" aria-label="Open the full-size screenshot">
      <img :src="withBase(`/screens/${name}-light.webp`)" :alt="alt" :width="w" :height="h" loading="lazy" decoding="async" />
    </a>
    <a :href="withBase(`/screens/${name}-dark.webp`)" class="k-shot-dark" target="_blank" rel="noopener" aria-label="Open the full-size screenshot">
      <img :src="withBase(`/screens/${name}-dark.webp`)" :alt="alt" :width="w" :height="h" loading="lazy" decoding="async" />
    </a>
    <figcaption>{{ caption }} <span class="k-shot-open">Select the image to open it full size.</span></figcaption>
  </figure>
</template>

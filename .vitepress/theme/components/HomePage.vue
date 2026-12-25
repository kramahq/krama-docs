<script setup lang="ts">
import { ref } from 'vue';

const quickStart = `npx kramahq serve --pack ./my-pack`;

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
async function copy() {
  try {
    await navigator.clipboard.writeText(quickStart);
    copied.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => (copied.value = false), 2000);
  } catch {
    copied.value = false;
  }
}

const use = [
  { text: 'Getting started', link: '/docs/guides/getting-started' },
  { text: 'The web app', link: '/docs/guides/web-app' },
  { text: 'Answer your agents', link: '/docs/guides/answering-agents' },
  { text: 'Budgets and the cap', link: '/docs/guides/budgets' },
  { text: 'Install and update packs', link: '/docs/guides/packs' },
  { text: 'Share a team with your colleagues', link: '/docs/guides/share-a-team' },
  { text: 'Connect your own machine', link: '/docs/guides/connect-your-machine' },
  { text: 'Bring your own agent', link: '/docs/guides/bring-your-own-agent' },
];
const run = [
  { text: 'Choose an install route', link: '/docs/install/' },
  { text: 'Organisations and people', link: '/docs/admin/people' },
  { text: 'Sign-in with OIDC', link: '/docs/admin/sign-in' },
  { text: 'Credentials and secrets', link: '/docs/admin/credentials' },
  { text: 'Hosted sandboxes and placement', link: '/docs/admin/sandboxes' },
  { text: 'Audit export and verify', link: '/docs/admin/audit' },
];
const browse = [
  { text: 'Install', note: 'With npx, from a checkout, a container or Kubernetes.', link: '/docs/install/' },
  { text: 'Guides', note: 'Start a run, answer, set a budget.', link: '/docs/guides/getting-started' },
  { text: 'Administration', note: 'People, sign-in, machines, quotas, audit.', link: '/docs/admin/' },
  { text: 'Concepts', note: 'Packs, runs, delegation, the record, cost.', link: '/docs/concepts/packs-and-agents' },
  { text: 'Providers and subscriptions', note: 'What each provider’s terms allow.', link: '/docs/providers' },
  { text: 'Command line', note: 'Every krama command and flag.', link: '/docs/guides/cli' },
  { text: 'Backends', note: 'The agent tools Krama can drive.', link: '/docs/reference/backends/' },
  { text: 'Reference', note: 'Environment variables, HTTP API, glossary.', link: '/docs/reference/environment' },
  { text: 'Troubleshooting', note: 'Fixes for the problems people hit first.', link: '/docs/reference/troubleshooting' },
  { text: 'Decisions', note: 'The architecture decision records.', link: '/adr/' },
];
</script>

<template>
  <div class="k-home">
    <section class="k-open" aria-labelledby="k-home-title">
      <div class="k-open-text">
        <h1 id="k-home-title">Krama documentation</h1>
        <p class="k-lede">Run a team of the coding agents you already use, answer them when they need you, share the team through git, and keep a record of what they did. Built on open standards: A2A between agents, MCP for tools.</p>
        <p class="k-status">Early alpha. Expect changes between releases.</p>
        <p class="k-actions">
          <a class="k-btn k-btn-primary" href="/docs/guides/getting-started">Try it in ten minutes</a>
          <a class="k-btn" href="/docs/admin/">Run it for a team</a>
        </p>
      </div>

      <div class="k-quick" role="group" aria-labelledby="k-quick-title">
        <div class="k-quick-head">
          <h2 id="k-quick-title">Quick start</h2>
          <button type="button" class="k-copy" :class="{ done: copied }" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
          <span class="k-sr" role="status">{{ copied ? 'Copied to the clipboard' : '' }}</span>
        </div>
        <pre class="k-code" tabindex="0"><code>{{ quickStart }}</code></pre>
        <p class="k-quick-note">Needs Node.js 24 or newer and a pack. <a href="/docs/guides/getting-started">Getting started</a> shows how to check a pack and open the web app.</p>
        <p class="k-quick-more"><a href="/docs/install/">Other ways to install</a></p>
      </div>
    </section>

    <section class="k-paths" aria-label="Choose your path">
      <div class="k-panel">
        <h2>I want to use it</h2>
        <p>Start a run, answer your agents and keep spend under a cap.</p>
        <ul>
          <li v-for="l in use" :key="l.link"><a :href="l.link">{{ l.text }}</a></li>
        </ul>
      </div>
      <div class="k-panel">
        <h2>I run it for other people</h2>
        <p>Set up the server, the people, sign-in, secrets and the audit trail.</p>
        <ul>
          <li v-for="l in run" :key="l.link"><a :href="l.link">{{ l.text }}</a></li>
        </ul>
      </div>
    </section>

    <section class="k-browse" aria-labelledby="k-browse-title">
      <h2 id="k-browse-title">Browse the docs</h2>
      <ul class="k-grid">
        <li v-for="l in browse" :key="l.text">
          <a class="k-card" :href="l.link"><span class="k-card-title">{{ l.text }}</span><span class="k-card-note">{{ l.note }}</span></a>
        </li>
      </ul>
    </section>

    <footer class="k-foot">
      <span>Apache-2.0</span>
      <span>Made by <a href="https://www.allsrc.dev/" rel="author">Shashi Kanth G S</a></span>
      <a href="https://github.com/kramahq/krama">kramahq/krama</a>
      <a href="https://github.com/kramahq/krama-docs">kramahq/krama-docs</a>
      <a href="https://github.com/kramahq/krama-packs">kramahq/krama-packs</a>
      <a href="https://www.allsrc.dev/">allsrc.dev</a>
      <a href="https://github.com/shashikanth-gs">GitHub</a>
      <a href="https://www.linkedin.com/in/shashikanthgs/">LinkedIn</a>
    </footer>
  </div>
</template>

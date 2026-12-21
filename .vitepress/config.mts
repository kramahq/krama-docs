import { readdirSync } from 'node:fs';
import { defineConfig } from 'vitepress';

// The Markdown is read from the repository root so that the guides in docs/ and the decision records in adr/ can link to
// each other with ordinary relative links, which also work on GitHub. The guides are published under /docs/ and the
// decision records under /adr/.
const adrs = readdirSync(new URL('../adr', import.meta.url))
  .filter((f) => /^\d{4}-.*\.md$/.test(f))
  .sort()
  .map((f) => {
    const n = f.slice(0, 4);
    return { text: `ADR-${n}`, link: `/adr/${f.replace(/\.md$/, '')}` };
  });

export default defineConfig({
  title: 'Krama',
  description: 'Documentation for Krama, an open-source control plane for a team of coding agents.',
  srcDir: '.',
  srcExclude: ['README.md', 'LICENSE', 'CODEOWNERS', 'node_modules/**', '.github/**'],
  rewrites: {
    'adr/README.md': 'adr/index.md',
  },
  ignoreDeadLinks: [/^https?:\/\/localhost/],
  cleanUrls: true,
  lastUpdated: false,
  themeConfig: {
    nav: [
      { text: 'Install', link: '/docs/install/' },
      { text: 'Guides', link: '/docs/guides/getting-started' },
      { text: 'Administrators', link: '/docs/admin/' },
      { text: 'Concepts', link: '/docs/concepts/packs-and-agents' },
      { text: 'Providers', link: '/docs/providers' },
      { text: 'Reference', link: '/docs/guides/cli' },
      { text: 'Decisions', link: '/adr/' },
    ],
    sidebar: [
      {
        text: 'Installation',
        collapsed: false,
        items: [
          { text: 'Choose a route', link: '/docs/install/' },
          { text: 'npx', link: '/docs/install/npx' },
          { text: 'From a checkout', link: '/docs/install/checkout' },
          { text: 'One container', link: '/docs/install/container' },
          { text: 'Kubernetes and sandboxes', link: '/docs/install/kubernetes' },
          { text: 'Use Postgres', link: '/docs/guides/postgres' },
          { text: 'Upgrading', link: '/docs/install/upgrading' },
        ],
      },
      {
        text: 'User guides',
        collapsed: false,
        items: [
          { text: 'Getting started', link: '/docs/guides/getting-started' },
          { text: 'The web app', link: '/docs/guides/web-app' },
          { text: 'Answer your agents', link: '/docs/guides/answering-agents' },
          { text: 'Attach files', link: '/docs/guides/attachments' },
          { text: 'Budgets and the cap', link: '/docs/guides/budgets' },
          { text: 'Install and update packs', link: '/docs/guides/packs' },
          { text: 'Connect your own machine', link: '/docs/guides/connect-your-machine' },
          { text: 'Usage and cost', link: '/docs/guides/usage' },
          { text: 'Schedules and triggers', link: '/docs/guides/schedules-and-triggers' },
        ],
      },
      {
        text: 'Administrator guides',
        collapsed: false,
        items: [
          { text: 'Overview', link: '/docs/admin/' },
          { text: 'Organisations and people', link: '/docs/admin/people' },
          { text: 'Sign-in with OIDC', link: '/docs/admin/sign-in' },
          { text: 'Credentials and secrets', link: '/docs/admin/credentials' },
          { text: 'Tool catalogue', link: '/docs/admin/tools' },
          { text: 'Agent catalogue and git home', link: '/docs/admin/agents' },
          { text: 'Machines and runner updates', link: '/docs/admin/machines' },
          { text: 'Hosted sandboxes and placement', link: '/docs/admin/sandboxes' },
          { text: 'Quotas', link: '/docs/admin/quotas' },
          { text: 'Audit export and verify', link: '/docs/admin/audit' },
          { text: 'External A2A agents', link: '/docs/admin/external-agents' },
          { text: 'The policy file', link: '/docs/admin/policy' },
          { text: 'Crash recovery', link: '/docs/guides/crash-recovery' },
          { text: 'Several replicas', link: '/docs/admin/replicas' },
          { text: 'Agent definitions', link: '/docs/guides/agent-definitions' },
          { text: 'Packs and agents from git', link: '/docs/guides/git-library' },
        ],
      },
      {
        text: 'Concepts',
        collapsed: false,
        items: [
          { text: 'Packs and agents', link: '/docs/concepts/packs-and-agents' },
          { text: 'Runs, steps and decisions', link: '/docs/concepts/runs' },
          { text: 'Delegation modes', link: '/docs/concepts/delegation' },
          { text: 'Runners and placement', link: '/docs/concepts/runners-and-placement' },
          { text: 'The record', link: '/docs/concepts/the-record' },
          { text: 'Cost', link: '/docs/concepts/cost' },
          { text: 'The Krama guide', link: '/docs/concepts/krama-guide' },
        ],
      },
      {
        text: 'Providers and subscriptions',
        link: '/docs/providers',
      },
      {
        text: 'Reference',
        collapsed: false,
        items: [
          { text: 'Command line', link: '/docs/guides/cli' },
          { text: 'Environment variables', link: '/docs/reference/environment' },
          { text: 'Backends', link: '/docs/reference/backends/' },
          { text: 'Agents asking a person', link: '/docs/guides/agent-requests' },
          { text: 'Usage and cost (data)', link: '/docs/reference/usage-and-cost' },
          { text: 'Adding a backend', link: '/docs/guides/adding-a-backend' },
          { text: 'HTTP API', link: '/docs/reference/http-api' },
          { text: 'Troubleshooting', link: '/docs/reference/troubleshooting' },
          { text: 'FAQ', link: '/docs/reference/faq' },
          { text: 'Glossary', link: '/docs/reference/glossary' },
        ],
      },
      {
        text: 'Architecture decisions',
        collapsed: true,
        items: [{ text: 'About decision records', link: '/adr/' }, ...adrs],
      },
    ],
    socialLinks: [{ icon: 'github', link: 'https://github.com/kramahq/krama' }],
    search: { provider: 'local' },
    footer: { message: 'Released under the Apache-2.0 licence.' },
  },
});

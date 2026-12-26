import { readdirSync } from 'node:fs';
import { defineConfig, type DefaultTheme } from 'vitepress';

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

const install: DefaultTheme.SidebarItem = {
  text: 'Install',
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
};

const guides: DefaultTheme.SidebarItem = {
  text: 'Guides',
  collapsed: false,
  items: [
    { text: 'Getting started', link: '/docs/guides/getting-started' },
    { text: 'The web app', link: '/docs/guides/web-app' },
    { text: 'Answer your agents', link: '/docs/guides/answering-agents' },
    { text: 'Attach files', link: '/docs/guides/attachments' },
    { text: 'Budgets and the cap', link: '/docs/guides/budgets' },
    { text: 'Install and update packs', link: '/docs/guides/packs' },
    { text: 'Share a team', link: '/docs/guides/share-a-team' },
    { text: 'Connect your own machine', link: '/docs/guides/connect-your-machine' },
    { text: 'Bring your own agent', link: '/docs/guides/bring-your-own-agent' },
    { text: 'Usage and cost', link: '/docs/guides/usage' },
    { text: 'Schedules and triggers', link: '/docs/guides/schedules-and-triggers' },
  ],
};

const concepts: DefaultTheme.SidebarItem = {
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
};

const providers: DefaultTheme.SidebarItem = {
  text: 'Providers',
  collapsed: false,
  items: [{ text: 'Providers and subscriptions', link: '/docs/providers' }],
};

const reference: DefaultTheme.SidebarItem = {
  text: 'Reference',
  collapsed: true,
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
};

const docsSidebar: DefaultTheme.SidebarItem[] = [install, guides, concepts, providers, reference];

const adminSidebar: DefaultTheme.SidebarItem[] = [
  { text: 'Install routes', link: '/docs/install/' },
  {
    text: 'Administration',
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
      { text: 'Object storage', link: '/docs/guides/object-storage' },
      { text: 'Agent definitions', link: '/docs/guides/agent-definitions' },
      { text: 'Packs and agents from git', link: '/docs/guides/git-library' },
    ],
  },
];

const adrSidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Architecture decisions',
    items: [{ text: 'About decision records', link: '/adr/' }, ...adrs],
  },
];

export default defineConfig({
  title: 'Krama',
  titleTemplate: ':title | Krama docs',
  description: 'Documentation for Krama, an open-source control plane for a team of coding agents.',
  srcDir: '.',
  srcExclude: ['README.md', 'LICENSE', 'CODEOWNERS', 'node_modules/**', '.github/**'],
  rewrites: {
    'adr/README.md': 'adr/index.md',
  },
  ignoreDeadLinks: [/^https?:\/\/localhost/],
  cleanUrls: true,
  lastUpdated: true,
  sitemap: { hostname: 'https://docs.krama.allsrc.dev' },
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#1f1d1a' }],
  ],
  markdown: {
    theme: { light: 'vitesse-light', dark: 'vitesse-dark' },
  },
  transformHead({ assets }) {
    // Preload the text font so the first paint does not wait for it.
    const font = assets.find((f) => /atkinson-hyperlegible-next-latin-wght-normal[\w.-]*\.woff2$/.test(f));
    return font ? [['link', { rel: 'preload', href: font, as: 'font', type: 'font/woff2', crossorigin: '' }]] : [];
  },
  vite: {
    plugins: [
      {
        // The stock theme names its brand palette after indigo and purple. style.css replaces the values; this also
        // removes the stock values and names from the built CSS.
        name: 'krama-rename-stock-palette',
        enforce: 'pre',
        transform(code: string, id: string) {
          if (!/theme-default[\\/]styles[\\/]vars\.css/.test(id)) return null;
          return code
            .replace(/#3451b2|#3a5ccc|#5672cd|#a8b1ff|#5c73e7|#3e63dd/gi, '#8a5a00')
            .replace(/#6f42c1|#7e4cc9|#8e5cd9|#c8abfa|#a879e6/gi, '#1d4f91')
            .replace(/rgba\(100, 108, 255, [\d.]+\)/g, 'rgba(138, 90, 0, 0.14)')
            .replace(/rgba\(159, 122, 234, [\d.]+\)/g, 'rgba(29, 79, 145, 0.14)')
            .replace(/indigo/g, 'amber')
            .replace(/purple/g, 'accent');
        },
      },
    ],
  },
  themeConfig: {
    logo: { src: '/logo.svg', alt: 'Krama' },
    nav: [
      { text: 'Get started', link: '/docs/guides/getting-started', activeMatch: '^/docs/guides/getting-started' },
      {
        text: 'Guides',
        link: '/docs/guides/web-app',
        activeMatch: '^/docs/guides/(web-app|answering|attach|budgets|packs|share|connect|bring|usage|schedules)',
      },
      { text: 'Administration', link: '/docs/admin/', activeMatch: '^/docs/(admin|install)/' },
      { text: 'Concepts', link: '/docs/concepts/packs-and-agents', activeMatch: '^/docs/concepts/' },
      { text: 'Reference', link: '/docs/reference/environment', activeMatch: '^/docs/reference/' },
      {
        text: 'More',
        items: [
          { text: 'Providers and subscriptions', link: '/docs/providers' },
          { text: 'Decisions', link: '/adr/' },
          {
            text: 'Repositories',
            items: [
              { text: 'kramahq/krama', link: 'https://github.com/kramahq/krama' },
              { text: 'kramahq/krama-docs', link: 'https://github.com/kramahq/krama-docs' },
              { text: 'kramahq/krama-packs', link: 'https://github.com/kramahq/krama-packs' },
            ],
          },
        ],
      },
    ],
    sidebar: {
      '/adr/': adrSidebar,
      '/docs/': docsSidebar,
      '/docs/admin/': adminSidebar,
      // Pages that live under guides/ but belong to administration.
      '/docs/guides/crash-recovery': adminSidebar,
      '/docs/guides/agent-definitions': adminSidebar,
      '/docs/guides/git-library': adminSidebar,
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/kramahq/krama' }],
    search: { provider: 'local' },
    editLink: { pattern: 'https://github.com/kramahq/krama-docs/edit/main/:path', text: 'Edit this page on GitHub' },
    lastUpdated: { text: 'Last updated' },
    outline: { level: [2, 3], label: 'On this page' },
    docFooter: { prev: 'Previous', next: 'Next' },
    footer: { message: 'Released under the Apache-2.0 licence. Made by <a href="https://www.allsrc.dev/">Shashi Kanth G S</a>.' },
  },
});

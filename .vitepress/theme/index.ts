import { h } from 'vue';
import DefaultTheme from 'vitepress/theme-without-fonts';
import type { Theme } from 'vitepress';
import HomePage from './components/HomePage.vue';
import Shot from './components/Shot.vue';
import NotFoundPage from './components/NotFoundPage.vue';
import './fonts.css';
import './style.css';
import './home.css';

export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'nav-bar-title-after': () => h('span', { class: 'k-docs-tag' }, 'Docs'),
      'not-found': () => h(NotFoundPage),
    }),
  enhanceApp({ app }) {
    app.component('HomePage', HomePage);
    app.component('Shot', Shot);
  },
} satisfies Theme;

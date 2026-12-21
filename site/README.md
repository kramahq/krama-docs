# Krama landing site

The public landing page for Krama, and a second page that explains how Krama differs from other agent tools. Static HTML and CSS, one small script (the copy button beside the install command), no build step and no requests to other hosts.

```
site/
  index.html          the landing page
  why/index.html      "How Krama is different": thirteen points and which login is allowed where
  assets/site.css     the styles; colours and type are the tokens of the web app (krama apps/ui/DESIGN.md)
  assets/site.js      the copy button; the pages work without it
  assets/screens/     screenshots of the web app, light and dark (WebP, 2x)
  assets/fonts/       Atkinson Hyperlegible Next and Mono (woff2) with their SIL Open Font License texts
  assets/og.png       the image for link previews (1200 x 630)
  assets/favicon.svg
```

## Preview

Open `site/index.html` in a browser. Every link between the pages is relative, so the site also works from a sub-path of any static host. To serve it:

```
npx serve site
# or
python -m http.server --directory site 8080
```

Light and dark follow the system setting (`prefers-color-scheme`).

## Placeholders to replace at release

Search for these HTML comments:

- `NPM-PLACEHOLDER`: above each place that shows `npx kramahq serve`. The package is not on npm yet, and each place carries a visible note ("Publishing to npm with the first release. Today: clone and build."). At the first release, remove the comment and the note.
- `DOCS-URL-PLACEHOLDER`: beside each link to the docs. They point at the `krama-docs` repository on GitHub until the docs site has an address. On the why page, the login section should then link to the providers page.

The Open Graph image is referenced with a relative path (`assets/og.png`). Some link-preview services need an absolute URL: once the site has its address, change `og:image` in both pages to the full URL.

## The screenshots

The screens come from the web app running against Krama's mock API (`apps/mock` in the krama repository), with a demo state set for the page: the four real packs (`sdlc`, `tech-debt`, `ai-dlc`, `deck`) with their real descriptions, a run of `sdlc` with a Claude lead, a Codex developer and Copilot specialists waiting on one question, three machines, and costs that add up. The people and runs are sample data, and the footer says so. To retake them, run the web app against the mock, put it in that state and capture at 1440 x 900 (390 x 844 for the phone) at device scale 2, once with a light and once with a dark colour scheme.

## Fonts

Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono are licensed under the SIL Open Font License 1.1. The licence texts are in `assets/fonts/`.

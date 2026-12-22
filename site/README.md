# Krama landing site, version 2

The public landing page for Krama and a second page, "How Krama is different". Static HTML, CSS and one small script. No build step, no requests to other hosts, and every link between the pages is relative, so the site works from disk and from a sub-path of any static host.

```
site/
  index.html            the landing page
  why/index.html        "How Krama is different": thirteen points in four groups, and which login works where
  assets/css/tokens.css colours, type, spacing and motion tokens (the web app's own dark and light palettes)
  assets/css/base.css   base rules (box model, focus ring, overflow, reduced motion)
  assets/css/site.css   the page styles
  assets/js/site.js     the copy button and the sample run on the hero stage; both pages work without it
  assets/screens/       screenshots of the web app on sample data (WebP, 2x), wide and narrow crops
  assets/fonts/         Atkinson Hyperlegible Next and Mono (woff2) with their SIL Open Font License texts
  assets/og.png         the link-preview image (1200 x 630)
  assets/favicon.svg
```

## Open it

Open `site/index.html` in a browser, or serve the folder:

```
npx serve site
# or
python -m http.server --directory site 8080
```

The page has one designed theme: dark, with one band in the light palette where a person answers a question. Amber always means a person; blue means an agent or the system.

## The hero stage

The hero shows two sample runs, built in HTML, CSS and SVG after the web app's Live view. A switch above the stage chooses between them: "Ship an API" (the run "Partner onboarding API", the default) and "Make a board deck" (the run "Q3 board update", from the first-party `deck` pack). With scripting on, a run plays when the stage comes into view or is chosen, and stops at a question; the visitor answers it and the run goes on. With scripting off, the switch is hidden and the stage shows the first run's waiting state. With reduced motion, a run goes straight to its question, and an answer jumps to the end without animation.

Both runs are data in `assets/js/site.js`, one object each (its team, the lines between them, its question and its beats), played by one stage. Spend follows the product's rule: a node shows dollars only when its backend reported dollars, and the header's reported spend is the sum of those figures. In the API run only the Claude Code lead reports dollars; the Copilot agents report credits and the Codex agent no dollar figure. In the deck run all four agents run on Claude Code, so each shows the dollars it reported.

In the deck run the person is asked once, after the outline, as the pack does: "Approve" lets the writer write the slides, the designer build the deck and the lead check every number; "Ask for changes" sends the outline back to the writer and asks again.

## Placeholders to replace at release

Search for these HTML comments:

- `NPM-PLACEHOLDER`: above each place that shows `npx kramahq serve`. The package is not on npm yet, and each place carries a visible note ("On npm with the first release. Until then, clone and build."). At the first release, remove the comment and the note.
- `DOCS-URL-PLACEHOLDER`: beside each link to the docs. They point at the `krama-docs` repository on GitHub (and its `docs/providers.md` for the providers' terms) until the docs site has an address.

The Open Graph image uses a relative path (`assets/og.png`). Some link-preview services need an absolute URL: once the site has its address, change `og:image` in both pages to the full URL.

## Retaking the screenshots

The screens come from the web app (`apps/ui` in the krama repository) running against its mock API (`apps/mock`), loaded with a demo state for this page:

- a run, "Partner onboarding API", of an organisation's own pack `delivery` 0.3.0: a Claude Code lead, an analyst and a reviewer on Copilot, and a developer on Codex, waiting on one question;
- the four first-party packs (`sdlc`, `tech-debt`, `ai-dlc`, `deck`) with their real descriptions, and `deck` with its real team (lead, researcher, writer, designer, all on Claude Code) and phases (research, outline, build, check);
- a `deck` run, "Q3 board update", waiting on "Approve the outline?" after the researcher and the writer have reported their spend;
- costs as the backends report them: dollars for the lead, credits for Copilot, nothing in dollars for Codex;
- every tool call paired with its result and every agent marked finished when it is, so nothing reads as still working.

Run the web app against the mock in that state and capture at device scale 2 as WebP: the Live view (replaying the lead's hand-off to the developer), the Activity tab and the Cost tab in the dark theme, the Live view of the `deck` run waiting on its outline in the dark theme (`deck.webp`, with the decision card from the 390-wide layout as `deck-narrow.webp`), the pack install review for `tech-debt` in the dark theme, and the Inbox with the question open, desktop and phone (390 wide), in the light theme. Crop each to the panel it shows, with a narrower crop for phones. Names in the screens are fictional sample names, and the footer says the data is sample data.

## Fonts

Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono are licensed under the SIL Open Font License 1.1. The licence texts are in `assets/fonts/`.

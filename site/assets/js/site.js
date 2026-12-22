// Krama site: the copy button beside the install command, and the sample runs on the hero stage.
// Without this script the page is complete: the stage shows the first run's waiting state as plain markup.
(() => {
  // ---- Copy the install command --------------------------------------------------------------------------------------
  if (navigator.clipboard) {
    for (const btn of document.querySelectorAll('[data-copy]')) {
      btn.hidden = false;
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(btn.dataset.copy);
          btn.textContent = 'Copied';
        } catch {
          btn.textContent = 'Select and copy';
        }
        setTimeout(() => (btn.textContent = 'Copy'), 2000);
      });
    }
  }

  // ---- The sample runs -----------------------------------------------------------------------------------------------
  // Each run is data: its team, the lines between them, its question, and its beats. One stage plays either.
  // A node's usage is a number when its backend reported dollars, or text when it reported something else. The header's
  // reported spend is the sum of the numbers, so a backend that reports no dollars never adds to it.
  // Node positions: x, y on the wide graph (760 x 410), nx, ny on the narrow one (360 x 600).
  const SLOTS = {
    you: { x: 70, y: 205, nx: 44, ny: 60 },
    lead: { x: 300, y: 205, nx: 44, ny: 200 },
    top: { x: 520, y: 70, nx: 120, ny: 320 },
    mid: { x: 520, y: 205, nx: 120, ny: 430 },
    low: { x: 520, y: 340, nx: 120, ny: 540 },
  };
  const LINES = {
    'you-lead': ['M70 205 H300', 'M44 60 V200'],
    'lead-top': ['M300 205 L520 70', 'M44 200 L120 320'],
    'lead-mid': ['M300 205 L520 205', 'M44 200 L120 430'],
    'lead-low': ['M300 205 L520 340', 'M44 200 L120 540'],
    'mid-low': ['M520 205 C 470 245, 470 300, 520 340', 'M120 430 C 160 460, 160 510, 120 540'],
  };

  const API = {
    id: 'api',
    title: 'Partner onboarding API',
    pack: 'delivery 0.3.0',
    cap: 40,
    // Spend is what the lead's backend reported; Copilot reports credits and Codex no dollar figure here.
    team: [
      { id: 'lead', slot: 'lead', role: 'Lead', backend: 'claude code' },
      { id: 'analyst', slot: 'top', role: 'Analyst', backend: 'copilot' },
      { id: 'developer', slot: 'mid', role: 'Developer', backend: 'codex' },
      { id: 'reviewer', slot: 'low', role: 'Reviewer', backend: 'copilot' },
    ],
    lines: { 'you-lead': 'you-lead', 'lead-analyst': 'lead-top', 'lead-developer': 'lead-mid', 'lead-reviewer': 'lead-low', 'developer-reviewer': 'mid-low' },
    ask: {
      title: 'Which partner auth flow?',
      from: 'Asked by the lead for the developer.',
      name: 'flow',
      options: [
        ['OAuth client credentials', 'Matches the token service so far'],
        ['API keys', 'The developer rewrites token issuance'],
        ['Support both', 'Adds one task to development'],
      ],
      help: 'Choose one of the three answers first.',
    },
    before: () => [
      { t: '00:00:20', status: 'Running', feed: 'Lead plans three phases from delivery 0.3.0',
        n: { you: ['idle', 'watching the run'], lead: ['working', 'planning the run', 0.31] } },
      { t: '00:00:40', link: ['lead-analyst'], feed: 'Lead hands Analyst ticket PAY-198',
        n: { lead: ['idle', 'waiting on the analyst', 0.58], analyst: ['working', 'reading the ticket', '1 credit'] } },
      { t: '00:07:10', link: ['lead-analyst', 'rev'], feed: 'Analyst hands back requirements.md',
        n: { lead: ['working', 'reading the requirements', 0.92], analyst: ['done', 'requirements done', '3 credits'] } },
      { t: '00:10:30', link: ['lead-developer'], feed: 'Lead hands Developer the requirements',
        n: { lead: ['idle', 'waiting on the developer', 1.46], developer: ['working', 'writing the token service', 'no cost reported'] } },
      { t: '00:27:50', feed: 'Developer runs the auth tests: 31 pass',
        n: { developer: ['working', 'running the auth tests'] } },
      { t: '00:37:00', link: ['lead-developer', 'rev'], feed: 'Developer needs a decision on the auth flow',
        n: { lead: ['working', 'framing the question', 2.31], developer: ['idle', 'waiting on the answer'] } },
      { t: '00:41:12', link: ['you-lead', 'rev', 'person'], status: 'Waiting for you', state: 'waiting', you: true,
        feed: 'Lead needs you: Which partner auth flow?',
        n: { you: ['waiting', 'a decision is waiting'], lead: ['waiting', 'asking you', 2.84] } },
    ],
    after: (choice) => [
      { t: '00:43:05', link: ['you-lead', '', 'person'], status: 'Running', you: true, feed: `You answered: ${choice}`,
        n: { you: ['working', 'answered'], lead: ['working', 'passing on your answer', 3.05] } },
      { t: '00:44:00', link: ['lead-developer'], feed: 'Lead hands Developer your answer',
        n: { you: ['idle', 'watching the run'], lead: ['idle', 'waiting on the developer', 3.2],
          developer: ['working', choice === 'API keys' ? 'rewriting token issuance' : choice === 'Support both' ? 'adding the second flow' : 'finishing the token service'] } },
      { t: '01:02:30', link: ['developer-reviewer'], feed: 'Developer asks Reviewer for a second vendor review',
        n: { lead: ['idle', 'waiting on the review'], developer: ['idle', 'waiting on review'], reviewer: ['working', 'second vendor review', '1 credit'] } },
      { t: '01:09:10', link: ['lead-reviewer', 'rev'], feed: 'Reviewer hands back: approved, one minor note',
        n: { lead: ['working', 'closing the run', 3.47], developer: ['done', 'token service done'], reviewer: ['done', 'approved, one note', '2 credits'] } },
      { t: '01:12:40', status: 'Complete', state: 'finished', feed: 'Run complete. Transcript sealed.',
        n: { lead: ['done', 'run complete', 3.62] } },
    ],
  };

  // The deck pack: every agent runs on Claude Code, so each reports dollars and each counts against the cap.
  // The person is asked once, after the outline: approve it, or ask for changes and be asked again.
  const DECK = {
    id: 'deck',
    title: 'Q3 board update',
    pack: 'deck 0.1.0',
    cap: 10,
    team: [
      { id: 'lead', slot: 'lead', role: 'Lead', backend: 'claude code' },
      { id: 'researcher', slot: 'top', role: 'Researcher', backend: 'claude code' },
      { id: 'writer', slot: 'mid', role: 'Writer', backend: 'claude code' },
      { id: 'designer', slot: 'low', role: 'Designer', backend: 'claude code' },
    ],
    lines: { 'you-lead': 'you-lead', 'lead-researcher': 'lead-top', 'lead-writer': 'lead-mid', 'lead-designer': 'lead-low' },
    ask: {
      title: 'Approve the outline?',
      from: '8 slides. Opens with revenue, closes with next quarter’s plan.',
      name: 'outline',
      options: [
        ['Approve', 'The writer writes the slides, then the designer builds the deck'],
        ['Ask for changes', 'The writer revises the outline with your words'],
      ],
      help: 'Choose one of the two answers first.',
    },
    before: () => [
      { t: '00:00:15', status: 'Running', feed: 'Lead plans four phases from deck 0.1.0',
        n: { you: ['idle', 'watching the run'], lead: ['working', 'planning the run', 0.04] } },
      { t: '00:00:30', link: ['lead-researcher'], feed: 'Lead asks Researcher for a briefing',
        n: { lead: ['idle', 'waiting on the researcher', 0.07], researcher: ['working', 'reading q3-results.xlsx', 0.02] } },
      { t: '00:05:20', link: ['lead-researcher', 'rev'], feed: 'Researcher hands back the briefing: 5 points, each with its source',
        n: { lead: ['working', 'reading the briefing', 0.12], researcher: ['done', 'briefing done', 0.34] } },
      { t: '00:06:00', link: ['lead-writer'], feed: 'Lead asks Writer for an outline',
        n: { lead: ['idle', 'waiting on the writer', 0.15], writer: ['working', 'drafting the outline', 0.03] } },
      { t: '00:11:30', link: ['lead-writer', 'rev'], feed: 'Writer hands back the outline: 8 slides',
        n: { lead: ['working', 'reading the outline', 0.19], writer: ['done', 'outline done', 0.12] } },
      { t: '00:12:40', link: ['you-lead', 'rev', 'person'], status: 'Waiting for you', state: 'waiting', you: true,
        feed: 'Lead needs you: Approve the outline?',
        n: { you: ['waiting', 'a decision is waiting'], lead: ['waiting', 'asking you', 0.21] } },
    ],
    // From the moment of the answer: s is the elapsed seconds, u each agent's reported dollars so far.
    after: (choice, { s, u }) => {
      const t = (d) => clock(s + d);
      const answered = { t: t(85), link: ['you-lead', '', 'person'], status: 'Running', you: true, feed: `You answered: ${choice}`,
        n: { you: ['working', 'answered'], lead: ['working', 'passing on your answer', u.lead + 0.02] } };
      if (choice === 'Ask for changes') return [
        answered,
        { t: t(110), link: ['lead-writer'], feed: 'Lead calls Writer again with your words',
          n: { you: ['idle', 'watching the run'], lead: ['idle', 'waiting on the writer', u.lead + 0.04], writer: ['working', 'revising the outline', u.writer + 0.02] } },
        { t: t(310), link: ['lead-writer', 'rev'], feed: 'Writer hands back the revised outline',
          n: { lead: ['working', 'reading the outline', u.lead + 0.06], writer: ['done', 'outline revised', u.writer + 0.07] } },
        { t: t(340), link: ['you-lead', 'rev', 'person'], status: 'Waiting for you', state: 'waiting', you: true,
          feed: 'Lead needs you: Approve the outline?',
          n: { you: ['waiting', 'a decision is waiting'], lead: ['waiting', 'asking you', u.lead + 0.08] } },
      ];
      return [
        answered,
        { t: t(110), link: ['lead-writer'], feed: 'Lead asks Writer for the slides',
          n: { you: ['idle', 'watching the run'], lead: ['idle', 'waiting on the writer', u.lead + 0.04], writer: ['working', 'writing the slides', u.writer + 0.02] } },
        { t: t(430), link: ['lead-designer'], feed: 'Lead asks Designer to build the deck',
          n: { lead: ['idle', 'waiting on the designer', u.lead + 0.07], writer: ['done', 'slides and notes done', u.writer + 0.19], designer: ['working', 'building deck.html', 0.02] } },
        { t: t(810), link: ['lead-designer', 'rev'], feed: 'Designer hands back deck.html: 8 slides',
          n: { lead: ['working', 'checking the deck', u.lead + 0.09], designer: ['done', 'deck built', 0.27] } },
        { t: t(960), feed: 'Lead checks every number against the briefing: all match',
          n: { lead: ['working', 'checking every number', u.lead + 0.17] } },
        { t: t(980), status: 'Complete', state: 'finished', feed: 'Run complete. Transcript sealed.',
          n: { lead: ['done', 'run complete', u.lead + 0.18] } },
      ];
    },
  };
  const RUNS = { api: API, deck: DECK };

  const pad = (n) => String(n).padStart(2, '0');
  function clock(sec) { return `${pad(Math.floor(sec / 3600))}:${pad(Math.floor(sec / 60) % 60)}:${pad(sec % 60)}`; }
  const seconds = (t) => t.split(':').reduce((a, v) => a * 60 + Number(v), 0);
  const money = (v) => `$${v.toFixed(2)}`;

  // ---- The stage -----------------------------------------------------------------------------------------------------
  const stage = document.querySelector('[data-stage]');
  if (!stage) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (sel) => stage.querySelector(sel);
  const feed = $('[data-feed]');
  const live = $('[data-live]');
  const form = $('[data-ask]');
  const help = $('[data-help]');
  const toggle = $('[data-toggle]');
  const graph = $('[data-graph]');
  const switcher = document.querySelector('[data-runs]');
  // The page ships the first run waiting on its question; this is what that markup shows.
  let run = API;
  let nodes = {};
  let usage = { lead: 2.84, analyst: '3 credits', developer: 'no cost reported' };
  let elapsed = seconds('00:41:12');
  let wantFocus = false;
  let started = false;
  const collect = () => { nodes = Object.fromEntries([...stage.querySelectorAll('[data-node]')].map((n) => [n.dataset.node, n])); };
  collect();

  // Draws a run's team and lines into the stage, in the same markup the page ships for the first run.
  const SVG = 'http://www.w3.org/2000/svg';
  const draw = () => {
    for (const [i, svg] of [...graph.querySelectorAll('.graph__lines')].entries()) {
      const paths = [];
      for (const cls of ['link', 'packet']) {
        for (const [name, line] of Object.entries(run.lines)) {
          const p = document.createElementNS(SVG, 'path');
          p.setAttribute('class', cls);
          p.setAttribute(`data-${cls}`, name);
          p.setAttribute('pathLength', '100');
          p.setAttribute('d', LINES[line][i]);
          paths.push(p);
        }
      }
      svg.replaceChildren(...paths);
    }
    for (const n of graph.querySelectorAll('[data-node]:not([data-node="you"])')) n.remove();
    for (const m of run.team) {
      const s = SLOTS[m.slot];
      const el = document.createElement('div');
      el.className = m.slot === 'lead' ? 'node node--lead node--below' : 'node';
      el.dataset.node = m.id;
      el.dataset.state = 'idle';
      el.style.cssText = `--x: ${s.x}; --y: ${s.y}; --nx: ${s.nx}; --ny: ${s.ny}`;
      el.innerHTML = `<span class="node__dot" aria-hidden="true"></span><span class="node__text"><span class="node__role"></span>`
        + `<span class="node__backend"></span><span class="node__doing" data-doing></span><span class="node__usage" data-usage></span></span>`;
      el.querySelector('.node__dot').textContent = m.role[0];
      el.querySelector('.node__role').textContent = m.role;
      el.querySelector('.node__backend').textContent = m.backend;
      graph.append(el);
    }
    collect();
    set('[data-run-title]', run.title);
    set('[data-pack]', run.pack);
    set('[data-cap]', `of ${money(run.cap)} cap`);
    const fs = form.querySelector('fieldset');
    const legend = document.createElement('legend');
    legend.className = 'ask__title';
    legend.textContent = run.ask.title;
    const from = document.createElement('p');
    from.className = 'ask__from';
    from.textContent = run.ask.from;
    const opts = run.ask.options.map(([value, effect]) => {
      const label = document.createElement('label');
      label.className = 'opt';
      label.innerHTML = '<input type="radio" /><span class="opt__text"><span class="opt__label"></span><span class="opt__effect"></span></span>';
      Object.assign(label.querySelector('input'), { name: run.ask.name, value });
      label.querySelector('.opt__label').textContent = value;
      label.querySelector('.opt__effect').textContent = effect;
      return label;
    });
    fs.replaceChildren(legend, from, ...opts);
    form.setAttribute('aria-label', run.id === 'deck' ? 'The lead’s request for approval' : 'The lead’s question');
  };

  const set = (sel, text) => { const el = $(sel); if (el) el.textContent = text; };
  const setNode = (id, [state, doing, use]) => {
    const n = nodes[id];
    if (!n) return;
    n.dataset.state = state;
    if (doing !== undefined) n.querySelector('[data-doing]').textContent = doing;
    if (use === undefined) return;
    usage[id] = use;
    const u = n.querySelector('[data-usage]');
    if (u) u.textContent = typeof use === 'number' ? money(use) : use;
  };
  const spend = () => Object.values(usage).reduce((a, v) => (typeof v === 'number' ? a + v : a), 0);
  const lightLink = (link, animate) => {
    for (const p of stage.querySelectorAll('.link, .packet')) p.classList.remove('is-on', 'is-rev', 'is-person');
    if (!link) return;
    const [name, dir, tone] = link;
    for (const p of stage.querySelectorAll(`[data-link="${name}"], [data-packet="${name}"]`)) {
      if (p.classList.contains('packet') && !animate) continue;
      p.classList.add('is-on');
      if (dir === 'rev') p.classList.add('is-rev');
      if (tone === 'person') p.classList.add('is-person');
    }
  };

  const reset = () => {
    feed.replaceChildren();
    usage = {};
    setNode('you', ['idle', 'watching the run']);
    for (const m of run.team) setNode(m.id, ['idle', m.slot === 'lead' ? 'starting' : 'not started', '']);
    lightLink(null);
    elapsed = 0;
    set('[data-clock]', '00:00:00');
    set('[data-spend]', money(0));
    $('[data-meter]').style.setProperty('--p', 0);
    set('[data-status]', 'Running');
    help.textContent = '';
    form.classList.remove('is-new');
    for (const r of form.querySelectorAll('input')) r.checked = false;
  };

  const apply = (b, animate) => {
    for (const [id, v] of Object.entries(b.n ?? {})) setNode(id, v);
    lightLink(b.link, animate);
    elapsed = seconds(b.t);
    set('[data-clock]', b.t);
    set('[data-spend]', money(spend()));
    $('[data-meter]').style.setProperty('--p', (spend() / run.cap).toFixed(3));
    if (b.status) set('[data-status]', b.status);
    stage.dataset.state = b.state ?? 'playing';
    const li = document.createElement('li');
    if (b.you) li.className = 'feed__you';
    if (animate) li.classList.add('is-new');
    const time = document.createElement('span');
    time.className = 'mono feed__t';
    time.textContent = b.t.slice(0, 5);
    li.append(time, ` ${b.feed}`);
    feed.append(li);
    live.textContent = b.feed;
    if (b.state === 'waiting') {
      for (const r of form.querySelectorAll('input')) r.checked = false;
      if (animate) form.classList.add('is-new');
      if (wantFocus) {
        wantFocus = false;
        form.querySelector('input').focus({ preventScroll: true });
      }
    }
    if (b.state === 'finished' && wantFocus) {
      wantFocus = false;
      $('[data-again]').focus({ preventScroll: true });
    }
  };

  // Plays a list of beats one after the other; the pause button holds it between beats.
  let timer = 0;
  let queue = [];
  let paused = false;
  const STEP = 1700;
  const next = () => {
    timer = 0;
    if (paused) return;
    const b = queue.shift();
    if (!b) return syncControl();
    apply(b, true);
    syncControl();
    if (queue.length) timer = setTimeout(next, STEP);
  };
  const play = (beats) => {
    clearTimeout(timer);
    paused = false;
    queue = beats.slice();
    next();
  };
  const jump = (beats) => {
    clearTimeout(timer);
    queue = [];
    for (const b of beats) apply(b, false);
    syncControl();
  };
  const syncControl = () => {
    const running = queue.length > 0;
    toggle.hidden = !running;
    toggle.textContent = paused ? 'Play' : 'Pause';
  };
  toggle.addEventListener('click', () => {
    paused = !paused;
    if (!paused && !timer) next();
    syncControl();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const picked = form.querySelector('input:checked');
    if (!picked) {
      help.textContent = run.ask.help;
      form.querySelector('input').focus();
      return;
    }
    help.textContent = '';
    form.classList.remove('is-new');
    started = true;
    const beats = run.after(picked.value, { s: elapsed, u: { ...usage } });
    wantFocus = true;
    if (reduce.matches) jump(beats);
    else {
      stage.focus({ preventScroll: true });
      play(beats);
    }
  });

  // Starts the current run from the top: animated, or straight to its question with reduced motion.
  const begin = (focusAnswer) => {
    reset();
    if (reduce.matches) jump(run.before());
    else play(run.before());
    if (focusAnswer && reduce.matches) form.querySelector('input').focus({ preventScroll: true });
  };
  $('[data-again]').addEventListener('click', () => begin(true));

  // The switch between the two sample runs. Choosing one starts that run from the top.
  if (switcher) {
    switcher.hidden = false;
    switcher.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-run]');
      if (!btn || RUNS[btn.dataset.run] === run) return;
      for (const b of switcher.querySelectorAll('[data-run]')) b.setAttribute('aria-pressed', String(b === btn));
      clearTimeout(timer);
      queue = [];
      started = true;
      wantFocus = false;
      run = RUNS[btn.dataset.run];
      draw();
      begin(false);
    });
  }

  // The first time the stage is in view, the run plays up to the question. With reduced motion it is already there.
  if (reduce.matches) return;
  const start = () => {
    if (started) return;
    started = true;
    begin(false);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        start();
      }
    }, { threshold: 0.35 });
    io.observe(stage);
  } else start();
})();

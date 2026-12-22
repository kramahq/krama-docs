// Krama site: the copy button beside the install command, and the sample run on the hero stage.
// Without this script the page is complete: the stage shows its waiting state as plain markup.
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

  // ---- The run stage -------------------------------------------------------------------------------------------------
  const stage = document.querySelector('[data-stage]');
  if (!stage) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (sel) => stage.querySelector(sel);
  const nodes = Object.fromEntries([...stage.querySelectorAll('[data-node]')].map((n) => [n.dataset.node, n]));
  const feed = $('[data-feed]');
  const live = $('[data-live]');
  const form = $('[data-ask]');
  const help = $('[data-help]');
  const toggle = $('[data-toggle]');
  const CAP = 40;
  let wantFocus = false;

  // One sample run. Spend is what the lead's backend reported; Copilot reports credits and Codex no dollar figure here.
  const before = [
    { t: '00:00:20', spend: 0.31, status: 'Running', feed: 'Lead plans three phases from delivery 0.3.0',
      n: { you: ['idle', 'watching the run'], lead: ['working', 'planning the run', '$0.31'] } },
    { t: '00:00:40', spend: 0.58, link: ['lead-analyst'], feed: 'Lead hands Analyst ticket PAY-198',
      n: { lead: ['idle', 'waiting on the analyst', '$0.58'], analyst: ['working', 'reading the ticket', '1 credit'] } },
    { t: '00:07:10', spend: 0.92, link: ['lead-analyst', 'rev'], feed: 'Analyst hands back requirements.md',
      n: { lead: ['working', 'reading the requirements', '$0.92'], analyst: ['done', 'requirements done', '3 credits'] } },
    { t: '00:10:30', spend: 1.46, link: ['lead-developer'], feed: 'Lead hands Developer the requirements',
      n: { lead: ['idle', 'waiting on the developer', '$1.46'], developer: ['working', 'writing the token service', 'no cost reported'] } },
    { t: '00:27:50', spend: 1.46, feed: 'Developer runs the auth tests: 31 pass',
      n: { developer: ['working', 'running the auth tests'] } },
    { t: '00:37:00', spend: 2.31, link: ['lead-developer', 'rev'], feed: 'Developer needs a decision on the auth flow',
      n: { lead: ['working', 'framing the question', '$2.31'], developer: ['idle', 'waiting on the answer'] } },
    { t: '00:41:12', spend: 2.84, link: ['you-lead', 'rev', 'person'], status: 'Waiting for you', state: 'waiting', you: true,
      feed: 'Lead needs you: Which partner auth flow?',
      n: { you: ['waiting', 'a decision is waiting'], lead: ['waiting', 'asking you', '$2.84'] } },
  ];
  const after = (choice) => [
    { t: '00:43:05', spend: 3.05, link: ['you-lead', '', 'person'], status: 'Running', you: true, feed: `You answered: ${choice}`,
      n: { you: ['working', 'answered'], lead: ['working', 'passing on your answer', '$3.05'] } },
    { t: '00:44:00', spend: 3.2, link: ['lead-developer'], feed: 'Lead hands Developer your answer',
      n: { you: ['idle', 'watching the run'], lead: ['idle', 'waiting on the developer', '$3.20'],
        developer: ['working', choice === 'API keys' ? 'rewriting token issuance' : choice === 'Support both' ? 'adding the second flow' : 'finishing the token service'] } },
    { t: '01:02:30', spend: 3.2, link: ['developer-reviewer'], feed: 'Developer asks Reviewer for a second vendor review',
      n: { lead: ['idle', 'waiting on the review'], developer: ['idle', 'waiting on review'], reviewer: ['working', 'second vendor review', '1 credit'] } },
    { t: '01:09:10', spend: 3.47, link: ['lead-reviewer', 'rev'], feed: 'Reviewer hands back: approved, one minor note',
      n: { lead: ['working', 'closing the run', '$3.47'], developer: ['done', 'token service done'], reviewer: ['done', 'approved, one note', '2 credits'] } },
    { t: '01:12:40', spend: 3.62, status: 'Complete', state: 'finished', feed: 'Run complete. Transcript sealed.',
      n: { lead: ['done', 'run complete', '$3.62'] } },
  ];

  const set = (sel, text) => { const el = $(sel); if (el) el.textContent = text; };
  const setNode = (id, [state, doing, usage]) => {
    const n = nodes[id];
    if (!n) return;
    n.dataset.state = state;
    if (doing !== undefined) n.querySelector('[data-doing]').textContent = doing;
    const u = n.querySelector('[data-usage]');
    if (u && usage !== undefined) u.textContent = usage;
  };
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
    setNode('you', ['idle', 'watching the run']);
    setNode('lead', ['idle', 'starting', '']);
    setNode('reviewer', ['idle', 'not started', '']);
    setNode('analyst', ['idle', 'not started', '']);
    setNode('developer', ['idle', 'not started', '']);
    lightLink(null);
    set('[data-clock]', '00:00:00');
    set('[data-spend]', '$0.00');
    $('[data-meter]').style.setProperty('--p', 0);
    set('[data-status]', 'Running');
    help.textContent = '';
    for (const r of form.querySelectorAll('input')) r.checked = false;
  };

  const apply = (b, animate) => {
    for (const [id, v] of Object.entries(b.n ?? {})) setNode(id, v);
    lightLink(b.link, animate);
    set('[data-clock]', b.t);
    set('[data-spend]', `$${b.spend.toFixed(2)}`);
    $('[data-meter]').style.setProperty('--p', (b.spend / CAP).toFixed(3));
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
    if (b.state === 'waiting' && animate) form.classList.add('is-new');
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
      help.textContent = 'Choose one of the three answers first.';
      form.querySelector('input').focus();
      return;
    }
    help.textContent = '';
    form.classList.remove('is-new');
    const beats = after(picked.value);
    wantFocus = true;
    if (reduce.matches) jump(beats);
    else {
      stage.focus({ preventScroll: true });
      play(beats);
    }
  });

  $('[data-again]').addEventListener('click', () => {
    reset();
    if (reduce.matches) jump(before);
    else play(before);
    const first = form.querySelector('input');
    if (reduce.matches) first.focus({ preventScroll: true });
  });

  // The first time the stage is in view, the run plays up to the question. With reduced motion it is already there.
  if (reduce.matches) return;
  const start = () => {
    reset();
    play(before);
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

import './styles.css';
import './compass.css';
import './demo.css';
import { CONVERSION_EVENT, EXPERIMENT_FLAG, loadExperiment, recordConversion } from './flagsmith.js';

const app = document.querySelector('#app');
let experiment;
let shownVariant;
let hasStarted = false;
let intention = '';
let demoNote = 'These controls are safe local previews. They never overwrite a person’s live Flagsmith assignment.';

const variants = {
  compass: {
    eyebrow: 'Your first tiny win',
    title: 'What would make the next 10 minutes feel lighter?',
    copy: 'Pick one intention. CalmStart turns it into a gentle focus sprint — no setup maze, no pressure.',
    action: 'Make my 10-minute plan',
    tag: 'COMPASS / TREATMENT',
    card: 'A calm question that creates a personal next step.'
  },
  pulse: {
    eyebrow: 'Start now',
    title: 'A ten-minute focus sprint is ready.',
    copy: 'Close the noise, choose one task, and build a little momentum before you plan anything else.',
    action: 'Start a focus sprint',
    tag: 'PULSE / CONTROL',
    card: 'A direct CTA with zero decisions before action.'
  }
};

function uidPreview(id) {
  return `${id.slice(0, 14)}…${id.slice(-5)}`;
}

function escapeHtml(value) {
  return value.replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[character]);
}

function render() {
  const data = variants[shownVariant];
  const actual = shownVariant === experiment.variant;
  app.innerHTML = `
    <section class="shell">
      <nav class="nav" aria-label="Main navigation">
        <a class="brand" href="#top" aria-label="CalmStart home"><span class="brand-mark">✦</span>calmstart</a>
        <div class="nav-status"><span class="status-dot"></span><span>${experiment.source === 'flagsmith' ? 'winner rolled out' : 'guided demo'}</span></div>
        <a class="quiet-link" href="#experiment">See the evidence <span>↓</span></a>
      </nav>

      <header id="top" class="hero">
        <div class="hero-copy">
          <div class="kicker"><span class="spark">✳</span> Focus care for overloaded minds</div>
          <h1>Start soft.<br /><em>Stay with it.</em></h1>
          <p class="hero-intro">CalmStart helps people move from “I can’t begin” to one kind, concrete next step.</p>
          <div class="proof-row"><span class="proof-avatar">✦</span><span>Designed for the moment motivation is lowest.</span></div>
          <button class="secondary-button" id="demo-launch">Take the 45-second walkthrough <span>↓</span></button>
        </div>
        <div class="orb orb-one"></div><div class="orb orb-two"></div>
        <article class="onboarding-card" aria-live="polite">
          <div class="card-topline"><span>${data.tag}</span><span class="step">01 / 01</span></div>
          <div class="leaf">⌁</div>
          <p class="eyebrow">${data.eyebrow}</p>
          <h2>${data.title}</h2>
          <p>${data.copy}</p>
          ${shownVariant === 'compass' ? `<label class="intention-label" for="intention">One thing I want to make lighter</label><input class="intention-input" id="intention" maxlength="90" value="${escapeHtml(intention)}" placeholder="e.g. Open the assignment brief" />` : ''}
          <button class="primary-button" id="start-button">${data.action} <span>→</span></button>
          <p class="reassurance">${shownVariant === 'compass' ? 'Your words stay on this device. We only measure whether you began.' : 'No account. No commitment.'}</p>
        </article>
      </header>

      <section class="outcome ${hasStarted ? 'is-complete' : ''}" id="outcome" hidden>
        <span class="outcome-icon">✓</span>
        <div><strong>${shownVariant === 'compass' ? 'Your gentle start is ready.' : 'That counts.'}</strong><p>${shownVariant === 'compass' && intention ? `For the next ten minutes, just begin: <b>${escapeHtml(intention)}</b>. Make it rough, small, and possible.` : 'Your first focus session is underway. You’ve already done the hard part: beginning.'}</p></div>
        <span class="event-chip">${experiment.source === 'flagsmith' ? `${CONVERSION_EVENT} sent` : 'demo conversion'}</span>
      </section>

      <section class="demo-guide" id="demo-guide" aria-label="Guided product demo">
        <div class="demo-guide-head">
          <div><p class="label">Guided demo</p><h2>See how CalmStart<br />makes a decision.</h2></div>
          <p class="demo-note" id="demo-note">${demoNote}</p>
        </div>
        <div class="demo-steps">
          <article class="demo-step"><span class="demo-number">01 / ASSIGN</span><h3>Hold the experience steady.</h3><p>Flagsmith gives each anonymous visitor one deterministic version, so exposure and outcome can be fairly joined.</p><button class="demo-action" data-demo="compare">Compare Pulse and Compass →</button></article>
          <article class="demo-step"><span class="demo-number">02 / EXPERIENCE</span><h3>Make one small thing easier.</h3><p>Compass asks for a single intention, then turns it into a gentle, ten-minute start. That text stays on-device.</p><button class="demo-action" data-demo="compass">Try Compass now →</button></article>
          <article class="demo-step"><span class="demo-number">03 / DECIDE</span><h3>Ship evidence, not instinct.</h3><p>Only a first-session start is measured. Flagsmith reports the winner, then the same flag rolls it out without a redeploy.</p><button class="demo-action" data-demo="evidence">See the verified result →</button></article>
        </div>
      </section>

      <section class="experiment" id="experiment">
        <div class="section-heading">
          <div><p class="kicker"><span class="spark">✳</span> Built for Toggle Wars</p><h2>A feeling is a hypothesis.<br /><em>We test it.</em></h2></div>
          <p class="heading-side">Good wellbeing software should earn its confidence. We test the first moment of support, then ship what helps people begin.</p>
        </div>
        <div class="experiment-grid">
          <article class="experiment-detail">
            <div class="label">The experiment</div>
            <h3>Does a compassionate question help someone begin?</h3>
            <p>We compare a direct “start now” prompt against a personalized, low-pressure invitation. The winning experience becomes the default.</p>
            <div class="hypothesis"><span>HYPOTHESIS</span> Compass will lift first-session starts by at least <b>12%</b> for overwhelmed visitors.</div>
            <dl>
              <div><dt>Flag</dt><dd><code>${EXPERIMENT_FLAG}</code></dd></div>
              <div><dt>Metric</dt><dd><code>${CONVERSION_EVENT}</code></dd></div>
              <div><dt>Split</dt><dd>50 / 50, deterministic by identity</dd></div>
            </dl>
          </article>
          <article class="result-card">
            <div class="result-top"><span class="label">Verified decision signal</span><span class="demo-pill">HACKATHON SIMULATION</span></div>
            <div class="winner-line"><span class="winner-star">✦</span><div><strong>Compass won</strong><small>Flagsmith has enough evidence to roll it out.</small></div></div>
            <div class="bar-row"><div><span>Pulse / control</span><b>32.2%</b></div><div class="bar"><i class="pulse-bar"></i></div></div>
            <div class="bar-row"><div><span>Compass / winner</span><b>41.2%</b></div><div class="bar"><i class="compass-bar"></i></div></div>
            <div class="signal"><strong>98%</strong><span>chance Compass wins<br />+36.4% lift vs control</span></div>
            <p class="result-foot">Verified in Flagsmith: 241 enrolled identities. Traffic is transparently simulated for the hackathon; the exposure and conversion events are real SDK events.</p>
          </article>
        </div>
      </section>

      <section class="control-room" aria-label="Experiment instrumentation">
        <div><p class="label">Experiment control room</p><h2>Every start leaves<br />a useful trace.</h2></div>
        <div class="instrumentation">
          <div class="identity-line"><span class="green-dot"></span><span>Identity</span><code>${uidPreview(experiment.identity)}</code></div>
          <div class="assignment-line"><span>Assigned experience</span><b>${experiment.variant === 'compass' ? 'Compass' : 'Pulse'}</b><span class="source ${experiment.source}">${experiment.source === 'flagsmith' ? 'FLAGSMITH LIVE' : 'LOCAL DEMO'}</span></div>
          <p>${actual ? 'This is your Flagsmith assignment. An exposure is recorded only when this card is actually shown. We never send a person’s written intention as experiment data.' : 'Previewing an alternate variant locally. Your Flagsmith assignment is unchanged.'}</p>
          <div class="variant-switch" aria-label="Preview variants">
            <button class="${shownVariant === 'pulse' ? 'active' : ''}" data-variant="pulse">Preview Pulse</button>
            <button class="${shownVariant === 'compass' ? 'active' : ''}" data-variant="compass">Preview Compass</button>
            <button class="reset" id="reset-preview">Reset to assigned</button>
          </div>
        </div>
      </section>

      <footer><span>CalmStart / an experiment in kinder momentum</span><span>Flagsmith Experimentation · built for Toggle Wars</span></footer>
    </section>`;

  document.querySelector('#start-button').addEventListener('click', async () => {
    const input = document.querySelector('#intention');
    if (input) intention = input.value.trim();
    hasStarted = true;
    const button = document.querySelector('#start-button');
    button.disabled = true;
    button.textContent = 'Starting your sprint…';
    if (shownVariant === experiment.variant) await recordConversion(experiment.source);
    document.querySelector('#outcome').hidden = false;
    document.querySelector('#outcome').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  document.querySelector('#intention')?.addEventListener('input', (event) => { intention = event.target.value; });
  document.querySelector('#demo-launch').addEventListener('click', () => document.querySelector('#demo-guide').scrollIntoView({ behavior: 'smooth', block: 'start' }));
  document.querySelectorAll('[data-demo]').forEach((button) => button.addEventListener('click', () => {
    const action = button.dataset.demo;
    if (action === 'compare') {
      shownVariant = 'pulse';
      demoNote = 'You are viewing Pulse, the direct control. Use the preview controls below to compare it with Compass.';
      render();
      document.querySelector('#top').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (action === 'compass') {
      shownVariant = 'compass';
      demoNote = 'Compass is now previewed. Add any small task—the text never becomes analytics.';
      render();
      document.querySelector('#top').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => document.querySelector('#intention')?.focus(), 450);
    }
    if (action === 'evidence') document.querySelector('#experiment').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  document.querySelectorAll('[data-variant]').forEach((button) => button.addEventListener('click', () => {
    shownVariant = button.dataset.variant; hasStarted = false; render();
  }));
  document.querySelector('#reset-preview').addEventListener('click', () => { shownVariant = experiment.variant; hasStarted = false; render(); });

  const requestedView = new URLSearchParams(window.location.search).get('view');
  if (['demo-guide', 'experiment'].includes(requestedView)) {
    requestAnimationFrame(() => document.getElementById(requestedView)?.scrollIntoView({ block: 'start' }));
  }
}

experiment = await loadExperiment();
shownVariant = experiment.variant;
render();

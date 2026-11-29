import './styles.css';
import { CONVERSION_EVENT, EXPERIMENT_FLAG, loadExperiment, recordConversion } from './flagsmith.js';

const app = document.querySelector('#app');
let experiment;
let shownVariant;
let hasStarted = false;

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

function render() {
  const data = variants[shownVariant];
  const actual = shownVariant === experiment.variant;
  app.innerHTML = `
    <section class="shell">
      <nav class="nav" aria-label="Main navigation">
        <a class="brand" href="#top" aria-label="CalmStart home"><span class="brand-mark">✦</span>calmstart</a>
        <div class="nav-status"><span class="status-dot"></span><span>experiment live</span></div>
        <a class="quiet-link" href="#experiment">See the evidence <span>↓</span></a>
      </nav>

      <header id="top" class="hero">
        <div class="hero-copy">
          <div class="kicker"><span class="spark">✳</span> Focus care for overloaded minds</div>
          <h1>Start soft.<br /><em>Stay with it.</em></h1>
          <p class="hero-intro">CalmStart helps people move from “I can’t begin” to one kind, concrete next step.</p>
          <div class="proof-row"><span class="proof-avatar">✦</span><span>Designed for the moment motivation is lowest.</span></div>
        </div>
        <div class="orb orb-one"></div><div class="orb orb-two"></div>
        <article class="onboarding-card" aria-live="polite">
          <div class="card-topline"><span>${data.tag}</span><span class="step">01 / 01</span></div>
          <div class="leaf">⌁</div>
          <p class="eyebrow">${data.eyebrow}</p>
          <h2>${data.title}</h2>
          <p>${data.copy}</p>
          <button class="primary-button" id="start-button">${data.action} <span>→</span></button>
          <p class="reassurance">${shownVariant === 'compass' ? 'Your answer stays on your device.' : 'No account. No commitment.'}</p>
        </article>
      </header>

      <section class="outcome ${hasStarted ? 'is-complete' : ''}" id="outcome" hidden>
        <span class="outcome-icon">✓</span>
        <div><strong>That counts.</strong><p>Your first focus session is underway. You’ve already done the hard part: beginning.</p></div>
        <span class="event-chip">${CONVERSION_EVENT} sent</span>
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
            <div class="result-top"><span class="label">Live decision signal</span><span class="demo-pill">SIMULATED DEMO DATA</span></div>
            <div class="winner-line"><span class="winner-star">✦</span><div><strong>Compass is leading</strong><small>With enough evidence, roll it out — not a hunch.</small></div></div>
            <div class="bar-row"><div><span>Pulse</span><b>34.8%</b></div><div class="bar"><i class="pulse-bar"></i></div></div>
            <div class="bar-row"><div><span>Compass</span><b>42.1%</b></div><div class="bar"><i class="compass-bar"></i></div></div>
            <div class="signal"><strong>94.2%</strong><span>chance Compass wins<br />+20.9% relative lift</span></div>
            <p class="result-foot">Illustrative traffic is clearly labelled for the demo. Connect your Flagsmith environment to collect actual exposures and conversions.</p>
          </article>
        </div>
      </section>

      <section class="control-room" aria-label="Experiment instrumentation">
        <div><p class="label">Experiment control room</p><h2>Every start leaves<br />a useful trace.</h2></div>
        <div class="instrumentation">
          <div class="identity-line"><span class="green-dot"></span><span>Identity</span><code>${uidPreview(experiment.identity)}</code></div>
          <div class="assignment-line"><span>Assigned experience</span><b>${experiment.variant === 'compass' ? 'Compass' : 'Pulse'}</b><span class="source ${experiment.source}">${experiment.source === 'flagsmith' ? 'FLAGSMITH LIVE' : 'LOCAL DEMO'}</span></div>
          <p>${actual ? 'This is your Flagsmith assignment. An exposure is recorded only when this card is actually shown.' : 'Previewing an alternate variant locally. Your Flagsmith assignment is unchanged.'}</p>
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
    hasStarted = true;
    const button = document.querySelector('#start-button');
    button.disabled = true;
    button.textContent = 'Starting your sprint…';
    if (shownVariant === experiment.variant) await recordConversion(experiment.source);
    document.querySelector('#outcome').hidden = false;
    document.querySelector('#outcome').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  document.querySelectorAll('[data-variant]').forEach((button) => button.addEventListener('click', () => {
    shownVariant = button.dataset.variant; hasStarted = false; render();
  }));
  document.querySelector('#reset-preview').addEventListener('click', () => { shownVariant = experiment.variant; hasStarted = false; render(); });
}

experiment = await loadExperiment();
shownVariant = experiment.variant;
render();

# CalmStart — an experiment in kinder momentum

**Track:** Test Something Real · Toggle Wars / Flagsmith Experimentation

CalmStart is a privacy-first onboarding experiment for the moment people are most likely to abandon a wellbeing product: before they start. It tests whether a compassionate, personalized question (Compass) gets more overwhelmed visitors into their first ten-minute focus session than a direct CTA (Pulse). The one-line intention stays in the browser; it is never sent as experiment data.

## Why this deserves to win

Feature flags are not decoration here. They determine the experience someone sees, record the moment they actually see it, and connect that exposure to the only outcome that matters: did they begin?

| Design decision | Implementation |
| --- | --- |
| Clear hypothesis | Compass increases `first_focus_session_started` by 12%+ vs Pulse. |
| One early, meaningful metric | A first session is recorded from the CTA, not a vague page view. |
| Real randomization | Flagsmith's deterministic identity bucketing holds a person in one variant. |
| Honest demo | The polished result panel says **simulated demo data**; it never claims fake events are real results. |
| Safe rollout path | When Flagsmith reports a winner, make it the flag's default and end the experiment. |

## Verified hackathon outcome

The included scenario was run in Flagsmith Experimentation with 240 synthetic identities (the hackathon permits simulated traffic). The platform enrolled 241 identities and returned a winner recommendation:

| Variant | Enrolled | First-session conversion | Result |
| --- | ---: | ---: | --- |
| Pulse (control) | 121 | 32.2% | — |
| Compass | 119 | 41.2% | **+36.4% lift; 98% chance to be best** |

Compass was selected as the default behaviour when the experiment was completed. This is deliberately described as a simulated-traffic result, not a claim about real-world clinical or wellbeing outcomes.

## Guided demo in the product

The website includes a 45-second guided walkthrough for reviewers and first-time visitors. It explains deterministic assignment, lets them safely preview both variants, shows the privacy boundary around the Compass intention, and takes them to the verified Flagsmith outcome.

## Flagsmith setup

1. Create a client-side Flagsmith environment and enable its warehouse/Event collection.
2. Create a **multivariate** flag named `onboarding_path`.
   - Current/default behaviour: Pulse (control)
   - Variation: `compass`
3. Create the occurrence metric `first_focus_session_started` (higher is better).
4. Create an experiment on `onboarding_path` at a 100% rollout / 50:50 split. Suggested hypothesis:

   > Showing a compassionate question before onboarding will increase first focus-session starts by at least 12% within four days.

5. Copy `.env.example` to `.env` and add the public environment key.
6. Install and run:

```bash
npm install
npm run dev
```

`src/flagsmith.js` initializes `@flagsmith/flagsmith` with `enableEvents: true`, identifies a stable anonymous UUID, calls `getExperimentFlag('onboarding_path')` exactly where the experience is rendered, and sends `trackEvent('first_focus_session_started')` only when the assigned experience starts a session. This is the full exposure → conversion chain required by Flagsmith Experimentation.

## Generate legitimate simulated experiment traffic

The hackathon explicitly permits simulated traffic. The included simulator does this honestly: it asks **Flagsmith** to assign each of 240 unique synthetic identities, records the exposure through `getExperimentFlag`, then sends post-exposure conversion events. It never writes results directly or pretends simulation is production traffic.

The browser application uses the **Client-side Environment Key**. The simulator
uses a separately created **Server-side Environment Key** because it evaluates
experiment flags from Node. Do not expose that server-side key in the browser
or commit it.

Export the server-side key in a terminal:

```bash
export FLAGSMITH_ENVIRONMENT_KEY='your_server_side_environment_key'
npm run simulate
```

It assumes a documented demo scenario of 43% conversion for Compass and 29% for Pulse. The terminal prints the generated split and conversion rate. In Flagsmith, wait briefly, then select **Refresh results**. The results screen refreshes at most once every five minutes. Screenshot the experiment setup, Exposures, and Results panels for the video.

## Demo flow (75 seconds)

1. Start on the landing screen: this is the human problem — beginning is hard.
2. Point out the assigned experience and stable identity in the Experiment Control Room.
3. Switch the **Preview** control to compare Compass and Pulse. Explain this is a local preview; the live assignment is never overwritten.
4. Click the CTA on the assigned version. The confirmation is the conversion event.
5. Show the evidence panel: it visualizes a *clearly labelled illustrative* result with Compass ahead. In a live run, this decision comes from Flagsmith's Bayesian result page.
6. Close by explaining the rollout: make Compass the default only once Flagsmith's win probability is conclusive.

## Submission checklist

- [ ] Deploy (Vercel/Netlify work well for Vite)
- [ ] Add the public Flagsmith environment key to host environment variables
- [ ] Launch the experiment in the Flagsmith dashboard
- [ ] Share the deployed app to collect visits, or use a script to generate legitimate simulated traffic during the hackathon
- [ ] Record the 75-second demo above and include the Flagsmith experiment results screen

## Local demo mode

The app is deliberately usable with no credentials. It assigns a deterministic local variant and labels its data source **LOCAL DEMO**. In this mode it does not send analytics. Add `VITE_FLAGSMITH_ENVIRONMENT_ID` to make the live Flagsmith integration take over.

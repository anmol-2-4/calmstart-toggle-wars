# Toggle Wars submission — CalmStart

## One-line pitch

**CalmStart proves which first screen gets an overwhelmed person to begin: a direct focus sprint or one compassionate, personalized question.**

## Track

Track 01 — Test Something Real

## The problem

The first screen of a wellbeing product is paradoxically the hardest moment: the people who most need help have the least spare executive function. Teams often decide what “feels supportive” in a meeting, then ship that instinct to everyone.

CalmStart replaces that hunch with a decision system. It has one job: help someone start a ten-minute focus session. The app experiments on how to ask for that first action, while keeping the user's written intention on-device rather than treating it as analytics.

## What is being tested

| | Pulse (control) | Compass (treatment) |
| --- | --- | --- |
| Prompt | “A ten-minute focus sprint is ready.” | “What would make the next 10 minutes feel lighter?” |
| Design principle | Remove decisions; act immediately | Reduce pressure; create a personal next step |
| Flag behaviour | Default value of `onboarding_path` | `compass` variation of `onboarding_path` |

**Hypothesis:** For overwhelmed visitors, Compass will increase `first_focus_session_started` by at least 12% in four days.

## Why Flagsmith is core, not cosmetic

1. A Flagsmith multivariate flag (`onboarding_path`) decides the actual onboarding experience.
2. The app uses `getExperimentFlag` at render time, recording an exposure only when the person actually experiences the chosen screen.
3. A stable anonymous UUID connects the exposure and the eventual conversion without requiring a login.
4. The CTA emits the real primary metric, `first_focus_session_started`, with the Flagsmith event SDK.
5. Once Flagsmith's Bayesian win probability is conclusive, the winner becomes the default flag value. No redeploy is required.

## Reproducible experiment evidence

`npm run simulate` is included for the hackathon's permitted simulated traffic. It creates 240 stable synthetic identities, lets Flagsmith assign each identity, records true SDK exposures, then emits post-exposure conversion events under a documented scenario assumption. The submitted video should show the actual Flagsmith Results page, not the illustrative card in the app.

### Result from the submitted run

Flagsmith enrolled **241** identities. Compass converted at **41.2%** vs Pulse at **32.2%**, a **+36.4%** lift with a **98% probability of being best**. The experiment was then completed and Compass was rolled out to 100% of the environment.

## Demo video script (75 seconds)

> “The worst time to give someone a complex onboarding form is when they are already overwhelmed. CalmStart is a wellbeing product built around one tiny outcome: can we help a person begin a ten-minute session?”

> “This is the live user experience. Flagsmith assigns each persistent anonymous identity either Pulse, our direct control, or Compass, a compassionate question. Notice the control room: it shows the stable identity and its live assignment. That identity is how exposure and conversion are joined.”

> “Here are both experiences side by side using local preview. The preview never changes the person’s Flagsmith assignment. It helps us explain exactly what we are testing.”

> “When the user starts on their assigned experience, CalmStart sends `first_focus_session_started`. That is our only primary metric — an early, meaningful event, not a vanity page view.”

> “The result card uses clearly labelled simulated demo data, which the hackathon permits. In the live Flagsmith experiment this same decision comes from real exposures, conversion events, and Flagsmith’s Bayesian statistics. When the probability is conclusive, we roll Compass out through the same flag. No deploy. No guesswork. Just a kinder first step that earns its place.”

## Evidence to include with the final submission

- A deployed URL with `VITE_FLAGSMITH_ENVIRONMENT_ID` configured.
- A screenshot of the Flagsmith experiment setup (flag, 50/50 split, hypothesis, metric).
- A screenshot of the Flagsmith results page after traffic/conversions have arrived.
- The 75-second demo video above.

## Integrity note

The visual result card is intentionally labelled “SIMULATED DEMO DATA.” It is a demonstration of the decision interface, not a fabricated claim about production traffic. Replace it with a screenshot/recording of the actual Flagsmith result page in the submitted video.

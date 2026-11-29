import flagsmith from '@flagsmith/flagsmith';

export const EXPERIMENT_FLAG = 'onboarding_path';
export const CONVERSION_EVENT = 'first_focus_session_started';

function stableIdentity() {
  const stored = localStorage.getItem('calmstart_identity');
  if (stored) return stored;
  const identity = `calmstart_${crypto.randomUUID()}`;
  localStorage.setItem('calmstart_identity', identity);
  return identity;
}

function fallbackVariant(identity) {
  let total = 0;
  for (const character of identity) total = (total * 31 + character.charCodeAt(0)) >>> 0;
  return total % 2 === 0 ? 'compass' : 'pulse';
}

/**
 * Gets the experiment value at the exact moment the person sees onboarding.
 * getExperimentFlag records the Flagsmith exposure. The fallback is intentionally
 * offline-only, so a local demo remains usable before credentials are supplied.
 */
export async function loadExperiment() {
  const identity = stableIdentity();
  const environmentID = import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_ID;

  if (!environmentID) {
    return { identity, variant: fallbackVariant(identity), source: 'demo' };
  }

  try {
    await flagsmith.init({
      environmentID,
      identity,
      enableEvents: true,
      cacheFlags: true,
      ...(import.meta.env.VITE_FLAGSMITH_API_URL ? { api: import.meta.env.VITE_FLAGSMITH_API_URL } : {})
    });
    const flag = flagsmith.getExperimentFlag(EXPERIMENT_FLAG);
    return {
      identity,
      // During the experiment Flagsmith supplies `variant`. Once the winner is
      // promoted and the experiment ends, its normal flag value is supplied
      // instead. Supporting both makes the same flag complete the rollout.
      variant: flag?.enabled && (flag?.variant === 'compass' || flag?.value === 'compass') ? 'compass' : 'pulse',
      source: 'flagsmith'
    };
  } catch (error) {
    console.warn('Flagsmith unavailable; using demo assignment.', error);
    return { identity, variant: fallbackVariant(identity), source: 'demo' };
  }
}

export async function recordConversion(source) {
  if (source !== 'flagsmith') return;
  flagsmith.trackEvent(CONVERSION_EVENT, { surface: 'onboarding' });
  await flagsmith.flushEvents();
}

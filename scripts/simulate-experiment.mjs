import { Flagsmith } from '@flagsmith/nodejs';

const environmentKey = process.env.FLAGSMITH_ENVIRONMENT_KEY;
const visitors = Number.parseInt(process.env.SIMULATED_VISITORS ?? '240', 10);
const concurrency = Number.parseInt(process.env.SIMULATED_CONCURRENCY ?? '12', 10);
const flagName = 'onboarding_path';
const conversionEvent = 'first_focus_session_started';

if (!environmentKey) {
  console.error('Missing FLAGSMITH_ENVIRONMENT_KEY. Copy .env.example to .env, then export the key before running this script.');
  process.exit(1);
}
if (!Number.isInteger(visitors) || visitors < 100) {
  console.error('SIMULATED_VISITORS must be an integer of at least 100.');
  process.exit(1);
}
if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 30) {
  console.error('SIMULATED_CONCURRENCY must be an integer between 1 and 30.');
  process.exit(1);
}

// Mulberry32 gives the demo repeatable traffic. It does not alter assignments:
// Flagsmith still deterministically buckets each identity into an experiment arm.
function mulberry32(seed) {
  return () => {
    let value = (seed += 0x6d2b79f5);
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const random = mulberry32(20261129);
const client = new Flagsmith({ environmentKey, enableEvents: true });
const totals = { pulse: { exposed: 0, converted: 0 }, compass: { exposed: 0, converted: 0 }, excluded: 0 };

try {
  let nextIndex = 0;
  let completed = 0;

  async function simulateVisitor(index) {
    const identifier = `calmstart_sim_${String(index + 1).padStart(4, '0')}`;
    // This records a real exposure for the exact Flagsmith assignment.
    const flag = await client.getExperimentFlag(flagName, identifier);
    const arm = flag?.enabled && flag?.variant === 'compass' ? 'compass' : 'pulse';

    // Only enrolled identities appear in results. Variants that are outside a
    // reduced rollout are deliberately not given a fabricated conversion.
    if (!flag?.experiment?.inExperiment) {
      totals.excluded += 1;
      return;
    }

    totals[arm].exposed += 1;
    // Scenario assumption for the permitted simulated-traffic demo:
    // compassionate onboarding starts ~43% of first sessions vs ~29% control.
    const conversionRate = arm === 'compass' ? 0.43 : 0.29;
    if (random() < conversionRate) {
      client.trackEvent(conversionEvent, { identifier, metadata: { source: 'hackathon_simulation', arm } });
      totals[arm].converted += 1;
    }
  }

  async function worker() {
    while (nextIndex < visitors) {
      const index = nextIndex++;
      await simulateVisitor(index);
      completed += 1;
      if (completed % 24 === 0 || completed === visitors) {
        console.log(`Processed ${completed}/${visitors} synthetic visitors…`);
      }
    }
  }

  console.log(`Sending ${visitors} synthetic visits with ${concurrency} concurrent workers…`);
  await Promise.all(Array.from({ length: Math.min(concurrency, visitors) }, worker));
  await client.close();
  console.table({
    pulse: { ...totals.pulse, rate: `${((totals.pulse.converted / totals.pulse.exposed || 0) * 100).toFixed(1)}%` },
    compass: { ...totals.compass, rate: `${((totals.compass.converted / totals.compass.exposed || 0) * 100).toFixed(1)}%` },
    excluded: { count: totals.excluded }
  });
  console.log('\nEvents were sent to Flagsmith. Wait a moment, then click “Refresh results” in the experiment page (results refresh at most every 5 minutes).');
} catch (error) {
  await client.close();
  console.error('Simulator failed:', error.message);
  process.exit(1);
}
